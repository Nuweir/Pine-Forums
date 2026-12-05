use redis::aio::MultiplexedConnection;
use std::env;
use std::collections::HashMap;
use std::error::Error;
use std::sync::{Arc, Mutex};

/// Settings read from environment variables (set in docker-compose.yml).
#[derive(Clone)]
pub struct AppConfig {
    pub mongodb_uri: String,
    pub mongodb_db: String,
    pub redis_url: String,
    pub app_secret: String,
    pub port: u16,
    /// Extra browser origins allowed to open the WebSocket (comma separated
    /// in `WS_ALLOWED_ORIGINS`). The site's own host is always allowed.
    pub ws_allowed_origins: Vec<String>,
    /// How often each WebSocket refreshes presence and re-checks the session.
    pub ws_heartbeat_secs: u64,
}

impl AppConfig {
    pub fn from_env() -> Self {
        let port = env::var("PORT")
            .ok()
            .and_then(|v| v.parse::<u16>().ok())
            .unwrap_or(4000);

        Self {
            mongodb_uri: env::var("MONGODB_URI")
                .unwrap_or_else(|_| "mongodb://mongo:27017/?replicaSet=rs0".to_string()),
            mongodb_db: env::var("MONGODB_DB").unwrap_or_else(|_| "pine_forums".to_string()),
            redis_url: env::var("REDIS_URL").unwrap_or_else(|_| "redis://redis:6379".to_string()),
            app_secret: env::var("APP_SECRET").unwrap_or_default(),
            port,
            ws_allowed_origins: env::var("WS_ALLOWED_ORIGINS")
                .unwrap_or_default()
                .split(',')
                .map(|o| o.trim().trim_end_matches('/').to_string())
                .filter(|o| !o.is_empty())
                .collect(),
            ws_heartbeat_secs: env::var("WS_HEARTBEAT_SECS")
                .ok()
                .and_then(|v| v.parse::<u64>().ok())
                .filter(|v| *v > 0)
                .unwrap_or(30),
        }
    }
}

/// Counts open WebSocket connections per user, so closing one browser tab
/// does not mark the user offline while another tab is still open.
/// (It lives in this process's memory: fine for the single `rust-chat`
/// container in the PDF's topology.)
#[derive(Default)]
pub struct ConnectionCounter {
    counts: Mutex<HashMap<String, usize>>,
}

impl ConnectionCounter {
    /// Returns true if this is the user's first open connection.
    pub fn register(&self, username: &str) -> bool {
        let mut counts = self.counts.lock().unwrap_or_else(|e| e.into_inner());
        let n = counts.entry(username.to_string()).or_insert(0);
        *n += 1;
        *n == 1
    }

    /// Returns true if that was the user's last open connection.
    pub fn unregister(&self, username: &str) -> bool {
        let mut counts = self.counts.lock().unwrap_or_else(|e| e.into_inner());
        match counts.get_mut(username) {
            Some(n) if *n > 1 => {
                *n -= 1;
                false
            }
            Some(_) => {
                counts.remove(username);
                true
            }
            None => false,
        }
    }
}

/// Everything a request handler needs. Axum clones this for every request,
/// so each field is cheap to clone (a handle, not a whole connection).
#[derive(Clone)]
pub struct AppState {
    pub config: Arc<AppConfig>,
    /// Used later to open dedicated Pub/Sub connections (one per WebSocket).
    pub redis_client: redis::Client,
    /// Shared connection for normal Redis commands (GET, ZADD, PUBLISH...).
    pub redis: MultiplexedConnection,
    pub db: mongodb::Database,
    pub connections: Arc<ConnectionCounter>,
}

impl AppState {
    pub async fn connect(config: AppConfig) -> Result<Self, Box<dyn Error>> {
        let redis_client = redis::Client::open(config.redis_url.as_str())?;
        let redis = redis_client.get_multiplexed_async_connection().await?;

        // The MongoDB driver connects lazily: this line succeeds even if
        // Mongo is down, and errors show up on the first real query.
        let mongo = mongodb::Client::with_uri_str(&config.mongodb_uri).await?;
        let db = mongo.database(&config.mongodb_db);

        Ok(Self {
            config: Arc::new(config),
            redis_client,
            redis,
            db,
            connections: Arc::new(ConnectionCounter::default()),
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn two_tabs_only_go_offline_when_both_close() {
        let c = ConnectionCounter::default();
        assert!(c.register("joe")); // first tab -> newly online
        assert!(!c.register("joe")); // second tab -> already online
        assert!(!c.unregister("joe")); // one tab closed -> still online
        assert!(c.unregister("joe")); // last tab closed -> offline
        assert!(!c.unregister("joe")); // nothing left to close
        assert!(c.register("joe")); // can come back online again
    }
}