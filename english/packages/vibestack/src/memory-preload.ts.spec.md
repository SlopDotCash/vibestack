# memory-preload.ts

*Source: [packages/vibestack/src/memory-preload.ts](../../../../packages/vibestack/src/memory-preload.ts) · TypeScript · rev `01a8b2f80704`*

## Behavior

### `dir`

*Returns text or none.*

Calls `new URL(import.meta.url).searchParams.get("dir")`.

*Source: [memory-preload.ts:7](../../../../packages/vibestack/src/memory-preload.ts#L7)*

### `(module top-level)`

If the directory exists, updates `process.env[MEMORY_DIR] = dir`.

*Source: [memory-preload.ts:8](../../../../packages/vibestack/src/memory-preload.ts#L8)*

### `options`

*Returns optional text.*

Calls `withoutPreload(process.env.NODE_OPTIONS, import.meta.url)`.

*Source: [memory-preload.ts:9](../../../../packages/vibestack/src/memory-preload.ts#L9)*

### `(module top-level)`

- When the options is missing:
  - Reads `delete process.env.NODE_OPTIONS`.
- Otherwise:
  - Updates `process.env.NODE_OPTIONS = options`.

*Source: [memory-preload.ts:10–11](../../../../packages/vibestack/src/memory-preload.ts#L10-L11)*

### `(module top-level)`

- When `process.env.TURBO_HASH` and the process's environment vibestack task is missing:
  - Updates `process.env.VIBESTACK_TASK = "1"`.
  - Tries the following:
    - Awaits `lease(taskKeyHere(process.cwd(), process.argv))`.
    - Calls `held.track(process.pid)`.
    - Calls `process.once("exit", () => held.release())`.
    On failure: handles it with ``.

*Source: [memory-preload.ts:13–20](../../../../packages/vibestack/src/memory-preload.ts#L13-L20)*
