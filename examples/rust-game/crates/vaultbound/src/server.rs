use std::io::Write;
use std::sync::Arc;

use axum::extract::ws::{Message, WebSocket, WebSocketUpgrade};
use axum::extract::State;
use axum::http::HeaderMap;
use axum::response::{Html, IntoResponse};
use axum::routing::{get, post};
use axum::{Json, Router};
use examples_rust_game_gen::game::{GameState, SecretLeaderboardToken};
use examples_rust_game_gen::game_kinds::{
    ATTACK_ROUTE, EndpointRouter, MOVE_ROUTE, PICKUP_ROUTE, POTION_ROUTE, READ_GAME_ROUTE,
    RESET_ROUTE, SUBMIT_SCORE_ROUTE, UNLOCK_ROUTE,
};
use examples_rust_game_gen::grid::Dir;
use serde::{Deserialize, Serialize};
use tokio::net::TcpListener;
use tower_http::cors::CorsLayer;
use tower_http::trace::TraceLayer;

use crate::auth::authenticate_headers;
use crate::engine::VaultboundEngine;
use crate::error::AppError;
use crate::leaderboard_emulate::ScoreReceipt;

const INDEX_HTML: &str = include_str!("../assets/index.html");

#[derive(Clone)]
pub struct AppState {
    pub engine: Arc<VaultboundEngine>,
}

#[derive(Debug, Serialize)]
pub struct StateResponse {
    pub state: GameState,
    pub log: Vec<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub receipt: Option<ScoreReceipt>,
}

#[derive(Debug, Deserialize)]
pub struct DirBody {
    pub dir: Dir,
}

#[derive(Debug, Deserialize)]
pub struct SubmitScoreBody {
    pub token: SecretLeaderboardToken,
}

async fn index_html() -> Html<&'static str> {
    Html(INDEX_HTML)
}

async fn read_game(
    State(app): State<AppState>,
    headers: HeaderMap,
) -> Result<Json<StateResponse>, AppError> {
    let _principal = authenticate_headers(&headers)?;
    let state = app.engine.state().await?;
    let log = app.engine.log_entries().await;
    let receipt = app.engine.last_receipt().await;
    Ok(Json(StateResponse {
        state,
        log,
        receipt,
    }))
}

async fn post_move(
    State(app): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<DirBody>,
) -> Result<Json<StateResponse>, AppError> {
    let principal = authenticate_headers(&headers)?;
    let player = principal.as_player()?;
    let state = app.engine.move_player(player, body.dir).await?;
    let log = app.engine.log_entries().await;
    Ok(Json(StateResponse {
        state,
        log,
        receipt: None,
    }))
}

async fn post_attack(
    State(app): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<DirBody>,
) -> Result<Json<StateResponse>, AppError> {
    let principal = authenticate_headers(&headers)?;
    let player = principal.as_player()?;
    let state = app.engine.attack(player, body.dir).await?;
    let log = app.engine.log_entries().await;
    Ok(Json(StateResponse {
        state,
        log,
        receipt: None,
    }))
}

async fn post_pickup(
    State(app): State<AppState>,
    headers: HeaderMap,
) -> Result<Json<StateResponse>, AppError> {
    let principal = authenticate_headers(&headers)?;
    let player = principal.as_player()?;
    let state = app.engine.pickup(player).await?;
    let log = app.engine.log_entries().await;
    Ok(Json(StateResponse {
        state,
        log,
        receipt: None,
    }))
}

async fn post_potion(
    State(app): State<AppState>,
    headers: HeaderMap,
) -> Result<Json<StateResponse>, AppError> {
    let principal = authenticate_headers(&headers)?;
    let player = principal.as_player()?;
    let state = app.engine.use_potion(player).await?;
    let log = app.engine.log_entries().await;
    Ok(Json(StateResponse {
        state,
        log,
        receipt: None,
    }))
}

async fn post_unlock(
    State(app): State<AppState>,
    headers: HeaderMap,
) -> Result<Json<StateResponse>, AppError> {
    let principal = authenticate_headers(&headers)?;
    let player = principal.as_player()?;
    let state = app.engine.unlock_vault(player).await?;
    let log = app.engine.log_entries().await;
    Ok(Json(StateResponse {
        state,
        log,
        receipt: None,
    }))
}

async fn post_submit_score(
    State(app): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<SubmitScoreBody>,
) -> Result<Json<StateResponse>, AppError> {
    let principal = authenticate_headers(&headers)?;
    let player = principal.as_player()?;
    let (state, receipt) = app.engine.submit_score(player, body.token).await?;
    let log = app.engine.log_entries().await;
    Ok(Json(StateResponse {
        state,
        log,
        receipt,
    }))
}

async fn post_reset(
    State(app): State<AppState>,
    headers: HeaderMap,
) -> Result<Json<StateResponse>, AppError> {
    let principal = authenticate_headers(&headers)?;
    let admin = principal.as_admin()?;
    let state = app.engine.reset_game(admin).await?;
    let log = app.engine.log_entries().await;
    Ok(Json(StateResponse {
        state,
        log,
        receipt: None,
    }))
}

async fn ws_handler(
    ws: WebSocketUpgrade,
    State(app): State<AppState>,
) -> impl IntoResponse {
    ws.on_upgrade(move |socket| handle_ws(socket, app))
}

async fn handle_ws(mut socket: WebSocket, app: AppState) {
    let mut rx = app.engine.subscribe();
    if let Ok(initial) = app.engine.state().await {
        let log = app.engine.log_entries().await;
        let payload = StateResponse {
            state: initial,
            log,
            receipt: app.engine.last_receipt().await,
        };
        if let Ok(text) = serde_json::to_string(&payload)
            && socket.send(Message::Text(text.into())).await.is_err()
        {
            return;
        }
    }

    loop {
        tokio::select! {
            recv_state = rx.recv() => {
                match recv_state {
                    Ok(state) => {
                        let log = app.engine.log_entries().await;
                        let payload = StateResponse {
                            state,
                            log,
                            receipt: app.engine.last_receipt().await,
                        };
                        if let Ok(text) = serde_json::to_string(&payload)
                            && socket.send(Message::Text(text.into())).await.is_err()
                        {
                            break;
                        }
                    }
                    Err(tokio::sync::broadcast::error::RecvError::Lagged(_)) => continue,
                    Err(tokio::sync::broadcast::error::RecvError::Closed) => break,
                }
            }
            incoming = socket.recv() => {
                match incoming {
                    Some(Ok(Message::Close(_))) | None => break,
                    Some(Ok(Message::Ping(bytes))) => {
                        if socket.send(Message::Pong(bytes)).await.is_err() {
                            break;
                        }
                    }
                    Some(Ok(_)) => {}
                    Some(Err(_)) => break,
                }
            }
        }
    }
}

pub fn build_router(engine: Arc<VaultboundEngine>) -> Result<Router, AppError> {
    let api_router = EndpointRouter::<AppState>::new()
        .route(READ_GAME_ROUTE, get(read_game))
        .route(MOVE_ROUTE, post(post_move))
        .route(ATTACK_ROUTE, post(post_attack))
        .route(PICKUP_ROUTE, post(post_pickup))
        .route(POTION_ROUTE, post(post_potion))
        .route(UNLOCK_ROUTE, post(post_unlock))
        .route(SUBMIT_SCORE_ROUTE, post(post_submit_score))
        .route(RESET_ROUTE, post(post_reset))
        .finish()
        .map_err(AppError::RouteSetup)?;

    Ok(api_router
        .route("/", get(index_html))
        .route("/ws", get(ws_handler))
        .with_state(AppState { engine })
        .layer(CorsLayer::permissive())
        .layer(TraceLayer::new_for_http()))
}

pub async fn serve(port: u16, engine: Arc<VaultboundEngine>) -> Result<(), AppError> {
    let app = build_router(engine)?;
    let listener = TcpListener::bind(("127.0.0.1", port)).await?;
    let addr = listener.local_addr()?;
    let mut stdout = std::io::stdout();
    writeln!(stdout, "Local: http://127.0.0.1:{}", addr.port())?;
    stdout.flush()?;
    axum::serve(listener, app).await?;
    Ok(())
}
