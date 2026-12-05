#![forbid(unsafe_code)]

use std::collections::BTreeMap;

use examples_rust_game_gen::_conformance::{
    AsyncConformanceDriver, StepResult, run_jsonl_v2_async,
};
use vaultbound::auth::authenticate_wire_role;
use vaultbound::engine::VaultboundEngine;
use vaultbound::leaderboard_emulate::{RunningLeaderboardEmulator, spawn_loopback};

struct VaultboundDriver {
    engines: BTreeMap<String, VaultboundEngine>,
    leaderboard_url: String,
    _emulator: Option<RunningLeaderboardEmulator>,
}

impl VaultboundDriver {
    async fn start() -> std::io::Result<Self> {
        let emu = spawn_loopback()
            .await
            .map_err(|err| std::io::Error::other(err.to_string()))?;
        let leaderboard_url = emu.base_url.clone();
        Ok(Self {
            engines: BTreeMap::new(),
            leaderboard_url,
            _emulator: Some(emu),
        })
    }

    fn engine_for(&mut self, key: &str) -> &VaultboundEngine {
        let url = self.leaderboard_url.clone();
        let ns = Some(format!("driver-{key}"));
        self.engines
            .entry(String::from(key))
            .or_insert_with(|| VaultboundEngine::with_leaderboard_url(url, ns))
    }

    async fn current_state_json(&mut self, key: &str) -> serde_json::Value {
        match self.engine_for(key).state().await {
            Ok(state) => serde_json::to_value(&state).unwrap_or(serde_json::Value::Null),
            Err(_) => serde_json::Value::Null,
        }
    }
}

impl AsyncConformanceDriver for VaultboundDriver {
    async fn init(&mut self, keys: Option<&[String]>) -> serde_json::Value {
        self.engines.clear();
        let first_key = keys
            .and_then(|ks| ks.first())
            .map_or("default", String::as_str);
        self.current_state_json(first_key).await
    }

    async fn step(
        &mut self,
        key: &str,
        event: serde_json::Value,
        by: Option<serde_json::Value>,
    ) -> StepResult {
        let sender = match authenticate_wire_role(by.as_ref()) {
            Ok(s) => s,
            Err(err) => {
                let state = self.current_state_json(key).await;
                return StepResult::refused(state, "not_a_sender", err.to_string());
            }
        };
        match self.engine_for(key).dispatch_raw(&event, &sender).await {
            Ok(out) => {
                let state = serde_json::to_value(&out.state).unwrap_or(serde_json::Value::Null);
                StepResult::applied(state)
            }
            Err(err) => {
                let state = self.current_state_json(key).await;
                StepResult::refused(state, "rejected", err.to_string())
            }
        }
    }

    async fn raw(
        &mut self,
        key: &str,
        raw: serde_json::Value,
        by: Option<serde_json::Value>,
    ) -> StepResult {
        let sender = match authenticate_wire_role(by.as_ref()) {
            Ok(s) => s,
            Err(err) => {
                let state = self.current_state_json(key).await;
                return StepResult::refused(state, "not_a_sender", err.to_string());
            }
        };
        match self.engine_for(key).dispatch_raw(&raw, &sender).await {
            Ok(out) => {
                let state = serde_json::to_value(&out.state).unwrap_or(serde_json::Value::Null);
                StepResult::applied(state)
            }
            Err(err) => {
                let state = self.current_state_json(key).await;
                StepResult::refused(state, "not_an_event", err.to_string())
            }
        }
    }

    async fn observe(&mut self, key: &str) -> Option<serde_json::Value> {
        Some(self.current_state_json(key).await)
    }

    async fn close(&mut self) {
        if let Some(emu) = self._emulator.take() {
            emu.stop();
        }
    }
}

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let mut driver = VaultboundDriver::start().await?;
    run_jsonl_v2_async(&mut driver).await
}
