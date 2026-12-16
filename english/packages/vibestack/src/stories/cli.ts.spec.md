# cli.ts

*Source: [packages/vibestack/src/stories/cli.ts](../../../../../packages/vibestack/src/stories/cli.ts) · TypeScript · rev `375c100329a0`*

## Behavior

### `(module top-level)`

Before the TypeScript compiler loads: most of a run that finds nothing changed is compiling it.

Calls `enableCompileCache()`.

*Source: [cli.ts:7](../../../../../packages/vibestack/src/stories/cli.ts#L7)*

### `argv`

Calls `process.argv.slice(2)` (as `argv`).

*Source: [cli.ts:10](../../../../../packages/vibestack/src/stories/cli.ts#L10)*

### `(IfStatement)()`

Reads `if (argv[0] !== "gen") { console.error("usage: stories gen [--watch] [--check]"); process.exit(2); }`.

*Source: [cli.ts:11–14](../../../../../packages/vibestack/src/stories/cli.ts#L11-L14)*

### `root`

Calls `process.cwd()` (as `root`).

*Source: [cli.ts:16](../../../../../packages/vibestack/src/stories/cli.ts#L16)*

### `run`

*Returns `(observe?: (file: string) => void) => Result`.*

Calls `generator({ root })` (as `run`).

*Source: [cli.ts:17](../../../../../packages/vibestack/src/stories/cli.ts#L17)*

### `once(observe?)`

Brings the output up to date and says what changed, if anything did; false when a component could not be given stories.

*Takes optional `observe` (`(file: string) => void`); returns `boolean`.*

- Calls `performance.now()` (as `start`).
- Calls `run(observe)` (as `{ index, written, removed, analyzed, di…`).
- Calls `index.components.reduce((sum, c) => sum + c.stories.length, 0)` (as `stories`).
- If `analyzed` or `written.length` or `removed.length`, calls `console.log(`${index.components.length} components, ${stories} stories: ${analyzed} fil…`.
- **For each `line` in `diagnostics`:**
  - Calls `console.error(`✗ ${line}`)`.
- Returns `diagnostics.length === 0`.

*Source: [cli.ts:19–27](../../../../../packages/vibestack/src/stories/cli.ts#L19-L27)*

### `(IfStatement)()`

Reads `if (argv.includes("--watch")) { const changed = listener(root, undefined, once); const local = watc…`.

*Source: [cli.ts:29–33](../../../../../packages/vibestack/src/stories/cli.ts#L29-L33)*
