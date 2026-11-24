mod auth;

use axum::{routing::get, Json, Router};
use serde_json::{json, Value};
use std::env;
use std::net::SocketAddr;
use tracing_subscriber::EnvFilter;

#[allow(dead_code)]
#[derive(Clone)]
struct AppConfig {
    mongodb_uri: String,
    mongodb_db: String,
    redis_url: String,
    app_secret: String,
    port: u16,
}

impl AppConfig {
    fn from_env() -> Self {
        let port = env::var("PORT")
            .ok()
            .and_then(|v| v.parse::<u16>().ok())
            .unwrap_or(4000);

        Self {
            mongodb_uri: env::var("MONGODB_URI")
                .unwrap_or_else(|_| "mongodb://mongo:27017/?replicaSet=rs0".to_string()),
            mongodb_db: env::var("MONGODB_DB").unwrap_or_else(|_| "pine_forums".to_string()),
            redis_url: env::var("REDIS_URL")
                .unwrap_or_else(|_| "redis://redis:6379".to_string()),
            app_secret: env::var("APP_SECRET").unwrap_or_default(),
            port,
        }
    }
}

async fn health() -> Json<Value> {
    Json(json!({
        "data": {
            "service": "rust-chat",
            "status": "ok"
        }
    }))
}

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(
            EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new("info")),
        )
        .init();

    let config = AppConfig::from_env();
    let addr = SocketAddr::from(([0, 0, 0, 0], config.port));

    let app = Router::new().route("/api/workspace/chats/health", get(health));

    tracing::info!(
        "rust-chat listening on {} (db={}, redis={})",
        addr,
        config.mongodb_db,
        config.redis_url
    );

    let listener = tokio::net::TcpListener::bind(addr)
        .await
        .expect("failed to bind TCP listener");
    axum::serve(listener, app)
        .await
        .expect("axum server error");
}
