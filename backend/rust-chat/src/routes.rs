//! The HTTP side: turns requests into calls to `chats.rs` and wraps every
//! answer in the `{ "data": ... }` / `{ "error": ... }` envelope.

use crate::auth;
use crate::chats;
use crate::error::ApiError;
use crate::state::AppState;
use crate::ws;
use axum::{
    body::Bytes,
    extract::{Path, State},
    http::{HeaderMap, StatusCode},
    routing::{get, post},
    Json, Router,
};
use serde::Deserialize;
use serde_json::{json, Value};

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/api/workspace/chats", get(list_chats))
        .route("/api/workspace/chats/health", get(health))
        .route("/api/workspace/chats/:chat_id/messages", post(post_message))
        .route("/ws/chat", get(ws::ws_handler))
}

async fn health() -> Json<Value> {
    Json(json!({ "data": { "service": "rust-chat", "status": "ok" } }))
}

/// GET /api/workspace/chats. Logged-out visitors get an empty list, not an
/// error (PDF section 7.2).
async fn list_chats(
    State(state): State<AppState>,
    headers: HeaderMap,
) -> Result<Json<Value>, ApiError> {
    let Some(user) = auth::authenticate(&state, &headers).await? else {
        return Ok(Json(json!({ "data": [] })));
    };
    let conversations = chats::list_conversations(&state, &user.username).await?;
    Ok(Json(json!({ "data": conversations })))
}

#[derive(Debug, Deserialize)]
struct SendBody {
    text: String,
    #[serde(default, rename = "recipientUsername")]
    recipient_username: Option<String>,
}

/// POST /api/workspace/chats/:chatId/messages
async fn post_message(
    State(state): State<AppState>,
    headers: HeaderMap,
    Path(chat_id): Path<String>,
    body: Bytes,
) -> Result<(StatusCode, Json<Value>), ApiError> {
    let user = auth::require_auth(&state, &headers).await?;

    // We parse the body ourselves so a bad body gets our JSON error
    // envelope instead of axum's default plain-text error.
    let body: SendBody = serde_json::from_slice(&body)
        .map_err(|_| ApiError::BadRequest("Request body must be JSON with a text field".into()))?;

    let sent = chats::send_message(
        &state,
        &user,
        &chat_id,
        &body.text,
        body.recipient_username.as_deref(),
    )
    .await?;

    let view = chats::view_for(&state, &sent.conversation, &user.username).await?;
    Ok((StatusCode::CREATED, Json(json!({ "data": view }))))
}