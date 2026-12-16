# English Reverse-Compiled Specifications (`vibe reverse`)

Deterministic, type-directed **Controlled Formal English** specifications generated from the VibeLang (`.vibe`) and TypeScript (`.ts`/`.tsx`) source files in this repository using `vibe reverse` ([vibelang.sh](https://vibelang.sh)).

- **Files compiled:** 384 (24 `.vibe` pre-lowering, 360 `.ts`/`.tsx`/`.js`)
- **Validation:** 100% passed Controlled Formal English grammar + source-span hash integrity checks
- **Design:** Zero LLM hallucination; preserves execution order, Effect `A / E / R` contracts, failure/retry/catch boundaries, and line-level provenance back to source. Original `.vibe` / `.ts` files remain the sole source of truth.

## Highlights (Good Starting Points)

- [`examples/order/src/app.vibe`](examples/order/src/app.vibe.spec.md) — Event-sourced `OrderBook` service & `OrderBookMemory` layer
- [`template/apps/app/src/greeter.vibe`](template/apps/app/src/greeter.vibe.spec.md) — Template VibeLang `Machine` effects
- [`packages/studio/src/server.vibe`](packages/studio/src/server.vibe.spec.md) — Studio server in `.vibe`
- [`packages/vibestack/src/pipeline.ts`](packages/vibestack/src/pipeline.ts.spec.md) — Core VibeStack verification pipeline

## `examples/` (88 files)

<details>
<summary>Browse all 88 specifications in <code>examples/</code></summary>

| Source | Kind | English Spec | Coverage |
| :--- | :--- | :--- | :--- |
| [`examples/assistant/alchemy.run.ts`](../examples/assistant/alchemy.run.ts) | TypeScript | [spec](examples/assistant/alchemy.run.ts.spec.md) | 9 explained · 0 partial · 0 opaque (9 declarations) |
| [`examples/assistant/deploy/lib.ts`](../examples/assistant/deploy/lib.ts) | TypeScript | [spec](examples/assistant/deploy/lib.ts.spec.md) | 21 explained · 1 partial · 0 opaque (22 declarations) |
| [`examples/assistant/deploy/vitest.config.ts`](../examples/assistant/deploy/vitest.config.ts) | TypeScript | [spec](examples/assistant/deploy/vitest.config.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/assistant/deploy/worker.ts`](../examples/assistant/deploy/worker.ts) | TypeScript | [spec](examples/assistant/deploy/worker.ts.spec.md) | 11 explained · 0 partial · 0 opaque (11 declarations) |
| [`examples/assistant/src/actors.auth.vibe`](../examples/assistant/src/actors.auth.vibe) | VibeLang | [spec](examples/assistant/src/actors.auth.vibe.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/assistant/src/agent.vibe`](../examples/assistant/src/agent.vibe) | VibeLang | [spec](examples/assistant/src/agent.vibe.spec.md) | 10 explained · 0 partial · 0 opaque (10 declarations) |
| [`examples/assistant/src/demo.vibe`](../examples/assistant/src/demo.vibe) | VibeLang | [spec](examples/assistant/src/demo.vibe.spec.md) | 4 explained · 2 partial · 0 opaque (6 declarations) |
| [`examples/assistant/src/durable.vibe`](../examples/assistant/src/durable.vibe) | VibeLang | [spec](examples/assistant/src/durable.vibe.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`examples/assistant/src/scripted.vibe`](../examples/assistant/src/scripted.vibe) | VibeLang | [spec](examples/assistant/src/scripted.vibe.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`examples/assistant/test/drivers/assistant.ts`](../examples/assistant/test/drivers/assistant.ts) | TypeScript | [spec](examples/assistant/test/drivers/assistant.ts.spec.md) | 9 explained · 0 partial · 0 opaque (9 declarations) |
| [`examples/assistant/test/emulator.ts`](../examples/assistant/test/emulator.ts) | TypeScript | [spec](examples/assistant/test/emulator.ts.spec.md) | 18 explained · 0 partial · 0 opaque (18 declarations) |
| [`examples/assistant/vitest.config.ts`](../examples/assistant/vitest.config.ts) | TypeScript | [spec](examples/assistant/vitest.config.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/dashboard/alchemy.run.ts`](../examples/dashboard/alchemy.run.ts) | TypeScript | [spec](examples/dashboard/alchemy.run.ts.spec.md) | 9 explained · 0 partial · 0 opaque (9 declarations) |
| [`examples/dashboard/deploy/lib.ts`](../examples/dashboard/deploy/lib.ts) | TypeScript | [spec](examples/dashboard/deploy/lib.ts.spec.md) | 22 explained · 1 partial · 0 opaque (23 declarations) |
| [`examples/dashboard/deploy/vitest.config.ts`](../examples/dashboard/deploy/vitest.config.ts) | TypeScript | [spec](examples/dashboard/deploy/vitest.config.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/dashboard/deploy/worker.ts`](../examples/dashboard/deploy/worker.ts) | TypeScript | [spec](examples/dashboard/deploy/worker.ts.spec.md) | 11 explained · 0 partial · 0 opaque (11 declarations) |
| [`examples/dashboard/src/notify.vibe`](../examples/dashboard/src/notify.vibe) | VibeLang | [spec](examples/dashboard/src/notify.vibe.spec.md) | 6 explained · 1 partial · 0 opaque (7 declarations) |
| [`examples/dashboard/src/sign-in.auth.vibe`](../examples/dashboard/src/sign-in.auth.vibe) | VibeLang | [spec](examples/dashboard/src/sign-in.auth.vibe.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/dashboard/test/emulator.ts`](../examples/dashboard/test/emulator.ts) | TypeScript | [spec](examples/dashboard/test/emulator.ts.spec.md) | 8 explained · 0 partial · 0 opaque (8 declarations) |
| [`examples/dashboard/vitest.config.ts`](../examples/dashboard/vitest.config.ts) | TypeScript | [spec](examples/dashboard/vitest.config.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/everything-dev/apps/app/api/src/audit.egress.ts`](../examples/everything-dev/apps/app/api/src/audit.egress.ts) | TypeScript | [spec](examples/everything-dev/apps/app/api/src/audit.egress.ts.spec.md) | 5 explained · 0 partial · 0 opaque (5 declarations) |
| [`examples/everything-dev/apps/app/api/src/auth.ts`](../examples/everything-dev/apps/app/api/src/auth.ts) | TypeScript | [spec](examples/everything-dev/apps/app/api/src/auth.ts.spec.md) | 6 explained · 0 partial · 0 opaque (6 declarations) |
| [`examples/everything-dev/apps/app/api/src/contract.ts`](../examples/everything-dev/apps/app/api/src/contract.ts) | TypeScript | [spec](examples/everything-dev/apps/app/api/src/contract.ts.spec.md) | 4 explained · 0 partial · 0 opaque (4 declarations) |
| [`examples/everything-dev/apps/app/api/src/server.ts`](../examples/everything-dev/apps/app/api/src/server.ts) | TypeScript | [spec](examples/everything-dev/apps/app/api/src/server.ts.spec.md) | 13 explained · 1 partial · 1 opaque (15 declarations) |
| [`examples/everything-dev/apps/app/api/src/service.ts`](../examples/everything-dev/apps/app/api/src/service.ts) | TypeScript | [spec](examples/everything-dev/apps/app/api/src/service.ts.spec.md) | 6 explained · 0 partial · 0 opaque (6 declarations) |
| [`examples/everything-dev/apps/app/api/src/storage.ts`](../examples/everything-dev/apps/app/api/src/storage.ts) | TypeScript | [spec](examples/everything-dev/apps/app/api/src/storage.ts.spec.md) | 4 explained · 0 partial · 0 opaque (4 declarations) |
| [`examples/everything-dev/apps/app/api/test/drivers/counter.ts`](../examples/everything-dev/apps/app/api/test/drivers/counter.ts) | TypeScript | [spec](examples/everything-dev/apps/app/api/test/drivers/counter.ts.spec.md) | 9 explained · 0 partial · 0 opaque (9 declarations) |
| [`examples/everything-dev/apps/app/api/vitest.config.ts`](../examples/everything-dev/apps/app/api/vitest.config.ts) | TypeScript | [spec](examples/everything-dev/apps/app/api/vitest.config.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/everything-dev/apps/app/bos.app.ts`](../examples/everything-dev/apps/app/bos.app.ts) | TypeScript | [spec](examples/everything-dev/apps/app/bos.app.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/everything-dev/apps/app/ui/src/App.tsx`](../examples/everything-dev/apps/app/ui/src/App.tsx) | TypeScript | [spec](examples/everything-dev/apps/app/ui/src/App.tsx.spec.md) | 13 explained · 0 partial · 0 opaque (13 declarations) |
| [`examples/everything-dev/apps/app/ui/src/main.tsx`](../examples/everything-dev/apps/app/ui/src/main.tsx) | TypeScript | [spec](examples/everything-dev/apps/app/ui/src/main.tsx.spec.md) | 1 explained · 0 partial · 1 opaque (2 declarations) |
| [`examples/everything-dev/apps/app/ui/vite.config.ts`](../examples/everything-dev/apps/app/ui/vite.config.ts) | TypeScript | [spec](examples/everything-dev/apps/app/ui/vite.config.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/everything-dev/emulators/webhook-emulator.mjs`](../examples/everything-dev/emulators/webhook-emulator.mjs) | TypeScript | [spec](examples/everything-dev/emulators/webhook-emulator.mjs.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/everything-dev/eslint.config.js`](../examples/everything-dev/eslint.config.js) | TypeScript | [spec](examples/everything-dev/eslint.config.js.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/everything-dev/scripts/pack-plugin.mjs`](../examples/everything-dev/scripts/pack-plugin.mjs) | TypeScript | [spec](examples/everything-dev/scripts/pack-plugin.mjs.spec.md) | 6 explained · 0 partial · 3 opaque (9 declarations) |
| [`examples/everything-dev/test/bombadil.ts`](../examples/everything-dev/test/bombadil.ts) | TypeScript | [spec](examples/everything-dev/test/bombadil.ts.spec.md) | 6 explained · 0 partial · 0 opaque (6 declarations) |
| [`examples/fullstack/.storybook/main.ts`](../examples/fullstack/.storybook/main.ts) | TypeScript | [spec](examples/fullstack/.storybook/main.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/fullstack/.storybook/preview.ts`](../examples/fullstack/.storybook/preview.ts) | TypeScript | [spec](examples/fullstack/.storybook/preview.ts.spec.md) | 0 explained · 0 partial · 0 opaque (0 declarations) |
| [`examples/fullstack/alchemy.run.ts`](../examples/fullstack/alchemy.run.ts) | TypeScript | [spec](examples/fullstack/alchemy.run.ts.spec.md) | 10 explained · 0 partial · 0 opaque (10 declarations) |
| [`examples/fullstack/deploy/lib.ts`](../examples/fullstack/deploy/lib.ts) | TypeScript | [spec](examples/fullstack/deploy/lib.ts.spec.md) | 9 explained · 0 partial · 0 opaque (9 declarations) |
| [`examples/fullstack/deploy/setup.ts`](../examples/fullstack/deploy/setup.ts) | TypeScript | [spec](examples/fullstack/deploy/setup.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/fullstack/deploy/vitest.config.ts`](../examples/fullstack/deploy/vitest.config.ts) | TypeScript | [spec](examples/fullstack/deploy/vitest.config.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/fullstack/deploy/worker.ts`](../examples/fullstack/deploy/worker.ts) | TypeScript | [spec](examples/fullstack/deploy/worker.ts.spec.md) | 12 explained · 0 partial · 0 opaque (12 declarations) |
| [`examples/fullstack/eslint.config.js`](../examples/fullstack/eslint.config.js) | TypeScript | [spec](examples/fullstack/eslint.config.js.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/fullstack/scripts/assets.ts`](../examples/fullstack/scripts/assets.ts) | TypeScript | [spec](examples/fullstack/scripts/assets.ts.spec.md) | 5 explained · 0 partial · 1 opaque (6 declarations) |
| [`examples/fullstack/src/main.vibe`](../examples/fullstack/src/main.vibe) | VibeLang | [spec](examples/fullstack/src/main.vibe.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`examples/fullstack/src/protocol.vibe`](../examples/fullstack/src/protocol.vibe) | VibeLang | [spec](examples/fullstack/src/protocol.vibe.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`examples/fullstack/src/server.vibe`](../examples/fullstack/src/server.vibe) | VibeLang | [spec](examples/fullstack/src/server.vibe.spec.md) | 13 explained · 0 partial · 0 opaque (13 declarations) |
| [`examples/fullstack/src/web/components/AddTodo.tsx`](../examples/fullstack/src/web/components/AddTodo.tsx) | TypeScript | [spec](examples/fullstack/src/web/components/AddTodo.tsx.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`examples/fullstack/src/web/components/Button.meta.tsx`](../examples/fullstack/src/web/components/Button.meta.tsx) | TypeScript | [spec](examples/fullstack/src/web/components/Button.meta.tsx.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/fullstack/src/web/components/Button.tsx`](../examples/fullstack/src/web/components/Button.tsx) | TypeScript | [spec](examples/fullstack/src/web/components/Button.tsx.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`examples/fullstack/src/web/components/Checkbox.meta.tsx`](../examples/fullstack/src/web/components/Checkbox.meta.tsx) | TypeScript | [spec](examples/fullstack/src/web/components/Checkbox.meta.tsx.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/fullstack/src/web/components/Checkbox.tsx`](../examples/fullstack/src/web/components/Checkbox.tsx) | TypeScript | [spec](examples/fullstack/src/web/components/Checkbox.tsx.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`examples/fullstack/src/web/components/Input.meta.tsx`](../examples/fullstack/src/web/components/Input.meta.tsx) | TypeScript | [spec](examples/fullstack/src/web/components/Input.meta.tsx.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/fullstack/src/web/components/Input.tsx`](../examples/fullstack/src/web/components/Input.tsx) | TypeScript | [spec](examples/fullstack/src/web/components/Input.tsx.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`examples/fullstack/src/web/components/SyncStatus.meta.tsx`](../examples/fullstack/src/web/components/SyncStatus.meta.tsx) | TypeScript | [spec](examples/fullstack/src/web/components/SyncStatus.meta.tsx.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/fullstack/src/web/components/SyncStatus.tsx`](../examples/fullstack/src/web/components/SyncStatus.tsx) | TypeScript | [spec](examples/fullstack/src/web/components/SyncStatus.tsx.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`examples/fullstack/src/web/components/TodoList.meta.tsx`](../examples/fullstack/src/web/components/TodoList.meta.tsx) | TypeScript | [spec](examples/fullstack/src/web/components/TodoList.meta.tsx.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/fullstack/src/web/components/TodoList.tsx`](../examples/fullstack/src/web/components/TodoList.tsx) | TypeScript | [spec](examples/fullstack/src/web/components/TodoList.tsx.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`examples/fullstack/src/web/components/TodoPage.meta.tsx`](../examples/fullstack/src/web/components/TodoPage.meta.tsx) | TypeScript | [spec](examples/fullstack/src/web/components/TodoPage.meta.tsx.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/fullstack/src/web/components/TodoPage.tsx`](../examples/fullstack/src/web/components/TodoPage.tsx) | TypeScript | [spec](examples/fullstack/src/web/components/TodoPage.tsx.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`examples/fullstack/src/web/components/TodoRow.meta.tsx`](../examples/fullstack/src/web/components/TodoRow.meta.tsx) | TypeScript | [spec](examples/fullstack/src/web/components/TodoRow.meta.tsx.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/fullstack/src/web/components/TodoRow.tsx`](../examples/fullstack/src/web/components/TodoRow.tsx) | TypeScript | [spec](examples/fullstack/src/web/components/TodoRow.tsx.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`examples/fullstack/src/web/components/clients.ts`](../examples/fullstack/src/web/components/clients.ts) | TypeScript | [spec](examples/fullstack/src/web/components/clients.ts.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`examples/fullstack/src/web/lib/cn.ts`](../examples/fullstack/src/web/lib/cn.ts) | TypeScript | [spec](examples/fullstack/src/web/lib/cn.ts.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`examples/fullstack/src/web/main.tsx`](../examples/fullstack/src/web/main.tsx) | TypeScript | [spec](examples/fullstack/src/web/main.tsx.spec.md) | 10 explained · 0 partial · 1 opaque (11 declarations) |
| [`examples/fullstack/src/web/sync.vibe`](../examples/fullstack/src/web/sync.vibe) | VibeLang | [spec](examples/fullstack/src/web/sync.vibe.spec.md) | 8 explained · 0 partial · 0 opaque (8 declarations) |
| [`examples/fullstack/test/bombadil.ts`](../examples/fullstack/test/bombadil.ts) | TypeScript | [spec](examples/fullstack/test/bombadil.ts.spec.md) | 5 explained · 0 partial · 0 opaque (5 declarations) |
| [`examples/fullstack/test/drivers/client.ts`](../examples/fullstack/test/drivers/client.ts) | TypeScript | [spec](examples/fullstack/test/drivers/client.ts.spec.md) | 4 explained · 0 partial · 0 opaque (4 declarations) |
| [`examples/fullstack/test/drivers/server.ts`](../examples/fullstack/test/drivers/server.ts) | TypeScript | [spec](examples/fullstack/test/drivers/server.ts.spec.md) | 7 explained · 0 partial · 0 opaque (7 declarations) |
| [`examples/fullstack/test/served.vibe`](../examples/fullstack/test/served.vibe) | VibeLang | [spec](examples/fullstack/test/served.vibe.spec.md) | 10 explained · 0 partial · 0 opaque (10 declarations) |
| [`examples/fullstack/vite.config.ts`](../examples/fullstack/vite.config.ts) | TypeScript | [spec](examples/fullstack/vite.config.ts.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`examples/fullstack/vitest.config.ts`](../examples/fullstack/vitest.config.ts) | TypeScript | [spec](examples/fullstack/vitest.config.ts.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`examples/order/alchemy.run.ts`](../examples/order/alchemy.run.ts) | TypeScript | [spec](examples/order/alchemy.run.ts.spec.md) | 8 explained · 0 partial · 0 opaque (8 declarations) |
| [`examples/order/deploy/lib.ts`](../examples/order/deploy/lib.ts) | TypeScript | [spec](examples/order/deploy/lib.ts.spec.md) | 16 explained · 1 partial · 0 opaque (17 declarations) |
| [`examples/order/deploy/vitest.config.ts`](../examples/order/deploy/vitest.config.ts) | TypeScript | [spec](examples/order/deploy/vitest.config.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/order/deploy/worker.ts`](../examples/order/deploy/worker.ts) | TypeScript | [spec](examples/order/deploy/worker.ts.spec.md) | 11 explained · 0 partial · 0 opaque (11 declarations) |
| [`examples/order/src/app.vibe`](../examples/order/src/app.vibe) | VibeLang | [spec](examples/order/src/app.vibe.spec.md) | 4 explained · 1 partial · 0 opaque (5 declarations) |
| [`examples/order/src/demo.vibe`](../examples/order/src/demo.vibe) | VibeLang | [spec](examples/order/src/demo.vibe.spec.md) | 4 explained · 0 partial · 0 opaque (4 declarations) |
| [`examples/order/src/kinds/endpoint.vibe`](../examples/order/src/kinds/endpoint.vibe) | VibeLang | [spec](examples/order/src/kinds/endpoint.vibe.spec.md) | 6 explained · 0 partial · 0 opaque (6 declarations) |
| [`examples/order/src/ledger.ts`](../examples/order/src/ledger.ts) | TypeScript | [spec](examples/order/src/ledger.ts.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`examples/order/src/routes.vibe`](../examples/order/src/routes.vibe) | VibeLang | [spec](examples/order/src/routes.vibe.spec.md) | 4 explained · 0 partial · 0 opaque (4 declarations) |
| [`examples/order/src/sign-in.auth.vibe`](../examples/order/src/sign-in.auth.vibe) | VibeLang | [spec](examples/order/src/sign-in.auth.vibe.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/order/test/drivers/index.ts`](../examples/order/test/drivers/index.ts) | TypeScript | [spec](examples/order/test/drivers/index.ts.spec.md) | 4 explained · 0 partial · 0 opaque (4 declarations) |
| [`examples/order/vitest.config.ts`](../examples/order/vitest.config.ts) | TypeScript | [spec](examples/order/vitest.config.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/python-llm/src/mini_llm/web/app.js`](../examples/python-llm/src/mini_llm/web/app.js) | TypeScript | [spec](examples/python-llm/src/mini_llm/web/app.js.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`examples/python-llm/tests/bombadil.ts`](../examples/python-llm/tests/bombadil.ts) | TypeScript | [spec](examples/python-llm/tests/bombadil.ts.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`examples/rust-game/test/bombadil.ts`](../examples/rust-game/test/bombadil.ts) | TypeScript | [spec](examples/rust-game/test/bombadil.ts.spec.md) | 5 explained · 0 partial · 0 opaque (5 declarations) |

</details>

## `template/` (57 files)

<details>
<summary>Browse all 57 specifications in <code>template/</code></summary>

| Source | Kind | English Spec | Coverage |
| :--- | :--- | :--- | :--- |
| [`template/alchemy.run.ts`](../template/alchemy.run.ts) | TypeScript | [spec](template/alchemy.run.ts.spec.md) | 6 explained · 0 partial · 0 opaque (6 declarations) |
| [`template/apps/app/deploy/setup.ts`](../template/apps/app/deploy/setup.ts) | TypeScript | [spec](template/apps/app/deploy/setup.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`template/apps/app/deploy/vitest.config.ts`](../template/apps/app/deploy/vitest.config.ts) | TypeScript | [spec](template/apps/app/deploy/vitest.config.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`template/apps/app/src/App.tsx`](../template/apps/app/src/App.tsx) | TypeScript | [spec](template/apps/app/src/App.tsx.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`template/apps/app/src/echo.vibe`](../template/apps/app/src/echo.vibe) | VibeLang | [spec](template/apps/app/src/echo.vibe.spec.md) | 4 explained · 0 partial · 0 opaque (4 declarations) |
| [`template/apps/app/src/greeter.vibe`](../template/apps/app/src/greeter.vibe) | VibeLang | [spec](template/apps/app/src/greeter.vibe.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`template/apps/app/src/greeting.ts`](../template/apps/app/src/greeting.ts) | TypeScript | [spec](template/apps/app/src/greeting.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`template/apps/app/src/link.contract.ts`](../template/apps/app/src/link.contract.ts) | TypeScript | [spec](template/apps/app/src/link.contract.ts.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`template/apps/app/src/link.ts`](../template/apps/app/src/link.ts) | TypeScript | [spec](template/apps/app/src/link.ts.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`template/apps/app/src/main.tsx`](../template/apps/app/src/main.tsx) | TypeScript | [spec](template/apps/app/src/main.tsx.spec.md) | 9 explained · 1 partial · 2 opaque (12 declarations) |
| [`template/apps/app/src/via.auth.vibe`](../template/apps/app/src/via.auth.vibe) | VibeLang | [spec](template/apps/app/src/via.auth.vibe.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`template/apps/app/test/bombadil.ts`](../template/apps/app/test/bombadil.ts) | TypeScript | [spec](template/apps/app/test/bombadil.ts.spec.md) | 5 explained · 0 partial · 0 opaque (5 declarations) |
| [`template/apps/app/test/drivers/app.ts`](../template/apps/app/test/drivers/app.ts) | TypeScript | [spec](template/apps/app/test/drivers/app.ts.spec.md) | 7 explained · 0 partial · 0 opaque (7 declarations) |
| [`template/apps/app/vite.config.ts`](../template/apps/app/vite.config.ts) | TypeScript | [spec](template/apps/app/vite.config.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`template/apps/app/vitest.config.ts`](../template/apps/app/vitest.config.ts) | TypeScript | [spec](template/apps/app/vitest.config.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`template/eslint.config.js`](../template/eslint.config.js) | TypeScript | [spec](template/eslint.config.js.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`template/packages/cli/src/commands/delegate.ts`](../template/packages/cli/src/commands/delegate.ts) | TypeScript | [spec](template/packages/cli/src/commands/delegate.ts.spec.md) | 5 explained · 0 partial · 0 opaque (5 declarations) |
| [`template/packages/cli/src/commands/deploy.ts`](../template/packages/cli/src/commands/deploy.ts) | TypeScript | [spec](template/packages/cli/src/commands/deploy.ts.spec.md) | 8 explained · 0 partial · 0 opaque (8 declarations) |
| [`template/packages/cli/src/commands/device.ts`](../template/packages/cli/src/commands/device.ts) | TypeScript | [spec](template/packages/cli/src/commands/device.ts.spec.md) | 80 explained · 0 partial · 0 opaque (80 declarations) |
| [`template/packages/cli/src/commands/emulate.ts`](../template/packages/cli/src/commands/emulate.ts) | TypeScript | [spec](template/packages/cli/src/commands/emulate.ts.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`template/packages/cli/src/commands/index.ts`](../template/packages/cli/src/commands/index.ts) | TypeScript | [spec](template/packages/cli/src/commands/index.ts.spec.md) | 5 explained · 0 partial · 0 opaque (5 declarations) |
| [`template/packages/cli/src/commands/qa.ts`](../template/packages/cli/src/commands/qa.ts) | TypeScript | [spec](template/packages/cli/src/commands/qa.ts.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`template/packages/cli/src/commands/status.ts`](../template/packages/cli/src/commands/status.ts) | TypeScript | [spec](template/packages/cli/src/commands/status.ts.spec.md) | 8 explained · 0 partial · 0 opaque (8 declarations) |
| [`template/packages/cli/src/index.ts`](../template/packages/cli/src/index.ts) | TypeScript | [spec](template/packages/cli/src/index.ts.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`template/packages/cli/src/main.ts`](../template/packages/cli/src/main.ts) | TypeScript | [spec](template/packages/cli/src/main.ts.spec.md) | 1 explained · 0 partial · 1 opaque (2 declarations) |
| [`template/packages/cli/src/runner.ts`](../template/packages/cli/src/runner.ts) | TypeScript | [spec](template/packages/cli/src/runner.ts.spec.md) | 28 explained · 0 partial · 0 opaque (28 declarations) |
| [`template/packages/cli/src/workspace.ts`](../template/packages/cli/src/workspace.ts) | TypeScript | [spec](template/packages/cli/src/workspace.ts.spec.md) | 8 explained · 0 partial · 0 opaque (8 declarations) |
| [`template/packages/cli/vitest.config.ts`](../template/packages/cli/vitest.config.ts) | TypeScript | [spec](template/packages/cli/vitest.config.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`template/packages/ui/.storybook/main.ts`](../template/packages/ui/.storybook/main.ts) | TypeScript | [spec](template/packages/ui/.storybook/main.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`template/packages/ui/.storybook/preview.ts`](../template/packages/ui/.storybook/preview.ts) | TypeScript | [spec](template/packages/ui/.storybook/preview.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`template/packages/ui/src/components/Alert.tsx`](../template/packages/ui/src/components/Alert.tsx) | TypeScript | [spec](template/packages/ui/src/components/Alert.tsx.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`template/packages/ui/src/components/Button.meta.tsx`](../template/packages/ui/src/components/Button.meta.tsx) | TypeScript | [spec](template/packages/ui/src/components/Button.meta.tsx.spec.md) | 5 explained · 0 partial · 0 opaque (5 declarations) |
| [`template/packages/ui/src/components/Button.tsx`](../template/packages/ui/src/components/Button.tsx) | TypeScript | [spec](template/packages/ui/src/components/Button.tsx.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`template/packages/ui/src/components/Card.meta.tsx`](../template/packages/ui/src/components/Card.meta.tsx) | TypeScript | [spec](template/packages/ui/src/components/Card.meta.tsx.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`template/packages/ui/src/components/Card.tsx`](../template/packages/ui/src/components/Card.tsx) | TypeScript | [spec](template/packages/ui/src/components/Card.tsx.spec.md) | 5 explained · 0 partial · 0 opaque (5 declarations) |
| [`template/packages/ui/src/components/Checkbox.meta.tsx`](../template/packages/ui/src/components/Checkbox.meta.tsx) | TypeScript | [spec](template/packages/ui/src/components/Checkbox.meta.tsx.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`template/packages/ui/src/components/Checkbox.tsx`](../template/packages/ui/src/components/Checkbox.tsx) | TypeScript | [spec](template/packages/ui/src/components/Checkbox.tsx.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`template/packages/ui/src/components/Dialog.meta.tsx`](../template/packages/ui/src/components/Dialog.meta.tsx) | TypeScript | [spec](template/packages/ui/src/components/Dialog.meta.tsx.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`template/packages/ui/src/components/Dialog.tsx`](../template/packages/ui/src/components/Dialog.tsx) | TypeScript | [spec](template/packages/ui/src/components/Dialog.tsx.spec.md) | 8 explained · 0 partial · 0 opaque (8 declarations) |
| [`template/packages/ui/src/components/EmptyState.meta.tsx`](../template/packages/ui/src/components/EmptyState.meta.tsx) | TypeScript | [spec](template/packages/ui/src/components/EmptyState.meta.tsx.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`template/packages/ui/src/components/EmptyState.tsx`](../template/packages/ui/src/components/EmptyState.tsx) | TypeScript | [spec](template/packages/ui/src/components/EmptyState.tsx.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`template/packages/ui/src/components/Input.meta.tsx`](../template/packages/ui/src/components/Input.meta.tsx) | TypeScript | [spec](template/packages/ui/src/components/Input.meta.tsx.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`template/packages/ui/src/components/Input.tsx`](../template/packages/ui/src/components/Input.tsx) | TypeScript | [spec](template/packages/ui/src/components/Input.tsx.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`template/packages/ui/src/components/Label.stories.tsx`](../template/packages/ui/src/components/Label.stories.tsx) | TypeScript | [spec](template/packages/ui/src/components/Label.stories.tsx.spec.md) | 4 explained · 0 partial · 0 opaque (4 declarations) |
| [`template/packages/ui/src/components/Label.tsx`](../template/packages/ui/src/components/Label.tsx) | TypeScript | [spec](template/packages/ui/src/components/Label.tsx.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`template/packages/ui/src/components/Progress.meta.tsx`](../template/packages/ui/src/components/Progress.meta.tsx) | TypeScript | [spec](template/packages/ui/src/components/Progress.meta.tsx.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`template/packages/ui/src/components/Progress.tsx`](../template/packages/ui/src/components/Progress.tsx) | TypeScript | [spec](template/packages/ui/src/components/Progress.tsx.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`template/packages/ui/src/components/Skeleton.tsx`](../template/packages/ui/src/components/Skeleton.tsx) | TypeScript | [spec](template/packages/ui/src/components/Skeleton.tsx.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`template/packages/ui/src/components/Spinner.tsx`](../template/packages/ui/src/components/Spinner.tsx) | TypeScript | [spec](template/packages/ui/src/components/Spinner.tsx.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`template/packages/ui/src/components/Textarea.meta.tsx`](../template/packages/ui/src/components/Textarea.meta.tsx) | TypeScript | [spec](template/packages/ui/src/components/Textarea.meta.tsx.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`template/packages/ui/src/components/Textarea.tsx`](../template/packages/ui/src/components/Textarea.tsx) | TypeScript | [spec](template/packages/ui/src/components/Textarea.tsx.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`template/packages/ui/src/index.ts`](../template/packages/ui/src/index.ts) | TypeScript | [spec](template/packages/ui/src/index.ts.spec.md) | 13 explained · 0 partial · 0 opaque (13 declarations) |
| [`template/packages/ui/src/lib/cn.ts`](../template/packages/ui/src/lib/cn.ts) | TypeScript | [spec](template/packages/ui/src/lib/cn.ts.spec.md) | 4 explained · 0 partial · 0 opaque (4 declarations) |
| [`template/packages/ui/vite.config.ts`](../template/packages/ui/vite.config.ts) | TypeScript | [spec](template/packages/ui/vite.config.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`template/packages/ui/vitest.config.ts`](../template/packages/ui/vitest.config.ts) | TypeScript | [spec](template/packages/ui/vitest.config.ts.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`template/stylelint.config.js`](../template/stylelint.config.js) | TypeScript | [spec](template/stylelint.config.js.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`template/vitest.config.ts`](../template/vitest.config.ts) | TypeScript | [spec](template/vitest.config.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |

</details>

## `packages/` (214 files)

<details>
<summary>Browse all 214 specifications in <code>packages/</code></summary>

| Source | Kind | English Spec | Coverage |
| :--- | :--- | :--- | :--- |
| [`packages/create-vibestack/scripts/build.mjs`](../packages/create-vibestack/scripts/build.mjs) | TypeScript | [spec](packages/create-vibestack/scripts/build.mjs.spec.md) | 17 explained · 0 partial · 1 opaque (18 declarations) |
| [`packages/create-vibestack/scripts/everything-dev-fixture.mjs`](../packages/create-vibestack/scripts/everything-dev-fixture.mjs) | TypeScript | [spec](packages/create-vibestack/scripts/everything-dev-fixture.mjs.spec.md) | 9 explained · 0 partial · 3 opaque (12 declarations) |
| [`packages/create-vibestack/src/cli.ts`](../packages/create-vibestack/src/cli.ts) | TypeScript | [spec](packages/create-vibestack/src/cli.ts.spec.md) | 44 explained · 0 partial · 0 opaque (44 declarations) |
| [`packages/create-vibestack/src/compose.ts`](../packages/create-vibestack/src/compose.ts) | TypeScript | [spec](packages/create-vibestack/src/compose.ts.spec.md) | 33 explained · 0 partial · 0 opaque (33 declarations) |
| [`packages/create-vibestack/src/everything-dev/bos-init.ts`](../packages/create-vibestack/src/everything-dev/bos-init.ts) | TypeScript | [spec](packages/create-vibestack/src/everything-dev/bos-init.ts.spec.md) | 23 explained · 0 partial · 0 opaque (23 declarations) |
| [`packages/create-vibestack/src/excluded.ts`](../packages/create-vibestack/src/excluded.ts) | TypeScript | [spec](packages/create-vibestack/src/excluded.ts.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`packages/create-vibestack/src/external.ts`](../packages/create-vibestack/src/external.ts) | TypeScript | [spec](packages/create-vibestack/src/external.ts.spec.md) | 19 explained · 0 partial · 0 opaque (19 declarations) |
| [`packages/create-vibestack/src/modules/alchemy.ts`](../packages/create-vibestack/src/modules/alchemy.ts) | TypeScript | [spec](packages/create-vibestack/src/modules/alchemy.ts.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`packages/create-vibestack/src/modules/capacitor.ts`](../packages/create-vibestack/src/modules/capacitor.ts) | TypeScript | [spec](packages/create-vibestack/src/modules/capacitor.ts.spec.md) | 4 explained · 0 partial · 0 opaque (4 declarations) |
| [`packages/create-vibestack/src/modules/design-system.ts`](../packages/create-vibestack/src/modules/design-system.ts) | TypeScript | [spec](packages/create-vibestack/src/modules/design-system.ts.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`packages/create-vibestack/src/modules/web3-addons.ts`](../packages/create-vibestack/src/modules/web3-addons.ts) | TypeScript | [spec](packages/create-vibestack/src/modules/web3-addons.ts.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`packages/create-vibestack/src/plan.ts`](../packages/create-vibestack/src/plan.ts) | TypeScript | [spec](packages/create-vibestack/src/plan.ts.spec.md) | 51 explained · 0 partial · 0 opaque (51 declarations) |
| [`packages/create-vibestack/src/process.ts`](../packages/create-vibestack/src/process.ts) | TypeScript | [spec](packages/create-vibestack/src/process.ts.spec.md) | 4 explained · 0 partial · 0 opaque (4 declarations) |
| [`packages/create-vibestack/src/skeletons/everything-dev.ts`](../packages/create-vibestack/src/skeletons/everything-dev.ts) | TypeScript | [spec](packages/create-vibestack/src/skeletons/everything-dev.ts.spec.md) | 38 explained · 0 partial · 0 opaque (38 declarations) |
| [`packages/create-vibestack/src/skeletons/evm.ts`](../packages/create-vibestack/src/skeletons/evm.ts) | TypeScript | [spec](packages/create-vibestack/src/skeletons/evm.ts.spec.md) | 6 explained · 0 partial · 0 opaque (6 declarations) |
| [`packages/create-vibestack/src/skeletons/hybrid.ts`](../packages/create-vibestack/src/skeletons/hybrid.ts) | TypeScript | [spec](packages/create-vibestack/src/skeletons/hybrid.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`packages/create-vibestack/src/skeletons/native-uniffi.ts`](../packages/create-vibestack/src/skeletons/native-uniffi.ts) | TypeScript | [spec](packages/create-vibestack/src/skeletons/native-uniffi.ts.spec.md) | 4 explained · 0 partial · 0 opaque (4 declarations) |
| [`packages/create-vibestack/src/skeletons/python.ts`](../packages/create-vibestack/src/skeletons/python.ts) | TypeScript | [spec](packages/create-vibestack/src/skeletons/python.ts.spec.md) | 6 explained · 0 partial · 0 opaque (6 declarations) |
| [`packages/create-vibestack/src/skeletons/rust.ts`](../packages/create-vibestack/src/skeletons/rust.ts) | TypeScript | [spec](packages/create-vibestack/src/skeletons/rust.ts.spec.md) | 10 explained · 0 partial · 0 opaque (10 declarations) |
| [`packages/create-vibestack/src/skeletons/shared.ts`](../packages/create-vibestack/src/skeletons/shared.ts) | TypeScript | [spec](packages/create-vibestack/src/skeletons/shared.ts.spec.md) | 34 explained · 0 partial · 0 opaque (34 declarations) |
| [`packages/create-vibestack/src/skeletons/solana.ts`](../packages/create-vibestack/src/skeletons/solana.ts) | TypeScript | [spec](packages/create-vibestack/src/skeletons/solana.ts.spec.md) | 5 explained · 0 partial · 0 opaque (5 declarations) |
| [`packages/create-vibestack/src/skeletons/tauri.ts`](../packages/create-vibestack/src/skeletons/tauri.ts) | TypeScript | [spec](packages/create-vibestack/src/skeletons/tauri.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`packages/create-vibestack/src/skeletons/ts.ts`](../packages/create-vibestack/src/skeletons/ts.ts) | TypeScript | [spec](packages/create-vibestack/src/skeletons/ts.ts.spec.md) | 4 explained · 0 partial · 0 opaque (4 declarations) |
| [`packages/create-vibestack/test/everything-dev-fixture.ts`](../packages/create-vibestack/test/everything-dev-fixture.ts) | TypeScript | [spec](packages/create-vibestack/test/everything-dev-fixture.ts.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`packages/create-vibestack/test/fixtures/bos-init-stub.mjs`](../packages/create-vibestack/test/fixtures/bos-init-stub.mjs) | TypeScript | [spec](packages/create-vibestack/test/fixtures/bos-init-stub.mjs.spec.md) | 5 explained · 0 partial · 8 opaque (13 declarations) |
| [`packages/create-vibestack/vitest.config.ts`](../packages/create-vibestack/vitest.config.ts) | TypeScript | [spec](packages/create-vibestack/vitest.config.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`packages/studio/pack-page.ts`](../packages/studio/pack-page.ts) | TypeScript | [spec](packages/studio/pack-page.ts.spec.md) | 4 explained · 0 partial · 1 opaque (5 declarations) |
| [`packages/studio/scripts/build.mjs`](../packages/studio/scripts/build.mjs) | TypeScript | [spec](packages/studio/scripts/build.mjs.spec.md) | 25 explained · 0 partial · 7 opaque (32 declarations) |
| [`packages/studio/src/device.ts`](../packages/studio/src/device.ts) | TypeScript | [spec](packages/studio/src/device.ts.spec.md) | 23 explained · 0 partial · 0 opaque (23 declarations) |
| [`packages/studio/src/doc.ts`](../packages/studio/src/doc.ts) | TypeScript | [spec](packages/studio/src/doc.ts.spec.md) | 10 explained · 0 partial · 0 opaque (10 declarations) |
| [`packages/studio/src/graph.ts`](../packages/studio/src/graph.ts) | TypeScript | [spec](packages/studio/src/graph.ts.spec.md) | 62 explained · 0 partial · 0 opaque (62 declarations) |
| [`packages/studio/src/main.vibe`](../packages/studio/src/main.vibe) | VibeLang | [spec](packages/studio/src/main.vibe.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`packages/studio/src/markdown.ts`](../packages/studio/src/markdown.ts) | TypeScript | [spec](packages/studio/src/markdown.ts.spec.md) | 16 explained · 0 partial · 0 opaque (16 declarations) |
| [`packages/studio/src/page/App.tsx`](../packages/studio/src/page/App.tsx) | TypeScript | [spec](packages/studio/src/page/App.tsx.spec.md) | 9 explained · 0 partial · 0 opaque (9 declarations) |
| [`packages/studio/src/page/Build.tsx`](../packages/studio/src/page/Build.tsx) | TypeScript | [spec](packages/studio/src/page/Build.tsx.spec.md) | 18 explained · 0 partial · 0 opaque (18 declarations) |
| [`packages/studio/src/page/Components.tsx`](../packages/studio/src/page/Components.tsx) | TypeScript | [spec](packages/studio/src/page/Components.tsx.spec.md) | 22 explained · 0 partial · 0 opaque (22 declarations) |
| [`packages/studio/src/page/Prototypes.tsx`](../packages/studio/src/page/Prototypes.tsx) | TypeScript | [spec](packages/studio/src/page/Prototypes.tsx.spec.md) | 8 explained · 0 partial · 0 opaque (8 declarations) |
| [`packages/studio/src/page/Rail.tsx`](../packages/studio/src/page/Rail.tsx) | TypeScript | [spec](packages/studio/src/page/Rail.tsx.spec.md) | 7 explained · 0 partial · 0 opaque (7 declarations) |
| [`packages/studio/src/page/Spec.tsx`](../packages/studio/src/page/Spec.tsx) | TypeScript | [spec](packages/studio/src/page/Spec.tsx.spec.md) | 23 explained · 0 partial · 0 opaque (23 declarations) |
| [`packages/studio/src/page/SplitView.tsx`](../packages/studio/src/page/SplitView.tsx) | TypeScript | [spec](packages/studio/src/page/SplitView.tsx.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`packages/studio/src/page/StateGraph.tsx`](../packages/studio/src/page/StateGraph.tsx) | TypeScript | [spec](packages/studio/src/page/StateGraph.tsx.spec.md) | 44 explained · 0 partial · 0 opaque (44 declarations) |
| [`packages/studio/src/page/TopBar.tsx`](../packages/studio/src/page/TopBar.tsx) | TypeScript | [spec](packages/studio/src/page/TopBar.tsx.spec.md) | 5 explained · 0 partial · 0 opaque (5 declarations) |
| [`packages/studio/src/page/componentsModel.ts`](../packages/studio/src/page/componentsModel.ts) | TypeScript | [spec](packages/studio/src/page/componentsModel.ts.spec.md) | 22 explained · 1 partial · 1 opaque (24 declarations) |
| [`packages/studio/src/page/main.tsx`](../packages/studio/src/page/main.tsx) | TypeScript | [spec](packages/studio/src/page/main.tsx.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`packages/studio/src/page/projectView.ts`](../packages/studio/src/page/projectView.ts) | TypeScript | [spec](packages/studio/src/page/projectView.ts.spec.md) | 5 explained · 0 partial · 0 opaque (5 declarations) |
| [`packages/studio/src/page/studio.ts`](../packages/studio/src/page/studio.ts) | TypeScript | [spec](packages/studio/src/page/studio.ts.spec.md) | 140 explained · 5 partial · 0 opaque (145 declarations) |
| [`packages/studio/src/page/text.tsx`](../packages/studio/src/page/text.tsx) | TypeScript | [spec](packages/studio/src/page/text.tsx.spec.md) | 22 explained · 0 partial · 0 opaque (22 declarations) |
| [`packages/studio/src/preview.ts`](../packages/studio/src/preview.ts) | TypeScript | [spec](packages/studio/src/preview.ts.spec.md) | 45 explained · 0 partial · 0 opaque (45 declarations) |
| [`packages/studio/src/project.ts`](../packages/studio/src/project.ts) | TypeScript | [spec](packages/studio/src/project.ts.spec.md) | 84 explained · 1 partial · 0 opaque (85 declarations) |
| [`packages/studio/src/prototype-types.ts`](../packages/studio/src/prototype-types.ts) | TypeScript | [spec](packages/studio/src/prototype-types.ts.spec.md) | 12 explained · 0 partial · 0 opaque (12 declarations) |
| [`packages/studio/src/prototypes.ts`](../packages/studio/src/prototypes.ts) | TypeScript | [spec](packages/studio/src/prototypes.ts.spec.md) | 49 explained · 0 partial · 0 opaque (49 declarations) |
| [`packages/studio/src/server.vibe`](../packages/studio/src/server.vibe) | VibeLang | [spec](packages/studio/src/server.vibe.spec.md) | 40 explained · 0 partial · 0 opaque (40 declarations) |
| [`packages/studio/test/served.vibe`](../packages/studio/test/served.vibe) | VibeLang | [spec](packages/studio/test/served.vibe.spec.md) | 4 explained · 0 partial · 1 opaque (5 declarations) |
| [`packages/studio/vite.config.ts`](../packages/studio/vite.config.ts) | TypeScript | [spec](packages/studio/vite.config.ts.spec.md) | 15 explained · 0 partial · 0 opaque (15 declarations) |
| [`packages/studio/vitest.config.ts`](../packages/studio/vitest.config.ts) | TypeScript | [spec](packages/studio/vitest.config.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`packages/vibestack/bin/spec.js`](../packages/vibestack/bin/spec.js) | TypeScript | [spec](packages/vibestack/bin/spec.js.spec.md) | 3 explained · 0 partial · 1 opaque (4 declarations) |
| [`packages/vibestack/scripts/build.mjs`](../packages/vibestack/scripts/build.mjs) | TypeScript | [spec](packages/vibestack/scripts/build.mjs.spec.md) | 24 explained · 0 partial · 4 opaque (28 declarations) |
| [`packages/vibestack/src/action.ts`](../packages/vibestack/src/action.ts) | TypeScript | [spec](packages/vibestack/src/action.ts.spec.md) | 20 explained · 0 partial · 0 opaque (20 declarations) |
| [`packages/vibestack/src/alchemy.ts`](../packages/vibestack/src/alchemy.ts) | TypeScript | [spec](packages/vibestack/src/alchemy.ts.spec.md) | 78 explained · 1 partial · 0 opaque (79 declarations) |
| [`packages/vibestack/src/cache.ts`](../packages/vibestack/src/cache.ts) | TypeScript | [spec](packages/vibestack/src/cache.ts.spec.md) | 171 explained · 3 partial · 1 opaque (175 declarations) |
| [`packages/vibestack/src/chromium.ts`](../packages/vibestack/src/chromium.ts) | TypeScript | [spec](packages/vibestack/src/chromium.ts.spec.md) | 27 explained · 0 partial · 1 opaque (28 declarations) |
| [`packages/vibestack/src/commands.ts`](../packages/vibestack/src/commands.ts) | TypeScript | [spec](packages/vibestack/src/commands.ts.spec.md) | 41 explained · 2 partial · 0 opaque (43 declarations) |
| [`packages/vibestack/src/compare.ts`](../packages/vibestack/src/compare.ts) | TypeScript | [spec](packages/vibestack/src/compare.ts.spec.md) | 20 explained · 0 partial · 0 opaque (20 declarations) |
| [`packages/vibestack/src/config.ts`](../packages/vibestack/src/config.ts) | TypeScript | [spec](packages/vibestack/src/config.ts.spec.md) | 96 explained · 0 partial · 0 opaque (96 declarations) |
| [`packages/vibestack/src/conform-worker.ts`](../packages/vibestack/src/conform-worker.ts) | TypeScript | [spec](packages/vibestack/src/conform-worker.ts.spec.md) | 7 explained · 0 partial · 1 opaque (8 declarations) |
| [`packages/vibestack/src/conform.ts`](../packages/vibestack/src/conform.ts) | TypeScript | [spec](packages/vibestack/src/conform.ts.spec.md) | 48 explained · 1 partial · 0 opaque (49 declarations) |
| [`packages/vibestack/src/conformance.ts`](../packages/vibestack/src/conformance.ts) | TypeScript | [spec](packages/vibestack/src/conformance.ts.spec.md) | 50 explained · 2 partial · 0 opaque (52 declarations) |
| [`packages/vibestack/src/design/cli.ts`](../packages/vibestack/src/design/cli.ts) | TypeScript | [spec](packages/vibestack/src/design/cli.ts.spec.md) | 3 explained · 0 partial · 2 opaque (5 declarations) |
| [`packages/vibestack/src/design/eslint.ts`](../packages/vibestack/src/design/eslint.ts) | TypeScript | [spec](packages/vibestack/src/design/eslint.ts.spec.md) | 18 explained · 0 partial · 0 opaque (18 declarations) |
| [`packages/vibestack/src/design/generate.ts`](../packages/vibestack/src/design/generate.ts) | TypeScript | [spec](packages/vibestack/src/design/generate.ts.spec.md) | 14 explained · 0 partial · 1 opaque (15 declarations) |
| [`packages/vibestack/src/design/project.ts`](../packages/vibestack/src/design/project.ts) | TypeScript | [spec](packages/vibestack/src/design/project.ts.spec.md) | 5 explained · 0 partial · 0 opaque (5 declarations) |
| [`packages/vibestack/src/design/test/fixtures/bad.tsx`](../packages/vibestack/src/design/test/fixtures/bad.tsx) | TypeScript | [spec](packages/vibestack/src/design/test/fixtures/bad.tsx.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`packages/vibestack/src/design/test/fixtures/good.tsx`](../packages/vibestack/src/design/test/fixtures/good.tsx) | TypeScript | [spec](packages/vibestack/src/design/test/fixtures/good.tsx.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`packages/vibestack/src/design/test/fixtures/scales.tsx`](../packages/vibestack/src/design/test/fixtures/scales.tsx) | TypeScript | [spec](packages/vibestack/src/design/test/fixtures/scales.tsx.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`packages/vibestack/src/design/tokens.ts`](../packages/vibestack/src/design/tokens.ts) | TypeScript | [spec](packages/vibestack/src/design/tokens.ts.spec.md) | 29 explained · 0 partial · 0 opaque (29 declarations) |
| [`packages/vibestack/src/device-native.ts`](../packages/vibestack/src/device-native.ts) | TypeScript | [spec](packages/vibestack/src/device-native.ts.spec.md) | 54 explained · 0 partial · 0 opaque (54 declarations) |
| [`packages/vibestack/src/device-web.ts`](../packages/vibestack/src/device-web.ts) | TypeScript | [spec](packages/vibestack/src/device-web.ts.spec.md) | 26 explained · 0 partial · 0 opaque (26 declarations) |
| [`packages/vibestack/src/device.ts`](../packages/vibestack/src/device.ts) | TypeScript | [spec](packages/vibestack/src/device.ts.spec.md) | 16 explained · 0 partial · 0 opaque (16 declarations) |
| [`packages/vibestack/src/doctor.ts`](../packages/vibestack/src/doctor.ts) | TypeScript | [spec](packages/vibestack/src/doctor.ts.spec.md) | 94 explained · 0 partial · 0 opaque (94 declarations) |
| [`packages/vibestack/src/emulate/cli.ts`](../packages/vibestack/src/emulate/cli.ts) | TypeScript | [spec](packages/vibestack/src/emulate/cli.ts.spec.md) | 20 explained · 0 partial · 0 opaque (20 declarations) |
| [`packages/vibestack/src/emulate/fixtures.ts`](../packages/vibestack/src/emulate/fixtures.ts) | TypeScript | [spec](packages/vibestack/src/emulate/fixtures.ts.spec.md) | 36 explained · 0 partial · 0 opaque (36 declarations) |
| [`packages/vibestack/src/emulate/index.ts`](../packages/vibestack/src/emulate/index.ts) | TypeScript | [spec](packages/vibestack/src/emulate/index.ts.spec.md) | 8 explained · 0 partial · 0 opaque (8 declarations) |
| [`packages/vibestack/src/emulate/registry.ts`](../packages/vibestack/src/emulate/registry.ts) | TypeScript | [spec](packages/vibestack/src/emulate/registry.ts.spec.md) | 86 explained · 0 partial · 0 opaque (86 declarations) |
| [`packages/vibestack/src/emulate/response.ts`](../packages/vibestack/src/emulate/response.ts) | TypeScript | [spec](packages/vibestack/src/emulate/response.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`packages/vibestack/src/emulate/runtime.ts`](../packages/vibestack/src/emulate/runtime.ts) | TypeScript | [spec](packages/vibestack/src/emulate/runtime.ts.spec.md) | 32 explained · 0 partial · 0 opaque (32 declarations) |
| [`packages/vibestack/src/emulate/server.ts`](../packages/vibestack/src/emulate/server.ts) | TypeScript | [spec](packages/vibestack/src/emulate/server.ts.spec.md) | 81 explained · 1 partial · 0 opaque (82 declarations) |
| [`packages/vibestack/src/emulate/twins.ts`](../packages/vibestack/src/emulate/twins.ts) | TypeScript | [spec](packages/vibestack/src/emulate/twins.ts.spec.md) | 11 explained · 0 partial · 0 opaque (11 declarations) |
| [`packages/vibestack/src/emulate/verify.ts`](../packages/vibestack/src/emulate/verify.ts) | TypeScript | [spec](packages/vibestack/src/emulate/verify.ts.spec.md) | 43 explained · 0 partial · 0 opaque (43 declarations) |
| [`packages/vibestack/src/emulate/website.ts`](../packages/vibestack/src/emulate/website.ts) | TypeScript | [spec](packages/vibestack/src/emulate/website.ts.spec.md) | 5 explained · 0 partial · 0 opaque (5 declarations) |
| [`packages/vibestack/src/eslint.ts`](../packages/vibestack/src/eslint.ts) | TypeScript | [spec](packages/vibestack/src/eslint.ts.spec.md) | 297 explained · 0 partial · 0 opaque (297 declarations) |
| [`packages/vibestack/src/explore.ts`](../packages/vibestack/src/explore.ts) | TypeScript | [spec](packages/vibestack/src/explore.ts.spec.md) | 42 explained · 1 partial · 0 opaque (43 declarations) |
| [`packages/vibestack/src/formal.ts`](../packages/vibestack/src/formal.ts) | TypeScript | [spec](packages/vibestack/src/formal.ts.spec.md) | 4 explained · 0 partial · 0 opaque (4 declarations) |
| [`packages/vibestack/src/gen-fast.ts`](../packages/vibestack/src/gen-fast.ts) | TypeScript | [spec](packages/vibestack/src/gen-fast.ts.spec.md) | 60 explained · 0 partial · 0 opaque (60 declarations) |
| [`packages/vibestack/src/gen.ts`](../packages/vibestack/src/gen.ts) | TypeScript | [spec](packages/vibestack/src/gen.ts.spec.md) | 12 explained · 0 partial · 0 opaque (12 declarations) |
| [`packages/vibestack/src/guard.ts`](../packages/vibestack/src/guard.ts) | TypeScript | [spec](packages/vibestack/src/guard.ts.spec.md) | 266 explained · 0 partial · 0 opaque (266 declarations) |
| [`packages/vibestack/src/installed.ts`](../packages/vibestack/src/installed.ts) | TypeScript | [spec](packages/vibestack/src/installed.ts.spec.md) | 43 explained · 1 partial · 0 opaque (44 declarations) |
| [`packages/vibestack/src/kinds.ts`](../packages/vibestack/src/kinds.ts) | TypeScript | [spec](packages/vibestack/src/kinds.ts.spec.md) | 10 explained · 0 partial · 0 opaque (10 declarations) |
| [`packages/vibestack/src/lint-polyglot.ts`](../packages/vibestack/src/lint-polyglot.ts) | TypeScript | [spec](packages/vibestack/src/lint-polyglot.ts.spec.md) | 77 explained · 0 partial · 0 opaque (77 declarations) |
| [`packages/vibestack/src/lsc-worker.ts`](../packages/vibestack/src/lsc-worker.ts) | TypeScript | [spec](packages/vibestack/src/lsc-worker.ts.spec.md) | 33 explained · 0 partial · 1 opaque (34 declarations) |
| [`packages/vibestack/src/machine.ts`](../packages/vibestack/src/machine.ts) | TypeScript | [spec](packages/vibestack/src/machine.ts.spec.md) | 22 explained · 0 partial · 0 opaque (22 declarations) |
| [`packages/vibestack/src/memory-preload.ts`](../packages/vibestack/src/memory-preload.ts) | TypeScript | [spec](packages/vibestack/src/memory-preload.ts.spec.md) | 2 explained · 0 partial · 3 opaque (5 declarations) |
| [`packages/vibestack/src/memory.ts`](../packages/vibestack/src/memory.ts) | TypeScript | [spec](packages/vibestack/src/memory.ts.spec.md) | 70 explained · 2 partial · 0 opaque (72 declarations) |
| [`packages/vibestack/src/mutate.ts`](../packages/vibestack/src/mutate.ts) | TypeScript | [spec](packages/vibestack/src/mutate.ts.spec.md) | 18 explained · 0 partial · 0 opaque (18 declarations) |
| [`packages/vibestack/src/package.ts`](../packages/vibestack/src/package.ts) | TypeScript | [spec](packages/vibestack/src/package.ts.spec.md) | 23 explained · 0 partial · 0 opaque (23 declarations) |
| [`packages/vibestack/src/parse.ts`](../packages/vibestack/src/parse.ts) | TypeScript | [spec](packages/vibestack/src/parse.ts.spec.md) | 38 explained · 0 partial · 0 opaque (38 declarations) |
| [`packages/vibestack/src/path-entries.ts`](../packages/vibestack/src/path-entries.ts) | TypeScript | [spec](packages/vibestack/src/path-entries.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`packages/vibestack/src/pipeline.ts`](../packages/vibestack/src/pipeline.ts) | TypeScript | [spec](packages/vibestack/src/pipeline.ts.spec.md) | 101 explained · 2 partial · 0 opaque (103 declarations) |
| [`packages/vibestack/src/prototype-notes.ts`](../packages/vibestack/src/prototype-notes.ts) | TypeScript | [spec](packages/vibestack/src/prototype-notes.ts.spec.md) | 4 explained · 0 partial · 0 opaque (4 declarations) |
| [`packages/vibestack/src/prove.ts`](../packages/vibestack/src/prove.ts) | TypeScript | [spec](packages/vibestack/src/prove.ts.spec.md) | 90 explained · 0 partial · 0 opaque (90 declarations) |
| [`packages/vibestack/src/python-contracts.ts`](../packages/vibestack/src/python-contracts.ts) | TypeScript | [spec](packages/vibestack/src/python-contracts.ts.spec.md) | 4 explained · 0 partial · 0 opaque (4 declarations) |
| [`packages/vibestack/src/qa/cache.ts`](../packages/vibestack/src/qa/cache.ts) | TypeScript | [spec](packages/vibestack/src/qa/cache.ts.spec.md) | 115 explained · 0 partial · 0 opaque (115 declarations) |
| [`packages/vibestack/src/qa/cli.ts`](../packages/vibestack/src/qa/cli.ts) | TypeScript | [spec](packages/vibestack/src/qa/cli.ts.spec.md) | 30 explained · 0 partial · 0 opaque (30 declarations) |
| [`packages/vibestack/src/qa/evidence.ts`](../packages/vibestack/src/qa/evidence.ts) | TypeScript | [spec](packages/vibestack/src/qa/evidence.ts.spec.md) | 20 explained · 0 partial · 0 opaque (20 declarations) |
| [`packages/vibestack/src/qa/index.ts`](../packages/vibestack/src/qa/index.ts) | TypeScript | [spec](packages/vibestack/src/qa/index.ts.spec.md) | 5 explained · 0 partial · 0 opaque (5 declarations) |
| [`packages/vibestack/src/qa/markup.ts`](../packages/vibestack/src/qa/markup.ts) | TypeScript | [spec](packages/vibestack/src/qa/markup.ts.spec.md) | 9 explained · 0 partial · 0 opaque (9 declarations) |
| [`packages/vibestack/src/qa/runners.ts`](../packages/vibestack/src/qa/runners.ts) | TypeScript | [spec](packages/vibestack/src/qa/runners.ts.spec.md) | 91 explained · 0 partial · 0 opaque (91 declarations) |
| [`packages/vibestack/src/qa/stories.ts`](../packages/vibestack/src/qa/stories.ts) | TypeScript | [spec](packages/vibestack/src/qa/stories.ts.spec.md) | 38 explained · 0 partial · 0 opaque (38 declarations) |
| [`packages/vibestack/src/redact.ts`](../packages/vibestack/src/redact.ts) | TypeScript | [spec](packages/vibestack/src/redact.ts.spec.md) | 52 explained · 0 partial · 0 opaque (52 declarations) |
| [`packages/vibestack/src/remote/adopt.ts`](../packages/vibestack/src/remote/adopt.ts) | TypeScript | [spec](packages/vibestack/src/remote/adopt.ts.spec.md) | 36 explained · 0 partial · 0 opaque (36 declarations) |
| [`packages/vibestack/src/remote/agent.ts`](../packages/vibestack/src/remote/agent.ts) | TypeScript | [spec](packages/vibestack/src/remote/agent.ts.spec.md) | 5 explained · 0 partial · 0 opaque (5 declarations) |
| [`packages/vibestack/src/remote/boat.ts`](../packages/vibestack/src/remote/boat.ts) | TypeScript | [spec](packages/vibestack/src/remote/boat.ts.spec.md) | 27 explained · 1 partial · 0 opaque (28 declarations) |
| [`packages/vibestack/src/remote/box.ts`](../packages/vibestack/src/remote/box.ts) | TypeScript | [spec](packages/vibestack/src/remote/box.ts.spec.md) | 116 explained · 4 partial · 1 opaque (121 declarations) |
| [`packages/vibestack/src/remote/cli.ts`](../packages/vibestack/src/remote/cli.ts) | TypeScript | [spec](packages/vibestack/src/remote/cli.ts.spec.md) | 59 explained · 1 partial · 1 opaque (61 declarations) |
| [`packages/vibestack/src/remote/client.ts`](../packages/vibestack/src/remote/client.ts) | TypeScript | [spec](packages/vibestack/src/remote/client.ts.spec.md) | 86 explained · 2 partial · 0 opaque (88 declarations) |
| [`packages/vibestack/src/remote/depot.ts`](../packages/vibestack/src/remote/depot.ts) | TypeScript | [spec](packages/vibestack/src/remote/depot.ts.spec.md) | 41 explained · 0 partial · 0 opaque (41 declarations) |
| [`packages/vibestack/src/remote/image.ts`](../packages/vibestack/src/remote/image.ts) | TypeScript | [spec](packages/vibestack/src/remote/image.ts.spec.md) | 31 explained · 0 partial · 0 opaque (31 declarations) |
| [`packages/vibestack/src/remote/job.ts`](../packages/vibestack/src/remote/job.ts) | TypeScript | [spec](packages/vibestack/src/remote/job.ts.spec.md) | 66 explained · 0 partial · 0 opaque (66 declarations) |
| [`packages/vibestack/src/remote/lock.ts`](../packages/vibestack/src/remote/lock.ts) | TypeScript | [spec](packages/vibestack/src/remote/lock.ts.spec.md) | 22 explained · 0 partial · 0 opaque (22 declarations) |
| [`packages/vibestack/src/remote/machine.ts`](../packages/vibestack/src/remote/machine.ts) | TypeScript | [spec](packages/vibestack/src/remote/machine.ts.spec.md) | 40 explained · 0 partial · 0 opaque (40 declarations) |
| [`packages/vibestack/src/remote/packs.ts`](../packages/vibestack/src/remote/packs.ts) | TypeScript | [spec](packages/vibestack/src/remote/packs.ts.spec.md) | 85 explained · 0 partial · 0 opaque (85 declarations) |
| [`packages/vibestack/src/remote/prepare.ts`](../packages/vibestack/src/remote/prepare.ts) | TypeScript | [spec](packages/vibestack/src/remote/prepare.ts.spec.md) | 44 explained · 1 partial · 0 opaque (45 declarations) |
| [`packages/vibestack/src/remote/presets.ts`](../packages/vibestack/src/remote/presets.ts) | TypeScript | [spec](packages/vibestack/src/remote/presets.ts.spec.md) | 11 explained · 0 partial · 0 opaque (11 declarations) |
| [`packages/vibestack/src/remote/project.ts`](../packages/vibestack/src/remote/project.ts) | TypeScript | [spec](packages/vibestack/src/remote/project.ts.spec.md) | 45 explained · 0 partial · 0 opaque (45 declarations) |
| [`packages/vibestack/src/remote/provider.ts`](../packages/vibestack/src/remote/provider.ts) | TypeScript | [spec](packages/vibestack/src/remote/provider.ts.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`packages/vibestack/src/remote/ssh.ts`](../packages/vibestack/src/remote/ssh.ts) | TypeScript | [spec](packages/vibestack/src/remote/ssh.ts.spec.md) | 15 explained · 0 partial · 0 opaque (15 declarations) |
| [`packages/vibestack/src/remote/test/files.ts`](../packages/vibestack/src/remote/test/files.ts) | TypeScript | [spec](packages/vibestack/src/remote/test/files.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`packages/vibestack/src/remote/test/helpers.ts`](../packages/vibestack/src/remote/test/helpers.ts) | TypeScript | [spec](packages/vibestack/src/remote/test/helpers.ts.spec.md) | 33 explained · 2 partial · 0 opaque (35 declarations) |
| [`packages/vibestack/src/remote/tree.ts`](../packages/vibestack/src/remote/tree.ts) | TypeScript | [spec](packages/vibestack/src/remote/tree.ts.spec.md) | 40 explained · 1 partial · 0 opaque (41 declarations) |
| [`packages/vibestack/src/remote/warm.ts`](../packages/vibestack/src/remote/warm.ts) | TypeScript | [spec](packages/vibestack/src/remote/warm.ts.spec.md) | 32 explained · 0 partial · 0 opaque (32 declarations) |
| [`packages/vibestack/src/remote/wire.ts`](../packages/vibestack/src/remote/wire.ts) | TypeScript | [spec](packages/vibestack/src/remote/wire.ts.spec.md) | 37 explained · 0 partial · 0 opaque (37 declarations) |
| [`packages/vibestack/src/remote-cache.ts`](../packages/vibestack/src/remote-cache.ts) | TypeScript | [spec](packages/vibestack/src/remote-cache.ts.spec.md) | 41 explained · 2 partial · 0 opaque (43 declarations) |
| [`packages/vibestack/src/review.ts`](../packages/vibestack/src/review.ts) | TypeScript | [spec](packages/vibestack/src/review.ts.spec.md) | 61 explained · 0 partial · 0 opaque (61 declarations) |
| [`packages/vibestack/src/run.ts`](../packages/vibestack/src/run.ts) | TypeScript | [spec](packages/vibestack/src/run.ts.spec.md) | 80 explained · 6 partial · 1 opaque (87 declarations) |
| [`packages/vibestack/src/scan.ts`](../packages/vibestack/src/scan.ts) | TypeScript | [spec](packages/vibestack/src/scan.ts.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`packages/vibestack/src/simulate.ts`](../packages/vibestack/src/simulate.ts) | TypeScript | [spec](packages/vibestack/src/simulate.ts.spec.md) | 46 explained · 2 partial · 0 opaque (48 declarations) |
| [`packages/vibestack/src/simulator.ts`](../packages/vibestack/src/simulator.ts) | TypeScript | [spec](packages/vibestack/src/simulator.ts.spec.md) | 26 explained · 1 partial · 1 opaque (28 declarations) |
| [`packages/vibestack/src/skill-links.ts`](../packages/vibestack/src/skill-links.ts) | TypeScript | [spec](packages/vibestack/src/skill-links.ts.spec.md) | 85 explained · 0 partial · 1 opaque (86 declarations) |
| [`packages/vibestack/src/spec.ts`](../packages/vibestack/src/spec.ts) | TypeScript | [spec](packages/vibestack/src/spec.ts.spec.md) | 11 explained · 0 partial · 4 opaque (15 declarations) |
| [`packages/vibestack/src/stories/analyze.ts`](../packages/vibestack/src/stories/analyze.ts) | TypeScript | [spec](packages/vibestack/src/stories/analyze.ts.spec.md) | 42 explained · 0 partial · 0 opaque (42 declarations) |
| [`packages/vibestack/src/stories/cli.ts`](../packages/vibestack/src/stories/cli.ts) | TypeScript | [spec](packages/vibestack/src/stories/cli.ts.spec.md) | 5 explained · 0 partial · 3 opaque (8 declarations) |
| [`packages/vibestack/src/stories/emit.ts`](../packages/vibestack/src/stories/emit.ts) | TypeScript | [spec](packages/vibestack/src/stories/emit.ts.spec.md) | 23 explained · 0 partial · 0 opaque (23 declarations) |
| [`packages/vibestack/src/stories/meta.ts`](../packages/vibestack/src/stories/meta.ts) | TypeScript | [spec](packages/vibestack/src/stories/meta.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`packages/vibestack/src/stories/storybook.ts`](../packages/vibestack/src/stories/storybook.ts) | TypeScript | [spec](packages/vibestack/src/stories/storybook.ts.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`packages/vibestack/src/stories/test/fixtures/metadata/src/Card.tsx`](../packages/vibestack/src/stories/test/fixtures/metadata/src/Card.tsx) | TypeScript | [spec](packages/vibestack/src/stories/test/fixtures/metadata/src/Card.tsx.spec.md) | 2 explained · 1 partial · 0 opaque (3 declarations) |
| [`packages/vibestack/src/stories/test/fixtures/src/Chip.stories.tsx`](../packages/vibestack/src/stories/test/fixtures/src/Chip.stories.tsx) | TypeScript | [spec](packages/vibestack/src/stories/test/fixtures/src/Chip.stories.tsx.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`packages/vibestack/src/stories/test/fixtures/src/Chip.tsx`](../packages/vibestack/src/stories/test/fixtures/src/Chip.tsx) | TypeScript | [spec](packages/vibestack/src/stories/test/fixtures/src/Chip.tsx.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`packages/vibestack/src/stories/test/fixtures/src/Kinds.tsx`](../packages/vibestack/src/stories/test/fixtures/src/Kinds.tsx) | TypeScript | [spec](packages/vibestack/src/stories/test/fixtures/src/Kinds.tsx.spec.md) | 4 explained · 0 partial · 0 opaque (4 declarations) |
| [`packages/vibestack/src/stories/test/fixtures/src/Many.tsx`](../packages/vibestack/src/stories/test/fixtures/src/Many.tsx) | TypeScript | [spec](packages/vibestack/src/stories/test/fixtures/src/Many.tsx.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`packages/vibestack/src/stories/test/fixtures/src/Meter.meta.ts`](../packages/vibestack/src/stories/test/fixtures/src/Meter.meta.ts) | TypeScript | [spec](packages/vibestack/src/stories/test/fixtures/src/Meter.meta.ts.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`packages/vibestack/src/stories/test/fixtures/src/Meter.tsx`](../packages/vibestack/src/stories/test/fixtures/src/Meter.tsx) | TypeScript | [spec](packages/vibestack/src/stories/test/fixtures/src/Meter.tsx.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`packages/vibestack/src/stories/test/fixtures/src/Receipt.tsx`](../packages/vibestack/src/stories/test/fixtures/src/Receipt.tsx) | TypeScript | [spec](packages/vibestack/src/stories/test/fixtures/src/Receipt.tsx.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`packages/vibestack/src/stories/test/fixtures/src/Table.tsx`](../packages/vibestack/src/stories/test/fixtures/src/Table.tsx) | TypeScript | [spec](packages/vibestack/src/stories/test/fixtures/src/Table.tsx.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`packages/vibestack/src/stories/test/fixtures/src/Tag.tsx`](../packages/vibestack/src/stories/test/fixtures/src/Tag.tsx) | TypeScript | [spec](packages/vibestack/src/stories/test/fixtures/src/Tag.tsx.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`packages/vibestack/src/stories/test/fixtures/src/shades.ts`](../packages/vibestack/src/stories/test/fixtures/src/shades.ts) | TypeScript | [spec](packages/vibestack/src/stories/test/fixtures/src/shades.ts.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`packages/vibestack/src/stories/variants.ts`](../packages/vibestack/src/stories/variants.ts) | TypeScript | [spec](packages/vibestack/src/stories/variants.ts.spec.md) | 12 explained · 0 partial · 0 opaque (12 declarations) |
| [`packages/vibestack/src/targets/index.ts`](../packages/vibestack/src/targets/index.ts) | TypeScript | [spec](packages/vibestack/src/targets/index.ts.spec.md) | 22 explained · 0 partial · 0 opaque (22 declarations) |
| [`packages/vibestack/src/targets/kotlin.ts`](../packages/vibestack/src/targets/kotlin.ts) | TypeScript | [spec](packages/vibestack/src/targets/kotlin.ts.spec.md) | 31 explained · 0 partial · 0 opaque (31 declarations) |
| [`packages/vibestack/src/targets/python.ts`](../packages/vibestack/src/targets/python.ts) | TypeScript | [spec](packages/vibestack/src/targets/python.ts.spec.md) | 62 explained · 1 partial · 0 opaque (63 declarations) |
| [`packages/vibestack/src/targets/rust-inputs.ts`](../packages/vibestack/src/targets/rust-inputs.ts) | TypeScript | [spec](packages/vibestack/src/targets/rust-inputs.ts.spec.md) | 7 explained · 0 partial · 0 opaque (7 declarations) |
| [`packages/vibestack/src/targets/rust.ts`](../packages/vibestack/src/targets/rust.ts) | TypeScript | [spec](packages/vibestack/src/targets/rust.ts.spec.md) | 60 explained · 0 partial · 0 opaque (60 declarations) |
| [`packages/vibestack/src/targets/shared.ts`](../packages/vibestack/src/targets/shared.ts) | TypeScript | [spec](packages/vibestack/src/targets/shared.ts.spec.md) | 39 explained · 0 partial · 0 opaque (39 declarations) |
| [`packages/vibestack/src/targets/solana-idl.ts`](../packages/vibestack/src/targets/solana-idl.ts) | TypeScript | [spec](packages/vibestack/src/targets/solana-idl.ts.spec.md) | 46 explained · 0 partial · 0 opaque (46 declarations) |
| [`packages/vibestack/src/targets/solana.ts`](../packages/vibestack/src/targets/solana.ts) | TypeScript | [spec](packages/vibestack/src/targets/solana.ts.spec.md) | 42 explained · 0 partial · 0 opaque (42 declarations) |
| [`packages/vibestack/src/targets/solidity.ts`](../packages/vibestack/src/targets/solidity.ts) | TypeScript | [spec](packages/vibestack/src/targets/solidity.ts.spec.md) | 61 explained · 0 partial · 0 opaque (61 declarations) |
| [`packages/vibestack/src/targets/stamps.ts`](../packages/vibestack/src/targets/stamps.ts) | TypeScript | [spec](packages/vibestack/src/targets/stamps.ts.spec.md) | 30 explained · 0 partial · 0 opaque (30 declarations) |
| [`packages/vibestack/src/targets/swift.ts`](../packages/vibestack/src/targets/swift.ts) | TypeScript | [spec](packages/vibestack/src/targets/swift.ts.spec.md) | 65 explained · 0 partial · 0 opaque (65 declarations) |
| [`packages/vibestack/src/targets/test/_helpers.ts`](../packages/vibestack/src/targets/test/_helpers.ts) | TypeScript | [spec](packages/vibestack/src/targets/test/_helpers.ts.spec.md) | 12 explained · 0 partial · 0 opaque (12 declarations) |
| [`packages/vibestack/src/targets/test/_wire.ts`](../packages/vibestack/src/targets/test/_wire.ts) | TypeScript | [spec](packages/vibestack/src/targets/test/_wire.ts.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`packages/vibestack/src/targets/ts.ts`](../packages/vibestack/src/targets/ts.ts) | TypeScript | [spec](packages/vibestack/src/targets/ts.ts.spec.md) | 15 explained · 0 partial · 0 opaque (15 declarations) |
| [`packages/vibestack/src/targets/types.ts`](../packages/vibestack/src/targets/types.ts) | TypeScript | [spec](packages/vibestack/src/targets/types.ts.spec.md) | 13 explained · 0 partial · 0 opaque (13 declarations) |
| [`packages/vibestack/src/tasks.ts`](../packages/vibestack/src/tasks.ts) | TypeScript | [spec](packages/vibestack/src/tasks.ts.spec.md) | 34 explained · 0 partial · 0 opaque (34 declarations) |
| [`packages/vibestack/src/testing/check.ts`](../packages/vibestack/src/testing/check.ts) | TypeScript | [spec](packages/vibestack/src/testing/check.ts.spec.md) | 48 explained · 0 partial · 0 opaque (48 declarations) |
| [`packages/vibestack/src/testing/conformance.ts`](../packages/vibestack/src/testing/conformance.ts) | TypeScript | [spec](packages/vibestack/src/testing/conformance.ts.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`packages/vibestack/src/testing/generate.ts`](../packages/vibestack/src/testing/generate.ts) | TypeScript | [spec](packages/vibestack/src/testing/generate.ts.spec.md) | 22 explained · 2 partial · 0 opaque (24 declarations) |
| [`packages/vibestack/src/testing/index.ts`](../packages/vibestack/src/testing/index.ts) | TypeScript | [spec](packages/vibestack/src/testing/index.ts.spec.md) | 4 explained · 0 partial · 0 opaque (4 declarations) |
| [`packages/vibestack/src/testing/junit.ts`](../packages/vibestack/src/testing/junit.ts) | TypeScript | [spec](packages/vibestack/src/testing/junit.ts.spec.md) | 4 explained · 0 partial · 0 opaque (4 declarations) |
| [`packages/vibestack/src/testing/mbt.ts`](../packages/vibestack/src/testing/mbt.ts) | TypeScript | [spec](packages/vibestack/src/testing/mbt.ts.spec.md) | 12 explained · 1 partial · 0 opaque (13 declarations) |
| [`packages/vibestack/src/testing/plain-properties.ts`](../packages/vibestack/src/testing/plain-properties.ts) | TypeScript | [spec](packages/vibestack/src/testing/plain-properties.ts.spec.md) | 15 explained · 0 partial · 0 opaque (15 declarations) |
| [`packages/vibestack/src/testing/profile.ts`](../packages/vibestack/src/testing/profile.ts) | TypeScript | [spec](packages/vibestack/src/testing/profile.ts.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`packages/vibestack/src/testing/properties.ts`](../packages/vibestack/src/testing/properties.ts) | TypeScript | [spec](packages/vibestack/src/testing/properties.ts.spec.md) | 17 explained · 0 partial · 0 opaque (17 declarations) |
| [`packages/vibestack/src/testing/python-evidence.ts`](../packages/vibestack/src/testing/python-evidence.ts) | TypeScript | [spec](packages/vibestack/src/testing/python-evidence.ts.spec.md) | 14 explained · 0 partial · 0 opaque (14 declarations) |
| [`packages/vibestack/src/testing/rust-evidence.ts`](../packages/vibestack/src/testing/rust-evidence.ts) | TypeScript | [spec](packages/vibestack/src/testing/rust-evidence.ts.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`packages/vibestack/src/testing/rust-lex.ts`](../packages/vibestack/src/testing/rust-lex.ts) | TypeScript | [spec](packages/vibestack/src/testing/rust-lex.ts.spec.md) | 10 explained · 0 partial · 0 opaque (10 declarations) |
| [`packages/vibestack/src/testing/test/fixture/broken/src/abs.contract.ts`](../packages/vibestack/src/testing/test/fixture/broken/src/abs.contract.ts) | TypeScript | [spec](packages/vibestack/src/testing/test/fixture/broken/src/abs.contract.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`packages/vibestack/src/testing/test/fixture/broken/src/throws.schema.ts`](../packages/vibestack/src/testing/test/fixture/broken/src/throws.schema.ts) | TypeScript | [spec](packages/vibestack/src/testing/test/fixture/broken/src/throws.schema.ts.spec.md) | 0 explained · 0 partial · 1 opaque (1 declarations) |
| [`packages/vibestack/src/testing/test/fixture/good/src/lamps.ts`](../packages/vibestack/src/testing/test/fixture/good/src/lamps.ts) | TypeScript | [spec](packages/vibestack/src/testing/test/fixture/good/src/lamps.ts.spec.md) | 4 explained · 0 partial · 0 opaque (4 declarations) |
| [`packages/vibestack/src/testing/test/fixture/good/src/math.contract.ts`](../packages/vibestack/src/testing/test/fixture/good/src/math.contract.ts) | TypeScript | [spec](packages/vibestack/src/testing/test/fixture/good/src/math.contract.ts.spec.md) | 5 explained · 0 partial · 0 opaque (5 declarations) |
| [`packages/vibestack/src/testing/test/fixture/good/src/point.schema.ts`](../packages/vibestack/src/testing/test/fixture/good/src/point.schema.ts) | TypeScript | [spec](packages/vibestack/src/testing/test/fixture/good/src/point.schema.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`packages/vibestack/src/testing/test/fixture/good/src/point.vibe`](../packages/vibestack/src/testing/test/fixture/good/src/point.vibe) | VibeLang | [spec](packages/vibestack/src/testing/test/fixture/good/src/point.vibe.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`packages/vibestack/src/testing/test/fixture/good/src/user.schema.ts`](../packages/vibestack/src/testing/test/fixture/good/src/user.schema.ts) | TypeScript | [spec](packages/vibestack/src/testing/test/fixture/good/src/user.schema.ts.spec.md) | 8 explained · 0 partial · 0 opaque (8 declarations) |
| [`packages/vibestack/src/testing/test/fixture/good/vitest.config.ts`](../packages/vibestack/src/testing/test/fixture/good/vitest.config.ts) | TypeScript | [spec](packages/vibestack/src/testing/test/fixture/good/vitest.config.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`packages/vibestack/src/testing/typescript-evidence.ts`](../packages/vibestack/src/testing/typescript-evidence.ts) | TypeScript | [spec](packages/vibestack/src/testing/typescript-evidence.ts.spec.md) | 4 explained · 1 partial · 0 opaque (5 declarations) |
| [`packages/vibestack/src/testing/vitest.ts`](../packages/vibestack/src/testing/vitest.ts) | TypeScript | [spec](packages/vibestack/src/testing/vitest.ts.spec.md) | 12 explained · 0 partial · 0 opaque (12 declarations) |
| [`packages/vibestack/src/toolchain.ts`](../packages/vibestack/src/toolchain.ts) | TypeScript | [spec](packages/vibestack/src/toolchain.ts.spec.md) | 40 explained · 0 partial · 0 opaque (40 declarations) |
| [`packages/vibestack/src/trace-values.ts`](../packages/vibestack/src/trace-values.ts) | TypeScript | [spec](packages/vibestack/src/trace-values.ts.spec.md) | 7 explained · 0 partial · 0 opaque (7 declarations) |
| [`packages/vibestack/src/units.ts`](../packages/vibestack/src/units.ts) | TypeScript | [spec](packages/vibestack/src/units.ts.spec.md) | 41 explained · 0 partial · 0 opaque (41 declarations) |
| [`packages/vibestack/src/upgrade.ts`](../packages/vibestack/src/upgrade.ts) | TypeScript | [spec](packages/vibestack/src/upgrade.ts.spec.md) | 99 explained · 0 partial · 0 opaque (99 declarations) |
| [`packages/vibestack/src/util.ts`](../packages/vibestack/src/util.ts) | TypeScript | [spec](packages/vibestack/src/util.ts.spec.md) | 143 explained · 2 partial · 0 opaque (145 declarations) |
| [`packages/vibestack/src/version-check.ts`](../packages/vibestack/src/version-check.ts) | TypeScript | [spec](packages/vibestack/src/version-check.ts.spec.md) | 36 explained · 0 partial · 0 opaque (36 declarations) |
| [`packages/vibestack/src/vite.ts`](../packages/vibestack/src/vite.ts) | TypeScript | [spec](packages/vibestack/src/vite.ts.spec.md) | 74 explained · 0 partial · 0 opaque (74 declarations) |
| [`packages/vibestack/src/witness-source.ts`](../packages/vibestack/src/witness-source.ts) | TypeScript | [spec](packages/vibestack/src/witness-source.ts.spec.md) | 5 explained · 1 partial · 0 opaque (6 declarations) |
| [`packages/vibestack/src/worktrees.ts`](../packages/vibestack/src/worktrees.ts) | TypeScript | [spec](packages/vibestack/src/worktrees.ts.spec.md) | 89 explained · 0 partial · 0 opaque (89 declarations) |
| [`packages/vibestack/vitest.config.ts`](../packages/vibestack/vitest.config.ts) | TypeScript | [spec](packages/vibestack/vitest.config.ts.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`packages/vibestack/vitest.targets.config.ts`](../packages/vibestack/vitest.targets.config.ts) | TypeScript | [spec](packages/vibestack/vitest.targets.config.ts.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |

</details>

## `apps/` (25 files)

<details>
<summary>Browse all 25 specifications in <code>apps/</code></summary>

| Source | Kind | English Spec | Coverage |
| :--- | :--- | :--- | :--- |
| [`apps/site/alchemy.run.ts`](../apps/site/alchemy.run.ts) | TypeScript | [spec](apps/site/alchemy.run.ts.spec.md) | 5 explained · 0 partial · 0 opaque (5 declarations) |
| [`apps/site/deploy/probes.ts`](../apps/site/deploy/probes.ts) | TypeScript | [spec](apps/site/deploy/probes.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`apps/site/deploy/vitest.config.ts`](../apps/site/deploy/vitest.config.ts) | TypeScript | [spec](apps/site/deploy/vitest.config.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`apps/site/public/theme.js`](../apps/site/public/theme.js) | TypeScript | [spec](apps/site/public/theme.js.spec.md) | 0 explained · 0 partial · 1 opaque (1 declarations) |
| [`apps/site/src/App.tsx`](../apps/site/src/App.tsx) | TypeScript | [spec](apps/site/src/App.tsx.spec.md) | 5 explained · 0 partial · 0 opaque (5 declarations) |
| [`apps/site/src/ExplainerVideo.tsx`](../apps/site/src/ExplainerVideo.tsx) | TypeScript | [spec](apps/site/src/ExplainerVideo.tsx.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`apps/site/src/Site.tsx`](../apps/site/src/Site.tsx) | TypeScript | [spec](apps/site/src/Site.tsx.spec.md) | 4 explained · 0 partial · 0 opaque (4 declarations) |
| [`apps/site/src/SiteHeader.tsx`](../apps/site/src/SiteHeader.tsx) | TypeScript | [spec](apps/site/src/SiteHeader.tsx.spec.md) | 7 explained · 0 partial · 0 opaque (7 declarations) |
| [`apps/site/src/StackFooter.tsx`](../apps/site/src/StackFooter.tsx) | TypeScript | [spec](apps/site/src/StackFooter.tsx.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`apps/site/src/StateCanvas.tsx`](../apps/site/src/StateCanvas.tsx) | TypeScript | [spec](apps/site/src/StateCanvas.tsx.spec.md) | 10 explained · 0 partial · 0 opaque (10 declarations) |
| [`apps/site/src/StudioWindow.tsx`](../apps/site/src/StudioWindow.tsx) | TypeScript | [spec](apps/site/src/StudioWindow.tsx.spec.md) | 8 explained · 0 partial · 0 opaque (8 declarations) |
| [`apps/site/src/docs/DocsPage.tsx`](../apps/site/src/docs/DocsPage.tsx) | TypeScript | [spec](apps/site/src/docs/DocsPage.tsx.spec.md) | 8 explained · 0 partial · 0 opaque (8 declarations) |
| [`apps/site/src/docs/Markdown.tsx`](../apps/site/src/docs/Markdown.tsx) | TypeScript | [spec](apps/site/src/docs/Markdown.tsx.spec.md) | 5 explained · 0 partial · 0 opaque (5 declarations) |
| [`apps/site/src/docs/StatesFigure.tsx`](../apps/site/src/docs/StatesFigure.tsx) | TypeScript | [spec](apps/site/src/docs/StatesFigure.tsx.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |
| [`apps/site/src/docs/Steps.tsx`](../apps/site/src/docs/Steps.tsx) | TypeScript | [spec](apps/site/src/docs/Steps.tsx.spec.md) | 3 explained · 0 partial · 0 opaque (3 declarations) |
| [`apps/site/src/docs/figures.tsx`](../apps/site/src/docs/figures.tsx) | TypeScript | [spec](apps/site/src/docs/figures.tsx.spec.md) | 7 explained · 0 partial · 0 opaque (7 declarations) |
| [`apps/site/src/docs/markdown.ts`](../apps/site/src/docs/markdown.ts) | TypeScript | [spec](apps/site/src/docs/markdown.ts.spec.md) | 5 explained · 0 partial · 0 opaque (5 declarations) |
| [`apps/site/src/docs/pages.ts`](../apps/site/src/docs/pages.ts) | TypeScript | [spec](apps/site/src/docs/pages.ts.spec.md) | 2 explained · 0 partial · 0 opaque (2 declarations) |
| [`apps/site/src/docs/plugin.ts`](../apps/site/src/docs/plugin.ts) | TypeScript | [spec](apps/site/src/docs/plugin.ts.spec.md) | 38 explained · 1 partial · 0 opaque (39 declarations) |
| [`apps/site/src/docs/prerender.tsx`](../apps/site/src/docs/prerender.tsx) | TypeScript | [spec](apps/site/src/docs/prerender.tsx.spec.md) | 14 explained · 0 partial · 0 opaque (14 declarations) |
| [`apps/site/src/links.ts`](../apps/site/src/links.ts) | TypeScript | [spec](apps/site/src/links.ts.spec.md) | 7 explained · 0 partial · 0 opaque (7 declarations) |
| [`apps/site/src/main.tsx`](../apps/site/src/main.tsx) | TypeScript | [spec](apps/site/src/main.tsx.spec.md) | 7 explained · 0 partial · 1 opaque (8 declarations) |
| [`apps/site/src/studioData.ts`](../apps/site/src/studioData.ts) | TypeScript | [spec](apps/site/src/studioData.ts.spec.md) | 42 explained · 0 partial · 0 opaque (42 declarations) |
| [`apps/site/vite.config.ts`](../apps/site/vite.config.ts) | TypeScript | [spec](apps/site/vite.config.ts.spec.md) | 17 explained · 2 partial · 0 opaque (19 declarations) |
| [`apps/site/vitest.config.ts`](../apps/site/vitest.config.ts) | TypeScript | [spec](apps/site/vitest.config.ts.spec.md) | 1 explained · 0 partial · 0 opaque (1 declarations) |

</details>
