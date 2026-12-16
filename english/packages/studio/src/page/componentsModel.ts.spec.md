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

Sets the role glyph metadata (`ROLE_GLYPH_META`) to `{ transition: { symbol: "→", title: "Transition", color: "text-primary" }, always: …`.

*Source: [componentsModel.ts:19–29](../../../../../packages/studio/src/page/componentsModel.ts#L19-L29)*

### `cap(s)`

*Takes `s` (`string`); returns `string`.*

Returns `s ? s[0].toUpperCase() + s.slice(1) : s`.

*Source: [componentsModel.ts:31](../../../../../packages/studio/src/page/componentsModel.ts#L31)*

### `transitionNameFromGuard(symbol)`

*Takes `symbol` (`string`); returns `string`.*

Calls `/^can([A-Z]\w*)$/.exec(symbol)`, then returns `m ? m[1][0].toLowerCase() + m[1].slice(1) : symbol`.

*Source: [componentsModel.ts:33–36](../../../../../packages/studio/src/page/componentsModel.ts#L33-L36)*

### `formatStateValue(value, compact?)`

*Takes `value` and optional `compact` (`boolean`); returns `string`.*

- Returns `compact ? "" : String(value)` if the value is not set or the value is missing.
- If the value is a boolean or the value is a number, delegates to `String(value)`.
- Returns `compact ? value : clip(value, 25)` if the value is a string.
- Returns whether `compact ? `[${value.length}]` : `${value.length} item${value.length` is `1 ? "" : "s"}`` if `Array.isArray(value)`.
- Returns compact ? `{${Object.keys(value).length}}` : "{…} when the value is an object, otherwise returns "".

*Source: [componentsModel.ts:38–45](../../../../../packages/studio/src/page/componentsModel.ts#L38-L45)*

### `splitComponents(index)`

*Takes `index` (`ComponentIndex`); returns `{ layouts: LayoutRow[]; primitives: { component: Component; parts: number; }[]; }`.*

- Sets the by name to whether `new Map<string, Component>()`.
- Walks through each c in the index's components:
  - If the by name does not contain its name, saves its name in the by name.
- Sets the is layout to `(c: Component) => !c.part && (Boolean(c.model) || (c.children?.filter((ch) => byNam…`.
- Calls `index.components.filter(isLayout)`.
- Sets the child names to whether `new Set<string>()`.
- Walks through each c in the layout candidates:
  - Walks through each ch in `c.children ?? []`:
    - Looks up the ch in the by name.
    - If the child exists and `isLayout(child)`, adds the ch to the child names.
- Calls `layoutCandidates.filter((c) => !childNames.has(c.name))`.
- Sets the placed to whether `new Set<string>()`.
- Sets the layouts to an empty list.
- Sets the visit to `(comp: Component, depth: number) => { if (placed.has(comp.id) || depth > 3) return;…`.
- Walks through each root in the layout roots:
  - Calls `visit(root, 0)`.
- Walks through each c in the layout candidates:
  - If the placed does not contain its ID, calls `visit(c, 0)`.
- Sets the part counts to whether `new Map<string, number>()`.
- Walks through each c in the index's components:
  - If `c.part`, saves its part in the part counts.
- Calls `index.components .filter((c) => !c.part && !placed.has(c.id)) .map((c) => ({ component:…`.
- Returns `layouts` and `primitives`.

*Source: [componentsModel.ts:47–79](../../../../../packages/studio/src/page/componentsModel.ts#L47-L79)*

### `createCatalogRuntime()`

Delegates to `ManagedRuntime.make(machine())`.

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

Returns true if `component.model`, calls `(component.children ?? []).filter((ch) => byName.has(ch))`, and returns whether the catalogued children's length is at least 2.

*Source: [componentsModel.ts:100–104](../../../../../packages/studio/src/page/componentsModel.ts#L100-L104)*

### `buildHierarchy(index)`

*Takes `index` (`ComponentIndex`); returns `Hierarchy`.*

- Sets the by ID to whether `new Map<string, Component>()`.
- Sets the by name to whether `new Map<string, Component>()`.
- Sets the parent of to whether `new Map<string, Component>()`.
- Sets the parts of to whether `new Map<string, Component[]>()`.
- Walks through each c in the index's components:
  - Saves its ID in the by ID.
  - If the by name does not contain its name, saves its name in the by name.
  - When `c.part`:
    - Sets the list to `partsOf.get(c.part) ?? []`.
    - Appends the c to the list.
    - Saves its part in the parts of.
- Walks through each c in the index's components:
  - When `isLayoutContainer(c, byName)`:
    - Walks through each ch in `c.children ?? []`:
      - If the by name already contains the ch and the parent of does not contain the ch, saves the ch in the parent of.
- Returns `byId`, `byName`, `parentOf`, and `partsOf`.

*Source: [componentsModel.ts:106–127](../../../../../packages/studio/src/page/componentsModel.ts#L106-L127)*

### `breadcrumbOf(component, hierarchy)`

*Takes `component` (`Component`) and `hierarchy` (`Hierarchy`); returns `Component[]`.*

- Sets the chain to `[component]`.
- Sets the seen to `new Set([component.name])`.
- Calls `hierarchy.parentOf.get(component.name)`.
- While the cur exists and the seen does not contain the cur's name:
  - Calls `chain.unshift(cur)`.
  - Adds the cur's name to the seen.
  - Updates the cur to `hierarchy.parentOf.get(cur.name)`.
- Returns the chain.

*Source: [componentsModel.ts:129–139](../../../../../packages/studio/src/page/componentsModel.ts#L129-L139)*

### `descendantsOf(root, hierarchy)`

*Takes `root` (`Component`) and `hierarchy` (`Hierarchy`); returns `Component[]`.*

- Sets the out to an empty list.
- Sets the seen to `new Set([root.name])`.
- Sets the walk to `(c: Component) => { for (const name of c.children ?? []) { if (seen.has(name)) cont…`.
- Calls `walk(root)`.
- Returns the out.

*Source: [componentsModel.ts:141–157](../../../../../packages/studio/src/page/componentsModel.ts#L141-L157)*

### `isLayoutComponent(component, hierarchy)`

*Takes `component` (`Component`) and `hierarchy` (`Hierarchy`); returns `boolean`.*

Returns whether `isLayoutContainer(component, hierarchy.byName)` or the hierarchy's parent of already contains the component's name.

*Source: [componentsModel.ts:159–161](../../../../../packages/studio/src/page/componentsModel.ts#L159-L161)*

### `modelPropName(component)`

*Takes `component` (`Component`); returns `string | undefined`.*

- Returns nothing (`undefined`) if the component's model is missing.
- Calls `component.model.module.toLowerCase()`.
- Calls `component.model.state.toLowerCase()`.
- Finds the entry in the component's props where `p.name.toLowerCase()` is the mod or `p.name.toLowerCase()…`.
- Returns the exact's name if the exact exists.
- Finds the entry in the component's stories whose kind matches "model".
- When the model story exists:
  - Finds the entry in `Object.keys(modelStory.args)` where `component.props.some((p) => p.name === k && p.kind =…`.
  - Returns the key if the key exists.
- Returns `component.props.find((p) => p.kind === "object")?.name`.

*Source: [componentsModel.ts:163–175](../../../../../packages/studio/src/page/componentsModel.ts#L163-L175)*

### `buildStageArgs(target, story, simState, edits?)`

*Takes `target` (`Component`), `story` (`Story | undefined`), `simState`, and optional `edits` (`Record<string, Arg>`); returns `Record<string, unknown>`.*

- Finds the entry in the target's stories whose kind matches "model".
- Calls `modelPropName(target)`.
- Sets the fallback model to `modelStory?.args[mProp]` when the m property exists, otherwise nothing (`undefined`).
- Sets the base to `{ ...(modelStory?.args ?? {}), ...(story?.args ?? {}), }`.
- When the m property exists and the sim state is present:
  - Updates `base[mProp] = simState`.
- Otherwise:
  - If the m property exists and the entry for the m property in base is undefined and the fallback model is present, updates `base[mProp] = fallbackModel`.
- Returns `{ ...base, ...edits }`.

*Source: [componentsModel.ts:177–193](../../../../../packages/studio/src/page/componentsModel.ts#L177-L193)*

### `usePreviewHost()`

*Returns `PreviewHostInfo`.*

Tracks UI state `info` (initially `() => cachedPreview() ?? { url: null, mode: "none" }`), calls `useEffect(() => { let active = true; fetchPreview().then( (res) => { if (active) setInf…`, and returns the info.

*Source: [componentsModel.ts:195–206](../../../../../packages/studio/src/page/componentsModel.ts#L195-L206)*

### `useModelSim(moduleName, active?)`

*Takes `moduleName` (`string | undefined`) and optional `active` (`boolean`); returns `{ sim: any; loading: boolean; busy: boolean; stepCount: any; step: (event: unknown, by?: unknown) => Promise<void>; reset: () => Promise<void>; }`.*

- Tracks UI state `result` (initially `undefined`).
- Tracks UI state `busyState` (initially `undefined`).
- Calls `useRef(0)`.
- Calls `useRef(false)`.
- Calls `useEffect(() => { const req = ++reqRef.current; busyRef.current = false; let cancelled …`.
- Sets the current to the result when the module name exists and the active exists and the result's module is the module name, otherwise nothing (`undefined`).
- Sets the sim to `current?.sim`.
- Sets the step count to `current?.stepCount ?? 0`.
- Calls `Boolean(moduleName && active && !current)`.
- Calls `Boolean(moduleName && active && busyState?.module === moduleName)`.
- Sets the run sim request to `async (body: { module: string; state?: unknown; event?: unknown; by?: unknown }, ne…`.
- Sets the step to `async (event: unknown, by?: unknown) => { if (!moduleName || !active || !sim?.avail…`.
- Sets the reset to `async () => { if (!moduleName || !active) return; await runSimRequest({ module: mod…`.
- Returns `sim`, `loading`, `busy`, `stepCount`, `step`, and `reset`.

*Source: [componentsModel.ts:208–263](../../../../../packages/studio/src/page/componentsModel.ts#L208-L263)*

### `dispatchPreviewAction(prop, actionArgs, sim, step, busy?)`

*Takes `prop` (`string`), `actionArgs` (`unknown[]`), `sim` (`SimResult | undefined`), `step` (`(event: unknown, by?: unknown) => Promise<void>`), and optional `busy` (`boolean`); returns `string`.*

- Sets the summary to ``${prop}(${actionArgs.map((a) => JSON.stringify(a)).join(", ")})``.
- Returns the summary if the busy exists or `!sim?.available` or `!sim.enabledEvents?.length`.
- Calls `/^on([A-Z]\w*)$/.exec(prop)`.
- Returns the summary if the match is missing.
- Sets the base to `match[1][0].toLowerCase() + match[1].slice(1)`.
- Sets the candidates to whether `typeof actionArgs[0]` is `"boolean" ? [actionArgs[0] ? `go${match[1]}` : `goOff${mat…`.
- Finds the entry in the sim's enabled events where `e.allowed` and `candidates.includes(e.name)`.
- If the ev exists, reads `void step(ev.sampleEvent, ev.sender)`.
- Returns the summary.

*Source: [componentsModel.ts:265–283](../../../../../packages/studio/src/page/componentsModel.ts#L265-L283)*
