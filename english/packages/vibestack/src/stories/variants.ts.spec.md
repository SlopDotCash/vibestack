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

Returns nothing (`undefined`).

*Source: [variants.ts:23–25](../../../../../packages/vibestack/src/stories/variants.ts#L23-L25)*

### `fields(values)`

*Takes `values` (`Record<string, unknown>`); returns `string[]`.*

Delegates to `Object.entries(values).map(([name, value]) => `${/^[A-Za-z_$][\w$]*$/.test(name) ? name…`.

*Source: [variants.ts:27–28](../../../../../packages/vibestack/src/stories/variants.ts#L27-L28)*

### `sanitize(text)`

Storybook's own rules (storybook/src/csf: `sanitize`, `toStartCaseStr`, `toId`), so that an id here is the id it serves.

*Takes `text` (`string`); returns `string`.*

Delegates to `text.toLowerCase().replace(/[ ’–—―′¿'`~!@#$%^&*()_|+\-=?;:'",.<>{}[\]\\/]/gi, "-").repl…`.

*Source: [variants.ts:31](../../../../../packages/vibestack/src/stories/variants.ts#L31)*

### `startCase(text)`

*Takes `text` (`string`); returns `string`.*

Delegates to `text.replace(/[_\-.]/g, " ").replace(/([^\n])([A-Z])([a-z])/g, "$1 $2$3").replace(/([a-…`.

*Source: [variants.ts:32–34](../../../../../packages/vibestack/src/stories/variants.ts#L32-L34)*

### `storyId(component, exportName)`

*Takes `component` (`string`) and `exportName` (`string`); returns `string`.*

Returns ``${component}--${sanitize(startCase(exportName))}``.

*Source: [variants.ts:35](../../../../../packages/vibestack/src/stories/variants.ts#L35)*

### `pascal(label)`

A story's export name: the words of a label run together, each capitalized.

*Takes `label` (`string`); returns `string`.*

Calls `label.split(/[^A-Za-z0-9]+/).filter(Boolean).map((word) => word[0].toUpperCase() + word…`, then returns `/^[A-Z]/.test(name) ? name : `Story${name}``.

*Source: [variants.ts:38–41](../../../../../packages/vibestack/src/stories/variants.ts#L38-L41)*

### `pair(bound)`

A bound as `[least, greatest]`, when the metadata wrote it as two numbers.

*Takes `bound`; returns `[number, number] | undefined`.*

Returns `Array.isArray(bound) && bound.length === 2 && bound.every((n) => typeof n === "number") ?…`.

*Source: [variants.ts:44](../../../../../packages/vibestack/src/stories/variants.ts#L44)*

### `plan(c, cap)`

*Takes `c` (`Found`) and `cap` (`number`); returns `Plan`.*

- Calls `c.package.replace(/^@[^/]+\//, "")`.
- Sets the ID to ``${sanitize(bare)}-${c.name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()}``.
- Sets the title to `c.manual?.title ?? `${startCase(bare)}/${c.name}``.
- Sets the metadata to the c's metadata.
- Sets the arguments to `meta?.args ?? {}`.
- Sets the covered to `new Set(meta?.schema)`.
- Sets the link problems to `[`${c.name}: ${c.unlinked}`]` when `c.unlinked`, otherwise an empty list.
- Sets the diagnostics to an empty list.
- Sets the base to an empty object.
- Walks through each p in the c's props:
  - When `!(p.name in args || covered.has(p.name))`:
    - When it is a function:
      - Updates `base[p.name] = new Code("fn()")`.
    - Otherwise:
      - When its name is "children" and it is a node:
        - Updates `base.children = c.name`.
      - Otherwise:
        - When its required is missing:
          - Skips to the next iteration.
        - Otherwise:
          - When its name is the c's model property:
            - Updates `base[p.name] = new Code("initial")`.
          - Otherwise:
            - When it is a string or it is a node:
              - Updates `base[p.name] = startCase(p.name)`.
            - Otherwise:
              - When it is a number:
                - Updates `base[p.name] = pair(meta?.bounds[p.name])?.[0] ?? 0`.
              - Otherwise:
                - When it is a boolean:
                  - Updates `base[p.name] = false`.
                - Otherwise:
                  - When it is an union:
                    - Updates `base[p.name] = p.options![0]`.
                  - Otherwise:
                    - If `!meta?.open`, appends ``${c.name}: required prop "${p.name}" (${p.kind}) has no va…` to the diagnostics.
- Sets the plain to `{ ...base, ...args }`.
- Sets the result to `{ id, title, samples: meta?.schema ? SAMPLES : 0, base: `{ ${[...fields(base), ...(…`.
- Calls `Object.values(base).some((value) => value instanceof Code && value.text === "fn()")`.
- Returns `{ ...result, usesFn: false, stories: [], catalog: [], diagnostics: linkProblems }` if `c.part` and the metadata is missing and the c's manual is missing.
- Returns `{ ...result, usesFn: false, stories: [], catalog: [], diagnostics: [...linkProblems, ...d…` if `diagnostics.length`.
- Appends `...linkProblems` to the diagnostics.
- Sets the all to an empty list.
- Sets the add to whether `(label: string, kind: Story["kind"], set: Record<string, unknown>, from = ["base"],…`.
- Sets the property to `(...names: string[]) => c.props.find((p) => names.includes(p.name))`.
- Calls `add("Default", "default", {})`.
- For each `[name, values]` in `Object.entries(meta?.examples ?? {})`:
  - Calls `add(name, "example", {}, ["base", `given.examples[${JSON.stringify(name)}]`], { ...plai…`.
- For each `[name, values]` in `Object.entries(meta?.states ?? {})`:
  - Calls `add(name, "state", {}, [`given.states[${JSON.stringify(name)}]`], values)`.
- For each `[name, bound]` in `Object.entries(meta?.bounds ?? {})`:
  - Sets `[least, greatest]` to `pair(bound) ?? []`.
  - When the least is missing:
    - Appends ``${c.name}: \`bounds\` of "${name}" must be written out as …` to the diagnostics.
  - Otherwise:
    - Calls `add(`${name} min`, "prop", { [name]: least })`.
    - Calls `add(`${name} max`, "prop", { [name]: greatest })`.
- If `c.model?.prop`, calls `add("Model", "model", { [c.model.prop]: new Code("initial") }, ["base"], { ...plain, [c…`.
- For let i = 1; i < result.samples; i++:
  - Calls `add(`Sample ${i}`, "example", {}, ["base", `samples[${i}]`], plain)`.
- For each `[name, state]` in `[["Disabled", prop("disabled")], ["Loading", prop("loading"…`:
  - When the state's kind is "boolean":
    - Calls `add(name, "state", { [state.name]: true })`.
  - Otherwise:
    - If the state's kind is "string" or the state's kind is "node", calls `add(name, "state", { [state.name]: "Something went wrong" })`.
- Finds the entry in the c's props whose kind matches "array".
- When the list exists:
  - Calls `add("Empty", "state", { [list.name]: [] })`.
- Otherwise:
  - If `"children" in plain`, calls `add("Empty", "state", { children: undefined })`.
- Walks through each own in `[true, false]`:
  - Calls `c.props.filter((p) => !STATE.test(p.name) && c.inherited.includes(p.name) !== own).map(…`.
  - For let i = 0; varied.some((options) => i < …; i++:
    - Walks through each options in the varied:
      - If `options[i]`, calls `add(options[i][0], "prop", options[i][1])`.
- Walks through each key in `meta?.extra ?? []`:
  - Appends ``${c.name}: \`${key}\` is no field of ComponentMeta (vibest…` to the diagnostics.
- Sets the manual to the c's manual.
- Calls `all.filter((s) => !manual?.exports.includes(s.name)).slice(0, cap)`.
- Walks through each key in `meta?.play ?? []`:
  - When `!(kept.some((s) => s.name === pascal(key)))`:
    - Sets the why to "is no story of it" when `!all.some((s) => s.name === pascal(key))`, otherwise `manual?.exports.in…`.
    - Appends ``${c.name}: \`play\` names "${key}", which ${why}`` to the diagnostics.
- Sets the theirs to `manual?.id ?? manual?.title`.
- If the manual exists and the theirs is missing, appends ``${c.name}: ${basename(manual.file)} needs \`title: "${titl…` to the diagnostics.
- Returns `{ ...result, usesFn: baseUsesFn || kept.some((s) => s.usesFn), diagnostics, stories: kept…`.

*Source: [variants.ts:49–148](../../../../../packages/vibestack/src/stories/variants.ts#L49-L148)*
