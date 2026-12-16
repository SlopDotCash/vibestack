# componentsModel.ts

*Source: [packages/studio/src/page/componentsModel.ts](../../../../../packages/studio/src/page/componentsModel.ts) · TypeScript · rev `d6aa41928fde`*

## Types & Contracts

- **`Arg`** *(type)* — string | number | boolean · [componentsModel.ts:9](../../../../../packages/studio/src/page/componentsModel.ts#L9)
- **`PreviewInfo`** *(type)* — PreviewHostInfo · [componentsModel.ts:10](../../../../../packages/studio/src/page/componentsModel.ts#L10)
- **`Hierarchy`** *(interface)* — `byId: Map<string, Component>`, `byName: Map<string, Component>`, `parentOf: Map<string, Component>`, `partsOf: Map<string, Component[]>` · [componentsModel.ts:11–16](../../../../../packages/studio/src/page/componentsModel.ts#L11-L16)
- **`LayoutRow`** *(interface)* — `component: Component`, `depth: number` · [componentsModel.ts:17](../../../../../packages/studio/src/page/componentsModel.ts#L17)
- **`CatalogRuntime`** *(type)* — ReturnType<typeof createCatalogRuntime> · [componentsModel.ts:82](../../../../../packages/studio/src/page/componentsModel.ts#L82)

## Behavior

### `ROLE_GLYPH_META`

*Returns `Record<RuleRole, { symbol: string; title: string; color: string; }>`.*

Computes `ROLE_GLYPH_META` as `{ transition: { symbol: "→", title: "Transition", color: "text-primary" }, always: …`.

*Source: [componentsModel.ts:19–29](../../../../../packages/studio/src/page/componentsModel.ts#L19-L29)*

### `cap(s)`

*Takes `s: string`; returns `string`.*

Returns `s ? s[0].toUpperCase() + s.slice(1) : s`.

*Source: [componentsModel.ts:31](../../../../../packages/studio/src/page/componentsModel.ts#L31)*

### `transitionNameFromGuard(symbol)`

*Takes `symbol: string`; returns `string`.*

Calls `/^can([A-Z]\w*)$/.exec(symbol)` (as `m`), then returns `m ? m[1][0].toLowerCase() + m[1].slice(1) : symbol`.

*Source: [componentsModel.ts:33–36](../../../../../packages/studio/src/page/componentsModel.ts#L33-L36)*

### `formatStateValue(value, compact)`

*Takes `compact: boolean`; returns `string`.*

- Returns `compact ? "" : String(value)` if `value` is null or `value` is missing.
- If `value` is a boolean or `value` is a number, returns the result of `String(value)`.
- Returns `compact ? value : clip(value, 25)` if `value` is a string.
- Returns `compact ? `[${value.length}]` : `${value.length} item${value.length === 1 ? "" : "s"}`` if `Array.isArray(value)`.
- Returns `compact ? `{${Object.keys(value).length}}` : "{…}"` if `value` is an object.
- Returns `""`.

*Source: [componentsModel.ts:38–45](../../../../../packages/studio/src/page/componentsModel.ts#L38-L45)*

### `splitComponents(index)`

*Takes `index: ComponentIndex`; returns `{ layouts: LayoutRow[]; primitives: { component: Component; parts: number; }[]; }`.*

- Computes `byName` as `new Map<string, Component>()`.
- **For const c of index.components:**
  - If `byName` does not contain `c.name`, saves `c.name` in `byName`.
- Computes `isLayout` as `(c: Component) => !c.part && (Boolean(c.model) || (c.children?.filter((ch) => byNam…`.
- Calls `index.components.filter(isLayout)` (as `layoutCandidates`).
- Computes `childNames` as `new Set<string>()`.
- **For const c of layoutCandidates:**
  - **For const ch of c.children ?? []:**
    - Calls `byName.get(ch)` (as `child`).
    - If `child` and `isLayout(child)`, calls `childNames.add(ch)`.
- Calls `layoutCandidates.filter((c) => !childNames.has(c.name))` (as `layoutRoots`).
- Computes `placed` as `new Set<string>()`.
- Computes `layouts` as `[]`.
- Computes `visit` as `(comp: Component, depth: number) => { if (placed.has(comp.id) || depth > 3) return;…`.
- **For const root of layoutRoots:**
  - Calls `visit(root, 0)`.
- **For const c of layoutCandidates:**
  - If `placed` does not contain `c.id`, calls `visit(c, 0)`.
- Computes `partCounts` as `new Map<string, number>()`.
- **For const c of index.components:**
  - If `c.part`, saves `c.part` in `partCounts`.
- Calls `index.components .filter((c) => !c.part && !placed.has(c.id)) .map((c) => ({ component:…` (as `primitives`).
- Returns `{ layouts, primitives }`.

*Source: [componentsModel.ts:47–79](../../../../../packages/studio/src/page/componentsModel.ts#L47-L79)*

### `createCatalogRuntime()`

Returns the result of `ManagedRuntime.make(machine())`.

*Source: [componentsModel.ts:81](../../../../../packages/studio/src/page/componentsModel.ts#L81)*

### `getCatalog()`

Which component and story the view shows, lazily created on first Components view mount.

Returns `catalogRuntime ??= createCatalogRuntime()`.

*Source: [componentsModel.ts:87–89](../../../../../packages/studio/src/page/componentsModel.ts#L87-L89)*

### `(IfStatement)()`

Reads `if (import.meta.hot) { import.meta.hot.dispose(() => { if (catalogRuntime) { void catalogRuntime.di…`.

*Source: [componentsModel.ts:91–98](../../../../../packages/studio/src/page/componentsModel.ts#L91-L98)*

### `isLayoutContainer(component, byName)`

*Takes `component: Component`, `byName: Map<string, Component>`; returns `boolean`.*

Returns `true` if `component.model`, calls `(component.children ?? []).filter((ch) => byName.has(ch))` (as `cataloguedChildren`), and returns `cataloguedChildren.length >= 2`.

*Source: [componentsModel.ts:100–104](../../../../../packages/studio/src/page/componentsModel.ts#L100-L104)*

### `buildHierarchy(index)`

*Takes `index: ComponentIndex`; returns `Hierarchy`.*

- Computes `byId` as `new Map<string, Component>()`.
- Computes `byName` as `new Map<string, Component>()`.
- Computes `parentOf` as `new Map<string, Component>()`.
- Computes `partsOf` as `new Map<string, Component[]>()`.
- **For const c of index.components:**
  - Saves `c.id` in `byId`.
  - If `byName` does not contain `c.name`, saves `c.name` in `byName`.
  - **If** `c.part`:
    - Computes `list` as `partsOf.get(c.part) ?? []`.
    - Calls `list.push(c)`.
    - Saves `c.part` in `partsOf`.
- **For const c of index.components:**
  - If `!isLayoutContainer(c, byName)`, reads `continue;`.
  - **For const ch of c.children ?? []:**
    - If `byName` already contains `ch` and `parentOf` does not contain `ch`, saves `ch` in `parentOf`.
- Returns `{ byId, byName, parentOf, partsOf }`.

*Source: [componentsModel.ts:106–127](../../../../../packages/studio/src/page/componentsModel.ts#L106-L127)*

### `breadcrumbOf(component, hierarchy)`

*Takes `component: Component`, `hierarchy: Hierarchy`; returns `Component[]`.*

- Computes `chain` as `[component]`.
- Computes `seen` as `new Set([component.name])`.
- Calls `hierarchy.parentOf.get(component.name)` (as `cur`).
- **For cur && !seen.has(cur.name):**
  - Calls `chain.unshift(cur)`.
  - Calls `seen.add(cur.name)`.
  - Updates `cur = hierarchy.parentOf.get(cur.name)`.
- Returns `chain`.

*Source: [componentsModel.ts:129–139](../../../../../packages/studio/src/page/componentsModel.ts#L129-L139)*

### `descendantsOf(root, hierarchy)`

*Takes `root: Component`, `hierarchy: Hierarchy`; returns `Component[]`.*

- Computes `out` as `[]`.
- Computes `seen` as `new Set([root.name])`.
- Computes `walk` as `(c: Component) => { for (const name of c.children ?? []) { if (seen.has(name)) cont…`.
- Calls `walk(root)`.
- Returns `out`.

*Source: [componentsModel.ts:141–157](../../../../../packages/studio/src/page/componentsModel.ts#L141-L157)*

### `isLayoutComponent(component, hierarchy)`

*Takes `component: Component`, `hierarchy: Hierarchy`; returns `boolean`.*

Returns `isLayoutContainer(component, hierarchy.byName) || hierarchy.parentOf.has(component.name)`.

*Source: [componentsModel.ts:159–161](../../../../../packages/studio/src/page/componentsModel.ts#L159-L161)*

### `modelPropName(component)`

*Takes `component: Component`; returns `string | undefined`.*

- Returns `undefined` if `component.model` is missing or false.
- Calls `component.model.module.toLowerCase()` (as `mod`).
- Calls `component.model.state.toLowerCase()` (as `st`).
- Calls `component.props.find((p) => p.name.toLowerCase() === mod || p.name.toLowerCase() === st)` (as `exact`).
- Returns `exact.name` if `exact`.
- Calls `component.stories.find((s) => s.kind === "model")` (as `modelStory`).
- **If** `modelStory`:
  - Calls `Object.keys(modelStory.args).find((k) => component.props.some((p) => p.name === k && p.…` (as `key`).
  - Returns `key` if `key`.
- Returns `component.props.find((p) => p.kind === "object")?.name`.

*Source: [componentsModel.ts:163–175](../../../../../packages/studio/src/page/componentsModel.ts#L163-L175)*

### `buildStageArgs(target, story, simState, edits)`

*Takes `target: Component`, `story: Story | undefined`, `edits: Record<string, Arg>`; returns `Record<string, unknown>`.*

- Calls `target.stories.find((s) => s.kind === "model")` (as `modelStory`).
- Calls `modelPropName(target)` (as `mProp`).
- Computes `fallbackModel` as `mProp ? modelStory?.args[mProp] : undefined`.
- Computes `base` as `{ ...(modelStory?.args ?? {}), ...(story?.args ?? {}), }`.
- **If** `mProp` and `simState` is present:
  - Updates `base[mProp] = simState`.
- **Otherwise:**
  - If `mProp` and `base[mProp]` is `undefined` and `fallbackModel` is present, updates `base[mProp] = fallbackModel`.
- Returns `{ ...base, ...edits }`.

*Source: [componentsModel.ts:177–193](../../../../../packages/studio/src/page/componentsModel.ts#L177-L193)*

### `usePreviewHost()`

*Returns `PreviewHostInfo`.*

Calls `useState<PreviewInfo>(() => cachedPreview() ?? { url: null, mode: "none" })` (as `[info, setInfo]`), calls `useEffect(() => { let active = true; fetchPreview().then( (res) => { if (active) setInf…`, and returns `info`.

*Source: [componentsModel.ts:195–206](../../../../../packages/studio/src/page/componentsModel.ts#L195-L206)*

### `useModelSim(moduleName, active)`

*Takes `moduleName: string | undefined`, `active: boolean`; returns `{ sim: any; loading: boolean; busy: boolean; stepCount: any; step: (event: unknown, by?: unknown) => Promise<void>; reset: () => Promise<void>; }`.*

- Calls `useState<{ module: string; sim: SimResult; stepCount: number } | undefined>()` (as `[result, setResult]`).
- Calls `useState<{ module: string; token: object } | undefined>()` (as `[busyState, setBusyState]`).
- Calls `useRef(0)` (as `reqRef`).
- Calls `useRef(false)` (as `busyRef`).
- Calls `useEffect(() => { const req = ++reqRef.current; busyRef.current = false; let cancelled …`.
- Computes `current` as `moduleName && active && result?.module === moduleName ? result : undefined`.
- Computes `sim` as `current?.sim`.
- Computes `stepCount` as `current?.stepCount ?? 0`.
- Calls `Boolean(moduleName && active && !current)` (as `loading`).
- Calls `Boolean(moduleName && active && busyState?.module === moduleName)` (as `busy`).
- Computes `runSimRequest` as `async (body: { module: string; state?: unknown; event?: unknown; by?: unknown }, ne…`.
- Computes `step` as `async (event: unknown, by?: unknown) => { if (!moduleName || !active || !sim?.avail…`.
- Computes `reset` as `async () => { if (!moduleName || !active) return; await runSimRequest({ module: mod…`.
- Returns `{ sim, loading, busy, stepCount, step, reset }`.

*Source: [componentsModel.ts:208–263](../../../../../packages/studio/src/page/componentsModel.ts#L208-L263)*

### `dispatchPreviewAction(prop, actionArgs, sim, step, busy)`

*Takes `prop: string`, `actionArgs: unknown[]`, `sim: SimResult | undefined`, `step: (event: unknown, by?: unknown) => Promise<void>`, `busy: boolean`; returns `string`.*

- Computes `summary` as ``${prop}(${actionArgs.map((a) => JSON.stringify(a)).join(", ")})``.
- Returns `summary` if `busy` or `!sim?.available` or `!sim.enabledEvents?.length`.
- Calls `/^on([A-Z]\w*)$/.exec(prop)` (as `match`).
- Returns `summary` if `match` is missing or false.
- Computes `base` as `match[1][0].toLowerCase() + match[1].slice(1)`.
- Computes `candidates` as `typeof actionArgs[0] === "boolean" ? [actionArgs[0] ? `go${match[1]}` : `goOff${mat…`.
- Calls `sim.enabledEvents.find((e) => e.allowed && candidates.includes(e.name))` (as `ev`).
- If `ev`, reads `void step(ev.sampleEvent, ev.sender)`.
- Returns `summary`.

*Source: [componentsModel.ts:265–283](../../../../../packages/studio/src/page/componentsModel.ts#L265-L283)*
