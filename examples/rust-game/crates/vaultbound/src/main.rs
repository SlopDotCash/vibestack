#![forbid(unsafe_code)]

use std::sync::Arc;

use clap::{Parser, Subcommand};
use tracing_subscriber::EnvFilter;
use vaultbound::egress::LeaderboardConfig;
use vaultbound::engine::VaultboundEngine;
use vaultbound::error::AppError;
use vaultbound::leaderboard_emulate::serve_emulator;
use vaultbound::server::serve;
use vaultbound::tui::run_tui;

#[derive(Debug, Parser)]
#[command(
    name = "vaultbound",
    about = "Vaultbound — Formally Verified 7x7 Dungeon Roguelike"
)]
struct Cli {
    #[command(subcommand)]
    command: Command,
}

#[derive(Debug, Subcommand)]
enum Command {
    /// Play Vaultbound in the interactive Ratatui terminal UI.
    Play,
    /// Serve the Axum REST + WebSocket API and embedded HTML5 Canvas web viewer.
    Serve {
        /// Bind host address.
        #[arg(long, default_value = "127.0.0.1")]
        host: String,
        /// TCP port (use 0 for an ephemeral free port).
        #[arg(long, default_value_t = 5173)]
        port: u16,
    },
    /// Run the standalone loopback leaderboard emulator HTTP service.
    Emulator {
        /// TCP port on 127.0.0.1.
        #[arg(long, default_value_t = 4101)]
        port: u16,
    },
}

#[tokio::main]
async fn main() -> Result<(), AppError> {
    tracing_subscriber::fmt()
        .with_env_filter(EnvFilter::from_default_env())
        .with_writer(std::io::stderr)
        .init();

    let cli = Cli::parse();
    match cli.command {
        Command::Play => {
            let engine = Arc::new(VaultboundEngine::new(LeaderboardConfig::default()));
            run_tui(engine).await
        }
        Command::Serve { host, port } => {
            let engine = Arc::new(VaultboundEngine::new(LeaderboardConfig::default()));
            serve(&host, port, engine).await
        }
        Command::Emulator { port } => serve_emulator(port).await,
    }
}
