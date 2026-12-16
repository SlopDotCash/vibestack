# storybook.ts

*Source: [packages/vibestack/src/stories/storybook.ts](../../../../../packages/vibestack/src/stories/storybook.ts) · TypeScript · rev `e14753113c45`*

## Data Shapes & Contracts

### `Watcher` *(Data Shape)* · [storybook.ts:6–10](../../../../../packages/vibestack/src/stories/storybook.ts#L6-L10)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **on** | any value | required |
| **off** | any value | optional |
| **removeListener** | any value | optional |

### `ServerLike` *(Data Shape)* · [storybook.ts:11](../../../../../packages/vibestack/src/stories/storybook.ts#L11)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **watcher** | `Watcher` | required |
| **httpServer** | `{ once(event: string, listener: () => void): unknown }` or none | optional |

## Behavior

### `defineMain(dir, options?)`

Storybook's main config for the project whose `.storybook` directory is `dir`: the generated stories and the hand-written ones, regenerated as components change. The project is never the working directory, which belongs to whatever loads the config.

*Takes `dir` (text) and optional `options` (`Omit<Options, "root">`); returns `{ framework: string; stories: string[]; addons: string[]; core: { disableTelemetry: boolean; }; viteFinal: <Config extends { plugins?: unknown[]; }>(config: Config) => Config & { …`.*

- Calls `dirname(dir)`.
- Calls `generator({ ...options, root })`.
- Helper **`run(observe)`:**
  - Walks through each line in `generate(observe).diagnostics`:
    - Calls `console.warn(`stories: ${line}`)`.
- Sets the initial paths to `new Set<string>()`.
- Calls `run((file) => initialPaths.add(file))`.
- Sets the initial observed to an object containing `paths` and `stamps`.
- **`viteFinal(config)`:**
  - Sets the release to nothing (`undefined`).
  - Helper **`cleanup()`** — Calls `release?.()`, then updates the release to nothing (`undefined`).
  - Returns an object containing `plugins` and `name`.

*Source: [storybook.ts:18–66](../../../../../packages/vibestack/src/stories/storybook.ts#L18-L66)*
