# Module Specification: `emit.ts`

- **Source:** `packages/vibestack/src/stories/emit.ts` (TypeScript, rev `b0b5ea26e21c`)
- **Coverage:** 23 explained · 0 partial · 0 opaque (23 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Component` | `id: string`, `name: string`, `package: string`, `title: string`, `description: string`, `source: { file: string; line: number }`, `props: Prop[]`, `stories: Story[]`, `model?: { spec: string; module: string; state: string; events: string[] }`, `design?: string[]`, `part?: string`, `children?: string[]`, `citations?: { spec: string; heading: string }[]`, `uses?: string[]`, `diagnostics: string[]` | `emit.ts:L13-L29` |
| export interface | `ComponentIndex` | `version: 1`, `components: Component[]` — *Intent: `catalog.json`.* | `emit.ts:L31` |
| export interface | `Options` | `root: string`, `out?: string`, `cap?: number` | `emit.ts:L32-L39` |
| interface | `Result` | `index: ComponentIndex`, `written: string[]`, `removed: string[]`, `analyzed: number`, `diagnostics: string[]` | `emit.ts:L40` |
| interface | `Entry` | `hash: string`, `inputs: string[]`, `lookups: Lookup[]`, `outputs: string[]`, `manual: string[]`, `components: Component[]` | `emit.ts:L41` |
| export interface | `InitialObservation` | `paths: Iterable<string>`, `stamps: ReadonlyMap<string, string>` | `emit.ts:L62-L65` |

## Behaviors

### `outOf` (exported function)

- **Author intent (comment):** Not a dot-directory: Storybook's index does not follow changes inside one (verified on 10.6.7).
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Builds path from `root` / `"generated"` / `"stories"`.

<details>
<summary>Details & Provenance (`emit.ts:L45`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/stories/emit.ts:45-45` (offsets `1908..1982`, hash `3a8fb05cd2c3`)

</details>

### `inside` (function)

- **Inputs:** `dir: string`, `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `rel`: Calls `relative(dir, file)`.
2. Returns `rel !== ".." && !rel.startsWith(`..${sep}`) && !isAbsolute(rel)`.

<details>
<summary>Details & Provenance (`emit.ts:L48-L51`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/stories/emit.ts:48-51` (offsets `2154..2313`, hash `0694662a7e44`)

</details>

### `watched` (exported function)

- **Author intent (jsdoc):** An undiscovered component or workspace directory that can add sources to the catalog.
- **Inputs:** `root: string`, `out: any`
- **Contract (declared/inferred):** Returns `(file: string) => boolean`

**Execution sequence:**
1. Stores as `absolute`: Resolves absolute path from `root`.
2. Stores as `name`: Calls `relative(root, absolute).split(sep).join("/")`.
3. **If** `!inside(root, absolute) || inside(resolve(root, out), absolute) || /(^|\/)(node…`:
   1. Returns `false`.
4. **If** `name === "tsconfig.json" || basename(absolute) === "package.json"`:
   1. Returns `true`.
5. **If** `isComponentSource(name) && COMPONENTS.some((glob) => matchesGlob(name, glob))`:
   1. Returns `true`.
6. Returns `/^(?:src(?:\/|$)|packages(?:$|\/[^/]+(?:$|\/src(?:\/|$))))/.test(name) && statSync(absolu…`.

<details>
<summary>Details & Provenance (`emit.ts:L53-L61`, status: explained)</summary>

- Raw return type: `(file: string) => boolean`
- Source span: `packages/vibestack/src/stories/emit.ts:53-61` (offsets `2407..3065`, hash `3f97c42e0d25`)

</details>

### `fileStamp` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `stat`: Calls `statSync(file, { bigint: true, throwIfNoEntry: false })`.
2. Returns `stat ? `${stat.dev}:${stat.ino}:${stat.mtimeNs}:${stat.ctimeNs}:${stat.size}` : "missing"`.

<details>
<summary>Details & Provenance (`emit.ts:L67-L70`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/stories/emit.ts:67-70` (offsets `3173..3393`, hash `b2ebfda6f35b`)

</details>

### `stampObserved` (exported function)

- **Inputs:** `paths: Iterable<string>`
- **Contract (declared/inferred):** Returns `Map<string, string>`

**Execution sequence:**
1. Sets `stamps` to `new Map<string, string>()`.
2. **Loops (for-of)** over `const file of paths`:
   1. Mutates state: Stores `file` → `fileStamp(file)` in `stamps`.
3. Returns `stamps`.

<details>
<summary>Details & Provenance (`emit.ts:L72-L76`, status: explained)</summary>

- Raw return type: `Map<string, string>`
- Source span: `packages/vibestack/src/stories/emit.ts:72-76` (offsets `3395..3598`, hash `55415fdda57b`)

</details>

### `listener` (exported function)

- **Inputs:** `root: string`, `out: string | undefined`, `run: (observe: (file: string) => void) => void`, `initial?: InitialObservation`
- **Contract (declared/inferred):** Returns `{ change(file?: string): void; close(): void; }`

**Execution sequence:**
1. Stores as `output`: Resolves absolute path from `root`.
2. Stores as `changes`: Calls `watched(root, output)`. *(callee intent: An undiscovered component or workspace directory that can add sources to the catalog.)*
3. Sets `subscriptions` to `new Map<string, { id: string; names: Set<string>; watcher: FSWatcher }>()`.
4. Sets `fileSubscriptions` to `new Map<string, { id: string; watcher: FSWatcher }>()`.
5. Sets `absent` to `new Set<string>()`.
6. Sets `inputs` to `new Set<string>()`.
7. Sets `watchedStamps` to `new Map<string, string>()`.
8. Sets `timer` to `undefined`.
9. Sets `absentTimer` to `undefined`.
10. Sets `settleTimers` to `new Set<NodeJS.Timeout>()`.
11. Sets `closed` to `false`.
12. Sets `clearSettle` to `() => { for (const handle of settleTimers) clearTimeout(handle); settleTimers.clear…`.
13. Sets `schedule` to `() => { if (closed) return; clearTimeout(timer); timer = setTimeout(() => { try { r…`.
14. Sets `stampsDrifted` to `(): boolean => { for (const [file, before] of watchedStamps) { if (fileStamp(file) …`.
15. Sets `ABSENT_BACKOFF_MS` to `[200, 400, 800, 1500, 2000]`.
16. Sets `absentStep` to `0`.
17. Sets `syncAbsentTimer` to `(resetBackoff = false) => { if (closed || absent.size === 0) { if (absentTimer) { c…`.
18. Sets `armSettleChecks` to `() => { clearSettle(); for (const delay of [0, 50, 250]) { const handle = setTimeou…`.
19. Sets `refresh` to `(preObserved?: InitialObservation) => { clearSettle(); const paths = new Set<string…`.
20. Calls `refresh(initial)`.
21. **Implements service methods:**
   **Method** `change(file)`:
      1. **If** `!file`:
         1. Calls `schedule()`.
         2. Returns `void`.
      2. Stores as `absolute`: Resolves absolute path from `root`.
      3. **If** `!inside(output, absolute) && (inputs.has(absolute) || changes(file))`:
         1. Calls `schedule()`.
   **Method** `close()`:
      1. Mutates state: closed = true.
      2. Calls `clearTimeout(timer)`.
      3. **If** `absentTimer`:
         1. Calls `clearTimeout(absentTimer)`.
         2. Mutates state: absentTimer = undefined.
      4. Calls `clearSettle()`.
      5. **Loops (for-of)** over `const sub of subscriptions.values()`:
         1. Closes `sub.watcher`.
      6. Calls `subscriptions.clear()`.
      7. **Loops (for-of)** over `const sub of fileSubscriptions.values()`:
         1. Closes `sub.watcher`.
      8. Calls `fileSubscriptions.clear()`.
      9. Calls `absent.clear()`.

<details>
<summary>Details & Provenance (`emit.ts:L78-L298`, status: explained)</summary>

- Raw return type: `{ change(file?: string): void; close(): void; }`
- Source span: `packages/vibestack/src/stories/emit.ts:78-298` (offsets `3600..10867`, hash `d06ff9fcf076`)

</details>

### `story` (function)

- **Inputs:** `c: Found`, `p: Plan`, `from: (file: string) => string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `refuses`: Calls `p.stories.some((s) => s.refuses)`.
2. Sets `test` to `[...(refuses ? ["expect"] : []), ...(p.usesFn ? ["fn"] : []), ...(refuses ? ["isMoc…`.
3. Sets `play` to `(s: Plan["stories"][number]) => { const given = s.play && `given.play[${JSON.string…`.
4. Sets `fields` to `[`id: "${p.id}"`, `title: ${JSON.stringify(p.title)}`, "component", ...(c.meta?.dec…`.
5. Returns result of: Calls `[ "// @ts-nocheck", `// Generated by vibestack/stories from ${c.name}; edits are lost. …`.

<details>
<summary>Details & Provenance (`emit.ts:L300-L343`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/stories/emit.ts:300-343` (offsets `10869..13593`, hash `9259a3b89e49`)

</details>

### `suite` (function)

- **Author intent (jsdoc):** A Vitest file over every story file: `imports`, then `setup`, then a test of each story whose body is `test`.
- **Inputs:** `files: string[]`, `imports: string[]`, `setup: string[]`, `test: string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `[ "// @ts-nocheck", "// Generated by vibestack/stories; edits are lost.", ...imports, .…`.

<details>
<summary>Details & Provenance (`emit.ts:L346-L359`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/stories/emit.ts:346-359` (offsets `13712..14207`, hash `e0db080f441d`)

</details>

### `smoke` (function)

- **Author intent (jsdoc):** A mount of each story in happy-dom, whatever the package's other tests run in, and its `play` where the metadata gives one or the story is disabled or loading. It shows that a story renders, never that it looks right.
- **Inputs:** `files: string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `suite(files, ["// @vitest-environment happy-dom", 'import { composeStories } from "@sto…`. *(callee intent: A Vitest file over every story file: `imports`, then `setup`, then a test of each story whose body is `test`.)*

<details>
<summary>Details & Provenance (`emit.ts:L362-L363`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/stories/emit.ts:362-363` (offsets `14434..14743`, hash `d3bb0e5a0b6a`)

</details>

### `browser` (function)

- **Author intent (jsdoc):** Each story in a real browser, for Vitest's Browser Mode: it mounts and plays, and axe finds no accessibility violation in it. `preview` is the project's `.storybook/preview`, if any.
- **Inputs:** `files: string[]`, `preview: string | undefined`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `suite( files, [ 'import * as a11y from "@storybook/addon-a11y/preview";', 'import { com…`. *(callee intent: A Vitest file over every story file: `imports`, then `setup`, then a test of each story whose body is `test`.)*

<details>
<summary>Details & Provenance (`emit.ts:L369-L392`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/stories/emit.ts:369-392` (offsets `14942..16181`, hash `8d0bd276fbd7`)

</details>

### `stripUndefinedValue` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. **If** `value && typeof value === "object"`:
   1. Sets `toJson` to `(value as { toJSON?: unknown }).toJSON`.
   2. **If** `typeof toJson === "function"`:
      1. Returns result of: Calls `stripUndefinedValue(toJson.call(value))`.
2. **If** `value === undefined || typeof value === "symbol" || typeof value === "function"`:
   1. Returns `undefined`.
3. **If** `typeof value === "number"`:
   1. Returns `Number.isFinite(value) ? value : null`.
4. **If** `Array.isArray(value)`:
   1. Returns result of: Calls `value.map((item) => { const next = stripUndefinedValue(item); return next === undefined…`.
5. **If** `value && typeof value === "object"`:
   1. Sets `out` to `{}`.
   2. **Loops (for-of)** over `const [k, v] of Object.entries(value)`:
      1. Stores as `next`: Calls `stripUndefinedValue(v)`.
      2. **If** `next !== undefined`:
         1. Mutates state: out[k] = next.
   3. Returns `out`.
6. Returns `value`.

<details>
<summary>Details & Provenance (`emit.ts:L394-L416`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/vibestack/src/stories/emit.ts:394-416` (offsets `16183..17054`, hash `e712943d8e27`)

</details>

### `stripUndefined` (function)

- **Inputs:** `value: T`
- **Contract (declared/inferred):** Returns `T`

**Execution sequence:**
1. Returns result of: Calls `stripUndefinedValue(value)`.

<details>
<summary>Details & Provenance (`emit.ts:L418`, status: explained)</summary>

- Raw return type: `T`
- Source span: `packages/vibestack/src/stories/emit.ts:418-418` (offsets `17056..17131`, hash `5b3a11642b5d`)

</details>

### `generator` (exported function)

- **Author intent (jsdoc):** A generator for one project. Each call brings the output up to date and says what it changed.
- **Inputs:** `{ root, out = outOf(root), cap …: Options`
- **Contract (declared/inferred):** Returns `(observe?: (file: string) => void) => Result`

**Execution sequence:**
1. Mutates state: root = resolve(root).
2. Mutates state: out = resolve(root, out).
3. Sets `configured` to `new Map<string, string | undefined>()`.
4. Sets `configLookups` to `[]`.
5. Sets `build` to `undefined`.
6. Sets `previous` to `undefined`.
7. Sets `built` to `undefined`.
8. Sets `rel` to `(file: string) => relative(root, file).replaceAll("\\", "/")`.
9. Sets `from` to `(file: string) => JSON.stringify(relative(out, file).replaceAll("\\", "/").replace(…`.
10. Sets `safeRealpath` to `(file: string) => { try { return realpathSync(file); } catch { return file; } }`.
11. Sets `readDisk` to `(file: string) => { try { return readFileSync(file, "utf8"); } catch { return undef…`.
12. Sets `text` to `(file: string) => built?.program.getSourceFile(file)?.text ?? (built && configured.…`.
13. Sets `hash` to `(component: string, inputs: string[], observe?: (file: string) => void, read = text…`.
14. Sets `inputsOf` to `(file: string, names: string[]) => { const seen = new Set([file, ...beside(file, na…`.
15. Mutates state: built = undefined.
16. Stores as `manifest`: Builds path from `out` / `MANIFEST`.
17. Sets `saved` to `existsSync(manifest) ? readFileSync(manifest, "utf8") : undefined`.
18. Sets `known` to `{}`.
19. **If** `saved !== undefined`:
   1. **If** `previous && saved === previous.manifest`:
      1. Mutates state: known = previous.known.
      **Otherwise:**
         1. **Runs protected scope** with failure handling:
            1. Stores as `parsed`: Calls `JSON.parse(saved)`.
            2. **If** `parsed && typeof parsed === "object" && !Array.isArray(parsed)`:
               1. Mutates state: known = parsed as Record<string, Entry>.
            **On failure** (`any exception`):
               1. Mutates state: known = {}.
20. Sets `written` to `[]`.
21. Sets `write` to `(name: string, text: string) => { if (existsSync(join(out, name)) && readFileSync(j…`.
22. Stores as `files`: Calls `sources(root, COMPONENTS)`.
23. Sets `sourceText` to `new Map<string, string | undefined>()`.
24. Sets `read` to `(file: string) => { if (!sourceText.has(file)) sourceText.set(file, text(file)); re…`.
25. Sets `states` to `new Map<string, string | boolean | undefined>()`.
26. Sets `valid` to `([kind, file, before]: Lookup) => { const key = kind + "\0" + file; if (!states.has…`.
27. Sets `reset` to `false`.
28. Sets `fresh` to `(file: string, entry: Entry | undefined) => { if (!entry?.lookups || !entry.lookups…`.
29. Stores as `stale`: Calls `files.filter((file) => !fresh(rel(file), known[rel(file)]))`.
30. Sets `staleSet` to `new Set(stale)`.
31. **If** `stale.length`:
   1. **If** `!build || !configLookups.every(valid) || [...configured].some(([file, before]) …`:
      1. Sets `configs` to `new Map<string, string | undefined>()`.
      2. Mutates state: configLookups = [].
      3. Mutates state: build = programs(root, configs, configLookups).
      4. Mutates state: configured = configs.
   2. Mutates state: built = build(files, reset, read, valid).
32. Sets `entries` to `{}`.
33. **Loops (for-of)** over `const file of files`:
   1. **If** `!staleSet.has(file)`:
      1. Mutates state: entries[rel(file)] = known[rel(file)].
      2. **[Opaque expression]** `continue;` (`emit.ts:L546`).
   2. Stores as `found`: Calls `analyze(built!.program, file).map((c) => ({ c, p: plan(c, cap) }))`.
   3. Stores as `{ inputs, lookups }`: Calls `inputsOf(file, found.map(({ c }) => c.name))`.
   4. **If** `observe`:
      1. **Loops (for-of)** over `const [, file] of lookups`:
         1. Calls `observe(join(root, file))`.
   5. **Loops (for-of)** over `const { c, p } of found`:
      1. **If** `p.stories.length`:
         1. Calls `write(`${p.id}.stories.tsx`, story(c, p, from))`.
   6. Mutates state: entries[rel(file)] = { hash: hash(rel(file), inputs, observe), inputs, lookups, ….
34. Stores as `sorted`: Calls `Object.values(entries).flatMap((e) => e.components).sort((a, b) => compare(a.id, b.id))`.
35. Sets `index` to `{ version: 1, components: sorted.map((c, i) => (sorted[i - 1]?.id === c.id ? { ...c…`.
36. Stores as `outputs`: Calls `Object.values(entries).flatMap((e) => e.outputs).sort()`.
37. Stores as `tested`: Calls `[...new Set([...outputs, ...Object.values(entries).flatMap((e) => e.manual.map((file) =…`.
38. Stores as `preview`: Calls `["ts", "tsx", "js", "jsx"].map((ext) => join(root, ".storybook", `preview.${ext}`)).fin…`.
39. **If** `!previous || previous.manifest !== saved || stale.length || files.length !== Ob…`:
   1. Mutates state: previous = { manifest: `${JSON.stringify(entries)}\n`, known: entries,….
40. Calls `write("catalog.json", previous.catalog)`.
41. Calls `write("stories.test.tsx", previous.smoke)`.
42. Calls `write("stories.browser.test.tsx", previous.browser)`.
43. Calls `write(MANIFEST, previous.manifest)`.
44. Sets `outputSet` to `new Set(outputs)`.
45. Stores as `removed`: Calls `(existsSync(out) ? readdirSync(out) : []).filter((name) => name.endsWith(".stories.tsx"…`.
46. **Loops (for-of)** over `const name of removed`:
   1. Calls `rmSync(join(out, name))`.
47. Returns `{ index, written, removed, analyzed: stale.length, diagnostics: index.components.flatMap(…`.

<details>
<summary>Details & Provenance (`emit.ts:L421-L604`, status: explained)</summary>

- Raw return type: `(observe?: (file: string) => void) => Result`
- Source span: `packages/vibestack/src/stories/emit.ts:421-604` (offsets `17234..26556`, hash `c078cf400a8a`)

</details>
