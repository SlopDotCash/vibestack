use std::collections::BTreeMap;
use std::net::SocketAddr;
use std::sync::Arc;

use axum::extract::State;
use axum::http::{HeaderMap, StatusCode};
use axum::routing::{delete, get, post};
use axum::{Json, Router};
use examples_rust_game_gen::_emulate::NAMESPACE_HEADER;
use serde::{Deserialize, Serialize};
use tokio::net::TcpListener;
use tokio::sync::Mutex;

use crate::error::AppError;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ScoreSubmission {
    pub score: i64,
    pub gold: i64,
    pub turns: i64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LeaderboardEntry {
    pub id: u64,
    pub score: i64,
    pub gold: i64,
    pub turns: i64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ScoreReceipt {
    pub accepted: bool,
    pub id: u64,
    pub rank: usize,
    pub total_entries: usize,
}

#[derive(Debug, Default)]
struct NamespaceStore {
    next_id: u64,
    entries: Vec<LeaderboardEntry>,
}

#[derive(Clone, Default)]
pub struct LeaderboardEmulatorState {
    namespaces: Arc<Mutex<BTreeMap<String, NamespaceStore>>>,
}

impl LeaderboardEmulatorState {
    pub fn new() -> Self {
        Self::default()
    }
}

fn extract_namespace(headers: &HeaderMap) -> String {
    headers
        .get(NAMESPACE_HEADER)
        .and_then(|v| v.to_str().ok())
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map_or_else(|| String::from("default"), String::from)
}

fn has_valid_bearer_token(headers: &HeaderMap) -> bool {
    headers
        .get(axum::http::header::AUTHORIZATION)
        .and_then(|v| v.to_str().ok())
        .and_then(|raw| raw.strip_prefix("Bearer "))
        .is_some_and(|tok| !tok.trim().is_empty())
}

async fn post_score(
    State(state): State<LeaderboardEmulatorState>,
    headers: HeaderMap,
    Json(payload): Json<ScoreSubmission>,
) -> Result<(StatusCode, Json<ScoreReceipt>), StatusCode> {
    if !has_valid_bearer_token(&headers) {
        return Err(StatusCode::UNAUTHORIZED);
    }
    if payload.score < 0 || payload.gold < 0 || payload.turns < 0 {
        return Err(StatusCode::BAD_REQUEST);
    }
    let ns = extract_namespace(&headers);
    let mut map = state.namespaces.lock().await;
    let bucket = map.entry(ns).or_default();
    bucket.next_id += 1;
    let id = bucket.next_id;
    bucket.entries.push(LeaderboardEntry {
        id,
        score: payload.score,
        gold: payload.gold,
        turns: payload.turns,
    });
    bucket
        .entries
        .sort_by(|a, b| b.score.cmp(&a.score).then_with(|| a.turns.cmp(&b.turns)));
    let rank = bucket
        .entries
        .iter()
        .position(|e| e.id == id)
        .map_or(bucket.entries.len(), |idx| idx + 1);
    let total_entries = bucket.entries.len();
    Ok((
        StatusCode::CREATED,
        Json(ScoreReceipt {
            accepted: true,
            id,
            rank,
            total_entries,
        }),
    ))
}

async fn list_scores(
    State(state): State<LeaderboardEmulatorState>,
    headers: HeaderMap,
) -> Json<Vec<LeaderboardEntry>> {
    let ns = extract_namespace(&headers);
    let map = state.namespaces.lock().await;
    let entries = map.get(&ns).map(|b| b.entries.clone()).unwrap_or_default();
    Json(entries)
}

async fn clear_scores(
    State(state): State<LeaderboardEmulatorState>,
    headers: HeaderMap,
) -> StatusCode {
    let ns = extract_namespace(&headers);
    let mut map = state.namespaces.lock().await;
    map.remove(&ns);
    StatusCode::NO_CONTENT
}

pub fn emulator_router(state: LeaderboardEmulatorState) -> Router {
    Router::new()
        .route("/v1/scores", post(post_score))
        .route("/v1/scores", get(list_scores))
        .route("/v1/scores", delete(clear_scores))
        .with_state(state)
}

pub struct RunningLeaderboardEmulator {
    pub addr: SocketAddr,
    pub base_url: String,
    shutdown: Option<tokio::sync::oneshot::Sender<()>>,
}

impl RunningLeaderboardEmulator {
    pub fn stop(mut self) {
        if let Some(tx) = self.shutdown.take() {
            let _ = tx.send(());
        }
    }
}

pub async fn spawn_loopback() -> Result<RunningLeaderboardEmulator, AppError> {
    let listener = TcpListener::bind("127.0.0.1:0").await?;
    let addr = listener.local_addr()?;
    let base_url = format!("http://{addr}");
    let app = emulator_router(LeaderboardEmulatorState::new());
    let (tx, rx) = tokio::sync::oneshot::channel();
    tokio::spawn(async move {
        let _ = axum::serve(listener, app)
            .with_graceful_shutdown(async {
                let _ = rx.await;
            })
            .await;
    });
    Ok(RunningLeaderboardEmulator {
        addr,
        base_url,
        shutdown: Some(tx),
    })
}

pub async fn serve_emulator(port: u16) -> Result<(), AppError> {
    let listener = TcpListener::bind(("127.0.0.1", port)).await?;
    let addr = listener.local_addr()?;
    tracing::info!(%addr, "vaultbound leaderboard emulator listening");
    axum::serve(listener, emulator_router(LeaderboardEmulatorState::new())).await?;
    Ok(())
}
