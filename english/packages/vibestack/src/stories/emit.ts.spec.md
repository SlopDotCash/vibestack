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

*Takes `root: string`.*

Builds path from `root` / `"generated"` / `"stories"`.

*Source: [emit.ts:45](../../../../../packages/vibestack/src/stories/emit.ts#L45)*

### `inside(dir, file)`

*Takes `dir: string`, `file: string`; returns `boolean`.*

Calls `relative(dir, file)` (as `rel`), then returns `rel !== ".." && !rel.startsWith(`..${sep}`) && !isAbsolute(rel)`.

*Source: [emit.ts:48–51](../../../../../packages/vibestack/src/stories/emit.ts#L48-L51)*

### `watched(root, out)`

An undiscovered component or workspace directory that can add sources to the catalog.

*Takes `root: string`; returns `(file: string) => boolean`.*

- Resolves absolute path from `root` (as `absolute`).
- Calls `relative(root, absolute).split(sep).join("/")` (as `name`).
- Returns `false` if `!inside(root, absolute)` or `inside(resolve(root, out), absolute)` or `/(^|\/)(node_modules|\.[^/]+)\//.test(name)`.
- Returns `true` if `name` is "tsconfig.json" or `basename(absolute)` is "package.json".
- Returns `true` if `isComponentSource(name)` and `COMPONENTS.some((glob) => matchesGlob(name, glob))`.
- Returns `/^(?:src(?:\/|$)|packages(?:$|\/[^/]+(?:$|\/src(?:\/|$))))/.test(name) && statSync(absolu…`.

*Source: [emit.ts:53–61](../../../../../packages/vibestack/src/stories/emit.ts#L53-L61)*

### `fileStamp(file)`

*Takes `file: string`; returns `string`.*

Calls `statSync(file, { bigint: true, throwIfNoEntry: false })` (as `stat`), then returns `stat ? `${stat.dev}:${stat.ino}:${stat.mtimeNs}:${stat.ctimeNs}:${stat.size}` : "missing"`.

*Source: [emit.ts:67–70](../../../../../packages/vibestack/src/stories/emit.ts#L67-L70)*

### `stampObserved(paths)`

*Takes `paths: Iterable<string>`; returns `Map<string, string>`.*

- Computes `stamps` as `new Map<string, string>()`.
- **For const file of paths:**
  - Saves `file` in `stamps`.
- Returns `stamps`.

*Source: [emit.ts:72–76](../../../../../packages/vibestack/src/stories/emit.ts#L72-L76)*

### `listener(root, out, run, initial?)`

*Takes `root: string`, `out: string | undefined`, `run: (observe: (file: string) => void) => void`, `initial: InitialObservation`; returns `{ change(file?: string): void; close(): void; }`.*

- Resolves absolute path from `root` (as `output`).
- Calls `watched(root, output)` — An undiscovered component or workspace directory that can add sources to the catalog. (as `changes`).
- Computes `subscriptions` as `new Map<string, { id: string; names: Set<string>; watcher: FSWatcher }>()`.
- Computes `fileSubscriptions` as `new Map<string, { id: string; watcher: FSWatcher }>()`.
- Computes `absent` as `new Set<string>()`.
- Computes `inputs` as `new Set<string>()`.
- Computes `watchedStamps` as `new Map<string, string>()`.
- Computes `timer` as `undefined`.
- Computes `absentTimer` as `undefined`.
- Computes `settleTimers` as `new Set<NodeJS.Timeout>()`.
- Computes `closed` as `false`.
- Computes `clearSettle` as `() => { for (const handle of settleTimers) clearTimeout(handle); settleTimers.clear…`.
- Computes `schedule` as `() => { if (closed) return; clearTimeout(timer); timer = setTimeout(() => { try { r…`.
- Computes `stampsDrifted` as `(): boolean => { for (const [file, before] of watchedStamps) { if (fileStamp(file) …`.
- Computes `ABSENT_BACKOFF_MS` as `[200, 400, 800, 1500, 2000]`.
- Computes `absentStep` as `0`.
- Computes `syncAbsentTimer` as `(resetBackoff = false) => { if (closed || absent.size === 0) { if (absentTimer) { c…`.
- Computes `armSettleChecks` as `() => { clearSettle(); for (const delay of [0, 50, 250]) { const handle = setTimeou…`.
- Computes `refresh` as `(preObserved?: InitialObservation) => { clearSettle(); const paths = new Set<string…`.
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
  - **For const sub of subscriptions.values():**
    - Closes `sub.watcher`.
  - Calls `subscriptions.clear()`.
  - **For const sub of fileSubscriptions.values():**
    - Closes `sub.watcher`.
  - Calls `fileSubscriptions.clear()`.
  - Calls `absent.clear()`.

*Source: [emit.ts:78–298](../../../../../packages/vibestack/src/stories/emit.ts#L78-L298)*

### `story(c, p, from)`

*Takes `c: Found`, `p: Plan`, `from: (file: string) => string`; returns `string`.*

- Calls `p.stories.some((s) => s.refuses)` (as `refuses`).
- Computes `test` as `[...(refuses ? ["expect"] : []), ...(p.usesFn ? ["fn"] : []), ...(refuses ? ["isMoc…`.
- Computes `play` as `(s: Plan["stories"][number]) => { const given = s.play && `given.play[${JSON.string…`.
- Computes `fields` as `[`id: "${p.id}"`, `title: ${JSON.stringify(p.title)}`, "component", ...(c.meta?.dec…`.
- Returns the result of `[ "// @ts-nocheck", `// Generated by vibestack/stories from ${c.name}; edits are lost. …`.

*Source: [emit.ts:300–343](../../../../../packages/vibestack/src/stories/emit.ts#L300-L343)*

### `suite(files, imports, setup, test)`

A Vitest file over every story file: `imports`, then `setup`, then a test of each story whose body is `test`.

*Takes `files: string[]`, `imports: string[]`, `setup: string[]`, `test: string[]`; returns `string`.*

Returns the result of `[ "// @ts-nocheck", "// Generated by vibestack/stories; edits are lost.", ...imports, .…`.

*Source: [emit.ts:346–359](../../../../../packages/vibestack/src/stories/emit.ts#L346-L359)*

### `smoke(files)`

A mount of each story in happy-dom, whatever the package's other tests run in, and its `play` where the metadata gives one or the story is disabled or loading. It shows that a story renders, never that it looks right.

*Takes `files: string[]`; returns `string`.*

Returns the result of `suite(files, ["// @vitest-environment happy-dom", 'import { composeStories } from "@sto…` — A Vitest file over every story file: `imports`, then `setup`, then a test of each story whose body is `test`.

*Source: [emit.ts:362–363](../../../../../packages/vibestack/src/stories/emit.ts#L362-L363)*

### `browser(files, preview)`

Each story in a real browser, for Vitest's Browser Mode: it mounts and plays, and axe finds no accessibility violation in it. `preview` is the project's `.storybook/preview`, if any.

*Takes `files: string[]`, `preview: string | undefined`; returns `string`.*

Returns the result of `suite( files, [ 'import * as a11y from "@storybook/addon-a11y/preview";', 'import { com…` — A Vitest file over every story file: `imports`, then `setup`, then a test of each story whose body is `test`.

*Source: [emit.ts:369–392](../../../../../packages/vibestack/src/stories/emit.ts#L369-L392)*

### `stripUndefinedValue(value)`

- **If** `value` and `value` is an object:
  - Computes `toJson` as `(value as { toJSON?: unknown }).toJSON`.
  - If `toJson` is a function, returns the result of `stripUndefinedValue(toJson.call(value))`.
- Returns `undefined` if `value` is missing or `value` is a symbol or `value` is a function.
- Returns `Number.isFinite(value) ? value : null` if `value` is a number.
- If `Array.isArray(value)`, returns the result of `value.map((item) => { const next = stripUndefinedValue(item); return next === undefined…`.
- **If** `value` and `value` is an object:
  - Computes `out` as `{}`.
  - **For const [k, v] of Object.entries(value):**
    - Calls `stripUndefinedValue(v)` (as `next`).
    - If `next` is present, updates `out[k] = next`.
  - Returns `out`.
- Returns `value`.

*Source: [emit.ts:394–416](../../../../../packages/vibestack/src/stories/emit.ts#L394-L416)*

### `stripUndefined(value)`

*Takes `value: T`; returns `T`.*

Returns the result of `stripUndefinedValue(value)`.

*Source: [emit.ts:418](../../../../../packages/vibestack/src/stories/emit.ts#L418)*

### `generator({ root, out = outOf(root), cap …)`

A generator for one project. Each call brings the output up to date and says what it changed.

*Takes `{ root, out = outOf(root), cap …: Options`; returns `(observe?: (file: string) => void) => Result`.*

- Updates `root = resolve(root)`.
- Updates `out = resolve(root, out)`.
- Computes `configured` as `new Map<string, string | undefined>()`.
- Computes `configLookups` as `[]`.
- Computes `build` as `undefined`.
- Computes `previous` as `undefined`.
- Computes `built` as `undefined`.
- Computes `rel` as `(file: string) => relative(root, file).replaceAll("\\", "/")`.
- Computes `from` as `(file: string) => JSON.stringify(relative(out, file).replaceAll("\\", "/").replace(…`.
- Computes `safeRealpath` as `(file: string) => { try { return realpathSync(file); } catch { return file; } }`.
- Computes `readDisk` as `(file: string) => { try { return readFileSync(file, "utf8"); } catch { return undef…`.
- Computes `text` as `(file: string) => built?.program.getSourceFile(file)?.text ?? (built && configured.…`.
- Computes `hash` as `(component: string, inputs: string[], observe?: (file: string) => void, read = text…`.
- Computes `inputsOf` as `(file: string, names: string[]) => { const seen = new Set([file, ...beside(file, na…`.
- Updates `built = undefined`.
- Builds path from `out` / `MANIFEST` (as `manifest`).
- Computes `saved` as `existsSync(manifest) ? readFileSync(manifest, "utf8") : undefined`.
- Computes `known` as `{}`.
- **If** `saved` is present:
  - **If** `previous` and `saved` is `previous.manifest`:
    - Updates `known = previous.known`.
  - **Otherwise:**
    - **Tries the following:**
      - Calls `JSON.parse(saved)` (as `parsed`).
      - If `parsed` and `parsed` is an object and `!Array.isArray(parsed)`, updates `known = parsed as Record<string, Entry>`.
      **On failure:**
        - Updates `known = {}`.
- Computes `written` as `[]`.
- Computes `write` as `(name: string, text: string) => { if (existsSync(join(out, name)) && readFileSync(j…`.
- Calls `sources(root, COMPONENTS)` (as `files`).
- Computes `sourceText` as `new Map<string, string | undefined>()`.
- Computes `read` as `(file: string) => { if (!sourceText.has(file)) sourceText.set(file, text(file)); re…`.
- Computes `states` as `new Map<string, string | boolean | undefined>()`.
- Computes `valid` as `([kind, file, before]: Lookup) => { const key = kind + "\0" + file; if (!states.has…`.
- Computes `reset` as `false`.
- Computes `fresh` as `(file: string, entry: Entry | undefined) => { if (!entry?.lookups || !entry.lookups…`.
- Calls `files.filter((file) => !fresh(rel(file), known[rel(file)]))` (as `stale`).
- Computes `staleSet` as `new Set(stale)`.
- **If** `stale.length`:
  - **If** `build` is missing or false or `!configLookups.every(valid)` or `[...configured].some(([file, before]) => before !== read(file))`:
    - Computes `configs` as `new Map<string, string | undefined>()`.
    - Updates `configLookups = []`.
    - Updates `build = programs(root, configs, configLookups)`.
    - Updates `configured = configs`.
  - Updates `built = build(files, reset, read, valid)`.
- Computes `entries` as `{}`.
- **For const file of files:**
  - **If** `staleSet` does not contain `file`:
    - Updates `entries[rel(file)] = known[rel(file)]`.
    - Reads `continue;`.
  - Calls `analyze(built!.program, file).map((c) => ({ c, p: plan(c, cap) }))` (as `found`).
  - Calls `inputsOf(file, found.map(({ c }) => c.name))` (as `{ inputs, lookups }`).
  - **If** `observe`:
    - **For const [, file] of lookups:**
      - Calls `observe(join(root, file))`.
  - **For const { c, p } of found:**
    - If `p.stories.length`, calls `write(`${p.id}.stories.tsx`, story(c, p, from))`.
  - Updates `entries[rel(file)] = { hash: hash(rel(file), inputs, observe), inputs, lookups, …`.
- Calls `Object.values(entries).flatMap((e) => e.components).sort((a, b) => compare(a.id, b.id))` (as `sorted`).
- Computes `index` as `{ version: 1, components: sorted.map((c, i) => (sorted[i - 1]?.id === c.id ? { ...c…`.
- Calls `Object.values(entries).flatMap((e) => e.outputs).sort()` (as `outputs`).
- Calls `[...new Set([...outputs, ...Object.values(entries).flatMap((e) => e.manual.map((file) =…` (as `tested`).
- Calls `["ts", "tsx", "js", "jsx"].map((ext) => join(root, ".storybook", `preview.${ext}`)).fin…` (as `preview`).
- If `previous` is missing or false or `previous.manifest` is not `saved` or `stale.length` or `files.length` is not `Object.keys(known).length` or `previous.preview` is not `preview`, updates `previous = { manifest: `${JSON.stringify(entries)}\n`, known: entries,…`.
- Calls `write("catalog.json", previous.catalog)`.
- Calls `write("stories.test.tsx", previous.smoke)`.
- Calls `write("stories.browser.test.tsx", previous.browser)`.
- Calls `write(MANIFEST, previous.manifest)`.
- Computes `outputSet` as `new Set(outputs)`.
- Calls `(existsSync(out) ? readdirSync(out) : []).filter((name) => name.endsWith(".stories.tsx"…` (as `removed`).
- **For const name of removed:**
  - Calls `rmSync(join(out, name))`.
- Returns `{ index, written, removed, analyzed: stale.length, diagnostics: index.components.flatMap(…`.

*Source: [emit.ts:421–604](../../../../../packages/vibestack/src/stories/emit.ts#L421-L604)*
