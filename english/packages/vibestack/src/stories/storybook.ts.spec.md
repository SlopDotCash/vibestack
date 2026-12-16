# Module Specification: `storybook.ts`

- **Source:** `packages/vibestack/src/stories/storybook.ts` (TypeScript, rev `e14753113c45`)
- **Coverage:** 3 explained · 0 partial · 0 opaque (3 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Watcher` | `on: unknown`, `off?: unknown`, `removeListener?: unknown` | `storybook.ts:L6-L10` |
| export interface | `ServerLike` | `watcher: Watcher`, `httpServer?: { once(event: string, listener: () => void): unknown } \| null` | `storybook.ts:L11` |

## Behaviors

### `defineMain` (exported function)

- **Author intent (jsdoc):** Storybook's main config for the project whose `.storybook` directory is `dir`: the generated stories and the hand-written ones, regenerated as components change. The project is never the working directory, which belongs to whatever loads the config.
- **Inputs:** `dir: string`, `options: Omit<Options, "root">`
- **Contract (declared/inferred):** Returns `{ framework: string; stories: string[]; addons: string[]; core: { disableTelemetry: boolean; }; viteFinal: <Config extends { plugins?: unknown[]; }>(config: Config) => Config & { …`

**Execution sequence:**
1. Stores as `root`: Calls `dirname(dir)`.
2. Stores as `generate`: Calls `generator({ ...options, root })`.
3. Sets `run` to `(observe?: (file: string) => void) => { for (const line of generate(observe).diagno…`.
4. Sets `initialPaths` to `new Set<string>()`.
5. Calls `run((file) => initialPaths.add(file))`.
6. Sets `initialObserved` to `{ paths: initialPaths, stamps: stampObserved(initialPaths) }`.
7. **Implements service methods:**
   **Method** `viteFinal(config)`:
      1. Sets `release` to `undefined`.
      2. Sets `cleanup` to `() => { release?.(); release = undefined; }`.
      3. Returns `{ ...config, plugins: [ ...(config.plugins ?? []), { name: "vibestack-stories", configure…`.

<details>
<summary>Details & Provenance (`storybook.ts:L18-L66`, status: explained)</summary>

- Raw return type: `{ framework: string; stories: string[]; addons: string[]; core: { disableTelemetry: boolean; }; viteFinal: <Config extends { plugins?: unknown[]; }>(config: Config) => Config & { …`
- Source span: `packages/vibestack/src/stories/storybook.ts:18-66` (offsets `1023..3172`, hash `ff0ad3869b11`)

</details>
