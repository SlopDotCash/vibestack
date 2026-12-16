# storybook.ts

*Source: [packages/vibestack/src/stories/storybook.ts](../../../../../packages/vibestack/src/stories/storybook.ts) · TypeScript · rev `e14753113c45`*

## Types & Contracts

- **`Watcher`** *(interface)* — `on: unknown`, `off?: unknown`, `removeListener?: unknown` · [storybook.ts:6–10](../../../../../packages/vibestack/src/stories/storybook.ts#L6-L10)
- **`ServerLike`** *(interface)* — `watcher: Watcher`, `httpServer?: { once(event: string, listener: () => void): unknown } | null` · [storybook.ts:11](../../../../../packages/vibestack/src/stories/storybook.ts#L11)

## Behavior

### `defineMain(dir, options?)`

Storybook's main config for the project whose `.storybook` directory is `dir`: the generated stories and the hand-written ones, regenerated as components change. The project is never the working directory, which belongs to whatever loads the config.

*Takes `dir` (`string`) and optional `options` (`Omit<Options, "root">`); returns `{ framework: string; stories: string[]; addons: string[]; core: { disableTelemetry: boolean; }; viteFinal: <Config extends { plugins?: unknown[]; }>(config: Config) => Config & { …`.*

- Calls `dirname(dir)`.
- Calls `generator({ ...options, root })`.
- Sets the run to `(observe?: (file: string) => void) => { for (const line of generate(observe).diagno…`.
- Sets the initial paths to whether `new Set<string>()`.
- Calls `run((file) => initialPaths.add(file))`.
- Sets the initial observed to `{ paths: initialPaths, stamps: stampObserved(initialPaths) }`.
- **`viteFinal(config)`:**
  - Sets the release to nothing (`undefined`).
  - Sets the cleanup to `() => { release?.(); release = undefined; }`.
  - Returns `{ ...config, plugins: [ ...(config.plugins ?? []), { name: "vibestack-stories", configure…`.

*Source: [storybook.ts:18–66](../../../../../packages/vibestack/src/stories/storybook.ts#L18-L66)*
