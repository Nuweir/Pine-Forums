//! The WebSocket endpoint `GET /ws/chat` (PDF section 7.3).
//!
//! One connection = one browser tab. While it is open we:
//!   * listen to the user's Redis channel `chat:user:<username>` and forward
//!     every event to the browser as a text frame, and
//!   * read frames from the browser (`chat.send`, `chat.read`, `chat.typing`,
//!     `presence.ping`) and act on them.
//!
//! Everything the browser should see (new messages, typing, read receipts,
//! presence) travels through Redis Pub/Sub, so it also works if we ever run
//! more than one copy of this service.

use crate::auth::{self, AuthUser};
use crate::chats;
use crate::error::ApiError;
use crate::models::now_ms;
use crate::presence;
use crate::state::AppState;
use axum::{
    extract::{
        ws::{CloseFrame, Message, WebSocket, WebSocketUpgrade},
        State,
    },
    http::{header, HeaderMap},
    response::Response,
};
use futures_util::{SinkExt, StreamExt};
use redis::AsyncCommands;
use serde::Deserialize;
use serde_json::json;
use std::collections::HashMap;
use std::time::{Duration, Instant};

/// Biggest frame we accept from a browser (a message is at most 4000
/// characters, so this is generous).
const MAX_FRAME_BYTES: usize = 64 * 1024;
/// "User is typing" frames are passed on at most once per second.
const TYPING_MIN_GAP: Duration = Duration::from_secs(1);

/// Frames the browser may send (PDF section 7.3.1).
#[derive(Debug, Deserialize)]
#[serde(tag = "type")]
enum ClientFrame {
    #[serde(rename = "chat.send")]
    ChatSend {
        #[serde(rename = "conversationId")]
        conversation_id: String,
        text: String,
        /// Only needed for the very first message of a brand-new chat.
        #[serde(default, rename = "recipientUsername")]
        recipient_username: Option<String>,
    },
    #[serde(rename = "chat.read")]
    ChatRead {
        #[serde(rename = "conversationId")]
        conversation_id: String,
    },
    #[serde(rename = "chat.typing")]
    ChatTyping {
        #[serde(rename = "conversationId")]
        conversation_id: String,
        #[serde(rename = "isTyping")]
        is_typing: bool,
    },
    #[serde(rename = "presence.ping")]
    PresencePing,
}

/// Browsers attach cookies to WebSocket requests automatically, so we make
/// sure the page that opened the socket is really ours (same host as the
/// request, or listed in `WS_ALLOWED_ORIGINS`). Requests with no Origin
/// header (command-line tools) are allowed: browsers always send one.
pub fn origin_allowed(origin: Option<&str>, host: Option<&str>, extra: &[String]) -> bool {
    let Some(origin) = origin else {
        return true;
    };
    if extra
        .iter()
        .any(|e| e.eq_ignore_ascii_case(origin.trim_end_matches('/')))
    {
        return true;
    }
    // Compare host names only: behind Nginx the Host header has no port
    // (`$host`) while the browser's Origin does (e.g. localhost:8080).
    fn hostname(authority: &str) -> &str {
        let authority = authority.split("://").nth(1).unwrap_or(authority);
        let authority = authority.split('/').next().unwrap_or("");
        authority.split(':').next().unwrap_or("")
    }
    match host {
        Some(h) => {
            let o = hostname(origin);
            !o.is_empty() && o.eq_ignore_ascii_case(hostname(h))
        }
        None => false,
    }
}

fn error_frame(err: &ApiError) -> String {
    json!({ "type": "error", "error": err.public_message() }).to_string()
}

pub async fn ws_handler(
    State(state): State<AppState>,
    headers: HeaderMap,
    ws: WebSocketUpgrade,
) -> Result<Response, ApiError> {
    let origin = headers.get(header::ORIGIN).and_then(|v| v.to_str().ok());
    let host = headers.get(header::HOST).and_then(|v| v.to_str().ok());
    if !origin_allowed(origin, host, &state.config.ws_allowed_origins) {
        return Err(ApiError::Forbidden("Origin not allowed".into()));
    }

    // Log in check happens *before* upgrading: no cookie, no socket.
    let user = auth::require_auth(&state, &headers).await?;

    Ok(ws
        .max_message_size(MAX_FRAME_BYTES)
        .max_frame_size(MAX_FRAME_BYTES)
        .on_upgrade(move |socket| handle_socket(socket, state, user)))
}

async fn handle_socket(socket: WebSocket, state: AppState, user: AuthUser) {
    // 1. Subscribe first, so no event can slip through between "online"
    //    and "listening".
    let mut pubsub = match state.redis_client.get_async_pubsub().await {
        Ok(p) => p,
        Err(e) => {
            tracing::error!("pubsub connect failed: {e}");
            let _ = socket.close().await;
            return;
        }
    };
    if let Err(e) = pubsub.subscribe(chats::channel_for(&user.username)).await {
        tracing::error!("pubsub subscribe failed: {e}");
        let _ = socket.close().await;
        return;
    }

    // 2. Mark the user online (and tell their contacts if this is their
    //    first open tab).
    let mut redis = state.redis.clone();
    presence::touch(&mut redis, &user.username, now_ms()).await;
    if state.connections.register(&user.username) {
        presence::broadcast_update(&state, &user.username, true).await;
    }

    // 3. Run until the browser leaves, Redis drops, or the session ends.
    event_loop(socket, pubsub, &state, &user).await;

    // 4. Clean up: offline only when the last tab closes.
    if state.connections.unregister(&user.username) {
        presence::remove(&mut redis, &user.username).await;
        presence::broadcast_update(&state, &user.username, false).await;
    }
}

async fn session_alive(state: &AppState, user: &AuthUser) -> bool {
    let mut redis = state.redis.clone();
    match redis
        .exists::<_, bool>(auth::session_key(&user.sid))
        .await
    {
        Ok(alive) => alive,
        Err(e) => {
            tracing::warn!("session check failed: {e}");
            true // do not kick people because Redis hiccuped
        }
    }
}

async fn event_loop(
    socket: WebSocket,
    mut pubsub: redis::aio::PubSub,
    state: &AppState,
    user: &AuthUser,
) {
    let (mut tx, mut rx) = socket.split();
    let mut events = pubsub.on_message();

    let mut ticker = tokio::time::interval(Duration::from_secs(state.config.ws_heartbeat_secs));
    ticker.tick().await; // the first tick fires immediately; skip it
    let mut typing_log: HashMap<String, Instant> = HashMap::new();

    loop {
        tokio::select! {
            // A frame from the browser.
            incoming = rx.next() => match incoming {
                Some(Ok(Message::Text(text))) => {
                    if let Err(err) = handle_frame(state, user, &text, &mut typing_log).await {
                        if tx.send(Message::Text(error_frame(&err))).await.is_err() {
                            break;
                        }
                    }
                }
                Some(Ok(Message::Binary(_))) => {
                    let err = ApiError::BadRequest("Binary frames are not supported".into());
                    if tx.send(Message::Text(error_frame(&err))).await.is_err() {
                        break;
                    }
                }
                Some(Ok(Message::Close(_))) | Some(Err(_)) | None => break,
                Some(Ok(_)) => {} // WebSocket pings/pongs are handled for us
            },

            // An event from Redis for this user: pass it straight on.
            event = events.next() => match event {
                Some(msg) => match msg.get_payload::<String>() {
                    Ok(payload) => {
                        if tx.send(Message::Text(payload)).await.is_err() {
                            break;
                        }
                    }
                    Err(e) => tracing::warn!("unreadable pubsub payload: {e}"),
                },
                None => break, // Redis connection lost
            },

            // Every heartbeat: still logged in? still online? connection alive?
            _ = ticker.tick() => {
                if !session_alive(state, user).await {
                    let _ = tx
                        .send(Message::Close(Some(CloseFrame {
                            code: 1008,
                            reason: "Session ended".into(),
                        })))
                        .await;
                    break;
                }
                let mut redis = state.redis.clone();
                presence::touch(&mut redis, &user.username, now_ms()).await;
                if tx.send(Message::Ping(Vec::new())).await.is_err() {
                    break;
                }
            }
        }
    }
}

async fn handle_frame(
    state: &AppState,
    user: &AuthUser,
    text: &str,
    typing_log: &mut HashMap<String, Instant>,
) -> Result<(), ApiError> {
    let frame: ClientFrame = serde_json::from_str(text)
        .map_err(|_| ApiError::BadRequest("Unrecognized or invalid frame".into()))?;

    match frame {
        ClientFrame::ChatSend {
            conversation_id,
            text,
            recipient_username,
        } => {
            // The saved message comes back to the sender through Redis like
            // everyone else's, so there is nothing more to send here.
            chats::send_message(
                state,
                user,
                &conversation_id,
                &text,
                recipient_username.as_deref(),
            )
            .await?;
        }

        ClientFrame::ChatRead { conversation_id } => {
            let conv = chats::load_for_participant(state, &conversation_id, &user.username).await?;
            chats::mark_read(state, &conv, &user.username).await?;
            // Everyone (including the reader's other tabs) learns about it.
            let payload = chats::read_receipt_event(&conv.id, &user.username);
            chats::publish_to(state, &conv.participants, &payload).await;
        }

        ClientFrame::ChatTyping {
            conversation_id,
            is_typing,
        } => {
            if is_typing {
                // Cheap flood guard, checked before touching the database.
                if let Some(last) = typing_log.get(&conversation_id) {
                    if last.elapsed() < TYPING_MIN_GAP {
                        return Ok(());
                    }
                }
                typing_log.insert(conversation_id.clone(), Instant::now());
            } else {
                typing_log.remove(&conversation_id);
            }
            let conv = chats::load_for_participant(state, &conversation_id, &user.username).await?;
            let payload = chats::typing_event(&conv.id, &user.username, is_typing);
            let others: Vec<String> = conv
                .participants
                .iter()
                .filter(|p| **p != user.username)
                .cloned()
                .collect();
            chats::publish_to(state, &others, &payload).await;
        }

        ClientFrame::PresencePing => {
            let mut redis = state.redis.clone();
            presence::touch(&mut redis, &user.username, now_ms()).await;
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn origin_rules() {
        let none: Vec<String> = vec![];
        // not a browser -> allowed
        assert!(origin_allowed(None, Some("example.com"), &none));
        // same host
        assert!(origin_allowed(
            Some("https://pine.example.com"),
            Some("pine.example.com"),
            &none
        ));
        // Nginx strips the port from Host but browsers keep it in Origin
        assert!(origin_allowed(
            Some("http://localhost:8080"),
            Some("localhost"),
            &none
        ));
        // some other site
        assert!(!origin_allowed(
            Some("https://evil.example"),
            Some("pine.example.com"),
            &none
        ));
        assert!(!origin_allowed(Some("null"), Some("pine.example.com"), &none));
        assert!(!origin_allowed(Some("https://x.example"), None, &none));
        // explicitly allowed extra origin (e.g. a dev server)
        let extra = vec!["http://localhost:5173".to_string()];
        assert!(origin_allowed(
            Some("http://localhost:5173/"),
            Some("api.internal"),
            &extra
        ));
    }

    #[test]
    fn parses_every_client_frame_from_the_pdf() {
        let send: ClientFrame = serde_json::from_str(
            r#"{"type":"chat.send","conversationId":"chat-1","text":"Hello!"}"#,
        )
        .unwrap();
        assert!(matches!(send, ClientFrame::ChatSend { .. }));

        let read: ClientFrame =
            serde_json::from_str(r#"{"type":"chat.read","conversationId":"chat-1"}"#).unwrap();
        assert!(matches!(read, ClientFrame::ChatRead { .. }));

        let typing: ClientFrame = serde_json::from_str(
            r#"{"type":"chat.typing","conversationId":"chat-1","isTyping":true}"#,
        )
        .unwrap();
        assert!(matches!(
            typing,
            ClientFrame::ChatTyping { is_typing: true, .. }
        ));

        let ping: ClientFrame = serde_json::from_str(r#"{"type":"presence.ping"}"#).unwrap();
        assert!(matches!(ping, ClientFrame::PresencePing));
    }

    #[test]
    fn rejects_unknown_or_broken_frames() {
        assert!(serde_json::from_str::<ClientFrame>(r#"{"type":"nope"}"#).is_err());
        assert!(serde_json::from_str::<ClientFrame>(r#"{"type":"chat.send"}"#).is_err());
        assert!(serde_json::from_str::<ClientFrame>("not json").is_err());
    }

    #[test]
    fn error_frame_shape() {
        let v: serde_json::Value =
            serde_json::from_str(&error_frame(&ApiError::Forbidden("nope".into()))).unwrap();
        assert_eq!(v["type"], "error");
        assert_eq!(v["error"], "nope");
    }
}