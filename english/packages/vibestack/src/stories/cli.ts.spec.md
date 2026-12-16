# cli.ts

*Source: [packages/vibestack/src/stories/cli.ts](../../../../../packages/vibestack/src/stories/cli.ts) · TypeScript · rev `375c100329a0`*

## Overview

```mermaid
flowchart LR
    run["run"]
    root["root"]
    once["once"]
    run --> root
    once --> run
```

## Behavior

### `(module top-level)`

Before the TypeScript compiler loads: most of a run that finds nothing changed is compiling it.

Calls `enableCompileCache()`.

*Source: [cli.ts:7](../../../../../packages/vibestack/src/stories/cli.ts#L7)*

### `argv`

Calls `process.argv.slice(2)`.

*Source: [cli.ts:10](../../../../../packages/vibestack/src/stories/cli.ts#L10)*

### `(module top-level)`

- When the first item in the argv is not "gen":
  - Calls `console.error("usage: stories gen [--watch] [--check]")`.
  - Calls `process.exit(2)`.

*Source: [cli.ts:11–14](../../../../../packages/vibestack/src/stories/cli.ts#L11-L14)*

### `root`

Calls `process.cwd()`.

*Source: [cli.ts:16](../../../../../packages/vibestack/src/stories/cli.ts#L16)*

### `run`

*Returns function returning `void) => Result`.*

Calls `generator({ root })`.

*Source: [cli.ts:17](../../../../../packages/vibestack/src/stories/cli.ts#L17)*

### `once(observe?)`

Brings the output up to date and says what changed, if anything did; false when a component could not be given stories.

*Takes optional `observe` (function returning nothing); returns yes/no flag.*

- Calls `performance.now()`.
- Calls `run(observe)`.
- Calls `index.components.reduce((sum, c) => sum + c.stories.length, 0)`.
- If the analyzed exists or `written.length` or `removed.length`, calls `console.log(`${index.components.length} components, ${stories} stories: ${analyzed} fil…`.
- Walks through each line in the diagnostics:
  - Calls `console.error(`✗ ${line}`)`.
- Returns whether the diagnostics is empty.

*Source: [cli.ts:19–27](../../../../../packages/vibestack/src/stories/cli.ts#L19-L27)*

### `(module top-level)`

- When `argv.includes("--watch")`:
  - Calls `listener(root, undefined, once)`.
  - Calls `watch(root, { recursive: true }, (_, file) => changed.change(file ?? undefined))`.
  - Calls `local.once("close", changed.close)`.
- Otherwise:
  - If `!once()` and `argv.includes("--check")`, calls `process.exit(1)`.

*Source: [cli.ts:29–33](../../../../../packages/vibestack/src/stories/cli.ts#L29-L33)*
