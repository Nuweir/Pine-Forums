//! "Who is online?" lives in the Redis sorted set `presence:online`:
//! member = username, score = time of the last heartbeat in milliseconds
//! (PDF section 3.4). Someone is online if their last heartbeat is
//! less than 90 seconds old.

use crate::chats;
use crate::models::{ConversationDoc, CONVERSATIONS};
use crate::state::AppState;
use bson::doc;
use futures_util::TryStreamExt;
use redis::{aio::MultiplexedConnection, AsyncCommands};
use serde_json::json;
use std::collections::BTreeSet;

pub const PRESENCE_KEY: &str = "presence:online";
pub const ONLINE_WINDOW_MS: i64 = 90_000;

/// Pure check, easy to test: is this heartbeat recent enough?
pub fn is_recent(score_ms: Option<f64>, now_ms: i64) -> bool {
    match score_ms {
        Some(score) => (now_ms as f64) - score <= ONLINE_WINDOW_MS as f64,
        None => false,
    }
}

/// If Redis fails we treat the person as offline (and log it) rather than
/// failing the whole chat list because of a presence dot.
pub async fn is_online(redis: &mut MultiplexedConnection, username: &str, now_ms: i64) -> bool {
    match redis
        .zscore::<_, _, Option<f64>>(PRESENCE_KEY, username)
        .await
    {
        Ok(score) => is_recent(score, now_ms),
        Err(e) => {
            tracing::warn!("presence lookup failed: {e}");
            false
        }
    }
}

/// Record a heartbeat: "this user was alive at `now_ms`".
pub async fn touch(redis: &mut MultiplexedConnection, username: &str, now_ms: i64) {
    if let Err(e) = redis
        .zadd::<_, _, _, ()>(PRESENCE_KEY, username, now_ms)
        .await
    {
        tracing::warn!("presence ZADD failed: {e}");
    }
}

/// Remove a user from the online set (their last connection closed).
pub async fn remove(redis: &mut MultiplexedConnection, username: &str) {
    if let Err(e) = redis.zrem::<_, _, ()>(PRESENCE_KEY, username).await {
        tracing::warn!("presence ZREM failed: {e}");
    }
}

/// The JSON text of a `presence.update` event (PDF section 7.3.2).
pub fn presence_event(username: &str, is_online: bool) -> String {
    json!({ "type": "presence.update", "username": username, "isOnline": is_online }).to_string()
}

/// Tell everyone who shares a conversation with `username` that they just
/// came online / went offline.
pub async fn broadcast_update(state: &AppState, username: &str, is_online: bool) {
    let found = async {
        state
            .db
            .collection::<ConversationDoc>(CONVERSATIONS)
            .find(doc! { "participants": username })
            .projection(doc! { "participants": 1 })
            .limit(chats::MAX_CONVERSATIONS)
            .await?
            .try_collect::<Vec<ConversationDoc>>()
            .await
    }
    .await;

    let convs = match found {
        Ok(c) => c,
        Err(e) => {
            tracing::warn!("presence broadcast lookup failed: {e}");
            return;
        }
    };

    let audience: Vec<String> = convs
        .iter()
        .flat_map(|c| c.participants.iter())
        .filter(|p| p.as_str() != username)
        .cloned()
        .collect::<BTreeSet<String>>()
        .into_iter()
        .collect();

    let payload = presence_event(username, is_online);
    chats::publish_to(state, &audience, &payload).await;
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn presence_event_shape() {
        let v: serde_json::Value =
            serde_json::from_str(&presence_event("kernel_hacker", true)).unwrap();
        assert_eq!(v["type"], "presence.update");
        assert_eq!(v["username"], "kernel_hacker");
        assert_eq!(v["isOnline"], true);
    }

    #[test]
    fn heartbeat_window() {
        let now = 1_000_000;
        assert!(is_recent(Some(now as f64 - 10_000.0), now));
        assert!(is_recent(Some(now as f64 - 90_000.0), now));
        assert!(!is_recent(Some(now as f64 - 90_001.0), now));
        assert!(!is_recent(None, now));
    }
}