# Module Specification: `componentsModel.ts`

- **Source:** `packages/studio/src/page/componentsModel.ts` (TypeScript, rev `d6aa41928fde`)
- **Coverage:** 22 explained · 1 partial · 1 opaque (24 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `Arg` | string \| number \| boolean | `componentsModel.ts:L9` |
| export type | `PreviewInfo` | PreviewHostInfo | `componentsModel.ts:L10` |
| export interface | `Hierarchy` | `byId: Map<string, Component>`, `byName: Map<string, Component>`, `parentOf: Map<string, Component>`, `partsOf: Map<string, Component[]>` | `componentsModel.ts:L11-L16` |
| export interface | `LayoutRow` | `component: Component`, `depth: number` | `componentsModel.ts:L17` |
| type | `CatalogRuntime` | ReturnType<typeof createCatalogRuntime> | `componentsModel.ts:L82` |

## Behaviors

### `ROLE_GLYPH_META` (exported value)

- **Contract (declared/inferred):** Returns `Record<RuleRole, { symbol: string; title: string; color: string; }>`

**Execution sequence:**
1. Sets `ROLE_GLYPH_META` to `{ transition: { symbol: "→", title: "Transition", color: "text-primary" }, always: …`.

<details>
<summary>Details & Provenance (`componentsModel.ts:L19-L29`, status: explained)</summary>

- Raw return type: `Record<RuleRole, { symbol: string; title: string; color: string; }>`
- Source span: `packages/studio/src/page/componentsModel.ts:19-29` (offsets `862..1643`, hash `79c994e920d8`)

</details>

### `cap` (exported function)

- **Inputs:** `s: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `s ? s[0].toUpperCase() + s.slice(1) : s`.

<details>
<summary>Details & Provenance (`componentsModel.ts:L31`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/componentsModel.ts:31-31` (offsets `1645..1721`, hash `f3bbed978058`)

</details>

### `transitionNameFromGuard` (exported function)

- **Inputs:** `symbol: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `m`: Calls `/^can([A-Z]\w*)$/.exec(symbol)`.
2. Returns `m ? m[1][0].toLowerCase() + m[1].slice(1) : symbol`.

<details>
<summary>Details & Provenance (`componentsModel.ts:L33-L36`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/componentsModel.ts:33-36` (offsets `1723..1895`, hash `90b90ce5810a`)

</details>

### `formatStateValue` (exported function)

- **Inputs:** `value: unknown`, `compact: boolean`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `value === null || value === undefined`:
   1. Returns `compact ? "" : String(value)`.
2. **If** `typeof value === "boolean" || typeof value === "number"`:
   1. Returns result of: Calls `String(value)`.
3. **If** `typeof value === "string"`:
   1. Returns `compact ? value : clip(value, 25)`.
4. **If** `Array.isArray(value)`:
   1. Returns `compact ? `[${value.length}]` : `${value.length} item${value.length === 1 ? "" : "s"}``.
5. **If** `typeof value === "object"`:
   1. Returns `compact ? `{${Object.keys(value).length}}` : "{…}"`.
6. Returns `""`.

<details>
<summary>Details & Provenance (`componentsModel.ts:L38-L45`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/componentsModel.ts:38-45` (offsets `1897..2444`, hash `1b219f45e4f2`)

</details>

### `splitComponents` (exported function)

- **Inputs:** `index: ComponentIndex`
- **Contract (declared/inferred):** Returns `{ layouts: LayoutRow[]; primitives: { component: Component; parts: number; }[]; }`

**Execution sequence:**
1. Sets `byName` to `new Map<string, Component>()`.
2. **Loops (for-of)** over `const c of index.components`:
   1. **If** `!byName.has(c.name)`:
      1. Mutates state: Stores `c.name` → `c` in `byName`.
3. Sets `isLayout` to `(c: Component) => !c.part && (Boolean(c.model) || (c.children?.filter((ch) => byNam…`.
4. Stores as `layoutCandidates`: Calls `index.components.filter(isLayout)`.
5. Sets `childNames` to `new Set<string>()`.
6. **Loops (for-of)** over `const c of layoutCandidates`:
   1. **Loops (for-of)** over `const ch of c.children ?? []`:
      1. Stores as `child`: Calls `byName.get(ch)`.
      2. **If** `child && isLayout(child)`:
         1. Calls `childNames.add(ch)`.
7. Stores as `layoutRoots`: Calls `layoutCandidates.filter((c) => !childNames.has(c.name))`.
8. Sets `placed` to `new Set<string>()`.
9. Sets `layouts` to `[]`.
10. Sets `visit` to `(comp: Component, depth: number) => { if (placed.has(comp.id) || depth > 3) return;…`.
11. **Loops (for-of)** over `const root of layoutRoots`:
   1. Calls `visit(root, 0)`.
12. **Loops (for-of)** over `const c of layoutCandidates`:
   1. **If** `!placed.has(c.id)`:
      1. Calls `visit(c, 0)`.
13. Sets `partCounts` to `new Map<string, number>()`.
14. **Loops (for-of)** over `const c of index.components`:
   1. **If** `c.part`:
      1. Mutates state: Stores `c.part` → `(partCounts.get(c.part) ?? 0) + 1` in `partCounts`.
15. Stores as `primitives`: Calls `index.components .filter((c) => !c.part && !placed.has(c.id)) .map((c) => ({ component:…`.
16. Returns `{ layouts, primitives }`.

<details>
<summary>Details & Provenance (`componentsModel.ts:L47-L79`, status: explained)</summary>

- Raw return type: `{ layouts: LayoutRow[]; primitives: { component: Component; parts: number; }[]; }`
- Source span: `packages/studio/src/page/componentsModel.ts:47-79` (offsets `2446..3993`, hash `63192f0a7308`)

</details>

### `createCatalogRuntime` (function)

- **Contract (declared/inferred):** Returns `ManagedRuntime.ManagedRuntime<unknown, unknown>`

**Execution sequence:**
1. Returns result of: Calls `ManagedRuntime.make(machine())`.

<details>
<summary>Details & Provenance (`componentsModel.ts:L81`, status: explained)</summary>

- Raw return type: `ManagedRuntime.ManagedRuntime<unknown, unknown>`
- Source span: `packages/studio/src/page/componentsModel.ts:81-81` (offsets `3995..4061`, hash `ad2188e915c2`)

</details>

### `getCatalog` (exported function)

- **Author intent (jsdoc):** Which component and story the view shows, lazily created on first Components view mount.
- **Contract (declared/inferred):** Returns `ManagedRuntime.ManagedRuntime<unknown, unknown>`

**Execution sequence:**
1. Returns `catalogRuntime ??= createCatalogRuntime()`.

<details>
<summary>Details & Provenance (`componentsModel.ts:L87-L89`, status: explained)</summary>

- Raw return type: `ManagedRuntime.ManagedRuntime<unknown, unknown>`
- Source span: `packages/studio/src/page/componentsModel.ts:87-89` (offsets `4271..4373`, hash `7aeed1a528bd`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (import.meta.hot) { import.meta.hot.dispose(() => { if (catalogRuntime) { void catalogRuntime.di…` (`componentsModel.ts:L91-L98`).

<details>
<summary>Details & Provenance (`componentsModel.ts:L91-L98`, status: opaque)</summary>

- Source span: `packages/studio/src/page/componentsModel.ts:91-98` (offsets `4375..4542`, hash `25520c13c48a`)

</details>

### `isLayoutContainer` (function)

- **Inputs:** `component: Component`, `byName: Map<string, Component>`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `component.model`:
   1. Returns `true`.
2. Stores as `cataloguedChildren`: Calls `(component.children ?? []).filter((ch) => byName.has(ch))`.
3. Returns `cataloguedChildren.length >= 2`.

<details>
<summary>Details & Provenance (`componentsModel.ts:L100-L104`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/page/componentsModel.ts:100-104` (offsets `4544..4802`, hash `4ba163c505a2`)

</details>

### `buildHierarchy` (exported function)

- **Inputs:** `index: ComponentIndex`
- **Contract (declared/inferred):** Returns `Hierarchy`

**Execution sequence:**
1. Sets `byId` to `new Map<string, Component>()`.
2. Sets `byName` to `new Map<string, Component>()`.
3. Sets `parentOf` to `new Map<string, Component>()`.
4. Sets `partsOf` to `new Map<string, Component[]>()`.
5. **Loops (for-of)** over `const c of index.components`:
   1. Mutates state: Stores `c.id` → `c` in `byId`.
   2. **If** `!byName.has(c.name)`:
      1. Mutates state: Stores `c.name` → `c` in `byName`.
   3. **If** `c.part`:
      1. Sets `list` to `partsOf.get(c.part) ?? []`.
      2. Calls `list.push(c)`.
      3. Mutates state: Stores `c.part` → `list` in `partsOf`.
6. **Loops (for-of)** over `const c of index.components`:
   1. **If** `!isLayoutContainer(c, byName)`:
      1. **[Opaque expression]** `continue;` (`componentsModel.ts:L121`).
   2. **Loops (for-of)** over `const ch of c.children ?? []`:
      1. **If** `byName.has(ch) && !parentOf.has(ch)`:
         1. Mutates state: Stores `ch` → `c` in `parentOf`.
7. Returns `{ byId, byName, parentOf, partsOf }`.

<details>
<summary>Details & Provenance (`componentsModel.ts:L106-L127`, status: explained)</summary>

- Raw return type: `Hierarchy`
- Source span: `packages/studio/src/page/componentsModel.ts:106-127` (offsets `4804..5555`, hash `a0beb14aaf53`)

</details>

### `breadcrumbOf` (exported function)

- **Inputs:** `component: Component`, `hierarchy: Hierarchy`
- **Contract (declared/inferred):** Returns `Component[]`

**Execution sequence:**
1. Sets `chain` to `[component]`.
2. Sets `seen` to `new Set([component.name])`.
3. Stores as `cur`: Calls `hierarchy.parentOf.get(component.name)`.
4. **Loops (while)** over `cur && !seen.has(cur.name)`:
   1. Calls `chain.unshift(cur)`.
   2. Calls `seen.add(cur.name)`.
   3. Mutates state: cur = hierarchy.parentOf.get(cur.name).
5. Returns `chain`.

<details>
<summary>Details & Provenance (`componentsModel.ts:L129-L139`, status: explained)</summary>

- Raw return type: `Component[]`
- Source span: `packages/studio/src/page/componentsModel.ts:129-139` (offsets `5557..5933`, hash `4ca02cc6d02c`)

</details>

### `descendantsOf` (exported function)

- **Inputs:** `root: Component`, `hierarchy: Hierarchy`
- **Contract (declared/inferred):** Returns `Component[]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. Sets `seen` to `new Set([root.name])`.
3. Sets `walk` to `(c: Component) => { for (const name of c.children ?? []) { if (seen.has(name)) cont…`.
4. Calls `walk(root)`.
5. Returns `out`.

<details>
<summary>Details & Provenance (`componentsModel.ts:L141-L157`, status: explained)</summary>

- Raw return type: `Component[]`
- Source span: `packages/studio/src/page/componentsModel.ts:141-157` (offsets `5935..6384`, hash `fc78262c54e7`)

</details>

### `isLayoutComponent` (exported function)

- **Inputs:** `component: Component`, `hierarchy: Hierarchy`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `isLayoutContainer(component, hierarchy.byName) || hierarchy.parentOf.has(component.name)`.

<details>
<summary>Details & Provenance (`componentsModel.ts:L159-L161`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/page/componentsModel.ts:159-161` (offsets `6386..6575`, hash `ebe6ebbbb0f4`)

</details>

### `modelPropName` (function)

- **Inputs:** `component: Component`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!component.model`:
   1. Returns `undefined`.
2. Stores as `mod`: Calls `component.model.module.toLowerCase()`.
3. Stores as `st`: Calls `component.model.state.toLowerCase()`.
4. Stores as `exact`: Calls `component.props.find((p) => p.name.toLowerCase() === mod || p.name.toLowerCase() === st)`.
5. **If** `exact`:
   1. Returns `exact.name`.
6. Stores as `modelStory`: Calls `component.stories.find((s) => s.kind === "model")`.
7. **If** `modelStory`:
   1. Stores as `key`: Calls `Object.keys(modelStory.args).find((k) => component.props.some((p) => p.name === k && p.…`.
   2. **If** `key`:
      1. Returns `key`.
8. Returns `component.props.find((p) => p.kind === "object")?.name`.

<details>
<summary>Details & Provenance (`componentsModel.ts:L163-L175`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/studio/src/page/componentsModel.ts:163-175` (offsets `6577..7237`, hash `b41d88635942`)

</details>

### `buildStageArgs` (exported function)

- **Inputs:** `target: Component`, `story: Story | undefined`, `simState: unknown`, `edits: Record<string, Arg>`
- **Contract (declared/inferred):** Returns `Record<string, unknown>`

**Execution sequence:**
1. Stores as `modelStory`: Calls `target.stories.find((s) => s.kind === "model")`.
2. Stores as `mProp`: Calls `modelPropName(target)`.
3. Sets `fallbackModel` to `mProp ? modelStory?.args[mProp] : undefined`.
4. Sets `base` to `{ ...(modelStory?.args ?? {}), ...(story?.args ?? {}), }`.
5. **If** `mProp && simState !== undefined`:
   1. Mutates state: base[mProp] = simState.
   **Otherwise:**
      1. **If** `mProp && base[mProp] === undefined && fallbackModel !== undefined`:
         1. Mutates state: base[mProp] = fallbackModel.
6. Returns `{ ...base, ...edits }`.

<details>
<summary>Details & Provenance (`componentsModel.ts:L177-L193`, status: explained)</summary>

- Raw return type: `Record<string, unknown>`
- Source span: `packages/studio/src/page/componentsModel.ts:177-193` (offsets `7239..7893`, hash `403551e6a9e0`)

</details>

### `usePreviewHost` (exported function)

- **Contract (declared/inferred):** Returns `PreviewHostInfo`

**Execution sequence:**
1. Stores as `[info, setInfo]`: Calls `useState<PreviewInfo>(() => cachedPreview() ?? { url: null, mode: "none" })`.
2. Calls `useEffect(() => { let active = true; fetchPreview().then( (res) => { if (active) setInf…`.
3. Returns `info`.

<details>
<summary>Details & Provenance (`componentsModel.ts:L195-L206`, status: explained)</summary>

- Raw return type: `PreviewHostInfo`
- Source span: `packages/studio/src/page/componentsModel.ts:195-206` (offsets `7895..8298`, hash `be3156bdd0fa`)

</details>

### `useModelSim` (exported function)

- **Inputs:** `moduleName: string | undefined`, `active: boolean`
- **Contract (declared/inferred):** Returns `{ sim: any; loading: boolean; busy: boolean; stepCount: any; step: (event: unknown, by?: unknown) => Promise<void>; reset: () => Promise<void>; }`

**Execution sequence:**
1. Stores as `[result, setResult]`: Calls `useState<{ module: string; sim: SimResult; stepCount: number } | undefined>()`.
2. Stores as `[busyState, setBusyState]`: Calls `useState<{ module: string; token: object } | undefined>()`.
3. Stores as `reqRef`: Calls `useRef(0)`.
4. Stores as `busyRef`: Calls `useRef(false)`.
5. Calls `useEffect(() => { const req = ++reqRef.current; busyRef.current = false; let cancelled …`.
6. Sets `current` to `moduleName && active && result?.module === moduleName ? result : undefined`.
7. Sets `sim` to `current?.sim`.
8. Sets `stepCount` to `current?.stepCount ?? 0`.
9. Stores as `loading`: Calls `Boolean(moduleName && active && !current)`.
10. Stores as `busy`: Calls `Boolean(moduleName && active && busyState?.module === moduleName)`.
11. Sets `runSimRequest` to `async (body: { module: string; state?: unknown; event?: unknown; by?: unknown }, ne…`.
12. Sets `step` to `async (event: unknown, by?: unknown) => { if (!moduleName || !active || !sim?.avail…`.
13. Sets `reset` to `async () => { if (!moduleName || !active) return; await runSimRequest({ module: mod…`.
14. Returns `{ sim, loading, busy, stepCount, step, reset }`.

<details>
<summary>Details & Provenance (`componentsModel.ts:L208-L263`, status: explained)</summary>

- Raw return type: `{ sim: any; loading: boolean; busy: boolean; stepCount: any; step: (event: unknown, by?: unknown) => Promise<void>; reset: () => Promise<void>; }`
- Source span: `packages/studio/src/page/componentsModel.ts:208-263` (offsets `8300..10726`, hash `e88e0ba688d5`)

</details>

### `dispatchPreviewAction` (exported function)

- **Inputs:** `prop: string`, `actionArgs: unknown[]`, `sim: SimResult | undefined`, `step: (event: unknown, by?: unknown) => Promise<void>`, `busy: boolean`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `summary` to ``${prop}(${actionArgs.map((a) => JSON.stringify(a)).join(", ")})``.
2. **If** `busy || !sim?.available || !sim.enabledEvents?.length`:
   1. Returns `summary`.
3. Stores as `match`: Calls `/^on([A-Z]\w*)$/.exec(prop)`.
4. **If** `!match`:
   1. Returns `summary`.
5. Sets `base` to `match[1][0].toLowerCase() + match[1].slice(1)`.
6. Sets `candidates` to `typeof actionArgs[0] === "boolean" ? [actionArgs[0] ? `go${match[1]}` : `goOff${mat…`.
7. Stores as `ev`: Calls `sim.enabledEvents.find((e) => e.allowed && candidates.includes(e.name))`.
8. **If** `ev`:
   1. **[Opaque expression]** `void step(ev.sampleEvent, ev.sender)` (`componentsModel.ts:L281`).
9. Returns `summary`.

<details>
<summary>Details & Provenance (`componentsModel.ts:L265-L283`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/componentsModel.ts:265-283` (offsets `10728..11532`, hash `2a77902700c5`)

</details>
