# storybook.ts

*Source: [packages/vibestack/src/stories/storybook.ts](../../../../../packages/vibestack/src/stories/storybook.ts) · TypeScript · rev `e14753113c45`*

## Types & Contracts

- **`Watcher`** *(interface)* — `on: unknown`, `off?: unknown`, `removeListener?: unknown` · [storybook.ts:6–10](../../../../../packages/vibestack/src/stories/storybook.ts#L6-L10)
- **`ServerLike`** *(interface)* — `watcher: Watcher`, `httpServer?: { once(event: string, listener: () => void): unknown } | null` · [storybook.ts:11](../../../../../packages/vibestack/src/stories/storybook.ts#L11)

## Behavior

### `defineMain(dir, options)`

Storybook's main config for the project whose `.storybook` directory is `dir`: the generated stories and the hand-written ones, regenerated as components change. The project is never the working directory, which belongs to whatever loads the config.

*Takes `dir: string`, `options: Omit<Options, "root">`; returns `{ framework: string; stories: string[]; addons: string[]; core: { disableTelemetry: boolean; }; viteFinal: <Config extends { plugins?: unknown[]; }>(config: Config) => Config & { …`.*

- Calls `dirname(dir)` (as `root`).
- Calls `generator({ ...options, root })` (as `generate`).
- Computes `run` as `(observe?: (file: string) => void) => { for (const line of generate(observe).diagno…`.
- Computes `initialPaths` as `new Set<string>()`.
- Calls `run((file) => initialPaths.add(file))`.
- Computes `initialObserved` as `{ paths: initialPaths, stamps: stampObserved(initialPaths) }`.
- **`viteFinal(config)`:**
  - Computes `release` as `undefined`.
  - Computes `cleanup` as `() => { release?.(); release = undefined; }`.
  - Returns `{ ...config, plugins: [ ...(config.plugins ?? []), { name: "vibestack-stories", configure…`.

*Source: [storybook.ts:18–66](../../../../../packages/vibestack/src/stories/storybook.ts#L18-L66)*
