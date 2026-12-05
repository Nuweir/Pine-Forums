//! The chat logic: reading conversations and sending messages. It knows
//! nothing about HTTP, so the WebSocket code (next step) can reuse it.

use crate::auth::AuthUser;
use crate::error::ApiError;
use crate::models::{
    conversation_view, message_view, now_ms, other_participant, ChatConversationView,
    ConversationDoc, MessageDoc, CONVERSATIONS, MESSAGES,
};
use crate::presence;
use crate::state::AppState;
use bson::{doc, oid::ObjectId, Document};
use futures_util::{future::try_join_all, TryStreamExt};
use mongodb::error::{ErrorKind, WriteFailure};
use redis::AsyncCommands;
use serde_json::json;

pub const MAX_TEXT_CHARS: usize = 4000;
pub const MAX_CHAT_ID_LEN: usize = 100;
pub const MESSAGES_PER_CONVERSATION: i64 = 50;
pub const MAX_CONVERSATIONS: i64 = 50;
/// At most this many messages per user per minute (HTTP and WebSocket).
pub const SEND_LIMIT_PER_WINDOW: i64 = 60;
pub const RATE_WINDOW_SECS: u64 = 60;

/// The Redis Pub/Sub channel that delivers live events to one user.
pub fn channel_for(username: &str) -> String {
    format!("chat:user:{username}")
}

/// Trim and validate message text. Returns the cleaned text.
pub fn validate_text(text: &str) -> Result<&str, ApiError> {
    let text = text.trim();
    if text.is_empty() {
        return Err(ApiError::BadRequest("Message text is required".into()));
    }
    if text.chars().count() > MAX_TEXT_CHARS {
        return Err(ApiError::BadRequest(format!(
            "Message is too long (max {MAX_TEXT_CHARS} characters)"
        )));
    }
    Ok(text)
}

/// Usernames become part of a MongoDB field path (`unreadCounts.<name>`),
/// so refuse anything that could break out of it.
pub fn is_safe_field_name(name: &str) -> bool {
    !name.is_empty() && !name.contains('.') && !name.starts_with('$') && !name.contains('\0')
}

fn is_duplicate_key(err: &mongodb::error::Error) -> bool {
    matches!(
        err.kind.as_ref(),
        ErrorKind::Write(WriteFailure::WriteError(we)) if we.code == 11000
    )
}

/// Publish one JSON text to each user's Redis channel. Failures are logged,
/// never returned: the data is already saved, live delivery is best effort.
pub async fn publish_to(state: &AppState, usernames: &[String], payload: &str) {
    let mut redis = state.redis.clone();
    for username in usernames {
        if let Err(e) = redis
            .publish::<_, _, ()>(channel_for(username), payload)
            .await
        {
            tracing::warn!("publish to {username} failed: {e}");
        }
    }
}

/// Fixed-window rate limit kept in Redis (`rl:chat.send:<user>`, PDF 3.4).
/// If Redis fails we let the message through rather than block chatting.
pub async fn check_send_rate(state: &AppState, username: &str) -> Result<(), ApiError> {
    let key = format!("rl:chat.send:{username}");
    let mut redis = state.redis.clone();
    let counted: redis::RedisResult<i64> = async {
        // SET ... NX EX creates the counter *with* its expiry in one step,
        // so a crash can never leave a counter that lives forever.
        let _: Option<String> = redis::cmd("SET")
            .arg(&key)
            .arg(0)
            .arg("NX")
            .arg("EX")
            .arg(RATE_WINDOW_SECS)
            .query_async(&mut redis)
            .await?;
        redis.incr::<_, _, i64>(&key, 1).await
    }
    .await;

    match counted {
        Ok(n) if n > SEND_LIMIT_PER_WINDOW => Err(ApiError::TooManyRequests(
            "You are sending messages too quickly. Please slow down.".into(),
        )),
        Ok(_) => Ok(()),
        Err(e) => {
            tracing::warn!("rate limit check failed: {e}");
            Ok(())
        }
    }
}

/// Load a conversation and make sure `username` is allowed in it.
pub async fn load_for_participant(
    state: &AppState,
    chat_id: &str,
    username: &str,
) -> Result<ConversationDoc, ApiError> {
    let conv = state
        .db
        .collection::<ConversationDoc>(CONVERSATIONS)
        .find_one(doc! { "_id": chat_id })
        .await?
        .ok_or_else(|| ApiError::NotFound("Conversation not found".into()))?;
    if !conv.participants.iter().any(|p| p == username) {
        return Err(ApiError::Forbidden(
            "You are not a participant in this conversation".into(),
        ));
    }
    Ok(conv)
}

/// Set this user's unread counter for a conversation back to zero.
pub async fn mark_read(
    state: &AppState,
    conv: &ConversationDoc,
    username: &str,
) -> Result<(), ApiError> {
    if !is_safe_field_name(username) {
        return Err(ApiError::BadRequest("Invalid username".into()));
    }
    let mut set = Document::new();
    set.insert(format!("unreadCounts.{username}"), 0_i64);
    state
        .db
        .collection::<Document>(CONVERSATIONS)
        .update_one(
            doc! { "_id": &conv.id, "participants": username },
            doc! { "$set": set },
        )
        .await?;
    Ok(())
}

/// The JSON text of a `chat.read_receipt` event: `username` has read it.
pub fn read_receipt_event(conversation_id: &str, username: &str) -> String {
    json!({ "type": "chat.read_receipt", "conversationId": conversation_id, "username": username })
        .to_string()
}

/// The JSON text of a `chat.typing` event: `username` started/stopped typing.
pub fn typing_event(conversation_id: &str, username: &str, is_typing: bool) -> String {
    json!({
        "type": "chat.typing",
        "conversationId": conversation_id,
        "username": username,
        "isTyping": is_typing
    })
    .to_string()
}

/// The newest `MESSAGES_PER_CONVERSATION` messages, oldest first.
pub async fn recent_messages(state: &AppState, chat_id: &str) -> Result<Vec<MessageDoc>, ApiError> {
    let mut msgs: Vec<MessageDoc> = state
        .db
        .collection::<MessageDoc>(MESSAGES)
        .find(doc! { "conversationId": chat_id })
        .sort(doc! { "createdAtMs": -1, "_id": -1 })
        .limit(MESSAGES_PER_CONVERSATION)
        .await?
        .try_collect()
        .await?;
    msgs.reverse();
    Ok(msgs)
}

/// Build the frontend shape of one conversation for one viewer.
pub async fn view_for(
    state: &AppState,
    conv: &ConversationDoc,
    viewer: &str,
) -> Result<ChatConversationView, ApiError> {
    let now = now_ms();
    let messages = recent_messages(state, &conv.id).await?;
    let message_views = messages.iter().map(|m| message_view(m, now)).collect();

    let is_online = if conv.is_group {
        false
    } else if let Some(other) = other_participant(conv, viewer) {
        let mut redis = state.redis.clone();
        presence::is_online(&mut redis, other, now).await
    } else {
        false
    };

    Ok(conversation_view(conv, viewer, is_online, message_views, now))
}

/// GET /api/workspace/chats: the viewer's inbox, newest first.
pub async fn list_conversations(
    state: &AppState,
    viewer: &str,
) -> Result<Vec<ChatConversationView>, ApiError> {
    let convs: Vec<ConversationDoc> = state
        .db
        .collection::<ConversationDoc>(CONVERSATIONS)
        .find(doc! { "participants": viewer })
        .sort(doc! { "lastMessageAtMs": -1 })
        .limit(MAX_CONVERSATIONS)
        .await?
        .try_collect()
        .await?;

    // Load every conversation's messages at the same time, not one by one.
    try_join_all(convs.iter().map(|c| view_for(state, c, viewer))).await
}

/// Finds the conversation for a first message: reuse an existing one-to-one
/// chat between the two people, or create it under the id the client chose.
async fn create_direct_conversation(
    state: &AppState,
    me: &AuthUser,
    chat_id: &str,
    recipient: Option<&str>,
) -> Result<(), ApiError> {
    let recipient = recipient
        .map(str::trim)
        .map(|r| r.trim_start_matches("u/"))
        .filter(|r| !r.is_empty())
        .ok_or_else(|| {
            ApiError::BadRequest("recipientUsername is required to start a new conversation".into())
        })?;

    let recipient_doc = state
        .db
        .collection::<Document>("users")
        .find_one(doc! { "usernameLower": recipient.to_lowercase() })
        .await?
        .ok_or_else(|| ApiError::NotFound("Recipient not found".into()))?;
    let recipient_username = recipient_doc
        .get_str("username")
        .map_err(|_| ApiError::Internal("user document has no username".into()))?
        .to_string();

    if recipient_username == me.username {
        return Err(ApiError::BadRequest(
            "You cannot start a conversation with yourself".into(),
        ));
    }
    if !is_safe_field_name(&recipient_username) || !is_safe_field_name(&me.username) {
        return Err(ApiError::BadRequest("Invalid username".into()));
    }

    let convs = state.db.collection::<Document>(CONVERSATIONS);
    let already = convs
        .find_one(doc! {
            "isGroup": false,
            "participants": { "$all": [&me.username, &recipient_username], "$size": 2 }
        })
        .await?;
    if already.is_some() {
        return Ok(());
    }

    let now = now_ms();
    let mut unread = Document::new();
    unread.insert(me.username.clone(), 0_i64);
    unread.insert(recipient_username.clone(), 0_i64);

    let new_conv = doc! {
        "_id": chat_id,
        "name": &recipient_username,
        "isGroup": false,
        "participants": [&me.username, &recipient_username],
        "lastMessage": "",
        "lastMessageAtMs": now,
        "unreadCounts": unread,
        "createdAtMs": now,
    };
    match convs.insert_one(new_conv).await {
        Ok(_) => Ok(()),
        // Someone created this id a split second ago: that is fine, we reuse it.
        Err(e) if is_duplicate_key(&e) => Ok(()),
        Err(e) => Err(e.into()),
    }
}

pub struct Sent {
    pub conversation: ConversationDoc,
    pub message: MessageDoc,
}

/// The JSON text of a `chat.message` event (PDF section 7.3.2).
pub fn chat_message_event(conversation_id: &str, message: &MessageDoc, now_ms: i64) -> String {
    json!({
        "type": "chat.message",
        "conversationId": conversation_id,
        "message": message_view(message, now_ms),
    })
    .to_string()
}

/// Save a message, update the conversation, and push the live event to
/// every participant. Used by the REST endpoint (and later by `chat.send`).
pub async fn send_message(
    state: &AppState,
    me: &AuthUser,
    chat_id: &str,
    text: &str,
    recipient: Option<&str>,
) -> Result<Sent, ApiError> {
    let text = validate_text(text)?;
    check_send_rate(state, &me.username).await?;
    if chat_id.is_empty() || chat_id.len() > MAX_CHAT_ID_LEN {
        return Err(ApiError::BadRequest("Invalid conversation id".into()));
    }

    let convs = state.db.collection::<ConversationDoc>(CONVERSATIONS);
    let mut found = convs.find_one(doc! { "_id": chat_id }).await?;
    if found.is_none() {
        create_direct_conversation(state, me, chat_id, recipient).await?;
        // The chat may live under an older id if these two already talk.
        found = convs.find_one(doc! { "_id": chat_id }).await?;
        if found.is_none() {
            found = convs
                .find_one(doc! {
                    "isGroup": false,
                    "participants": { "$all": [&me.username, recipient.unwrap_or("").trim().trim_start_matches("u/")], "$size": 2 }
                })
                .await?;
        }
    }
    let mut conversation =
        found.ok_or_else(|| ApiError::Internal("conversation vanished after creation".into()))?;

    if !conversation.participants.iter().any(|p| p == &me.username) {
        return Err(ApiError::Forbidden(
            "You are not a participant in this conversation".into(),
        ));
    }
    let chat_id = conversation.id.clone();

    let now = now_ms();
    let message = MessageDoc {
        id: format!("msg-{}", ObjectId::new().to_hex()),
        conversation_id: chat_id.clone(),
        sender_username: me.username.clone(),
        text: text.to_string(),
        reactions: vec![],
        created_at_ms: now,
    };
    state
        .db
        .collection::<Document>(MESSAGES)
        .insert_one(doc! {
            "_id": &message.id,
            "conversationId": &chat_id,
            "senderUsername": &me.username,
            "text": text,
            "reactions": Vec::<String>::new(),
            "createdAtMs": now,
        })
        .await?;

    // One atomic update: new preview text + unread +1 for everybody else.
    let mut inc = Document::new();
    for p in conversation
        .participants
        .iter()
        .filter(|p| **p != me.username && is_safe_field_name(p))
    {
        inc.insert(format!("unreadCounts.{p}"), 1_i64);
    }
    let mut update = doc! { "$set": { "lastMessage": text, "lastMessageAtMs": now } };
    if !inc.is_empty() {
        update.insert("$inc", inc);
    }
    state
        .db
        .collection::<Document>(CONVERSATIONS)
        .update_one(doc! { "_id": &chat_id }, update)
        .await?;

    conversation.last_message = Some(text.to_string());
    conversation.last_message_at_ms = now;
    for p in conversation.participants.iter().filter(|p| **p != me.username) {
        *conversation.unread_counts.entry(p.clone()).or_insert(0) += 1;
    }

    // Live delivery. The message is already saved, so a Redis hiccup here
    // is logged but does not fail the request.
    let payload = chat_message_event(&chat_id, &message, now);
    publish_to(state, &conversation.participants, &payload).await;

    Ok(Sent {
        conversation,
        message,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn text_validation() {
        assert_eq!(validate_text("  hi  ").unwrap(), "hi");
        assert!(validate_text("   ").is_err());
        assert!(validate_text(&"x".repeat(MAX_TEXT_CHARS)).is_ok());
        assert!(validate_text(&"x".repeat(MAX_TEXT_CHARS + 1)).is_err());
    }

    #[test]
    fn field_name_safety() {
        assert!(is_safe_field_name("pine_wanderer"));
        assert!(is_safe_field_name("a-b"));
        assert!(!is_safe_field_name("a.b"));
        assert!(!is_safe_field_name("$where"));
        assert!(!is_safe_field_name(""));
    }

    #[test]
    fn event_shapes_match_the_pdf() {
        let read: serde_json::Value =
            serde_json::from_str(&read_receipt_event("chat-1", "kernel_hacker")).unwrap();
        assert_eq!(read["type"], "chat.read_receipt");
        assert_eq!(read["conversationId"], "chat-1");
        assert_eq!(read["username"], "kernel_hacker");

        let typing: serde_json::Value =
            serde_json::from_str(&typing_event("chat-1", "kernel_hacker", true)).unwrap();
        assert_eq!(typing["type"], "chat.typing");
        assert_eq!(typing["isTyping"], true);
    }

    #[test]
    fn channel_name_matches_the_pdf() {
        assert_eq!(channel_for("kernel_hacker"), "chat:user:kernel_hacker");
    }
}