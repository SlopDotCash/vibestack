# Everything.dev Full-Stack Verified Plugin Example

Complete, live-verified `everything.dev` full-stack plugin application demonstrating Vibestack across every verification stage (`model`, `always`/`sometimes`, `replay`, `types`, `lint`, `proof` with Dafny 4.11, `tests`, `traces`, `emulate audit`, `qa run`, and live `explore` with Bombadil).

## Layout

- `spec/index.md`, `spec/counter/index.md` — Quint domain spec importing `std/everything/plugin`, modeling RBAC (`Anonymous | Member | Admin`), `State = { value, totalUpdates }`, `SecretWebhookToken` + `declassifyToWebhook`, invariants (`alwaysNonNegative`, `alwaysUpdatesNonNegative`, `stepUpdatesMonotonic`), reachability witnesses (`sometimesReachedThree`, `sometimesReset`), and `EveryEndpoint` / `EveryMount` declarations.
- `spec/counter/index.proof.dfy` — Direct Dafny 4.11 proof file.
- `apps/app/bos.app.ts` — Everything.dev BOS app manifest declaring `api/`, `ui/`, mounted `/counter` route, `openApiSchemas`, and dev secrets.
- `apps/app/api/` — Plugin API workspace:
  - `src/auth.ts` — Better Auth session to `Sender<Role>` adapter (sole `authenticated(...)` call site, `machine/senders` clean).
  - `src/audit.egress.ts` — Redacted audit webhook delivery (sole `declassifyToWebhook(...)` call site, `machine/egress` clean).
  - `src/contract.ts` — Real `@orpc/contract` procedures backed by generated Standard Schema v1 (`StandardSchemas` / `StandardJsonSchemas`, zero Zod).
  - `src/storage.ts` — `@electric-sql/pglite` durable key-value table (`machine_state`) wrapped as `PluginStateStore`.
  - `src/service.ts` — Effect 4 `Machine` over `PluginStateStore` (`makeSerializedMachineLayer`, propagating `NotAState` as `StorageCorruptionError`) wired into real `@orpc/server` (`implement(counterContract)`).
  - `src/server.ts` — Live HTTP server serving `/rpc/counter.*` and the built React UI (`--port 0` supported for Bombadil exploration).
  - `test/drivers/counter.ts` — Conformance driver dispatching through the real oRPC service & PGlite store.
  - `test/app.test.ts` — Story-cited `@effect/vitest` tests covering happy path, RBAC refusals, `StorageCorruptionError`, Standard Schema v1 validation, and loopback webhook emulation.
- `apps/app/ui/` — React 19 + Vite UI mounted at `/counter` with live role switcher, RPC procedures, refusal error banner, and semantic ARIA roles for Bombadil.
- `emulators/` — Stateful loopback webhook emulator (`webhook-emulator.mjs`) registered in `emulators/manifest.json`.
- `test/bombadil.ts` — Bombadil browser exploration properties.

## Verification

```bash
pnpm install
pnpm check
pnpm exec vibestack emulate audit --json
pnpm exec vibestack qa run --json
pnpm lint
pnpm typecheck
```
