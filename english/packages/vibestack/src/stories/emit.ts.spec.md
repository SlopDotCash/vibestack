# emit.ts

*Source: [packages/vibestack/src/stories/emit.ts](../../../../../packages/vibestack/src/stories/emit.ts) · TypeScript · rev `b0b5ea26e21c`*

## Types & Contracts

- **`Component`** *(interface)* — `id: string`, `name: string`, `package: string`, `title: string`, `description: string`, `source: { file: string; line: number }`, `props: Prop[]`, `stories: Story[]`, `model?: { spec: string; module: string; state: string; events: string[] }`, `design?: string[]`, `part?: string`, `children?: string[]`, `citations?: { spec: string; heading: string }[]`, `uses?: string[]`, `diagnostics: string[]` · [emit.ts:13–29](../../../../../packages/vibestack/src/stories/emit.ts#L13-L29)
- **`ComponentIndex`** *(interface)* — `catalog.json`. (`version: 1`, `components: Component[]`) · [emit.ts:31](../../../../../packages/vibestack/src/stories/emit.ts#L31)
- **`Options`** *(interface)* — `root: string`, `out?: string`, `cap?: number` · [emit.ts:32–39](../../../../../packages/vibestack/src/stories/emit.ts#L32-L39)
- **`Result`** *(interface)* — `index: ComponentIndex`, `written: string[]`, `removed: string[]`, `analyzed: number`, `diagnostics: string[]` · [emit.ts:40](../../../../../packages/vibestack/src/stories/emit.ts#L40)
- **`Entry`** *(interface)* — `hash: string`, `inputs: string[]`, `lookups: Lookup[]`, `outputs: string[]`, `manual: string[]`, `components: Component[]` · [emit.ts:41](../../../../../packages/vibestack/src/stories/emit.ts#L41)
- **`InitialObservation`** *(interface)* — `paths: Iterable<string>`, `stamps: ReadonlyMap<string, string>` · [emit.ts:62–65](../../../../../packages/vibestack/src/stories/emit.ts#L62-L65)

## Behavior

### `outOf(root)`

Not a dot-directory: Storybook's index does not follow changes inside one (verified on 10.6.7).

*Takes `root` (`string`).*

Builds a temporary path alongside the destination.

*Source: [emit.ts:45](../../../../../packages/vibestack/src/stories/emit.ts#L45)*

### `inside(dir, file)`

*Takes `dir` (`string`) and `file` (`string`); returns `boolean`.*

Calls `relative(dir, file)`, then returns whether the direction is not ".." and the direction does not start with `..${sep}` and `!isAbsolute(rel)`.

*Source: [emit.ts:48–51](../../../../../packages/vibestack/src/stories/emit.ts#L48-L51)*

### `watched(root, out?)`

An undiscovered component or workspace directory that can add sources to the catalog.

*Takes `root` (`string`) and optional `out`; returns `(file: string) => boolean`.*

- Resolves the absolute path from the root.
- Calls `relative(root, absolute).split(sep).join("/")`.
- Returns false if `!inside(root, absolute)` or `inside(resolve(root, out), absolute)` or `/(^|\/)(node_modules|\.[^/]+)\//.test(name)`.
- Returns true if the name is "tsconfig.json" or `basename(absolute)` is "package.json".
- Returns true when `isComponentSource(name)` and `COMPONENTS.some((glob) => matchesGlob(name, glob))`, otherwise returns whether `/^(?:src(?:\/|$)|packages(?:$|\/[^/]+(?:$|\/src(?:\/|$))))/.test(name)` and `statSync(absolu…`.

*Source: [emit.ts:53–61](../../../../../packages/vibestack/src/stories/emit.ts#L53-L61)*

### `fileStamp(file)`

*Takes `file` (`string`); returns `string`.*

Calls `statSync(file, { bigint: true, throwIfNoEntry: false })`, then returns stat ? `${stat.dev}:${stat.ino}:${stat.mtimeNs}:${stat.ctimeNs}:${stat.size}` : "missing.

*Source: [emit.ts:67–70](../../../../../packages/vibestack/src/stories/emit.ts#L67-L70)*

### `stampObserved(paths)`

*Takes `paths` (`Iterable<string>`); returns `Map<string, string>`.*

- Sets the stamps to whether `new Map<string, string>()`.
- Walks through each file in the paths:
  - Saves the file in the stamps.
- Returns the stamps.

*Source: [emit.ts:72–76](../../../../../packages/vibestack/src/stories/emit.ts#L72-L76)*

### `listener(root, out, run, initial?)`

*Takes `root` (`string`), `out` (`string | undefined`), `run` (`(observe: (file: string) => void) => void`), and optional `initial` (`InitialObservation`); returns `{ change(file?: string): void; close(): void; }`.*

- Resolves the absolute path from the root.
- Calls `watched(root, output)` (An undiscovered component or workspace directory that can add sources to the catalog.).
- Sets the subscriptions to whether `new Map<string, { id: string; names: Set<string>; watcher: FSWatcher }>()`.
- Sets the file subscriptions to whether `new Map<string, { id: string; watcher: FSWatcher }>()`.
- Sets the absent to whether `new Set<string>()`.
- Sets the inputs to whether `new Set<string>()`.
- Sets the watched stamps to whether `new Map<string, string>()`.
- Sets the timer to nothing (`undefined`).
- Sets the absent timer to nothing (`undefined`).
- Sets the settle timers to whether `new Set<NodeJS.Timeout>()`.
- Sets the closed to false.
- Sets the clear settle to `() => { for (const handle of settleTimers) clearTimeout(handle); settleTimers.clear…`.
- Sets the schedule to `() => { if (closed) return; clearTimeout(timer); timer = setTimeout(() => { try { r…`.
- Sets the stamps drifted to `(): boolean => { for (const [file, before] of watchedStamps) { if (fileStamp(file) …`.
- Sets the absent backoff milliseconds (`ABSENT_BACKOFF_MS`) to `[200, 400, 800, 1500, 2000]`.
- Sets the absent step to 0.
- Sets the sync absent timer to `(resetBackoff = false) => { if (closed || absent.size === 0) { if (absentTimer) { c…`.
- Sets the arm settle checks to `() => { clearSettle(); for (const delay of [0, 50, 250]) { const handle = setTimeou…`.
- Sets the refresh to `(preObserved?: InitialObservation) => { clearSettle(); const paths = new Set<string…`.
- Calls `refresh(initial)`.
- **`change(file)`:**
  - When the file is missing:
    - Calls `schedule()`.
    - Returns.
  - Resolves the absolute path from the root.
  - If `!inside(output, absolute)` and the inputs already contains the absolute or `changes(file)`, calls `schedule()`.
- **`close()`:**
  - Updates the closed to true.
  - Calls `clearTimeout(timer)`.
  - When the absent timer exists:
    - Calls `clearTimeout(absentTimer)`.
    - Updates the absent timer to nothing (`undefined`).
  - Calls `clearSettle()`.
  - Walks through each sub in `subscriptions.values()`:
    - Closes its watcher.
  - Calls `subscriptions.clear()`.
  - Walks through each sub in `fileSubscriptions.values()`:
    - Closes its watcher.
  - Calls `fileSubscriptions.clear()`.
  - Calls `absent.clear()`.

*Source: [emit.ts:78–298](../../../../../packages/vibestack/src/stories/emit.ts#L78-L298)*

### `story(c, p, from)`

*Takes `c` (`Found`), `p` (`Plan`), and `from` (`(file: string) => string`); returns `string`.*

- Calls `p.stories.some((s) => s.refuses)`.
- Sets the test to `[...(refuses ? ["expect"] : []), ...(p.usesFn ? ["fn"] : []), ...(refuses ? ["isMoc…`.
- Sets the play to `(s: Plan["stories"][number]) => { const given = s.play && `given.play[${JSON.string…`.
- Sets the fields to `[`id: "${p.id}"`, `title: ${JSON.stringify(p.title)}`, "component", ...(c.meta?.dec…`.
- Delegates to `[ "// @ts-nocheck", `// Generated by vibestack/stories from ${c.name}; edits are lost. …`.

*Source: [emit.ts:300–343](../../../../../packages/vibestack/src/stories/emit.ts#L300-L343)*

### `suite(files, imports, setup, test)`

A Vitest file over every story file: `imports`, then `setup`, then a test of each story whose body is `test`.

*Takes `files` (`string[]`), `imports` (`string[]`), `setup` (`string[]`), and `test` (`string[]`); returns `string`.*

Delegates to `[ "// @ts-nocheck", "// Generated by vibestack/stories; edits are lost.", ...imports, .…`.

*Source: [emit.ts:346–359](../../../../../packages/vibestack/src/stories/emit.ts#L346-L359)*

### `smoke(files)`

A mount of each story in happy-dom, whatever the package's other tests run in, and its `play` where the metadata gives one or the story is disabled or loading. It shows that a story renders, never that it looks right.

*Takes `files` (`string[]`); returns `string`.*

Delegates to `suite(files, ["// @vitest-environment happy-dom", 'import { composeStories } from "@sto…` (A Vitest file over every story file: `imports`, then `setup`, then a test of each story whose body is `test`.).

*Source: [emit.ts:362–363](../../../../../packages/vibestack/src/stories/emit.ts#L362-L363)*

### `browser(files, preview)`

Each story in a real browser, for Vitest's Browser Mode: it mounts and plays, and axe finds no accessibility violation in it. `preview` is the project's `.storybook/preview`, if any.

*Takes `files` (`string[]`) and `preview` (`string | undefined`); returns `string`.*

Delegates to `suite( files, [ 'import * as a11y from "@storybook/addon-a11y/preview";', 'import { com…` (A Vitest file over every story file: `imports`, then `setup`, then a test of each story whose body is `test`.).

*Source: [emit.ts:369–392](../../../../../packages/vibestack/src/stories/emit.ts#L369-L392)*

### `stripUndefinedValue(value)`

*Takes `value`.*

- When the value exists and the value is an object:
  - Sets the to JSON to `(value as { toJSON?: unknown }).toJSON`.
  - If the to JSON is a function, delegates to `stripUndefinedValue(toJson.call(value))`.
- Returns nothing (`undefined`) if the value is missing or the value is a symbol or the value is a function.
- Returns `Number.isFinite(value) ? value : null` if the value is a number.
- If `Array.isArray(value)`, delegates to `value.map((item) => { const next = stripUndefinedValue(item); return next === undefined…`.
- When the value exists and the value is an object:
  - Sets the out to an empty object.
  - For each `[k, v]` in `Object.entries(value)`:
    - Calls `stripUndefinedValue(v)`.
    - If the next is present, updates `out[k] = next`.
  - Returns the out.
- Returns the value.

*Source: [emit.ts:394–416](../../../../../packages/vibestack/src/stories/emit.ts#L394-L416)*

### `stripUndefined(value)`

*Takes `value` (`T`); returns `T`.*

Delegates to `stripUndefinedValue(value)`.

*Source: [emit.ts:418](../../../../../packages/vibestack/src/stories/emit.ts#L418)*

### `generator(root, out?, cap?)`

A generator for one project. Each call brings the output up to date and says what it changed.

*Accepts props `root`, optional `out`, and optional `cap`; returns `(observe?: (file: string) => void) => Result`.*

- Updates the root to `resolve(root)`.
- Updates the out to `resolve(root, out)`.
- Sets the configured to whether `new Map<string, string | undefined>()`.
- Sets the config lookups to an empty list.
- Sets the build to nothing (`undefined`).
- Sets the previous to nothing (`undefined`).
- Sets the built to nothing (`undefined`).
- Sets the direction to `(file: string) => relative(root, file).replaceAll("\\", "/")`.
- Sets the from to `(file: string) => JSON.stringify(relative(out, file).replaceAll("\\", "/").replace(…`.
- Sets the safe realpath to `(file: string) => { try { return realpathSync(file); } catch { return file; } }`.
- Sets the read disk to `(file: string) => { try { return readFileSync(file, "utf8"); } catch { return undef…`.
- Sets the text to `(file: string) => built?.program.getSourceFile(file)?.text ?? (built && configured.…`.
- Sets the hash to `(component: string, inputs: string[], observe?: (file: string) => void, read = text…`.
- Sets the inputs of to `(file: string, names: string[]) => { const seen = new Set([file, ...beside(file, na…`.
- Updates the built to nothing (`undefined`).
- Builds a temporary path alongside the destination.
- Sets the saved to `readFileSync(manifest, "utf8")` when `existsSync(manifest)`, otherwise nothing (`undefined`).
- Sets the known to an empty object.
- When the saved is present:
  - When the previous exists and the saved is the previous' manifest:
    - Updates the known to the previous' known.
  - Otherwise:
    - Tries the following:
      - Calls `JSON.parse(saved)`.
      - If the parsed exists and the parsed is an object and `!Array.isArray(parsed)`, updates the known to whether `parsed as Record<string, Entry>`.
      On failure:
        - Updates the known to an empty object.
- Sets the written to an empty list.
- Sets the write to `(name: string, text: string) => { if (existsSync(join(out, name)) && readFileSync(j…`.
- Calls `sources(root, COMPONENTS)`.
- Sets the source text to whether `new Map<string, string | undefined>()`.
- Sets the read to `(file: string) => { if (!sourceText.has(file)) sourceText.set(file, text(file)); re…`.
- Sets the states to whether `new Map<string, string | boolean | undefined>()`.
- Sets the valid to `([kind, file, before]: Lookup) => { const key = kind + "\0" + file; if (!states.has…`.
- Sets the reset to false.
- Sets the fresh to `(file: string, entry: Entry | undefined) => { if (!entry?.lookups || !entry.lookups…`.
- Calls `files.filter((file) => !fresh(rel(file), known[rel(file)]))`.
- Sets the stale set to `new Set(stale)`.
- When `stale.length`:
  - When the build is missing or `!configLookups.every(valid)` or `[...configured].some(([file, before]) => before !== read(file))`:
    - Sets the configs to whether `new Map<string, string | undefined>()`.
    - Updates the config lookups to an empty list.
    - Updates the build to `programs(root, configs, configLookups)`.
    - Updates the configured to the configs.
  - Updates the built to `build(files, reset, read, valid)`.
- Sets the entries to an empty object.
- Walks through each file in the files:
  - When the stale set does not contain the file:
    - Updates `entries[rel(file)] = known[rel(file)]`.
    - Skips to the next iteration.
  - Calls `analyze(built!.program, file).map((c) => ({ c, p: plan(c, cap) }))`.
  - Calls `inputsOf(file, found.map(({ c }) => c.name))`.
  - When the observe exists:
    - For each `[, file]` in `lookups`:
      - Calls `observe(join(root, file))`.
  - For each `{ c, p }` in `found`:
    - If `p.stories.length`, calls `write(`${p.id}.stories.tsx`, story(c, p, from))`.
  - Updates `entries[rel(file)] = { hash: hash(rel(file), inputs, observe), inputs, lookups, …`.
- Calls `Object.values(entries).flatMap((e) => e.components).sort((a, b) => compare(a.id, b.id))`.
- Sets the index to `{ version: 1, components: sorted.map((c, i) => (sorted[i - 1]?.id === c.id ? { ...c…`.
- Calls `Object.values(entries).flatMap((e) => e.outputs).sort()`.
- Calls `[...new Set([...outputs, ...Object.values(entries).flatMap((e) => e.manual.map((file) =…`.
- Finds the matching item in `["ts", "tsx", "js", "jsx"].map((ext) => join(root, ".storybook", `preview.${ext}`))` ((file) => { observe?.(file); return existsSync(file); }).
- If the previous is missing or the previous' manifest is not the saved or `stale.length` or the files' length is not `Object.keys(known).length` or the previous' preview is not the preview, updates the previous to `{ manifest: `${JSON.stringify(entries)}\n`, known: entries,…`.
- Calls `write("catalog.json", previous.catalog)`.
- Calls `write("stories.test.tsx", previous.smoke)`.
- Calls `write("stories.browser.test.tsx", previous.browser)`.
- Calls `write(MANIFEST, previous.manifest)`.
- Sets the output set to `new Set(outputs)`.
- Calls `(existsSync(out) ? readdirSync(out) : []).filter((name) => name.endsWith(".stories.tsx"…`.
- Walks through each name in the removed:
  - Calls `rmSync(join(out, name))`.
- Returns `{ index, written, removed, analyzed: stale.length, diagnostics: index.components.flatMap(…`.

*Source: [emit.ts:421–604](../../../../../packages/vibestack/src/stories/emit.ts#L421-L604)*
