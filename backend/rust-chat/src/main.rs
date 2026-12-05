mod auth;
mod chats;
mod error;
mod models;
mod presence;
mod routes;
mod state;
mod ws;

use state::{AppConfig, AppState};
use std::net::SocketAddr;
use tracing_subscriber::EnvFilter;

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(
            EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new("info")),
        )
        .init();

    let config = AppConfig::from_env();
    if config.app_secret.is_empty() {
        // An empty secret would let anyone forge a valid session cookie.
        panic!("APP_SECRET is not set; refusing to start");
    }
    let addr = SocketAddr::from(([0, 0, 0, 0], config.port));
    let db_name = config.mongodb_db.clone();

    let state = AppState::connect(config)
        .await
        .expect("failed to connect to Redis / MongoDB");

    let app = routes::router().with_state(state);

    // Note: we do not log the Redis/Mongo URLs because they can contain passwords.
    tracing::info!("rust-chat listening on {addr} (db={db_name})");

    let listener = tokio::net::TcpListener::bind(addr)
        .await
        .expect("failed to bind TCP listener");
    axum::serve(listener, app)
        .await
        .expect("axum server error");
}