use axum::{
    http::StatusCode,
    response::{IntoResponse, Response},
    Json,
};
use serde_json::json;

/// Every way a request can fail. Each one becomes the JSON envelope
/// `{ "error": "..." }` with the right HTTP status (PDF section 6.2).
/// On the WebSocket the same message is sent as an `error` frame.
#[derive(Debug)]
pub enum ApiError {
    /// 400 - the request itself is wrong (missing text, bad JSON...).
    BadRequest(String),
    /// 401 - not logged in, or the session is invalid / revoked.
    Unauthorized,
    /// 403 - logged in, but not allowed to touch this conversation.
    Forbidden(String),
    /// 404 - something referenced by the request does not exist.
    NotFound(String),
    /// 429 - the user is sending too fast.
    TooManyRequests(String),
    /// 500 - something broke on our side (Redis/MongoDB down, etc.).
    Internal(String),
}

impl ApiError {
    pub fn status(&self) -> StatusCode {
        match self {
            Self::BadRequest(_) => StatusCode::BAD_REQUEST,
            Self::Unauthorized => StatusCode::UNAUTHORIZED,
            Self::Forbidden(_) => StatusCode::FORBIDDEN,
            Self::NotFound(_) => StatusCode::NOT_FOUND,
            Self::TooManyRequests(_) => StatusCode::TOO_MANY_REQUESTS,
            Self::Internal(_) => StatusCode::INTERNAL_SERVER_ERROR,
        }
    }

    /// The text that is safe to show to the client. For internal errors
    /// the real detail goes to our logs only.
    pub fn public_message(&self) -> String {
        match self {
            Self::BadRequest(msg)
            | Self::Forbidden(msg)
            | Self::NotFound(msg)
            | Self::TooManyRequests(msg) => msg.clone(),
            Self::Unauthorized => "Authentication required".to_string(),
            Self::Internal(detail) => {
                tracing::error!("internal error: {detail}");
                "Internal server error".to_string()
            }
        }
    }
}

impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        let status = self.status();
        let message = self.public_message();
        (status, Json(json!({ "error": message }))).into_response()
    }
}

// These two `From` impls let us write `something_db().await?` and have a
// MongoDB / Redis failure turn into a 500 automatically.
impl From<mongodb::error::Error> for ApiError {
    fn from(e: mongodb::error::Error) -> Self {
        Self::Internal(format!("mongodb: {e}"))
    }
}

impl From<redis::RedisError> for ApiError {
    fn from(e: redis::RedisError) -> Self {
        Self::Internal(format!("redis: {e}"))
    }
}