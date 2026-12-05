use axum::Json;
use axum::http::StatusCode;
use axum::response::{IntoResponse, Response};
use examples_rust_game_gen::game_machine::MachineError;
use serde::Serialize;

#[derive(Debug, thiserror::Error)]
pub enum AppError {
    #[error("transition rejected by game rules")]
    Rejected,
    #[error("invalid event payload")]
    NotAnEvent,
    #[error("invalid sender role")]
    NotASender,
    #[error("forbidden for role {role}: {detail}")]
    Forbidden {
        role: &'static str,
        detail: &'static str,
    },
    #[error("bad request: {0}")]
    BadRequest(String),
    #[error("leaderboard egress failed: {0}")]
    Leaderboard(String),
    #[error("router setup failed: missing spec endpoint '{0}'")]
    RouteSetup(&'static str),
    #[error("machine error: {0}")]
    Machine(String),
    #[error("i/o error: {0}")]
    Io(#[from] std::io::Error),
}

impl<E: core::fmt::Display> From<MachineError<E>> for AppError {
    fn from(err: MachineError<E>) -> Self {
        match err {
            MachineError::Rejected => Self::Rejected,
            MachineError::NotAnEvent => Self::NotAnEvent,
            MachineError::NotASender => Self::NotASender,
            MachineError::NotAdmitted => Self::Forbidden {
                role: "unknown",
                detail: "role not admitted for this action",
            },
            other => Self::Machine(other.to_string()),
        }
    }
}

#[derive(Serialize)]
struct ErrorBody {
    error: String,
    code: &'static str,
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let (status, code) = match &self {
            Self::Rejected => (StatusCode::CONFLICT, "rejected"),
            Self::NotAnEvent | Self::NotASender | Self::BadRequest(_) => {
                (StatusCode::BAD_REQUEST, "bad_request")
            }
            Self::Forbidden { .. } => (StatusCode::FORBIDDEN, "forbidden"),
            Self::Leaderboard(_) => (StatusCode::BAD_GATEWAY, "leaderboard_error"),
            Self::RouteSetup(_) | Self::Machine(_) | Self::Io(_) => {
                (StatusCode::INTERNAL_SERVER_ERROR, "internal_error")
            }
        };
        let body = ErrorBody {
            error: self.to_string(),
            code,
        };
        (status, Json(body)).into_response()
    }
}
