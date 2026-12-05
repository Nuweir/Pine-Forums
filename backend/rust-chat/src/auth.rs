use axum::http::{header, HeaderMap};
use base64::engine::general_purpose::URL_SAFE_NO_PAD;
use base64::Engine;
use hmac::{Hmac, Mac};
use redis::AsyncCommands;
use serde::{Deserialize, Serialize};
use sha2::Sha256;
use std::fmt;
use std::time::{SystemTime, UNIX_EPOCH};

use crate::error::ApiError;
use crate::state::AppState;

pub const COOKIE_NAME: &str = "pine_session";

type HmacSha256 = Hmac<Sha256>;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct SessionClaims {
    pub sid: String,
    pub sub: String,
    pub usr: String,
    pub exp: u64,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum AuthError {
    MalformedToken,
    InvalidSignature,
    InvalidPayload,
    Expired,
}

impl fmt::Display for AuthError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::MalformedToken => write!(f, "Malformed session token"),
            Self::InvalidSignature => write!(f, "Invalid session signature"),
            Self::InvalidPayload => write!(f, "Invalid session payload"),
            Self::Expired => write!(f, "Session token expired"),
        }
    }
}

impl std::error::Error for AuthError {}

pub fn extract_cookie(cookie_header: &str, name: &str) -> Option<String> {
    for part in cookie_header.split(';') {
        let trimmed = part.trim();
        if trimmed.is_empty() {
            continue;
        }
        if let Some((k, v)) = trimmed.split_once('=') {
            if k.trim() == name {
                let val = v.trim();
                if !val.is_empty() {
                    return Some(val.to_string());
                }
            }
        }
    }
    None
}

pub fn verify_session_token(
    token: &str,
    secret: &str,
    now_secs: u64,
) -> Result<SessionClaims, AuthError> {
    let (payload_b64, sig_b64) = token.split_once('.').ok_or(AuthError::MalformedToken)?;
    if payload_b64.is_empty() || sig_b64.is_empty() || sig_b64.contains('.') {
        return Err(AuthError::MalformedToken);
    }

    let sig_bytes = URL_SAFE_NO_PAD
        .decode(sig_b64)
        .map_err(|_| AuthError::MalformedToken)?;

    let mut mac =
        HmacSha256::new_from_slice(secret.as_bytes()).map_err(|_| AuthError::InvalidSignature)?;
    mac.update(payload_b64.as_bytes());
    mac.verify_slice(&sig_bytes)
        .map_err(|_| AuthError::InvalidSignature)?;

    let payload_bytes = URL_SAFE_NO_PAD
        .decode(payload_b64)
        .map_err(|_| AuthError::MalformedToken)?;

    let claims: SessionClaims =
        serde_json::from_slice(&payload_bytes).map_err(|_| AuthError::InvalidPayload)?;

    if claims.sid.is_empty() || claims.sub.is_empty() || claims.usr.is_empty() {
        return Err(AuthError::InvalidPayload);
    }

    if claims.exp <= now_secs {
        return Err(AuthError::Expired);
    }

    Ok(claims)
}

/// The logged-in user, as far as the rest of the service is concerned.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct AuthUser {
    pub user_id: String,
    pub username: String,
    pub sid: String,
}

/// What PHP stores in Redis under `session:{sid}` (a JSON string).
#[derive(Debug, Deserialize)]
struct StoredSession {
    #[serde(rename = "userId")]
    user_id: Option<String>,
    username: Option<String>,
}

pub fn session_key(sid: &str) -> String {
    format!("session:{sid}")
}

/// Pure logic (no Redis, easy to test): combine the verified token claims
/// with the raw JSON found in Redis. Returns None if the session is
/// missing/empty/invalid. Mirrors PHP's AuthMiddleware::authenticate.
fn resolve_user(claims: &SessionClaims, raw_session: Option<String>) -> Option<AuthUser> {
    let raw = raw_session.filter(|r| !r.is_empty())?;
    let stored: StoredSession = serde_json::from_str(&raw).ok()?;
    Some(AuthUser {
        user_id: stored.user_id.unwrap_or_else(|| claims.sub.clone()),
        username: stored.username.unwrap_or_else(|| claims.usr.clone()),
        sid: claims.sid.clone(),
    })
}

fn now_secs() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

/// Works out who is calling. `Ok(None)` means "not logged in" (no cookie,
/// bad signature, expired, or logged out). `Err` means *we* failed (Redis).
pub async fn authenticate(
    state: &AppState,
    headers: &HeaderMap,
) -> Result<Option<AuthUser>, ApiError> {
    let Some(cookie_header) = headers.get(header::COOKIE).and_then(|v| v.to_str().ok()) else {
        return Ok(None);
    };
    let Some(token) = extract_cookie(cookie_header, COOKIE_NAME) else {
        return Ok(None);
    };
    let Ok(claims) = verify_session_token(&token, &state.config.app_secret, now_secs()) else {
        return Ok(None);
    };

    // Revocation check: logout deletes this key, which kills the session.
    let mut redis = state.redis.clone();
    let raw: Option<String> = redis
        .get(session_key(&claims.sid))
        .await
        .map_err(|e| ApiError::Internal(format!("redis GET session failed: {e}")))?;

    Ok(resolve_user(&claims, raw))
}

/// Like `authenticate`, but "not logged in" becomes a 401 error.
pub async fn require_auth(state: &AppState, headers: &HeaderMap) -> Result<AuthUser, ApiError> {
    authenticate(state, headers)
        .await?
        .ok_or(ApiError::Unauthorized)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn mint_test_token(claims: &SessionClaims, secret: &str) -> String {
        let payload_json = serde_json::to_vec(claims).expect("serialize claims");
        let payload_b64 = URL_SAFE_NO_PAD.encode(payload_json);
        let mut mac = HmacSha256::new_from_slice(secret.as_bytes()).expect("hmac key");
        mac.update(payload_b64.as_bytes());
        let sig_b64 = URL_SAFE_NO_PAD.encode(mac.finalize().into_bytes());
        format!("{payload_b64}.{sig_b64}")
    }

    #[test]
    fn valid_token_verification() {
        let secret = "super-secret-test-key";
        let claims = SessionClaims {
            sid: "550e8400-e29b-41d4-a716-446655440000".to_string(),
            sub: "user-123".to_string(),
            usr: "pine_wanderer".to_string(),
            exp: 2_000_000_000,
        };
        let token = mint_test_token(&claims, secret);

        let verified = verify_session_token(&token, secret, 1_700_000_000).expect("valid token");
        assert_eq!(verified, claims);
    }

    #[test]
    fn tampered_signature_rejection() {
        let secret = "super-secret-test-key";
        let claims = SessionClaims {
            sid: "sid-1".to_string(),
            sub: "user-1".to_string(),
            usr: "alice".to_string(),
            exp: 2_000_000_000,
        };
        let token = mint_test_token(&claims, secret);
        let (payload_b64, sig_b64) = token.split_once('.').unwrap();
        let mut tampered_sig = sig_b64.as_bytes().to_vec();
        tampered_sig[0] = if tampered_sig[0] == b'A' { b'B' } else { b'A' };
        let tampered_token = format!(
            "{payload_b64}.{}",
            String::from_utf8(tampered_sig).unwrap()
        );

        let err = verify_session_token(&tampered_token, secret, 1_700_000_000).unwrap_err();
        assert_eq!(err, AuthError::InvalidSignature);

        let wrong_secret_err =
            verify_session_token(&token, "wrong-secret", 1_700_000_000).unwrap_err();
        assert_eq!(wrong_secret_err, AuthError::InvalidSignature);
    }

    #[test]
    fn expired_token_rejection() {
        let secret = "super-secret-test-key";
        let claims = SessionClaims {
            sid: "sid-expired".to_string(),
            sub: "user-2".to_string(),
            usr: "bob".to_string(),
            exp: 1_700_000_000,
        };
        let token = mint_test_token(&claims, secret);

        let err_at_boundary =
            verify_session_token(&token, secret, 1_700_000_000).unwrap_err();
        assert_eq!(err_at_boundary, AuthError::Expired);

        let err_after = verify_session_token(&token, secret, 1_700_000_100).unwrap_err();
        assert_eq!(err_after, AuthError::Expired);
    }

    #[test]
    fn malformed_token_rejection() {
        let secret = "super-secret-test-key";

        assert_eq!(
            verify_session_token("", secret, 1_700_000_000).unwrap_err(),
            AuthError::MalformedToken
        );
        assert_eq!(
            verify_session_token("no-dot-here", secret, 1_700_000_000).unwrap_err(),
            AuthError::MalformedToken
        );
        assert_eq!(
            verify_session_token("a.b.c", secret, 1_700_000_000).unwrap_err(),
            AuthError::MalformedToken
        );
        assert_eq!(
            verify_session_token(".sig", secret, 1_700_000_000).unwrap_err(),
            AuthError::MalformedToken
        );
        assert_eq!(
            verify_session_token("payload.", secret, 1_700_000_000).unwrap_err(),
            AuthError::MalformedToken
        );
        assert_eq!(
            verify_session_token("!!!.???", secret, 1_700_000_000).unwrap_err(),
            AuthError::MalformedToken
        );
    }

    #[test]
    fn extract_cookie_from_multi_cookie_header() {
        let header = "theme=dark; pine_session=abc123.xyz789; csrftoken=deadbeef";
        assert_eq!(
            extract_cookie(header, "pine_session"),
            Some("abc123.xyz789".to_string())
        );
        assert_eq!(extract_cookie(header, "theme"), Some("dark".to_string()));
        assert_eq!(
            extract_cookie(header, "csrftoken"),
            Some("deadbeef".to_string())
        );
        assert_eq!(extract_cookie(header, "missing"), None);
        assert_eq!(extract_cookie("", "pine_session"), None);
    }

    #[test]
    fn resolve_user_uses_redis_values_and_falls_back_to_claims() {
        let claims = SessionClaims {
            sid: "sid-1".into(),
            sub: "u-claims".into(),
            usr: "claims_name".into(),
            exp: 2_000_000_000,
        };

        let full = r#"{"userId":"u-redis","username":"redis_name","issuedAt":1}"#;
        let user = resolve_user(&claims, Some(full.to_string())).unwrap();
        assert_eq!(user.user_id, "u-redis");
        assert_eq!(user.username, "redis_name");
        assert_eq!(user.sid, "sid-1");

        let partial = r#"{"issuedAt":1}"#;
        let user = resolve_user(&claims, Some(partial.to_string())).unwrap();
        assert_eq!(user.user_id, "u-claims");
        assert_eq!(user.username, "claims_name");
    }

    #[test]
    fn resolve_user_rejects_missing_or_broken_sessions() {
        let claims = SessionClaims {
            sid: "sid-2".into(),
            sub: "u".into(),
            usr: "n".into(),
            exp: 2_000_000_000,
        };
        assert_eq!(resolve_user(&claims, None), None);
        assert_eq!(resolve_user(&claims, Some(String::new())), None);
        assert_eq!(resolve_user(&claims, Some("not json".into())), None);
    }
}