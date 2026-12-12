# Vaultbound

A 7×7 tactical dungeon roguelike with a generated `#![no_std]` core,
Tokio/Axum REST and WebSocket server, embedded Canvas viewer and Ratatui
client. Dafny proves the game rules in the Quint spec. Replay compares the
generated Rust with sampled Quint observations. The server, storage and
clients still need implementation tests.

### Integer limits

The model bounds turn, keys, gold and score at 9,007,199,254,740,991.
An action that would exceed the limit is refused without changing state
or emitting effects. At the limit, actions that add nothing to that
counter can still succeed. The vault speed bonus reaches zero at turn
125, so a large turn count never needs to be doubled.

The boundary tests in `crates/vaultbound/tests/gameplay.rs` exercise
states that satisfy the invariants, including states that might never
arise during ordinary play. They cover movement, attack, picking up a
whole tile, drinking a potion and unlocking the vault. The ordinary
example check leaves native Kani verification disabled.

With Kani installed, run `pnpm selftest:targets:rust` from the repository
root. CI regenerates the core from this spec and proves the initial state
satisfies the generated invariant with default features disabled.
Eleven more harnesses in `test/counters.rs` exercise all seven events with symbolic safe
turn, score, gold and key counts. They compare the bonus and counter limits
with wider arithmetic, call the generated dispatcher, check state and step
invariants, and require refusals to preserve state and emit nothing.
They check reset for all three roles and verify that a winning player can
submit a score once with the expected totals and token. The first submission
must change only the submitted flag. The second proof starts with that flag
set and verifies the repeat is refused throughout the same counter range.

Kani checks that the real guard agrees with the expected case before
exercising the same dispatch logic as the public step function. A negative
test has to fail at this assertion when it allows a player to reset.
The proofs fix positions, health and potion count. Combat uses one guardian
with three or four hit points. Pickup uses one key, one gold item and one
potion together. Submission uses one test token. Arbitrary layouts, event
sequences, network calls and storage remain outside these proofs.

### Running the example

```sh
vibestack check
cargo run -p vaultbound -- play
cargo run -p vaultbound -- serve --port 5173
```

| Command | Does |
|---|---|
| `vibestack check` | Runs all Vibestack stages: Quint model, simulation, TypeScript & Rust replay, policy lint + strict Clippy, direct Dafny proofs, Rust unit/integration/`proptest` tests, JSONL v2 conformance driver, Bombadil exploration, and review |
| `vibestack emulate audit --json` | Audits outbound HTTP calls against `emulators/manifest.json` |
| `vibestack conformance game` | Checks the six observed states in `test/traces/game.jsonl` against the game model and exercises the JSONL driver |
| `cargo test -p vaultbound --test http_ws` | Replays the same actions over loopback HTTP, checks spectator reads and WebSocket updates, and verifies that malformed requests leave the run unchanged |
| `vibestack qa run --json` | Runs story-scoped `cargo test` QA and records cached receipts |
| `cargo run -p vaultbound -- play` | Launches the interactive Ratatui terminal UI |
| `cargo run -p vaultbound -- serve --port 5173` | Serves the Axum REST/WebSocket API and embedded HTML5 Canvas web viewer |
| `cargo run -p vaultbound -- emulator --port 4101` | Runs the standalone loopback leaderboard HTTP emulator |

| Path | Role |
|---|---|
| `spec/index.md`, `spec/grid.md`, `spec/game.md` | Stories, rules, 7×7 grid predicates, Quint state machine, `Role`, `SecretLeaderboardToken`, and `std/kinds/endpoint.md` routes |
| `spec/game.proof.dfy` | Direct Dafny proof verifying all 65 inductive obligations |
| `gen/` | Generated `#![no_std]` Rust core (`game`, `grid`, `game_machine`, `game_conformance`, `game_strategies`, `game_kinds`, `_conformance`, `_emulate`, `tests/replay.rs`, `tests/properties.rs`) |
| `crates/vaultbound/src/auth.rs` | Sole sender authentication site (`machine/senders`) |
| `crates/vaultbound/src/egress.rs` | Sole secret declassification site (`machine/egress`) posting to the emulated leaderboard |
| `crates/vaultbound/src/engine.rs` | Thin async shell over `AsyncMachine` executing `CombatLog` and `SubmitScore` effects |
| `crates/vaultbound/src/server.rs` | Axum 0.8 router bound from `game_kinds::EndpointRouter`, WebSocket `/ws`, and embedded `assets/index.html` |
| `crates/vaultbound/src/tui.rs` | Ratatui 0.30 terminal UI with pure `render_frame` tested via `TestBackend` |
| `crates/vaultbound/src/bin/driver.rs` | Typed JSONL v2 conformance driver wrapping `VaultboundEngine` via `game_conformance::run_typed_jsonl_v2` |
| `emulators/manifest.json` | Registers the stateful loopback leaderboard emulator (`leaderboard_emulate.rs`) |
| `test/bombadil.ts` | Bombadil headless Chromium temporal invariants for the web HUD |
