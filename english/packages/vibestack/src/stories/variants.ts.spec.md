# variants.ts

*Source: [packages/vibestack/src/stories/variants.ts](../../../../../packages/vibestack/src/stories/variants.ts) · TypeScript · rev `86dec7193148`*

## Types & Contracts

- **`Story`** *(interface)* — `id: string`, `name: string`, `kind: "default" | "prop" | "state" | "example" | "model"`, `args: Record<string, unknown>` · [variants.ts:6–11](../../../../../packages/vibestack/src/stories/variants.ts#L6-L11)
- **`Planned`** *(interface)* — `refuses`: the story renders the component disabled or loading, so its generated `play` checks nothing it was handed fires. (`export: string`, `args: string`, `play?: string`, `refuses: boolean`) · [variants.ts:14](../../../../../packages/vibestack/src/stories/variants.ts#L14)
- **`Plan`** *(interface)* — `id: string`, `title: string`, `base: string`, `samples: number`, `usesFn: boolean`, `stories: Planned[]`, `catalog: Story[]`, `diagnostics: string[]` · [variants.ts:15](../../../../../packages/vibestack/src/stories/variants.ts#L15)
- **`Code`** *(class)* — Source text standing for a value, such as `fn()`; the catalog leaves it out. (`text: string`) · [variants.ts:18–26](../../../../../packages/vibestack/src/stories/variants.ts#L18-L26)

## Behavior

### `Code.toJSON()`

*Returns `undefined`.*

Returns `undefined`.

*Source: [variants.ts:23–25](../../../../../packages/vibestack/src/stories/variants.ts#L23-L25)*

### `fields(values)`

*Takes `values` (`Record<string, unknown>`); returns `string[]`.*

Returns the result of `Object.entries(values).map(([name, value]) => `${/^[A-Za-z_$][\w$]*$/.test(name) ? name…`.

*Source: [variants.ts:27–28](../../../../../packages/vibestack/src/stories/variants.ts#L27-L28)*

### `sanitize(text)`

Storybook's own rules (storybook/src/csf: `sanitize`, `toStartCaseStr`, `toId`), so that an id here is the id it serves.

*Takes `text` (`string`); returns `string`.*

Returns the result of `text.toLowerCase().replace(/[ ’–—―′¿'`~!@#$%^&*()_|+\-=?;:'",.<>{}[\]\\/]/gi, "-").repl…`.

*Source: [variants.ts:31](../../../../../packages/vibestack/src/stories/variants.ts#L31)*

### `startCase(text)`

*Takes `text` (`string`); returns `string`.*

Returns the result of `text.replace(/[_\-.]/g, " ").replace(/([^\n])([A-Z])([a-z])/g, "$1 $2$3").replace(/([a-…`.

*Source: [variants.ts:32–34](../../../../../packages/vibestack/src/stories/variants.ts#L32-L34)*

### `storyId(component, exportName)`

*Takes `component` (`string`) and `exportName` (`string`); returns `string`.*

Returns ``${component}--${sanitize(startCase(exportName))}``.

*Source: [variants.ts:35](../../../../../packages/vibestack/src/stories/variants.ts#L35)*

### `pascal(label)`

A story's export name: the words of a label run together, each capitalized.

*Takes `label` (`string`); returns `string`.*

Calls `label.split(/[^A-Za-z0-9]+/).filter(Boolean).map((word) => word[0].toUpperCase() + word…` (as `name`), then returns `/^[A-Z]/.test(name) ? name : `Story${name}``.

*Source: [variants.ts:38–41](../../../../../packages/vibestack/src/stories/variants.ts#L38-L41)*

### `pair(bound)`

A bound as `[least, greatest]`, when the metadata wrote it as two numbers.

*Takes `bound`; returns `[number, number] | undefined`.*

Returns `Array.isArray(bound) && bound.length === 2 && bound.every((n) => typeof n === "number") ?…`.

*Source: [variants.ts:44](../../../../../packages/vibestack/src/stories/variants.ts#L44)*

### `plan(c, cap)`

*Takes `c` (`Found`) and `cap` (`number`); returns `Plan`.*

- Calls `c.package.replace(/^@[^/]+\//, "")` (as `bare`).
- Sets `id` to ``${sanitize(bare)}-${c.name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()}``.
- Sets `title` to `c.manual?.title ?? `${startCase(bare)}/${c.name}``.
- Sets `meta` to `c.meta`.
- Sets `args` to `meta?.args ?? {}`.
- Sets `covered` to `new Set(meta?.schema)`.
- Sets `linkProblems` to `[`${c.name}: ${c.unlinked}`]` when `c.unlinked`, otherwise `[]`.
- Sets `diagnostics` to `[]`.
- Sets `base` to `{}`.
- **For each `p` in `c.props`:**
  - If `p.name in args` or `covered` already contains `p.name`, skips to the next iteration.
  - **If** `p.kind` is "function":
    - Updates `base[p.name] = new Code("fn()")`.
  - **Otherwise:**
    - **If** `p.name` is "children" and `p.kind` is "node":
      - Updates `base.children = c.name`.
    - **Otherwise:**
      - **If** `p.required` is missing or false:
        - Skips to the next iteration.
      - **Otherwise:**
        - **If** `p.name` is `c.model?.prop`:
          - Updates `base[p.name] = new Code("initial")`.
        - **Otherwise:**
          - **If** `p.kind` is "string" or `p.kind` is "node":
            - Updates `base[p.name] = startCase(p.name)`.
          - **Otherwise:**
            - **If** `p.kind` is "number":
              - Updates `base[p.name] = pair(meta?.bounds[p.name])?.[0] ?? 0`.
            - **Otherwise:**
              - **If** `p.kind` is "boolean":
                - Updates `base[p.name] = false`.
              - **Otherwise:**
                - **If** `p.kind` is "union":
                  - Updates `base[p.name] = p.options![0]`.
                - **Otherwise:**
                  - If `!meta?.open`, appends ``${c.name}: required prop "${p.name}" (${p.kind}) has no va…` to `diagnostics`.
- Sets `plain` to `{ ...base, ...args }`.
- Sets `result` to `{ id, title, samples: meta?.schema ? SAMPLES : 0, base: `{ ${[...fields(base), ...(…`.
- Calls `Object.values(base).some((value) => value instanceof Code && value.text === "fn()")` (as `baseUsesFn`).
- Returns `{ ...result, usesFn: false, stories: [], catalog: [], diagnostics: linkProblems }` if `c.part` and `meta` is missing or false and `c.manual` is missing or false.
- Returns `{ ...result, usesFn: false, stories: [], catalog: [], diagnostics: [...linkProblems, ...d…` if `diagnostics.length`.
- Appends `...linkProblems` to `diagnostics`.
- Sets `all` to `[]`.
- Sets `add` to `(label: string, kind: Story["kind"], set: Record<string, unknown>, from = ["base"],…`.
- Sets `prop` to `(...names: string[]) => c.props.find((p) => names.includes(p.name))`.
- Calls `add("Default", "default", {})`.
- **For each `[name, values]` in `Object.entries(meta?.examples ?? {})`:**
  - Calls `add(name, "example", {}, ["base", `given.examples[${JSON.stringify(name)}]`], { ...plai…`.
- **For each `[name, values]` in `Object.entries(meta?.states ?? {})`:**
  - Calls `add(name, "state", {}, [`given.states[${JSON.stringify(name)}]`], values)`.
- **For each `[name, bound]` in `Object.entries(meta?.bounds ?? {})`:**
  - Sets `[least, greatest]` to `pair(bound) ?? []`.
  - **If** `least` is missing:
    - Appends ``${c.name}: \`bounds\` of "${name}" must be written out as …` to `diagnostics`.
  - **Otherwise:**
    - Calls `add(`${name} min`, "prop", { [name]: least })`.
    - Calls `add(`${name} max`, "prop", { [name]: greatest })`.
- If `c.model?.prop`, calls `add("Model", "model", { [c.model.prop]: new Code("initial") }, ["base"], { ...plain, [c…`.
- **For let i = 1; i < result.samples; i++:**
  - Calls `add(`Sample ${i}`, "example", {}, ["base", `samples[${i}]`], plain)`.
- **For each `[name, state]` in `[["Disabled", prop("disabled")], ["Loading", prop("loading"…`:**
  - **If** `state?.kind` is "boolean":
    - Calls `add(name, "state", { [state.name]: true })`.
  - **Otherwise:**
    - If `state?.kind` is "string" or `state?.kind` is "node", calls `add(name, "state", { [state.name]: "Something went wrong" })`.
- Finds the matching item in `c.props` ((p) => p.kind === "array") (as `list`).
- **If** `list`:
  - Calls `add("Empty", "state", { [list.name]: [] })`.
- **Otherwise:**
  - If `"children" in plain`, calls `add("Empty", "state", { children: undefined })`.
- **For each `own` in `[true, false]`:**
  - Calls `c.props.filter((p) => !STATE.test(p.name) && c.inherited.includes(p.name) !== own).map(…` (as `varied`).
  - **For let i = 0; varied.some((options) => i < …; i++:**
    - **For each `options` in `varied`:**
      - If `options[i]`, calls `add(options[i][0], "prop", options[i][1])`.
- **For each `key` in `meta?.extra ?? []`:**
  - Appends ``${c.name}: \`${key}\` is no field of ComponentMeta (vibest…` to `diagnostics`.
- Sets `manual` to `c.manual`.
- Calls `all.filter((s) => !manual?.exports.includes(s.name)).slice(0, cap)` (as `kept`).
- **For each `key` in `meta?.play ?? []`:**
  - If `kept.some((s) => s.name === pascal(key))`, skips to the next iteration.
  - Sets `why` to `"is no story of it"` when `!all.some((s) => s.name === pascal(key))`, otherwise `manual?.exports.in…`.
  - Appends ``${c.name}: \`play\` names "${key}", which ${why}`` to `diagnostics`.
- Sets `theirs` to `manual?.id ?? manual?.title`.
- If `manual` and `theirs` is missing or false, appends ``${c.name}: ${basename(manual.file)} needs \`title: "${titl…` to `diagnostics`.
- Returns `{ ...result, usesFn: baseUsesFn || kept.some((s) => s.usesFn), diagnostics, stories: kept…`.

*Source: [variants.ts:49–148](../../../../../packages/vibestack/src/stories/variants.ts#L49-L148)*
