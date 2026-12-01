//! The shapes of our data: what MongoDB stores (`*Doc`) and what we send
//! to the frontend (`*View`). Field names match PDF section 3.2.5 and the
//! frontend's `ChatConversation` / `ChatMessage` TypeScript types.

use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::time::{SystemTime, UNIX_EPOCH};

pub const CONVERSATIONS: &str = "chat_conversations";
pub const MESSAGES: &str = "chat_messages";

/// A row of `chat_conversations`, exactly as stored.
#[derive(Debug, Clone, Deserialize)]
pub struct ConversationDoc {
    #[serde(rename = "_id")]
    pub id: String,
    #[serde(default)]
    pub name: Option<String>,
    #[serde(default, rename = "isGroup")]
    pub is_group: bool,
    #[serde(default)]
    pub participants: Vec<String>,
    #[serde(default, rename = "lastMessage")]
    pub last_message: Option<String>,
    #[serde(default, rename = "lastMessageAtMs")]
    pub last_message_at_ms: i64,
    #[serde(default, rename = "unreadCounts")]
    pub unread_counts: HashMap<String, i64>,
}

/// A row of `chat_messages`, exactly as stored.
#[derive(Debug, Clone, Deserialize)]
pub struct MessageDoc {
    #[serde(rename = "_id")]
    pub id: String,
    #[serde(rename = "conversationId")]
    pub conversation_id: String,
    #[serde(rename = "senderUsername")]
    pub sender_username: String,
    #[serde(default)]
    pub text: String,
    #[serde(default)]
    pub reactions: Vec<String>,
    #[serde(default, rename = "createdAtMs")]
    pub created_at_ms: i64,
}

/// What the frontend receives for one message.
#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct ChatMessageView {
    pub id: String,
    #[serde(rename = "senderUsername")]
    pub sender_username: String,
    pub text: String,
    pub timestamp: String,
    pub reactions: Vec<String>,
}

/// What the frontend receives for one conversation. It is built *per
/// viewer*: for a one-to-one chat, `name` is the OTHER person.
#[derive(Debug, Clone, Serialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct ChatConversationView {
    pub id: String,
    pub name: String,
    pub is_group: bool,
    pub participant_username: String,
    pub participant_initial: String,
    pub is_online: bool,
    pub unread_count: i64,
    pub last_message: String,
    pub last_time: String,
    pub messages: Vec<ChatMessageView>,
}

pub fn now_ms() -> i64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis() as i64)
        .unwrap_or(0)
}

/// "Just now", "5m ago", "3h ago", "2d ago" (used on messages).
pub fn relative_long(then_ms: i64, now_ms: i64) -> String {
    let secs = ((now_ms - then_ms).max(0)) / 1000;
    match secs {
        0..=59 => "Just now".to_string(),
        60..=3599 => format!("{}m ago", secs / 60),
        3600..=86399 => format!("{}h ago", secs / 3600),
        _ => format!("{}d ago", secs / 86400),
    }
}

/// "now", "5m", "3h", "2d" (used for the conversation list).
pub fn relative_short(then_ms: i64, now_ms: i64) -> String {
    let secs = ((now_ms - then_ms).max(0)) / 1000;
    match secs {
        0..=59 => "now".to_string(),
        60..=3599 => format!("{}m", secs / 60),
        3600..=86399 => format!("{}h", secs / 3600),
        _ => format!("{}d", secs / 86400),
    }
}

pub fn message_view(doc: &MessageDoc, now_ms: i64) -> ChatMessageView {
    ChatMessageView {
        id: doc.id.clone(),
        sender_username: doc.sender_username.clone(),
        text: doc.text.clone(),
        timestamp: relative_long(doc.created_at_ms, now_ms),
        reactions: doc.reactions.clone(),
    }
}

/// The other person in a one-to-one chat (or None if there isn't one).
pub fn other_participant<'a>(conv: &'a ConversationDoc, viewer: &str) -> Option<&'a str> {
    conv.participants
        .iter()
        .map(String::as_str)
        .find(|p| *p != viewer)
}

pub fn conversation_view(
    conv: &ConversationDoc,
    viewer: &str,
    is_online: bool,
    messages: Vec<ChatMessageView>,
    now_ms: i64,
) -> ChatConversationView {
    let stored_name = conv.name.clone().unwrap_or_default();
    let (name, participant_username) = if conv.is_group {
        (stored_name.clone(), stored_name)
    } else {
        let other = other_participant(conv, viewer)
            .map(str::to_string)
            .unwrap_or(stored_name);
        (other.clone(), other)
    };
    let participant_initial = participant_username
        .chars()
        .next()
        .map(|c| c.to_uppercase().to_string())
        .unwrap_or_else(|| "?".to_string());

    ChatConversationView {
        id: conv.id.clone(),
        name,
        is_group: conv.is_group,
        participant_username,
        participant_initial,
        is_online,
        unread_count: conv.unread_counts.get(viewer).copied().unwrap_or(0),
        last_message: conv.last_message.clone().unwrap_or_default(),
        last_time: relative_short(conv.last_message_at_ms, now_ms),
        messages,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn dm() -> ConversationDoc {
        ConversationDoc {
            id: "chat-1".into(),
            name: Some("kernel_hacker".into()),
            is_group: false,
            participants: vec!["pine_wanderer".into(), "kernel_hacker".into()],
            last_message: Some("Did you check the p99 latency numbers?".into()),
            last_message_at_ms: 1_000_000,
            unread_counts: HashMap::from([
                ("pine_wanderer".to_string(), 0),
                ("kernel_hacker".to_string(), 1),
            ]),
        }
    }

    #[test]
    fn relative_time_buckets() {
        let now = 10_000_000_000;
        assert_eq!(relative_long(now - 5_000, now), "Just now");
        assert_eq!(relative_long(now - 5 * 60_000, now), "5m ago");
        assert_eq!(relative_long(now - 3 * 3_600_000, now), "3h ago");
        assert_eq!(relative_long(now - 2 * 86_400_000, now), "2d ago");
        assert_eq!(relative_short(now - 5_000, now), "now");
        assert_eq!(relative_short(now - 10 * 60_000, now), "10m");
        // a timestamp slightly in the future never goes negative
        assert_eq!(relative_long(now + 5_000, now), "Just now");
    }

    #[test]
    fn dm_view_is_built_from_each_viewers_side() {
        let conv = dm();
        let for_a = conversation_view(&conv, "pine_wanderer", true, vec![], 1_000_000);
        assert_eq!(for_a.name, "kernel_hacker");
        assert_eq!(for_a.participant_username, "kernel_hacker");
        assert_eq!(for_a.participant_initial, "K");
        assert_eq!(for_a.unread_count, 0);
        assert!(for_a.is_online);

        let for_b = conversation_view(&conv, "kernel_hacker", false, vec![], 1_000_000);
        assert_eq!(for_b.name, "pine_wanderer");
        assert_eq!(for_b.participant_initial, "P");
        assert_eq!(for_b.unread_count, 1);
    }

    #[test]
    fn group_view_uses_the_group_name() {
        let mut conv = dm();
        conv.is_group = true;
        conv.name = Some("general".into());
        conv.participants = vec!["a".into(), "b".into(), "c".into()];
        let v = conversation_view(&conv, "a", false, vec![], 1_000_000);
        assert_eq!(v.name, "general");
        assert_eq!(v.participant_username, "general");
        assert_eq!(v.participant_initial, "G");
        assert!(v.is_group);
    }

    #[test]
    fn view_serializes_with_the_frontend_field_names() {
        let v = conversation_view(&dm(), "pine_wanderer", false, vec![], 1_000_000);
        let json = serde_json::to_value(&v).unwrap();
        for key in [
            "id",
            "name",
            "isGroup",
            "participantUsername",
            "participantInitial",
            "isOnline",
            "unreadCount",
            "lastMessage",
            "lastTime",
            "messages",
        ] {
            assert!(json.get(key).is_some(), "missing field {key}");
        }
    }
}