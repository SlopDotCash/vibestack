#![forbid(unsafe_code)]

use std::collections::BTreeMap;

use examples_rust_game_gen::game_conformance::{
    Driver, Event, Out, Sender, State, TypedStepResult, run_typed_jsonl_v2,
};
use tokio::runtime::Runtime;
use vaultbound::auth::mint_sender;
use vaultbound::engine::VaultboundEngine;
use vaultbound::error::AppError;
use vaultbound::leaderboard_emulate::{RunningLeaderboardEmulator, spawn_loopback};

struct VaultboundDriver {
    runtime: Runtime,
    engines: BTreeMap<String, VaultboundEngine>,
    leaderboard_url: String,
    emulator: Option<RunningLeaderboardEmulator>,
}

impl VaultboundDriver {
    fn start() -> std::io::Result<Self> {
        let runtime = Runtime::new()?;
        let emu = runtime
            .block_on(spawn_loopback())
            .map_err(|err| std::io::Error::other(err.to_string()))?;
        let leaderboard_url = emu.base_url.clone();
        Ok(Self {
            runtime,
            engines: BTreeMap::new(),
            leaderboard_url,
            emulator: Some(emu),
        })
    }

    fn new_engine(&self, key: &str) -> VaultboundEngine {
        VaultboundEngine::with_leaderboard_url(
            self.leaderboard_url.clone(),
            Some(format!("driver-{key}")),
        )
    }
}

impl Driver for VaultboundDriver {
    type Error = AppError;

    fn reset(&mut self) -> Result<State, Self::Error> {
        self.reset_keys(None)
    }

    fn reset_keys(&mut self, keys: Option<&[String]>) -> Result<State, Self::Error> {
        self.engines.clear();
        if let Some(ks) = keys {
            for k in ks {
                let engine = self.new_engine(k);
                self.engines.insert(k.clone(), engine);
            }
        }
        let first_key = keys
            .and_then(|ks| ks.first())
            .map_or("default", String::as_str);
        self.state_for(first_key)
    }

    fn step(
        &mut self,
        event: Event,
        by: Option<Sender>,
    ) -> Result<TypedStepResult<State, Out>, Self::Error> {
        self.step_for("default", event, by)
    }

    fn step_for(
        &mut self,
        key: &str,
        event: Event,
        by: Option<Sender>,
    ) -> Result<TypedStepResult<State, Out>, Self::Error> {
        let Some(role) = by else {
            let state = self.state_for(key)?;
            return Ok(TypedStepResult::refused(
                state,
                "not_a_sender",
                "missing sender role",
            ));
        };
        let sender = mint_sender(role);
        let url = self.leaderboard_url.clone();
        let ns = Some(format!("driver-{key}"));
        let engine = self
            .engines
            .entry(String::from(key))
            .or_insert_with(|| VaultboundEngine::with_leaderboard_url(url, ns));
        match self
            .runtime
            .block_on(engine.dispatch_event(&event, &sender))
        {
            Ok(step_out) => Ok(TypedStepResult::applied(step_out.state).with_out(step_out.out)),
            Err(err) => {
                let state = self.runtime.block_on(engine.state())?;
                Ok(TypedStepResult::refused(state, "rejected", err.to_string()))
            }
        }
    }

    fn state(&self) -> Result<State, Self::Error> {
        self.state_for("default")
    }

    fn state_for(&self, key: &str) -> Result<State, Self::Error> {
        match self.engines.get(key) {
            Some(engine) => self.runtime.block_on(engine.state()),
            None => self.runtime.block_on(self.new_engine(key).state()),
        }
    }

    fn close(&mut self) {
        if let Some(emu) = self.emulator.take() {
            emu.stop();
        }
    }
}

fn main() -> std::io::Result<()> {
    let driver = VaultboundDriver::start()?;
    run_typed_jsonl_v2(driver)
}
