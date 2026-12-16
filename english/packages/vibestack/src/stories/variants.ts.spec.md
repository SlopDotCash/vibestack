# Module Specification: `variants.ts`

- **Source:** `packages/vibestack/src/stories/variants.ts` (TypeScript, rev `86dec7193148`)
- **Coverage:** 12 explained · 0 partial · 0 opaque (12 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Story` | `id: string`, `name: string`, `kind: "default" \| "prop" \| "state" \| "example" \| "model"`, `args: Record<string, unknown>` | `variants.ts:L6-L11` |
| interface | `Planned` | `export: string`, `args: string`, `play?: string`, `refuses: boolean` — *Intent: `refuses`: the story renders the component disabled or loading, so its generated `play` checks nothing it was handed fires.* | `variants.ts:L14` |
| export interface | `Plan` | `id: string`, `title: string`, `base: string`, `samples: number`, `usesFn: boolean`, `stories: Planned[]`, `catalog: Story[]`, `diagnostics: string[]` | `variants.ts:L15` |
| class | `Code` | `text: string` — *Intent: Source text standing for a value, such as `fn()`; the catalog leaves it out.* | `variants.ts:L18-L26` |

## Behaviors

### `Code.toJSON` (method)

- **Contract (declared/inferred):** Returns `undefined`

**Execution sequence:**
1. Returns `undefined`.

<details>
<summary>Details & Provenance (`variants.ts:L23-L25`, status: explained)</summary>

- Raw return type: `undefined`
- Source span: `packages/vibestack/src/stories/variants.ts:23-25` (offsets `1061..1108`, hash `da665c1114d9`)

</details>

### `fields` (function)

- **Inputs:** `values: Record<string, unknown>`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `Object.entries(values).map(([name, value]) => `${/^[A-Za-z_$][\w$]*$/.test(name) ? name…`.

<details>
<summary>Details & Provenance (`variants.ts:L27-L28`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/stories/variants.ts:27-28` (offsets `1111..1378`, hash `8256a63f08c8`)

</details>

### `sanitize` (function)

- **Author intent (comment):** Storybook's own rules (storybook/src/csf: `sanitize`, `toStartCaseStr`, `toId`), so that an id here is the id it serves.
- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `text.toLowerCase().replace(/[ ’–—―′¿'`~!@#$%^&*()_|+\-=?;:'",.<>{}[\]\\/]/gi, "-").repl…`.

<details>
<summary>Details & Provenance (`variants.ts:L31`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/stories/variants.ts:31-31` (offsets `1504..1680`, hash `c7f10978fb8d`)

</details>

### `startCase` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `text.replace(/[_\-.]/g, " ").replace(/([^\n])([A-Z])([a-z])/g, "$1 $2$3").replace(/([a-…`.

<details>
<summary>Details & Provenance (`variants.ts:L32-L34`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/stories/variants.ts:32-34` (offsets `1681..2026`, hash `961c3ced8399`)

</details>

### `storyId` (function)

- **Inputs:** `component: string`, `exportName: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${component}--${sanitize(startCase(exportName))}``.

<details>
<summary>Details & Provenance (`variants.ts:L35`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/stories/variants.ts:35-35` (offsets `2027..2137`, hash `d8e859b769a2`)

</details>

### `pascal` (function)

- **Author intent (jsdoc):** A story's export name: the words of a label run together, each capitalized.
- **Inputs:** `label: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `name`: Calls `label.split(/[^A-Za-z0-9]+/).filter(Boolean).map((word) => word[0].toUpperCase() + word…`.
2. Returns `/^[A-Z]/.test(name) ? name : `Story${name}``.

<details>
<summary>Details & Provenance (`variants.ts:L38-L41`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/stories/variants.ts:38-41` (offsets `2222..2437`, hash `122a8fc914a7`)

</details>

### `pair` (function)

- **Author intent (jsdoc):** A bound as `[least, greatest]`, when the metadata wrote it as two numbers.
- **Inputs:** `bound: unknown`
- **Contract (declared/inferred):** Returns `[number, number] | undefined`

**Execution sequence:**
1. Returns `Array.isArray(bound) && bound.length === 2 && bound.every((n) => typeof n === "number") ?…`.

<details>
<summary>Details & Provenance (`variants.ts:L44`, status: explained)</summary>

- Raw return type: `[number, number] | undefined`
- Source span: `packages/vibestack/src/stories/variants.ts:44-44` (offsets `2521..2686`, hash `8d86d47003c3`)

</details>

### `plan` (exported function)

- **Inputs:** `c: Found`, `cap: number`
- **Contract (declared/inferred):** Returns `Plan`

**Execution sequence:**
1. Stores as `bare`: Calls `c.package.replace(/^@[^/]+\//, "")`.
2. Sets `id` to ``${sanitize(bare)}-${c.name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()}``.
3. Sets `title` to `c.manual?.title ?? `${startCase(bare)}/${c.name}``.
4. Sets `meta` to `c.meta`.
5. Sets `args` to `meta?.args ?? {}`.
6. Sets `covered` to `new Set(meta?.schema)`.
7. Sets `linkProblems` to `c.unlinked ? [`${c.name}: ${c.unlinked}`] : []`.
8. Sets `diagnostics` to `[]`.
9. Sets `base` to `{}`.
10. **Loops (for-of)** over `const p of c.props`:
   1. **If** `p.name in args || covered.has(p.name)`:
      1. **[Opaque expression]** `continue;` (`variants.ts:L62`).
   2. **If** `p.kind === "function"`:
      1. Mutates state: base[p.name] = new Code("fn()").
      **Otherwise:**
         1. **If** `p.name === "children" && p.kind === "node"`:
            1. Mutates state: base.children = c.name.
            **Otherwise:**
               1. **If** `!p.required`:
                  1. **[Opaque expression]** `continue;` (`variants.ts:L65`).
                  **Otherwise:**
                     1. **If** `p.name === c.model?.prop`:
                        1. Mutates state: base[p.name] = new Code("initial").
                        **Otherwise:**
                           1. **If** `p.kind === "string" || p.kind === "node"`:
                              1. Mutates state: base[p.name] = startCase(p.name).
                              **Otherwise:**
                                 1. **If** `p.kind === "number"`:
                                    1. Mutates state: base[p.name] = pair(meta?.bounds[p.name])?.[0] ?? 0.
                                    **Otherwise:**
                                       1. **If** `p.kind === "boolean"`:
                                          1. Mutates state: base[p.name] = false.
                                          **Otherwise:**
                                             1. **If** `p.kind === "union"`:
                                                1. Mutates state: base[p.name] = p.options![0].
                                                **Otherwise:**
                                                   1. **If** `!meta?.open`:
                                                      1. Calls `diagnostics.push(`${c.name}: required prop "${p.name}" (${p.kind}) has no value to rend…`.
11. Sets `plain` to `{ ...base, ...args }`.
12. Sets `result` to `{ id, title, samples: meta?.schema ? SAMPLES : 0, base: `{ ${[...fields(base), ...(…`.
13. Stores as `baseUsesFn`: Calls `Object.values(base).some((value) => value instanceof Code && value.text === "fn()")`.
14. **If** `c.part && !meta && !c.manual`:
   1. Returns `{ ...result, usesFn: false, stories: [], catalog: [], diagnostics: linkProblems }`.
15. **If** `diagnostics.length`:
   1. Returns `{ ...result, usesFn: false, stories: [], catalog: [], diagnostics: [...linkProblems, ...d…`.
16. Calls `diagnostics.push(...linkProblems)`.
17. Sets `all` to `[]`.
18. Sets `add` to `(label: string, kind: Story["kind"], set: Record<string, unknown>, from = ["base"],…`.
19. Sets `prop` to `(...names: string[]) => c.props.find((p) => names.includes(p.name))`.
20. Calls `add("Default", "default", {})`.
21. **Loops (for-of)** over `const [name, values] of Object.entries(meta?.examples ?? {})`:
   1. Calls `add(name, "example", {}, ["base", `given.examples[${JSON.stringify(name)}]`], { ...plai…`.
22. **Loops (for-of)** over `const [name, values] of Object.entries(meta?.states ?? {})`:
   1. Calls `add(name, "state", {}, [`given.states[${JSON.stringify(name)}]`], values)`.
23. **Loops (for-of)** over `const [name, bound] of Object.entries(meta?.bounds ?? {})`:
   1. Sets `[least, greatest]` to `pair(bound) ?? []`.
   2. **If** `least === undefined`:
      1. Calls `diagnostics.push(`${c.name}: \`bounds\` of "${name}" must be written out as two numbers…`.
      **Otherwise:**
         1. Calls `add(`${name} min`, "prop", { [name]: least })`.
         2. Calls `add(`${name} max`, "prop", { [name]: greatest })`.
24. **If** `c.model?.prop`:
   1. Calls `add("Model", "model", { [c.model.prop]: new Code("initial") }, ["base"], { ...plain, [c…`.
25. **Loops (for)** over `let i = 1; i < result.samples; i++`:
   1. Calls `add(`Sample ${i}`, "example", {}, ["base", `samples[${i}]`], plain)`.
26. **Loops (for-of)** over `const [name, state] of [["Disabled", prop("disabled")], ["Loading", prop…`:
   1. **If** `state?.kind === "boolean"`:
      1. Calls `add(name, "state", { [state.name]: true })`.
      **Otherwise:**
         1. **If** `state?.kind === "string" || state?.kind === "node"`:
            1. Calls `add(name, "state", { [state.name]: "Something went wrong" })`.
27. Stores as `list`: Calls `c.props.find((p) => p.kind === "array")`.
28. **If** `list`:
   1. Calls `add("Empty", "state", { [list.name]: [] })`.
   **Otherwise:**
      1. **If** `"children" in plain`:
         1. Calls `add("Empty", "state", { children: undefined })`.
29. **Loops (for-of)** over `const own of [true, false]`:
   1. Stores as `varied`: Calls `c.props.filter((p) => !STATE.test(p.name) && c.inherited.includes(p.name) !== own).map(…`.
   2. **Loops (for)** over `let i = 0; varied.some((options) => i < …; i++`:
      1. **Loops (for-of)** over `const options of varied`:
         1. **If** `options[i]`:
            1. Calls `add(options[i][0], "prop", options[i][1])`.
30. **Loops (for-of)** over `const key of meta?.extra ?? []`:
   1. Calls `diagnostics.push(`${c.name}: \`${key}\` is no field of ComponentMeta (vibestack/stories…`.
31. Sets `manual` to `c.manual`.
32. Stores as `kept`: Calls `all.filter((s) => !manual?.exports.includes(s.name)).slice(0, cap)`.
33. **Loops (for-of)** over `const key of meta?.play ?? []`:
   1. **If** `kept.some((s) => s.name === pascal(key))`:
      1. **[Opaque expression]** `continue;` (`variants.ts:L132`).
   2. Sets `why` to `!all.some((s) => s.name === pascal(key)) ? "is no story of it" : manual?.exports.in…`.
   3. Calls `diagnostics.push(`${c.name}: \`play\` names "${key}", which ${why}`)`.
34. Sets `theirs` to `manual?.id ?? manual?.title`.
35. **If** `manual && !theirs`:
   1. Calls `diagnostics.push(`${c.name}: ${basename(manual.file)} needs \`title: "${title}"\` in it…`.
36. Returns `{ ...result, usesFn: baseUsesFn || kept.some((s) => s.usesFn), diagnostics, stories: kept…`.

<details>
<summary>Details & Provenance (`variants.ts:L49-L148`, status: explained)</summary>

- Raw return type: `Plan`
- Source span: `packages/vibestack/src/stories/variants.ts:49-148` (offsets `2814..10005`, hash `609275acab35`)

</details>
