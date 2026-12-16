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

Sets `ROLE_GLYPH_META` to `{ transition: { symbol: "→", title: "Transition", color: "text-primary" }, always: …`.

*Source: [componentsModel.ts:19–29](../../../../../packages/studio/src/page/componentsModel.ts#L19-L29)*

### `cap(s)`

*Takes `s` (`string`); returns `string`.*

Returns `s ? s[0].toUpperCase() + s.slice(1) : s`.

*Source: [componentsModel.ts:31](../../../../../packages/studio/src/page/componentsModel.ts#L31)*

### `transitionNameFromGuard(symbol)`

*Takes `symbol` (`string`); returns `string`.*

Calls `/^can([A-Z]\w*)$/.exec(symbol)` (as `m`), then returns `m ? m[1][0].toLowerCase() + m[1].slice(1) : symbol`.

*Source: [componentsModel.ts:33–36](../../../../../packages/studio/src/page/componentsModel.ts#L33-L36)*

### `formatStateValue(value, compact?)`

*Takes `value` and optional `compact` (`boolean`); returns `string`.*

- Returns `compact ? "" : String(value)` if `value` is null or `value` is missing.
- If `value` is a boolean or `value` is a number, returns the result of `String(value)`.
- Returns `compact ? value : clip(value, 25)` if `value` is a string.
- Returns `compact ? `[${value.length}]` : `${value.length} item${value.length === 1 ? "" : "s"}`` if `Array.isArray(value)`.
- Returns `compact ? `{${Object.keys(value).length}}` : "{…}"` if `value` is an object.
- Returns `""`.

*Source: [componentsModel.ts:38–45](../../../../../packages/studio/src/page/componentsModel.ts#L38-L45)*

### `splitComponents(index)`

*Takes `index` (`ComponentIndex`); returns `{ layouts: LayoutRow[]; primitives: { component: Component; parts: number; }[]; }`.*

- Sets `byName` to `new Map<string, Component>()`.
- **For each `c` in `index.components`:**
  - If `byName` does not contain `c.name`, saves `c.name` in `byName`.
- Sets `isLayout` to `(c: Component) => !c.part && (Boolean(c.model) || (c.children?.filter((ch) => byNam…`.
- Calls `index.components.filter(isLayout)` (as `layoutCandidates`).
- Sets `childNames` to `new Set<string>()`.
- **For each `c` in `layoutCandidates`:**
  - **For each `ch` in `c.children ?? []`:**
    - Calls `byName.get(ch)` (as `child`).
    - If `child` and `isLayout(child)`, calls `childNames.add(ch)`.
- Calls `layoutCandidates.filter((c) => !childNames.has(c.name))` (as `layoutRoots`).
- Sets `placed` to `new Set<string>()`.
- Sets `layouts` to `[]`.
- Sets `visit` to `(comp: Component, depth: number) => { if (placed.has(comp.id) || depth > 3) return;…`.
- **For each `root` in `layoutRoots`:**
  - Calls `visit(root, 0)`.
- **For each `c` in `layoutCandidates`:**
  - If `placed` does not contain `c.id`, calls `visit(c, 0)`.
- Sets `partCounts` to `new Map<string, number>()`.
- **For each `c` in `index.components`:**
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

*Takes `component` (`Component`) and `byName` (`Map<string, Component>`); returns `boolean`.*

Returns `true` if `component.model`, calls `(component.children ?? []).filter((ch) => byName.has(ch))` (as `cataloguedChildren`), and returns `cataloguedChildren.length >= 2`.

*Source: [componentsModel.ts:100–104](../../../../../packages/studio/src/page/componentsModel.ts#L100-L104)*

### `buildHierarchy(index)`

*Takes `index` (`ComponentIndex`); returns `Hierarchy`.*

- Sets `byId` to `new Map<string, Component>()`.
- Sets `byName` to `new Map<string, Component>()`.
- Sets `parentOf` to `new Map<string, Component>()`.
- Sets `partsOf` to `new Map<string, Component[]>()`.
- **For each `c` in `index.components`:**
  - Saves `c.id` in `byId`.
  - If `byName` does not contain `c.name`, saves `c.name` in `byName`.
  - **If** `c.part`:
    - Sets `list` to `partsOf.get(c.part) ?? []`.
    - Appends `c` to `list`.
    - Saves `c.part` in `partsOf`.
- **For each `c` in `index.components`:**
  - If `!isLayoutContainer(c, byName)`, skips to the next iteration.
  - **For each `ch` in `c.children ?? []`:**
    - If `byName` already contains `ch` and `parentOf` does not contain `ch`, saves `ch` in `parentOf`.
- Returns `{ byId, byName, parentOf, partsOf }`.

*Source: [componentsModel.ts:106–127](../../../../../packages/studio/src/page/componentsModel.ts#L106-L127)*

### `breadcrumbOf(component, hierarchy)`

*Takes `component` (`Component`) and `hierarchy` (`Hierarchy`); returns `Component[]`.*

- Sets `chain` to `[component]`.
- Sets `seen` to `new Set([component.name])`.
- Calls `hierarchy.parentOf.get(component.name)` (as `cur`).
- **For cur && !seen.has(cur.name):**
  - Calls `chain.unshift(cur)`.
  - Calls `seen.add(cur.name)`.
  - Updates `cur = hierarchy.parentOf.get(cur.name)`.
- Returns `chain`.

*Source: [componentsModel.ts:129–139](../../../../../packages/studio/src/page/componentsModel.ts#L129-L139)*

### `descendantsOf(root, hierarchy)`

*Takes `root` (`Component`) and `hierarchy` (`Hierarchy`); returns `Component[]`.*

- Sets `out` to `[]`.
- Sets `seen` to `new Set([root.name])`.
- Sets `walk` to `(c: Component) => { for (const name of c.children ?? []) { if (seen.has(name)) cont…`.
- Calls `walk(root)`.
- Returns `out`.

*Source: [componentsModel.ts:141–157](../../../../../packages/studio/src/page/componentsModel.ts#L141-L157)*

### `isLayoutComponent(component, hierarchy)`

*Takes `component` (`Component`) and `hierarchy` (`Hierarchy`); returns `boolean`.*

Returns `isLayoutContainer(component, hierarchy.byName) || hierarchy.parentOf.has(component.name)`.

*Source: [componentsModel.ts:159–161](../../../../../packages/studio/src/page/componentsModel.ts#L159-L161)*

### `modelPropName(component)`

*Takes `component` (`Component`); returns `string | undefined`.*

- Returns `undefined` if `component.model` is missing or false.
- Calls `component.model.module.toLowerCase()` (as `mod`).
- Calls `component.model.state.toLowerCase()` (as `st`).
- Finds the matching item in `component.props` ((p) => p.name.toLowerCase() === mod || p.name.toLowerCase()…) (as `exact`).
- Returns `exact.name` if `exact`.
- Finds the matching item in `component.stories` ((s) => s.kind === "model") (as `modelStory`).
- **If** `modelStory`:
  - Finds the matching item in `Object.keys(modelStory.args)` ((k) => component.props.some((p) => p.name === k && p.kind =…) (as `key`).
  - Returns `key` if `key`.
- Returns `component.props.find((p) => p.kind === "object")?.name`.

*Source: [componentsModel.ts:163–175](../../../../../packages/studio/src/page/componentsModel.ts#L163-L175)*

### `buildStageArgs(target, story, simState, edits?)`

*Takes `target` (`Component`), `story` (`Story | undefined`), `simState`, and optional `edits` (`Record<string, Arg>`); returns `Record<string, unknown>`.*

- Finds the matching item in `target.stories` ((s) => s.kind === "model") (as `modelStory`).
- Calls `modelPropName(target)` (as `mProp`).
- Sets `fallbackModel` to `modelStory?.args[mProp]` when `mProp`, otherwise `undefined`.
- Sets `base` to `{ ...(modelStory?.args ?? {}), ...(story?.args ?? {}), }`.
- **If** `mProp` and `simState` is present:
  - Updates `base[mProp] = simState`.
- **Otherwise:**
  - If `mProp` and `base[mProp]` is `undefined` and `fallbackModel` is present, updates `base[mProp] = fallbackModel`.
- Returns `{ ...base, ...edits }`.

*Source: [componentsModel.ts:177–193](../../../../../packages/studio/src/page/componentsModel.ts#L177-L193)*

### `usePreviewHost()`

*Returns `PreviewHostInfo`.*

Tracks UI state `info` (initially `() => cachedPreview() ?? { url: null, mode: "none" }`), calls `useEffect(() => { let active = true; fetchPreview().then( (res) => { if (active) setInf…`, and returns `info`.

*Source: [componentsModel.ts:195–206](../../../../../packages/studio/src/page/componentsModel.ts#L195-L206)*

### `useModelSim(moduleName, active?)`

*Takes `moduleName` (`string | undefined`) and optional `active` (`boolean`); returns `{ sim: any; loading: boolean; busy: boolean; stepCount: any; step: (event: unknown, by?: unknown) => Promise<void>; reset: () => Promise<void>; }`.*

- Tracks UI state `result` (initially `undefined`).
- Tracks UI state `busyState` (initially `undefined`).
- Calls `useRef(0)` (as `reqRef`).
- Calls `useRef(false)` (as `busyRef`).
- Calls `useEffect(() => { const req = ++reqRef.current; busyRef.current = false; let cancelled …`.
- Sets `current` to `result` when `moduleName` and `active` and `result?.module` is `moduleName`, otherwise `undefined`.
- Sets `sim` to `current?.sim`.
- Sets `stepCount` to `current?.stepCount ?? 0`.
- Calls `Boolean(moduleName && active && !current)` (as `loading`).
- Calls `Boolean(moduleName && active && busyState?.module === moduleName)` (as `busy`).
- Sets `runSimRequest` to `async (body: { module: string; state?: unknown; event?: unknown; by?: unknown }, ne…`.
- Sets `step` to `async (event: unknown, by?: unknown) => { if (!moduleName || !active || !sim?.avail…`.
- Sets `reset` to `async () => { if (!moduleName || !active) return; await runSimRequest({ module: mod…`.
- Returns `{ sim, loading, busy, stepCount, step, reset }`.

*Source: [componentsModel.ts:208–263](../../../../../packages/studio/src/page/componentsModel.ts#L208-L263)*

### `dispatchPreviewAction(prop, actionArgs, sim, step, busy?)`

*Takes `prop` (`string`), `actionArgs` (`unknown[]`), `sim` (`SimResult | undefined`), `step` (`(event: unknown, by?: unknown) => Promise<void>`), and optional `busy` (`boolean`); returns `string`.*

- Sets `summary` to ``${prop}(${actionArgs.map((a) => JSON.stringify(a)).join(", ")})``.
- Returns `summary` if `busy` or `!sim?.available` or `!sim.enabledEvents?.length`.
- Calls `/^on([A-Z]\w*)$/.exec(prop)` (as `match`).
- Returns `summary` if `match` is missing or false.
- Sets `base` to `match[1][0].toLowerCase() + match[1].slice(1)`.
- Sets `candidates` to `typeof actionArgs[0] === "boolean" ? [actionArgs[0] ? `go${match[1]}` : `goOff${mat…`.
- Finds the matching item in `sim.enabledEvents` ((e) => e.allowed && candidates.includes(e.name)) (as `ev`).
- If `ev`, reads `void step(ev.sampleEvent, ev.sender)`.
- Returns `summary`.

*Source: [componentsModel.ts:265–283](../../../../../packages/studio/src/page/componentsModel.ts#L265-L283)*
