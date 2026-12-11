# Vaultbound

A 7×7 tactical dungeon roguelike with a generated `#![no_std]` core,
Tokio/Axum REST and WebSocket server, embedded Canvas viewer and Ratatui
client. Dafny proves the game rules in the Quint spec. Replay compares the
generated Rust with sampled Quint observations. The server, storage and
clients still need implementation tests.

### Integer limits

The mathematical model uses unbounded integers. The generated core checks
each operation against the safe integer range. The ordinary example check
has native verification disabled. To reproduce the gap, take `initial()`,
clear the guardians and items, set `turn` to `9_007_199_254_740_991` and
use the player role. Each case below independently passes `inv` and
`enabled` before `step` panics on a checked operation.

| Action | Additional state changes | Operation |
|---|---|---|
| Move down | None | Increment turn |
| Attack down | Put the first guardian at (1, 2) | Increment turn |
| Pick up | Put the key at (1, 1) | Increment turn |
| Drink a potion | Set HP to 9 and potions to 1 | Increment turn |
| Unlock the vault | Move to (6, 6), set keys to 1 and turn to 4,503,599,627,370,496 | Double the turn for the speed bonus |

These are counterexamples to closure over invariant-valid states. Their
reachability from a new game is unknown. A fix needs representable rewards
and turn increments, a bonus calculation that avoids doubling large values,
and checks at both sides of each boundary. Restricting the proof harness
would hide the cases.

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
