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

Builds path from `root` / `"generated"` / `"stories"`.

*Source: [emit.ts:45](../../../../../packages/vibestack/src/stories/emit.ts#L45)*

### `inside(dir, file)`

*Takes `dir` (`string`) and `file` (`string`); returns `boolean`.*

Calls `relative(dir, file)` (as `rel`), then returns `rel !== ".." && !rel.startsWith(`..${sep}`) && !isAbsolute(rel)`.

*Source: [emit.ts:48–51](../../../../../packages/vibestack/src/stories/emit.ts#L48-L51)*

### `watched(root, out?)`

An undiscovered component or workspace directory that can add sources to the catalog.

*Takes `root` (`string`) and optional `out`; returns `(file: string) => boolean`.*

- Resolves absolute path from `root` (as `absolute`).
- Calls `relative(root, absolute).split(sep).join("/")` (as `name`).
- Returns `false` if `!inside(root, absolute)` or `inside(resolve(root, out), absolute)` or `/(^|\/)(node_modules|\.[^/]+)\//.test(name)`.
- Returns `true` if `name` is "tsconfig.json" or `basename(absolute)` is "package.json".
- Returns `true` if `isComponentSource(name)` and `COMPONENTS.some((glob) => matchesGlob(name, glob))`.
- Returns `/^(?:src(?:\/|$)|packages(?:$|\/[^/]+(?:$|\/src(?:\/|$))))/.test(name) && statSync(absolu…`.

*Source: [emit.ts:53–61](../../../../../packages/vibestack/src/stories/emit.ts#L53-L61)*

### `fileStamp(file)`

*Takes `file` (`string`); returns `string`.*

Calls `statSync(file, { bigint: true, throwIfNoEntry: false })` (as `stat`), then returns `stat ? `${stat.dev}:${stat.ino}:${stat.mtimeNs}:${stat.ctimeNs}:${stat.size}` : "missing"`.

*Source: [emit.ts:67–70](../../../../../packages/vibestack/src/stories/emit.ts#L67-L70)*

### `stampObserved(paths)`

*Takes `paths` (`Iterable<string>`); returns `Map<string, string>`.*

- Sets `stamps` to `new Map<string, string>()`.
- **For each `file` in `paths`:**
  - Saves `file` in `stamps`.
- Returns `stamps`.

*Source: [emit.ts:72–76](../../../../../packages/vibestack/src/stories/emit.ts#L72-L76)*

### `listener(root, out, run, initial?)`

*Takes `root` (`string`), `out` (`string | undefined`), `run` (`(observe: (file: string) => void) => void`), and optional `initial` (`InitialObservation`); returns `{ change(file?: string): void; close(): void; }`.*

- Resolves absolute path from `root` (as `output`).
- Calls `watched(root, output)` — An undiscovered component or workspace directory that can add sources to the catalog. (as `changes`).
- Sets `subscriptions` to `new Map<string, { id: string; names: Set<string>; watcher: FSWatcher }>()`.
- Sets `fileSubscriptions` to `new Map<string, { id: string; watcher: FSWatcher }>()`.
- Sets `absent` to `new Set<string>()`.
- Sets `inputs` to `new Set<string>()`.
- Sets `watchedStamps` to `new Map<string, string>()`.
- Sets `timer` to `undefined`.
- Sets `absentTimer` to `undefined`.
- Sets `settleTimers` to `new Set<NodeJS.Timeout>()`.
- Sets `closed` to `false`.
- Sets `clearSettle` to `() => { for (const handle of settleTimers) clearTimeout(handle); settleTimers.clear…`.
- Sets `schedule` to `() => { if (closed) return; clearTimeout(timer); timer = setTimeout(() => { try { r…`.
- Sets `stampsDrifted` to `(): boolean => { for (const [file, before] of watchedStamps) { if (fileStamp(file) …`.
- Sets `ABSENT_BACKOFF_MS` to `[200, 400, 800, 1500, 2000]`.
- Sets `absentStep` to `0`.
- Sets `syncAbsentTimer` to `(resetBackoff = false) => { if (closed || absent.size === 0) { if (absentTimer) { c…`.
- Sets `armSettleChecks` to `() => { clearSettle(); for (const delay of [0, 50, 250]) { const handle = setTimeou…`.
- Sets `refresh` to `(preObserved?: InitialObservation) => { clearSettle(); const paths = new Set<string…`.
- Calls `refresh(initial)`.
- **`change(file)`:**
  - **If** `file` is missing or false:
    - Calls `schedule()`.
    - Returns.
  - Resolves absolute path from `root` (as `absolute`).
  - If `!inside(output, absolute)` and `inputs` already contains `absolute` or `changes(file)`, calls `schedule()`.
- **`close()`:**
  - Updates `closed = true`.
  - Calls `clearTimeout(timer)`.
  - **If** `absentTimer`:
    - Calls `clearTimeout(absentTimer)`.
    - Updates `absentTimer = undefined`.
  - Calls `clearSettle()`.
  - **For each `sub` in `subscriptions.values()`:**
    - Closes `sub.watcher`.
  - Calls `subscriptions.clear()`.
  - **For each `sub` in `fileSubscriptions.values()`:**
    - Closes `sub.watcher`.
  - Calls `fileSubscriptions.clear()`.
  - Calls `absent.clear()`.

*Source: [emit.ts:78–298](../../../../../packages/vibestack/src/stories/emit.ts#L78-L298)*

### `story(c, p, from)`

*Takes `c` (`Found`), `p` (`Plan`), and `from` (`(file: string) => string`); returns `string`.*

- Calls `p.stories.some((s) => s.refuses)` (as `refuses`).
- Sets `test` to `[...(refuses ? ["expect"] : []), ...(p.usesFn ? ["fn"] : []), ...(refuses ? ["isMoc…`.
- Sets `play` to `(s: Plan["stories"][number]) => { const given = s.play && `given.play[${JSON.string…`.
- Sets `fields` to `[`id: "${p.id}"`, `title: ${JSON.stringify(p.title)}`, "component", ...(c.meta?.dec…`.
- Returns the result of `[ "// @ts-nocheck", `// Generated by vibestack/stories from ${c.name}; edits are lost. …`.

*Source: [emit.ts:300–343](../../../../../packages/vibestack/src/stories/emit.ts#L300-L343)*

### `suite(files, imports, setup, test)`

A Vitest file over every story file: `imports`, then `setup`, then a test of each story whose body is `test`.

*Takes `files` (`string[]`), `imports` (`string[]`), `setup` (`string[]`), and `test` (`string[]`); returns `string`.*

Returns the result of `[ "// @ts-nocheck", "// Generated by vibestack/stories; edits are lost.", ...imports, .…`.

*Source: [emit.ts:346–359](../../../../../packages/vibestack/src/stories/emit.ts#L346-L359)*

### `smoke(files)`

A mount of each story in happy-dom, whatever the package's other tests run in, and its `play` where the metadata gives one or the story is disabled or loading. It shows that a story renders, never that it looks right.

*Takes `files` (`string[]`); returns `string`.*

Returns the result of `suite(files, ["// @vitest-environment happy-dom", 'import { composeStories } from "@sto…` — A Vitest file over every story file: `imports`, then `setup`, then a test of each story whose body is `test`.

*Source: [emit.ts:362–363](../../../../../packages/vibestack/src/stories/emit.ts#L362-L363)*

### `browser(files, preview)`

Each story in a real browser, for Vitest's Browser Mode: it mounts and plays, and axe finds no accessibility violation in it. `preview` is the project's `.storybook/preview`, if any.

*Takes `files` (`string[]`) and `preview` (`string | undefined`); returns `string`.*

Returns the result of `suite( files, [ 'import * as a11y from "@storybook/addon-a11y/preview";', 'import { com…` — A Vitest file over every story file: `imports`, then `setup`, then a test of each story whose body is `test`.

*Source: [emit.ts:369–392](../../../../../packages/vibestack/src/stories/emit.ts#L369-L392)*

### `stripUndefinedValue(value)`

*Takes `value`.*

- **If** `value` and `value` is an object:
  - Sets `toJson` to `(value as { toJSON?: unknown }).toJSON`.
  - If `toJson` is a function, returns the result of `stripUndefinedValue(toJson.call(value))`.
- Returns `undefined` if `value` is missing or `value` is a symbol or `value` is a function.
- Returns `Number.isFinite(value) ? value : null` if `value` is a number.
- If `Array.isArray(value)`, returns the result of `value.map((item) => { const next = stripUndefinedValue(item); return next === undefined…`.
- **If** `value` and `value` is an object:
  - Sets `out` to `{}`.
  - **For each `[k, v]` in `Object.entries(value)`:**
    - Calls `stripUndefinedValue(v)` (as `next`).
    - If `next` is present, updates `out[k] = next`.
  - Returns `out`.
- Returns `value`.

*Source: [emit.ts:394–416](../../../../../packages/vibestack/src/stories/emit.ts#L394-L416)*

### `stripUndefined(value)`

*Takes `value` (`T`); returns `T`.*

Returns the result of `stripUndefinedValue(value)`.

*Source: [emit.ts:418](../../../../../packages/vibestack/src/stories/emit.ts#L418)*

### `generator(root, out?, cap?)`

A generator for one project. Each call brings the output up to date and says what it changed.

*Accepts props `root`, optional `out`, and optional `cap`; returns `(observe?: (file: string) => void) => Result`.*

- Updates `root = resolve(root)`.
- Updates `out = resolve(root, out)`.
- Sets `configured` to `new Map<string, string | undefined>()`.
- Sets `configLookups` to `[]`.
- Sets `build` to `undefined`.
- Sets `previous` to `undefined`.
- Sets `built` to `undefined`.
- Sets `rel` to `(file: string) => relative(root, file).replaceAll("\\", "/")`.
- Sets `from` to `(file: string) => JSON.stringify(relative(out, file).replaceAll("\\", "/").replace(…`.
- Sets `safeRealpath` to `(file: string) => { try { return realpathSync(file); } catch { return file; } }`.
- Sets `readDisk` to `(file: string) => { try { return readFileSync(file, "utf8"); } catch { return undef…`.
- Sets `text` to `(file: string) => built?.program.getSourceFile(file)?.text ?? (built && configured.…`.
- Sets `hash` to `(component: string, inputs: string[], observe?: (file: string) => void, read = text…`.
- Sets `inputsOf` to `(file: string, names: string[]) => { const seen = new Set([file, ...beside(file, na…`.
- Updates `built = undefined`.
- Builds path from `out` / `MANIFEST` (as `manifest`).
- Sets `saved` to `readFileSync(manifest, "utf8")` when `existsSync(manifest)`, otherwise `undefined`.
- Sets `known` to `{}`.
- **If** `saved` is present:
  - **If** `previous` and `saved` is `previous.manifest`:
    - Updates `known = previous.known`.
  - **Otherwise:**
    - **Tries the following:**
      - Calls `JSON.parse(saved)` (as `parsed`).
      - If `parsed` and `parsed` is an object and `!Array.isArray(parsed)`, updates `known = parsed as Record<string, Entry>`.
      **On failure:**
        - Updates `known = {}`.
- Sets `written` to `[]`.
- Sets `write` to `(name: string, text: string) => { if (existsSync(join(out, name)) && readFileSync(j…`.
- Calls `sources(root, COMPONENTS)` (as `files`).
- Sets `sourceText` to `new Map<string, string | undefined>()`.
- Sets `read` to `(file: string) => { if (!sourceText.has(file)) sourceText.set(file, text(file)); re…`.
- Sets `states` to `new Map<string, string | boolean | undefined>()`.
- Sets `valid` to `([kind, file, before]: Lookup) => { const key = kind + "\0" + file; if (!states.has…`.
- Sets `reset` to `false`.
- Sets `fresh` to `(file: string, entry: Entry | undefined) => { if (!entry?.lookups || !entry.lookups…`.
- Calls `files.filter((file) => !fresh(rel(file), known[rel(file)]))` (as `stale`).
- Sets `staleSet` to `new Set(stale)`.
- **If** `stale.length`:
  - **If** `build` is missing or false or `!configLookups.every(valid)` or `[...configured].some(([file, before]) => before !== read(file))`:
    - Sets `configs` to `new Map<string, string | undefined>()`.
    - Updates `configLookups = []`.
    - Updates `build = programs(root, configs, configLookups)`.
    - Updates `configured = configs`.
  - Updates `built = build(files, reset, read, valid)`.
- Sets `entries` to `{}`.
- **For each `file` in `files`:**
  - **If** `staleSet` does not contain `file`:
    - Updates `entries[rel(file)] = known[rel(file)]`.
    - Skips to the next iteration.
  - Calls `analyze(built!.program, file).map((c) => ({ c, p: plan(c, cap) }))` (as `found`).
  - Calls `inputsOf(file, found.map(({ c }) => c.name))` (as `{ inputs, lookups }`).
  - **If** `observe`:
    - **For each `[, file]` in `lookups`:**
      - Calls `observe(join(root, file))`.
  - **For each `{ c, p }` in `found`:**
    - If `p.stories.length`, calls `write(`${p.id}.stories.tsx`, story(c, p, from))`.
  - Updates `entries[rel(file)] = { hash: hash(rel(file), inputs, observe), inputs, lookups, …`.
- Calls `Object.values(entries).flatMap((e) => e.components).sort((a, b) => compare(a.id, b.id))` (as `sorted`).
- Sets `index` to `{ version: 1, components: sorted.map((c, i) => (sorted[i - 1]?.id === c.id ? { ...c…`.
- Calls `Object.values(entries).flatMap((e) => e.outputs).sort()` (as `outputs`).
- Calls `[...new Set([...outputs, ...Object.values(entries).flatMap((e) => e.manual.map((file) =…` (as `tested`).
- Finds the matching item in `["ts", "tsx", "js", "jsx"].map((ext) => join(root, ".storybook", `preview.${ext}`))` ((file) => { observe?.(file); return existsSync(file); }) (as `preview`).
- If `previous` is missing or false or `previous.manifest` is not `saved` or `stale.length` or `files.length` is not `Object.keys(known).length` or `previous.preview` is not `preview`, updates `previous = { manifest: `${JSON.stringify(entries)}\n`, known: entries,…`.
- Calls `write("catalog.json", previous.catalog)`.
- Calls `write("stories.test.tsx", previous.smoke)`.
- Calls `write("stories.browser.test.tsx", previous.browser)`.
- Calls `write(MANIFEST, previous.manifest)`.
- Sets `outputSet` to `new Set(outputs)`.
- Calls `(existsSync(out) ? readdirSync(out) : []).filter((name) => name.endsWith(".stories.tsx"…` (as `removed`).
- **For each `name` in `removed`:**
  - Calls `rmSync(join(out, name))`.
- Returns `{ index, written, removed, analyzed: stale.length, diagnostics: index.components.flatMap(…`.

*Source: [emit.ts:421–604](../../../../../packages/vibestack/src/stories/emit.ts#L421-L604)*
