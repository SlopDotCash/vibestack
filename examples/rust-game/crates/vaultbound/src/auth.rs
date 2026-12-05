use axum::http::HeaderMap;
use examples_rust_game_gen::_machine::{Sender, TypedSender};
use examples_rust_game_gen::game::{Role, role_markers};

use crate::error::AppError;

pub const ROLE_HEADER: &str = "x-vaultbound-role";

pub type PlayerSender = TypedSender<Role, role_markers::Player>;
pub type SpectatorSender = TypedSender<Role, role_markers::Spectator>;
pub type AdminSender = TypedSender<Role, role_markers::Admin>;

#[derive(Debug, Clone, Copy)]
pub enum AuthenticatedPrincipal {
    Player(PlayerSender),
    Spectator(SpectatorSender),
    Admin(AdminSender),
}

impl AuthenticatedPrincipal {
    pub fn as_player(&self) -> Result<&PlayerSender, AppError> {
        match self {
            Self::Player(sender) => Ok(sender),
            Self::Spectator(_) => Err(AppError::Forbidden {
                role: "Spectator",
                detail: "spectators have read-only access",
            }),
            Self::Admin(_) => Err(AppError::Forbidden {
                role: "Admin",
                detail: "only Player may execute gameplay actions",
            }),
        }
    }

    pub fn as_admin(&self) -> Result<&AdminSender, AppError> {
        match self {
            Self::Admin(sender) => Ok(sender),
            Self::Player(_) => Err(AppError::Forbidden {
                role: "Player",
                detail: "only Admin may reset the dungeon",
            }),
            Self::Spectator(_) => Err(AppError::Forbidden {
                role: "Spectator",
                detail: "spectators have read-only access",
            }),
        }
    }

    pub fn role_label(&self) -> &'static str {
        match self {
            Self::Player(_) => "Player",
            Self::Spectator(_) => "Spectator",
            Self::Admin(_) => "Admin",
        }
    }

    pub fn as_sender(&self) -> &Sender<Role> {
        match self {
            Self::Player(s) => s.sender(),
            Self::Spectator(s) => s.sender(),
            Self::Admin(s) => s.sender(),
        }
    }
}

pub fn mint_player() -> PlayerSender {
    TypedSender::authenticated(Role::Player)
}

pub fn mint_spectator() -> SpectatorSender {
    TypedSender::authenticated(Role::Spectator)
}

pub fn mint_admin() -> AdminSender {
    TypedSender::authenticated(Role::Admin)
}

pub fn mint_sender(role: Role) -> Sender<Role> {
    Sender::authenticated(role)
}

pub fn authenticate_role_name(name: &str) -> Result<AuthenticatedPrincipal, AppError> {
    match name.trim().to_ascii_lowercase().as_str() {
        "" | "player" => Ok(AuthenticatedPrincipal::Player(mint_player())),
        "spectator" => Ok(AuthenticatedPrincipal::Spectator(mint_spectator())),
        "admin" => Ok(AuthenticatedPrincipal::Admin(mint_admin())),
        _ => Err(AppError::NotASender),
    }
}

pub fn authenticate_headers(headers: &HeaderMap) -> Result<AuthenticatedPrincipal, AppError> {
    match headers.get(ROLE_HEADER) {
        None => Ok(AuthenticatedPrincipal::Player(mint_player())),
        Some(value) => {
            let text = value.to_str().map_err(|_| AppError::NotASender)?;
            authenticate_role_name(text)
        }
    }
}

pub fn authenticate_wire_role(by: Option<&serde_json::Value>) -> Result<Sender<Role>, AppError> {
    let Some(val) = by else {
        return Err(AppError::NotASender);
    };
    let name = val
        .as_str()
        .or_else(|| val.get("tag").and_then(serde_json::Value::as_str))
        .ok_or(AppError::NotASender)?;
    let role = match name {
        "Player" => Role::Player,
        "Spectator" => Role::Spectator,
        "Admin" => Role::Admin,
        _ => return Err(AppError::NotASender),
    };
    Ok(mint_sender(role))
}
