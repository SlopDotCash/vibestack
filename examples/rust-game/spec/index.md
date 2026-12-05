# Vaultbound

A turn-based tactical dungeon roguelike on a 7×7 grid, built with Vibestack's
Rust omakase stack: `#![no_std]` generated core, Tokio/Axum HTTP + WebSocket
server with an embedded HTML5 Canvas viewer, and a Ratatui terminal interface.

- [Grid](./grid.md): the 7×7 dungeon geometry, stone pillars, spike traps, key
  tile, vault tile, and Manhattan adjacency.
- [Game](./game.md): player movement, melee combat, item pickup, healing
  potions, vault escape, guardian pursuit, role admission, leaderboard egress,
  and HTTP endpoints.
