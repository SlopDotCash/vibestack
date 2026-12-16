# memory-preload.ts

*Source: [packages/vibestack/src/memory-preload.ts](../../../../packages/vibestack/src/memory-preload.ts) · TypeScript · rev `01a8b2f80704`*

## Behavior

### `dir`

*Returns `string | null`.*

Calls `new URL(import.meta.url).searchParams.get("dir")` (as `dir`).

*Source: [memory-preload.ts:7](../../../../packages/vibestack/src/memory-preload.ts#L7)*

### `(IfStatement)()`

Reads `if (dir) process.env[MEMORY_DIR] = dir;`.

*Source: [memory-preload.ts:8](../../../../packages/vibestack/src/memory-preload.ts#L8)*

### `options`

*Returns `string | undefined`.*

Calls `withoutPreload(process.env.NODE_OPTIONS, import.meta.url)` (as `options`).

*Source: [memory-preload.ts:9](../../../../packages/vibestack/src/memory-preload.ts#L9)*

### `(IfStatement)()`

Reads `if (options === undefined) delete process.env.NODE_OPTIONS; else process.env.NODE_OPTIONS = options;`.

*Source: [memory-preload.ts:10–11](../../../../packages/vibestack/src/memory-preload.ts#L10-L11)*

### `(IfStatement)()`

Reads `if (process.env.TURBO_HASH && !process.env.VIBESTACK_TASK) { process.env.VIBESTACK_TASK = "1"; try …`.

*Source: [memory-preload.ts:13–20](../../../../packages/vibestack/src/memory-preload.ts#L13-L20)*
