use std::collections::VecDeque;

use examples_rust_game_gen::_machine::Sender;
use examples_rust_game_gen::game::{
    Effect, Event, GameState, Role, SecretLeaderboardToken, StepOut,
};
use examples_rust_game_gen::game_machine::AsyncMachine;
use examples_rust_game_gen::grid::{Dir, key_pos, vault_pos};
use tokio::sync::{Mutex, broadcast};

use crate::auth::{AdminSender, PlayerSender};
use crate::egress::{LeaderboardConfig, submit_leaderboard_score};
use crate::error::AppError;
use crate::leaderboard_emulate::ScoreReceipt;

const MAX_LOG_ENTRIES: usize = 32;

pub struct VaultboundEngine {
    machine: AsyncMachine,
    combat_log: Mutex<VecDeque<String>>,
    leaderboard: LeaderboardConfig,
    last_receipt: Mutex<Option<ScoreReceipt>>,
}

impl Default for VaultboundEngine {
    fn default() -> Self {
        Self::new(LeaderboardConfig::default())
    }
}

impl VaultboundEngine {
    pub fn new(leaderboard: LeaderboardConfig) -> Self {
        let mut initial_log = VecDeque::with_capacity(MAX_LOG_ENTRIES);
        let key = key_pos();
        let vault = vault_pos();
        initial_log.push_back(format!(
            "Entered Vaultbound. Find the Key at ({},{}) and unlock the Vault at ({},{}).",
            key.x, key.y, vault.x, vault.y
        ));
        Self {
            machine: AsyncMachine::new(),
            combat_log: Mutex::new(initial_log),
            leaderboard,
            last_receipt: Mutex::new(None),
        }
    }

    pub fn with_leaderboard_url(base_url: impl Into<String>, namespace: Option<String>) -> Self {
        Self::new(LeaderboardConfig {
            base_url_override: Some(base_url.into()),
            namespace,
        })
    }

    pub fn subscribe(&self) -> broadcast::Receiver<GameState> {
        self.machine.subscribe()
    }

    pub async fn state(&self) -> Result<GameState, AppError> {
        Ok(self.machine.get().await?)
    }

    pub async fn log_entries(&self) -> Vec<String> {
        self.combat_log.lock().await.iter().cloned().collect()
    }

    pub async fn last_receipt(&self) -> Option<ScoreReceipt> {
        self.last_receipt.lock().await.clone()
    }

    async fn push_log(&self, line: String) {
        let mut log = self.combat_log.lock().await;
        if log.len() >= MAX_LOG_ENTRIES {
            let _ = log.pop_front();
        }
        log.push_back(line);
    }

    async fn execute_effects(&self, effects: &[Effect]) -> Result<(), AppError> {
        for effect in effects {
            match effect {
                Effect::CombatLog { message } => {
                    self.push_log(message.clone()).await;
                }
                Effect::SubmitScore {
                    score,
                    gold,
                    turns,
                    token,
                } => {
                    let receipt =
                        submit_leaderboard_score(&self.leaderboard, *score, *gold, *turns, token)
                            .await?;
                    self.push_log(format!(
                        "Score submitted to leaderboard (rank #{} of {}).",
                        receipt.rank, receipt.total_entries
                    ))
                    .await;
                    *self.last_receipt.lock().await = Some(receipt);
                }
            }
        }
        Ok(())
    }

    // spec/game.md, "Story: Explore the dungeon and survive traps and guardians"
    pub async fn move_player(
        &self,
        player: &PlayerSender,
        dir: Dir,
    ) -> Result<GameState, AppError> {
        let out = self.machine.send_move_player(player, dir).await?;
        self.execute_effects(&out.out).await?;
        Ok(out.state)
    }

    // spec/game.md, "Story: Fight guardians, gather supplies and heal"
    pub async fn attack(&self, player: &PlayerSender, dir: Dir) -> Result<GameState, AppError> {
        let out = self.machine.send_attack(player, dir).await?;
        self.execute_effects(&out.out).await?;
        Ok(out.state)
    }

    // spec/game.md, "Story: Fight guardians, gather supplies and heal"
    pub async fn pickup(&self, player: &PlayerSender) -> Result<GameState, AppError> {
        let out = self.machine.send_pickup(player).await?;
        self.execute_effects(&out.out).await?;
        Ok(out.state)
    }

    // spec/game.md, "Story: Fight guardians, gather supplies and heal"
    pub async fn use_potion(&self, player: &PlayerSender) -> Result<GameState, AppError> {
        let out = self.machine.send_use_potion(player).await?;
        self.execute_effects(&out.out).await?;
        Ok(out.state)
    }

    // spec/game.md, "Story: Unlock the vault to win and submit a leaderboard score"
    pub async fn unlock_vault(&self, player: &PlayerSender) -> Result<GameState, AppError> {
        let out = self.machine.send_unlock_vault(player).await?;
        self.execute_effects(&out.out).await?;
        Ok(out.state)
    }

    // spec/game.md, "Story: Unlock the vault to win and submit a leaderboard score"
    pub async fn submit_score(
        &self,
        player: &PlayerSender,
        token: SecretLeaderboardToken,
    ) -> Result<(GameState, Option<ScoreReceipt>), AppError> {
        let out = self.machine.send_submit_score(player, token).await?;
        self.execute_effects(&out.out).await?;
        let receipt = self.last_receipt().await;
        Ok((out.state, receipt))
    }

    // spec/game.md, "Story: Reset the run as admin and preserve turn monotonicity"
    pub async fn reset_game(&self, admin: &AdminSender) -> Result<GameState, AppError> {
        let out = self.machine.send_reset_game(admin).await?;
        {
            let mut log = self.combat_log.lock().await;
            log.clear();
            log.push_back(String::from("Dungeon reset by Admin."));
        }
        *self.last_receipt.lock().await = None;
        Ok(out.state)
    }

    pub async fn dispatch_event(
        &self,
        event: &Event,
        sender: &Sender<Role>,
    ) -> Result<StepOut, AppError> {
        let out = self.machine.send(event, sender).await?;
        self.execute_effects(&out.out).await?;
        Ok(out)
    }

    pub async fn dispatch_raw(
        &self,
        raw: &serde_json::Value,
        sender: &Sender<Role>,
    ) -> Result<StepOut, AppError> {
        let out = self.machine.receive(raw, sender).await?;
        self.execute_effects(&out.out).await?;
        Ok(out)
    }
}
