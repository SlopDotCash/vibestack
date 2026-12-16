# emit.ts

*Source: [packages/vibestack/src/stories/emit.ts](../../../../../packages/vibestack/src/stories/emit.ts) · TypeScript · rev `b0b5ea26e21c`*

## Overview

```mermaid
flowchart LR
    stampObserved["stampObserved"]
    fileStamp["fileStamp"]
    listener["listener"]
    watched["watched"]
    smoke["smoke"]
    suite["suite"]
    browser["browser"]
    stripUndefined["stripUndefined"]
    stripUndefinedValue["stripUndefinedValue"]
    generator["generator"]
    Entry["Entry"]
    story["story"]
    stampObserved --> fileStamp
    listener --> watched
    listener --> stampObserved
    smoke --> suite
    browser --> suite
    stripUndefined --> stripUndefinedValue
    generator --> Entry
    generator --> story
    generator --> smoke
    generator --> browser
```

## Data Shapes & Contracts

### `Component` *(Data Shape)* · [emit.ts:13–29](../../../../../packages/vibestack/src/stories/emit.ts#L13-L29)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | required |
| **name** | text | required |
| **package** | text | required |
| **title** | text | required |
| **description** | text | required |
| **source** | `{ file: string; line: number }` | required |
| **props** | list of `Prop` | required |
| **stories** | list of `Story` | required |
| **model** | `{ spec: string; module: string; state: string; events: string[] }` | optional |
| **design** | list of text | optional |
| **part** | text | optional |
| **children** | list of text | optional |
| **citations** | list of `{ spec: string; heading: string }` | optional |
| **uses** | list of text | optional |
| **diagnostics** | list of text | required |

### `ComponentIndex` *(Data Shape)* · [emit.ts:31](../../../../../packages/vibestack/src/stories/emit.ts#L31)

`catalog.json`.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **version** | `1` | required |
| **components** | list of `Component` | required |

### `Options` *(Data Shape)* · [emit.ts:32–39](../../../../../packages/vibestack/src/stories/emit.ts#L32-L39)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **root** | text | required |
| **out** | text | optional |
| **cap** | number | optional |

### `Result` *(Data Shape)* · [emit.ts:40](../../../../../packages/vibestack/src/stories/emit.ts#L40)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **index** | `ComponentIndex` | required |
| **written** | list of text | required |
| **removed** | list of text | required |
| **analyzed** | number | required |
| **diagnostics** | list of text | required |

### `Entry` *(Data Shape)* · [emit.ts:41](../../../../../packages/vibestack/src/stories/emit.ts#L41)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **hash** | text | required |
| **inputs** | list of text | required |
| **lookups** | list of `Lookup` | required |
| **outputs** | list of text | required |
| **manual** | list of text | required |
| **components** | list of `Component` | required |

### `InitialObservation` *(Data Shape)* · [emit.ts:62–65](../../../../../packages/vibestack/src/stories/emit.ts#L62-L65)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **paths** | `Iterable<string>` | required |
| **stamps** | `ReadonlyMap<string, string>` | required |

## Behavior

### `outOf(root)`

Not a dot-directory: Storybook's index does not follow changes inside one (verified on 10.6.7).

*Takes `root` (text).*

Builds a temporary path alongside the destination.

*Source: [emit.ts:45](../../../../../packages/vibestack/src/stories/emit.ts#L45)*

### `inside(dir, file)`

*Takes `dir` (text) and `file` (text); returns yes/no flag.*

Calls `relative(dir, file)`, then returns whether the direction is not ".." and the direction does not start with `..${sep}` and the direction is not absolute.

*Source: [emit.ts:48–51](../../../../../packages/vibestack/src/stories/emit.ts#L48-L51)*

### `watched(root, out?)`

An undiscovered component or workspace directory that can add sources to the catalog.

*Takes `root` (text) and optional `out`; returns function returning yes/no flag.*

```mermaid
flowchart TD
    s1(["watched"])
    s2["Resolves absolute path from root"]
    s1 --> s2
    s3["Joins relative(root, absolute).split(sep) wit…"]
    s2 --> s3
    s4{"!inside(root, absolute) or inside(resolve(r…?"}
    s3 --> s4
    s5["Return false"]
    s4 -- "Yes" --> s5
    s6{"the name is tsconfig.json or basename(absol…?"}
    s4 --> s6
    s7["Return true"]
    s6 -- "Yes" --> s7
    s8{"the name is a component source and COMPONEN…?"}
    s6 --> s8
    s9["Return true"]
    s8 -- "Yes" --> s9
    s10(["Return /^(?:src(?:\//$)/packages(?:$/\/[^/…"])
    s8 --> s10
```

- Resolves the absolute path from the root.
- Joins `relative(root, absolute).split(sep)` with "/".
- Returns false if `!inside(root, absolute)` or `inside(resolve(root, out), absolute)` or `/(^|\/)(node_modules|\.[^/]+)\//.test(name)`.
- Returns true if the name is "tsconfig.json" or `basename(absolute)` is "package.json".
- Returns true when the name is a component source and `COMPONENTS.some((glob) => matchesGlob(name, glob))`, otherwise returns whether `/^(?:src(?:\/|$)|packages(?:$|\/[^/]+(?:$|\/src(?:\/|$))))/.test(name)` and `statSync(absolu…`.

*Source: [emit.ts:53–61](../../../../../packages/vibestack/src/stories/emit.ts#L53-L61)*

### `fileStamp(file)`

*Takes `file` (text); returns text.*

Calls `statSync(file, { bigint: true, throwIfNoEntry: false })`, then returns stat ? `${stat.dev}:${stat.ino}:${stat.mtimeNs}:${stat.ctimeNs}:${stat.size}` : "missing.

*Source: [emit.ts:67–70](../../../../../packages/vibestack/src/stories/emit.ts#L67-L70)*

### `stampObserved(paths)`

*Takes `paths` (`Iterable<string>`); returns map from text to text.*

- Sets the stamps to `new Map<string, string>()`.
- Walks through each file in the paths:
  - Saves the file in the stamps.
- Returns the stamps.

*Source: [emit.ts:72–76](../../../../../packages/vibestack/src/stories/emit.ts#L72-L76)*

### `listener(root, out, run, initial?)`

*Takes `root` (text), `out` (optional text), `run` (function returning `void) => void`), and optional `initial` (`InitialObservation`); returns `{ change(file?: string): void; close(): void; }`.*

- Resolves the absolute path from the root.
- Calls `watched(root, output)` (An undiscovered component or workspace directory that can add sources to the catalog.).
- Sets the subscriptions to `new Map<string, { id: string; names: Set<string>; watcher: FSWatcher }>()`.
- Sets the file subscriptions to `new Map<string, { id: string; watcher: FSWatcher }>()`.
- Sets the absent to `new Set<string>()`.
- Sets the inputs to `new Set<string>()`.
- Sets the watched stamps to `new Map<string, string>()`.
- Sets the timer to nothing (`undefined`).
- Sets the absent timer to nothing (`undefined`).
- Sets the settle timers to `new Set<NodeJS.Timeout>()`.
- Sets the closed to false.
- Helper **`clearSettle()`:**
  - Walks through each handle in the settle timers:
    - Calls `clearTimeout(handle)`.
  - Calls `settleTimers.clear()`.
- Helper **`schedule()`:**
  - Returns if the closed exists.
  - Calls `clearTimeout(timer)`.
  - Updates the timer to `setTimeout(() => { try { refresh(); } catch (error) { conso…`.
- Helper **`stampsDrifted()`:**
  - Walks through each entry (`file` and `before`) in the watched stamps:
    - Returns true if `fileStamp(file)` is not the before.
  - Walks through each path in the absent:
    - Returns true if `existsSync(path)`.
  - Returns false.
- Sets the absent backoff milliseconds (`ABSENT_BACKOFF_MS`) to `[200, 400, 800, 1500, 2000]`.
- Sets the absent step to 0.
- Helper **`syncAbsentTimer(resetBackoff)`:**
  - When the closed exists or the absent's size is 0:
    - When the absent timer exists:
      - Calls `clearTimeout(absentTimer)`.
      - Updates the absent timer to nothing (`undefined`).
    - Updates the absent step to 0.
    - Returns.
  - When the reset backoff exists:
    - When the absent timer exists:
      - Calls `clearTimeout(absentTimer)`.
      - Updates the absent timer to nothing (`undefined`).
    - Updates the absent step to 0.
  - Returns if the absent timer exists.
  - Helper **`arm()`:**
    - Sets the delay to `ABSENT_BACKOFF_MS[Math.min(absentStep, ABSENT_BACKOFF_MS.length - 1)]`.
    - Updates the absent step to `Math.min(absentStep + 1, ABSENT_BACKOFF_MS.length - 1)`.
    - Updates the absent timer to `setTimeout(() => { absentTimer = undefined; if (closed || a…`.
    - Calls `absentTimer.unref()`.
  - Calls `arm()`.
- Helper **`armSettleChecks()`:**
  - Calls `clearSettle()`.
  - Walks through each delay in `[0, 50, 250]`:
    - Calls `setTimeout(() => { settleTimers.delete(handle); if (!closed && stampsDrifted()) schedul…`.
    - Calls `handle.unref()`.
    - Adds the handle to the settle timers.
- Helper **`refresh(preObserved)`:**
  - Calls `clearSettle()`.
  - Sets the paths to `new Set<string>()`.
  - When the pre observed exists:
    - Walks through each file in the pre observed's paths:
      - Adds the file to the paths.
  - Otherwise:
    - Calls `run((file) => paths.add(file))`.
  - Updates the watched stamps to `preObserved ? new Map(preObserved.stamps) : stampObserved(p…`.
  - Sets the directories to `new Map<string, Set<string>>()`.
  - Sets the external files to `new Set<string>()`.
  - Sets the local parents to `new Set<string>()`.
  - Walks through each file in the paths:
    - When `inside(root, file)`:
      - For let dir = dirname(file); dir !== root && inside(root, …; dir = dirname(dir):
        - Adds the directory to the local parents.
      - Skips to the next iteration.
    - Adds the file to the external files.
    - For let child = file; !inside(child, root); child = dirname(child):
      - Calls `dirname(child)`.
      - If the parent is the child, exits the loop.
      - Looks up the parent in the directories.
      - If the names is missing, saves the parent in the directories.
      - Calls `names.add(basename(child))`.
  - Updates the inputs to `new Set([...paths, ...localParents])`.
  - Sets the present to `new Set<string>()`.
  - Sets the present files to `new Set<string>()`.
  - Sets the attached to false.
  - Walks through each entry (`dir` and `names`) in the directories:
    - Calls `statSync(dir, { bigint: true, throwIfNoEntry: false })`.
    - When `stat?.isDirectory()`:
      - Adds the directory to the present.
      - Sets the ID to ``${stat.dev}:${stat.ino}``.
      - Looks up the directory in the subscriptions.
      - When the prior's ID is the ID:
        - If `[...names].some((name) => !prior.names.has(name))`, updates the attached to true.
        - Updates `prior.names = names`.
        - Skips to the next iteration.
      - Sets the watcher to nothing (`undefined`).
      - Tries the following:
        - Updates the watcher to `watch(dir, { persistent: false }, (_, name) => { if (!name …`.
        If `error (error)` occurs:
          - Throws `error` if `statSync(dir, { throwIfNoEntry: false })?.isDirectory()`.
          - Calls `schedule()`.
          - Skips to the next iteration.
      - Helper **`watcher.on("error")`:**
        - If `subscriptions.get(dir)?.watcher` is the watcher, removes the directory from the subscriptions.
        - Closes the watcher.
        - Calls `schedule()`.
      - Saves the directory in the subscriptions.
      - Updates the attached to true.
      - Closes the prior's watcher.
  - Walks through each entry (`dir` and `sub`) in the subscriptions:
    - When the present does not contain the directory:
      - Removes the directory from the subscriptions.
      - Closes the sub's watcher.
  - When the process' platform is "darwin":
    - Walks through each file in the external files:
      - Calls `statSync(file, { bigint: true, throwIfNoEntry: false })`.
      - When `stat?.isFile()`:
        - Adds the file to the present files.
        - Sets the ID to ``${stat.dev}:${stat.ino}``.
        - Looks up the file in the file subscriptions.
        - When the prior's ID is not the ID:
          - Sets the watcher to nothing (`undefined`).
          - Tries the following:
            - Updates the watcher to `watch(file, { persistent: false }, () => schedule())`.
            If `error (error)` occurs:
              - Throws `error` if `statSync(file, { throwIfNoEntry: false })?.isFile()`.
              - Calls `schedule()`.
              - Skips to the next iteration.
          - Helper **`watcher.on("error")`:**
            - If `fileSubscriptions.get(file)?.watcher` is the watcher, removes the file from the file subscriptions.
            - Closes the watcher.
            - Calls `schedule()`.
          - Saves the file in the file subscriptions.
          - Updates the attached to true.
          - Closes the prior's watcher.
    - Walks through each entry (`file` and `sub`) in the file subscriptions:
      - When the present files does not contain the file:
        - Removes the file from the file subscriptions.
        - Closes the sub's watcher.
  - Sets the next absent to `new Set<string>()`.
  - Walks through each entry (`dir` and `names`) in the directories:
    - When the present already contains the directory:
      - Walks through each name in the names:
        - Builds a temporary path alongside the destination.
        - If `!existsSync(path)`, adds the path to the next absent.
  - Updates the absent to the next absent.
  - Calls `syncAbsentTimer(true)`.
  - When `stampsDrifted()`:
    - Calls `schedule()`.
  - Otherwise:
    - If the attached exists, calls `armSettleChecks()`.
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

*Takes `c` (`Found`), `p` (`Plan`), and `from` (function returning text); returns text.*

- Checks whether any item in the p's stories satisfies `s.refuses`.
- Sets the test to `[...(refuses ? ["expect"] : []), ...(p.usesFn ? ["fn"] : []), ...(refuses ? ["isMoc…`.
- Helper **`play(s)`** — Sets the given to whether `s.play` and ``given.play[${JSON.stringify(s.play)}]``, then returns `s.refuses ? (given ? `async (context) => { await ${given}(context); await refuses(context…`.
- Sets the fields to `[`id: "${p.id}"`, `title: ${JSON.stringify(p.title)}`, "component", ...(c.meta?.dec…`.
- Joins `[
    "// @ts-nocheck",
    `// Generated by vibestack/stories from ${c.name}; edits are lost. Change the component or its .meta file.`,
    ...(test.length ? [`import { ${test.join(", ")} } from "storybook/test";`] : []),
    ...(p.samples ? ['import { Arbitrary, Effect } from "effect";'] : []),
    ...(c.model?.prop ? [`import { initial } from ${from(c.model.file)};`] : []),
    // Under a name no story has: a story's export is capitalized, and a component may be called Empty or Default.
    `import { ${c.name} as component } from ${from(c.file)};`,
    ...(c.meta ? [`import { meta as given } from ${from(c.meta.file)};`] : []),
    "",
    ...(p.samples ? [`const samples = Effect.runSync(Arbitrary.sampleEffect(Arbitrary.schema(given.schema), { count: ${p.samples}, seed: 1 }));`] : []),
    `const base = ${p.base};`,
    "",
    ...(refuses
      ? [
          "/** A disabled or loading story refuses a person: a click, Enter or Space on what it renders calls no spy it was given. */",
          "const refuses = async ({ args, canvasElement }) => {",
          "  // Spies in `base` are shared by every story of the file: count only what this one does.",
          "  for (const value of Object.values(args)) if (isMockFunction(value)) value.mockClear();",
          '  const target = canvasElement.querySelector("a, button, input, select, textarea, [role=button], [role=checkbox], [role=switch], [tabindex]");',
          "  if (target) {",
          "    await userEvent.click(target, { pointerEventsCheck: 0 });",
          "    target.focus();",
          '    await userEvent.keyboard("{Enter} ");',
          "  }",
          "  await expect(Object.keys(args).filter((name) => isMockFunction(args[name]) && args[name].mock.calls.length)).toEqual([]);",
          "};",
          "",
        ]
      : []),
    `export default { ${fields.join(", ")} };`,
    "",
    ...p.stories.map((s) => `export const ${s.export} = { args: ${s.args}${play(s) ? `, play: ${play(s)}` : ""} };`),
    "",
  ]` with "\n".

*Source: [emit.ts:300–343](../../../../../packages/vibestack/src/stories/emit.ts#L300-L343)*

### `suite(files, imports, setup, test)`

A Vitest file over every story file: `imports`, then `setup`, then a test of each story whose body is `test`.

*Takes `files` (list of text), `imports` (list of text), `setup` (list of text), and `test` (list of text); returns text.*

Joins `[
    "// @ts-nocheck",
    "// Generated by vibestack/stories; edits are lost.",
    ...imports,
    ...files.map((file, i) => `import * as s${i} from ${JSON.stringify(file.startsWith(".") ? file : `./${file}`)};`),
    "",
    ...setup,
    `for (const file of [${files.map((_, i) => `s${i}`).join(", ")}])`,
    "  describe(file.default.title, () => {",
    ...test,
    "  });",
    "",
  ]` with "\n".

*Source: [emit.ts:346–359](../../../../../packages/vibestack/src/stories/emit.ts#L346-L359)*

### `smoke(files)`

A mount of each story in happy-dom, whatever the package's other tests run in, and its `play` where the metadata gives one or the story is disabled or loading. It shows that a story renders, never that it looks right.

*Takes `files` (list of text); returns text.*

Delegates to `suite(files, ["// @vitest-environment happy-dom", 'import { composeStories } from "@sto…` (A Vitest file over every story file: `imports`, then `setup`, then a test of each story whose body is `test`.).

*Source: [emit.ts:362–363](../../../../../packages/vibestack/src/stories/emit.ts#L362-L363)*

### `browser(files, preview)`

Each story in a real browser, for Vitest's Browser Mode: it mounts and plays, and axe finds no accessibility violation in it. `preview` is the project's `.storybook/preview`, if any.

*Takes `files` (list of text) and `preview` (optional text); returns text.*

Delegates to `suite( files, [ 'import * as a11y from "@storybook/addon-a11y/preview";', 'import { com…` (A Vitest file over every story file: `imports`, then `setup`, then a test of each story whose body is `test`.).

*Source: [emit.ts:369–392](../../../../../packages/vibestack/src/stories/emit.ts#L369-L392)*

### `stripUndefinedValue(value)`

*Takes `value`.*

```mermaid
flowchart TD
    s1(["stripUndefinedValue"])
    s2{"the value exists and the value is an object?"}
    s1 --> s2
    s3["Handle branch"]
    s2 -- "Yes" --> s3
    s4{"the value is missing or the value is a symb…?"}
    s2 --> s4
    s5["Return undefined"]
    s4 -- "Yes" --> s5
    s6{"the value is a number?"}
    s4 --> s6
    s7["Return Number.isFinite(value) ? value : null"]
    s6 -- "Yes" --> s7
    s8{"the value is an array?"}
    s6 --> s8
    s9["Maps each item of value ((item) = { const n…"]
    s8 -- "Yes" --> s9
    s10{"the value exists and the value is an object?"}
    s8 --> s10
    s11["Handle branch"]
    s10 -- "Yes" --> s11
    s12(["Return value"])
    s10 --> s12
```

- When the value exists and the value is an object:
  - Sets the to JSON to `(value as { toJSON?: unknown }).toJSON`.
  - If the to JSON is a function, delegates to `stripUndefinedValue(toJson.call(value))`.
- Returns nothing (`undefined`) if the value is missing or the value is a symbol or the value is a function.
- Returns `Number.isFinite(value) ? value : null` if the value is a number.
- If the value is an array, transforms each item of the value.
- When the value exists and the value is an object:
  - Sets the out to an empty object.
  - Walks through each entry (`k` and `v`) in `Object.entries(value)`:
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

*Accepts props `root`, optional `out`, and optional `cap`; returns function returning `void) => Result`.*

- Updates the root to `resolve(root)`.
- Updates the out to `resolve(root, out)`.
- Sets the configured to `new Map<string, string | undefined>()`.
- Sets the config lookups to an empty list.
- Sets the build to nothing (`undefined`).
- Sets the previous to nothing (`undefined`).
- Sets the built to nothing (`undefined`).
- Helper **`rel(file)`** — Delegates to `relative(root, file).replaceAll("\\", "/")`.
- Helper **`from(file)`** — Serializes `relative(out, file).replaceAll("\\", "/").replace(/^(?!\.)/…` to JSON.
- Helper **`safeRealpath(file)`:**
  - Tries to delegates to `realpathSync(file)`; if that fails, returns the file.
- Helper **`readDisk(file)`:**
  - Tries to read file `file`; if that fails, returns nothing (`undefined`).
- Helper **`text(file)`** — Returns `built?.program.getSourceFile(file)?.text` (falling back to whether `(built && configured.has(file) ? configured.g…`).
- Helper **`hash(component, inputs, observe, read)`:**
  - Calls `createHash("sha1").update(`${VERSION}:${cap}:${rel(out)}`)`.
  - Walks through each file in the inputs:
    - Builds a temporary path alongside the destination.
    - Calls `observe?.(absolute)`.
    - Calls `read(absolute)`.
    - When the file is the component and the content exists:
      - Calls `componentSpec(packageOf(dirname(absolute)).dir, observe)`.
      - Calls `sum.update(`specDir\0${location.specDir}\0${location.root ? rel(location.root) : "-"}\0…`.
      - Walks through each spec in `modelTags(content)`:
        - Calls `modelFile(absolute, spec, observe)`.
        - If the model exists, calls `sum.update(`model\0${spec}\0${rel(model)}\0`)`.
    - Calls `sum.update(`${file}\0${content === undefined ? "-" : "+" + content}\0`)`.
  - Delegates to `sum.digest("hex")`.
- Helper **`inputsOf(file, names)`:**
  - Sets the seen to `new Set([file, ...beside(file, names, text(file)), ...configured.keys()])`.
  - Calls `packageOf(dirname(file), (manifest) => seen.add(manifest))`.
  - Sets the lookups to `new Map<string, Lookup>(configLookups.map((lookup) => [lookup[0] + "\0" + lookup[1]…`.
  - Walks through each each in the seen:
    - Calls `built!.imports.get(each)`.
    - When the imported exists:
      - Walks through each dep in the imported's files:
        - Adds the dep to the seen.
      - Walks through each lookup in the imported's lookups:
        - Saves `lookup[0] + "\0" + lookup[1]` in the lookups.
  - Returns an object containing `inputs` and `lookups`.
- Updates the built to nothing (`undefined`).
- Builds a temporary path alongside the destination.
- Sets the saved to `readFileSync(manifest, "utf8")` when `existsSync(manifest)`, otherwise nothing (`undefined`).
- Sets the known to an empty object.
- When the saved is present:
  - When the previous exists and the saved is the previous' manifest:
    - Updates the known to the previous' known.
  - Otherwise:
    - Tries the following:
      - Parses `saved` as JSON.
      - If the parsed exists and the parsed is an object and the parsed is not an array, updates the known to `parsed as Record<string, Entry>`.
      On failure:
        - Updates the known to an empty object.
- Sets the written to an empty list.
- Helper **`write(name, text)`:**
  - Returns if `existsSync(join(out, name))` and `readFileSync(join(out, name), "utf8")` is the text.
  - Calls `writeWhole(join(out, name), text)`.
  - Appends the name to the written.
- Calls `sources(root, COMPONENTS)`.
- Sets the source text to `new Map<string, string | undefined>()`.
- Helper **`read(file)`** — If the source text does not contain the file, saves the file in the source text, then looks up the file in the source text.
- Sets the states to `new Map<string, string | boolean | undefined>()`.
- Helper **`valid([kind, file, before])`:**
  - Sets the key to `kind + "\0" + file`.
  - When the states does not contain the key:
    - Builds a temporary path alongside the destination.
    - Calls `observe?.(absolute)`.
    - Branches on the kind:
      When `"file"`:
        - Saves the key in the states.
      When `"directory"`:
        - Saves the key in the states.
      When `"realpath"`:
        - Saves the key in the states.
      When `"manifest"`:
        - Calls `read(absolute)`.
        - Saves the key in the states.
        - Exits the loop.
  - Returns whether `states.get(key)` is `(before ?? false)`.
- Sets the reset to false.
- Helper **`fresh(file, entry)`:**
  - When `!entry?.lookups` or `!entry.lookups.every(valid)`:
    - Updates the reset to true.
    - Returns false.
  - Returns `entry.hash === hash(file, entry.inputs, observe, read) && entry.outputs.every((name) => e…`.
- Filters the files to items where `!fresh(rel(file), known[rel(file)])`.
- Sets the stale set to `new Set(stale)`.
- When `stale.length`:
  - When the build is missing or `!configLookups.every(valid)` or `[...configured].some(([file, before]) => before !== read(file))`:
    - Sets the configs to `new Map<string, string | undefined>()`.
    - Updates the config lookups to an empty list.
    - Updates the build to `programs(root, configs, configLookups)`.
    - Updates the configured to the configs.
  - Updates the built to `build(files, reset, read, valid)`.
- Sets the entries to an empty object.
- Walks through each file in the files:
  - When the stale set does not contain the file:
    - Updates `entries[rel(file)] = known[rel(file)]`.
    - Skips to the next iteration.
  - Transforms each item of `analyze(built!.program, file)`.
  - Calls `inputsOf(file, found.map(({ c }) => c.name))`.
  - When the observe exists:
    - Walks through each entry (`` and `file`) in the lookups:
      - Calls `observe(join(root, file))`.
  - Walks through each item in the found:
    - If `p.stories.length`, calls `write(`${p.id}.stories.tsx`, story(c, p, from))`.
  - Updates `entries[rel(file)] = { hash: hash(rel(file), inputs, observe), inputs, lookups, …`.
- Sorts `Object.values(entries).flatMap((e) => e.components)`.
- Sets the index to an object containing `version` and `components`.
- Sorts `Object.values(entries).flatMap((e) => e.outputs)`.
- Sorts `[...new Set([...outputs, ...Object.values(entries).flatMap((e) => e.manual.map((file) => relative(out, join(root, file)).replaceAll("\\", "/")))])]`.
- Finds the matching item in `["ts", "tsx", "js", "jsx"].map((ext) => join(root, ".storybook", `preview.${ext}`))` ((file) => { observe?.(file); return existsSync(file); }).
- If the previous is missing or the previous' manifest is not the saved or `stale.length` or the files' length is not `Object.keys(known).length` or the previous' preview is not the preview, updates the previous to an object containing `manifest` and `known`.
- Calls `write("catalog.json", previous.catalog)`.
- Calls `write("stories.test.tsx", previous.smoke)`.
- Calls `write("stories.browser.test.tsx", previous.browser)`.
- Calls `write(MANIFEST, previous.manifest)`.
- Sets the output set to `new Set(outputs)`.
- Filters `(existsSync(out) ? readdirSync(out) : [])` to items where the name ends with ".stories.tsx" and `!outputSet.has(n…`.
- Walks through each name in the removed:
  - Calls `rmSync(join(out, name))`.
- Returns an object containing `index`, `removed`, and `diagnostics`.

*Source: [emit.ts:421–604](../../../../../packages/vibestack/src/stories/emit.ts#L421-L604)*
