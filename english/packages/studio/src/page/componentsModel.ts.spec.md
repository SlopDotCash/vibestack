# componentsModel.ts

*Source: [packages/studio/src/page/componentsModel.ts](../../../../../packages/studio/src/page/componentsModel.ts) · TypeScript · rev `d6aa41928fde`*

## Data Shapes & Contracts

### `Hierarchy` *(Data Shape)* · [componentsModel.ts:11–16](../../../../../packages/studio/src/page/componentsModel.ts#L11-L16)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **byId** | map from text to `Component` | required |
| **byName** | map from text to `Component` | required |
| **parentOf** | map from text to `Component` | required |
| **partsOf** | map from text to list of `Component` | required |

### `LayoutRow` *(Data Shape)* · [componentsModel.ts:17](../../../../../packages/studio/src/page/componentsModel.ts#L17)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **component** | `Component` | required |
| **depth** | number | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Arg`** | type | text or number or yes/no flag | [componentsModel.ts:9](../../../../../packages/studio/src/page/componentsModel.ts#L9) |
| **`PreviewInfo`** | type | `PreviewHostInfo` | [componentsModel.ts:10](../../../../../packages/studio/src/page/componentsModel.ts#L10) |
| **`CatalogRuntime`** | type | `ReturnType<typeof createCatalogRuntime>` | [componentsModel.ts:82](../../../../../packages/studio/src/page/componentsModel.ts#L82) |

## Behavior

### `ROLE_GLYPH_META`

| Key | Value |
| :--- | :--- |
| `transition` | { symbol: "→", title: "Transition", color: "text-primary" } |
| `always` | { symbol: "∀", title: "Invariant (always)", color: "text-info" } |
| `step` | { symbol: "⊢", title: "Step rule", color: "text-warn" } |
| `sometimes` | { symbol: "⚑", title: "Reachability goal (sometimes)", color: "text… |
| `leadsTo` | { symbol: "↝", title: "Liveness (leadsTo)", color: "text-warn" } |
| `law` | { symbol: "≡", title: "Law", color: "text-info" } |
| `refines` | { symbol: "≡", title: "Refinement", color: "text-info" } |
| `domain` | { symbol: "◇", title: "Domain definition", color: "text-muted-foreg… |
| `helper` | { symbol: "◇", title: "Helper / view", color: "text-muted-foregroun… |

*Source: [componentsModel.ts:19–29](../../../../../packages/studio/src/page/componentsModel.ts#L19-L29)*

### `cap(s)`

*Takes `s` (text); returns text.*

Returns `s ? s[0].toUpperCase() + s.slice(1) : s`.

*Source: [componentsModel.ts:31](../../../../../packages/studio/src/page/componentsModel.ts#L31)*

### `transitionNameFromGuard(symbol)`

*Takes `symbol` (text); returns text.*

Calls `/^can([A-Z]\w*)$/.exec(symbol)`, then returns `m ? m[1][0].toLowerCase() + m[1].slice(1) : symbol`.

*Source: [componentsModel.ts:33–36](../../../../../packages/studio/src/page/componentsModel.ts#L33-L36)*

### `formatStateValue(value, compact?)`

*Takes `value` and optional `compact` (yes/no flag); returns text.*

```mermaid
flowchart TD
    s1(["formatStateValue"])
    s2{"the value is not set or the value is missing?"}
    s1 --> s2
    s3["Return compact ? : String(value)"]
    s2 -- "Yes" --> s3
    s4{"the value is a boolean or the value is a nu…?"}
    s2 --> s4
    s5["String(value)"]
    s4 -- "Yes" --> s5
    s6{"the value is a string?"}
    s4 --> s6
    s7["Return compact ? value : clip(value, 25)"]
    s6 -- "Yes" --> s7
    s8{"the value is an array?"}
    s6 --> s8
    s9["Return compact ? [${value.length}] : ${valu…"]
    s8 -- "Yes" --> s9
    s10{"the value is an object?"}
    s8 --> s10
    s11["Return compact ? {${Object.keys(value).leng…"]
    s10 -- "Yes" --> s11
    s12(["Return "])
    s10 --> s12
```

- Returns `compact ? "" : String(value)` if the value is not set or the value is missing.
- If the value is a boolean or the value is a number, delegates to `String(value)`.
- Returns `compact ? value : clip(value, 25)` if the value is a string.
- Returns whether `compact ? `[${value.length}]` : `${value.length} item${value.length` is `1 ? "" : "s"}`` if the value is an array.
- Returns compact ? `{${Object.keys(value).length}}` : "{…} when the value is an object, otherwise returns "".

*Source: [componentsModel.ts:38–45](../../../../../packages/studio/src/page/componentsModel.ts#L38-L45)*

### `splitComponents(index)`

*Takes `index` (`ComponentIndex`); returns `{ layouts: LayoutRow[]; primitives: { component: Component; parts: number; }[]; }`.*

```mermaid
flowchart TD
    s1(["splitComponents"])
    s2["Set by name"]
    s1 --> s2
    s3["For each c in index.components"]
    s2 --> s3
    s4["Set isLayout(c)"]
    s3 --> s4
    s5["Filters index.components (isLayout)"]
    s4 --> s5
    s6["Set child names"]
    s5 --> s6
    s7["For each c in layoutCandidates"]
    s6 --> s7
    s8["Filters layoutCandidates ((c) = !childNames.h…"]
    s7 --> s8
    s9["Set placed"]
    s8 --> s9
    s10["Set layouts"]
    s9 --> s10
    s11["Set visit(comp, depth)"]
    s10 --> s11
    s12["For each root in layoutRoots"]
    s11 --> s12
    s13["For each c in layoutCandidates"]
    s12 --> s13
    s14["Set part counts"]
    s13 --> s14
    s15["For each c in index.components"]
    s14 --> s15
    s16["Maps each item of index.components .filter((c…"]
    s15 --> s16
    s17(["Return { layouts, primitives }"])
    s16 --> s17
```

- Sets the by name to `new Map<string, Component>()`.
- Walks through each `c` in the index's components:
  - If the by name does not contain its name, saves its name in the by name.
- Helper **`isLayout(c)`** — Returns `!c.part && (Boolean(c.model) || (c.children?.filter((ch) => byName.has(ch)).length ?? 0) …`.
- Filters the index's components to items `isLayout`.
- Sets the child names to `new Set<string>()`.
- Walks through each `c` in the layout candidates:
  - Walks through each ch in `c.children ?? []`:
    - Looks up the ch in the by name.
    - If the child exists and the child is a layout, adds the ch to the child names.
- Filters the layout candidates to items where the child names does not contain its name.
- Sets the placed to `new Set<string>()`.
- Sets the layouts to an empty list.
- Helper **`visit(comp, depth)`:**
  - Returns if the placed already contains the comp's ID or the depth exceeds 3.
  - Adds the comp's ID to the placed.
  - Appends `{ component: comp, depth }` to the layouts.
  - Walks through each ch name in `comp.children ?? []`:
    - Looks up the ch name in the by name.
    - If the child exists and the child is a layout, calls `visit(child, depth + 1)`.
- Walks through each root in the layout roots:
  - Calls `visit(root, 0)`.
- Walks through each `c` in the layout candidates:
  - If the placed does not contain its ID, calls `visit(c, 0)`.
- Sets the part counts to `new Map<string, number>()`.
- Walks through each `c` in the index's components:
  - If `c.part`, saves its part in the part counts.
- Transforms each item of `index.components
    .filter((c) => !c.part && !placed.has(c.id))`.
- Returns `layouts` and `primitives`.

*Source: [componentsModel.ts:47–79](../../../../../packages/studio/src/page/componentsModel.ts#L47-L79)*

### `createCatalogRuntime()`

Delegates to `ManagedRuntime.make(machine())`.

*Source: [componentsModel.ts:81](../../../../../packages/studio/src/page/componentsModel.ts#L81)*

### `getCatalog()`

Which component and story the view shows, lazily created on first Components view mount.

Returns the catalog runtime (falling back to `= createCatalogRuntime()`).

*Source: [componentsModel.ts:87–89](../../../../../packages/studio/src/page/componentsModel.ts#L87-L89)*

### `(module top-level)`

If `import.meta.hot`, calls `import.meta.hot.dispose(() => { if (catalogRuntime) { void catalogRuntime.dispose(); ca…`.

*Source: [componentsModel.ts:91–98](../../../../../packages/studio/src/page/componentsModel.ts#L91-L98)*

### `isLayoutContainer(component, byName)`

*Takes `component` (`Component`) and `byName` (map from text to `Component`); returns yes/no flag.*

Returns true if `component.model`, filters `(component.children ?? [])` to items where the by name already contains the ch, and returns whether the catalogued children's length is at least 2.

*Source: [componentsModel.ts:100–104](../../../../../packages/studio/src/page/componentsModel.ts#L100-L104)*

### `buildHierarchy(index)`

*Takes `index` (`ComponentIndex`); returns `Hierarchy`.*

```mermaid
flowchart TD
    s1(["buildHierarchy"])
    s2["Set by ID"]
    s1 --> s2
    s3["Set by name"]
    s2 --> s3
    s4["Set parent of"]
    s3 --> s4
    s5["Set parts of"]
    s4 --> s5
    s6["For each c in index.components"]
    s5 --> s6
    s7["For each c in index.components"]
    s6 --> s7
    s8(["Return { byId, byName, parentOf, partsOf }"])
    s7 --> s8
```

- Sets the by ID to `new Map<string, Component>()`.
- Sets the by name to `new Map<string, Component>()`.
- Sets the parent of to `new Map<string, Component>()`.
- Sets the parts of to `new Map<string, Component[]>()`.
- Walks through each `c` in the index's components:
  - Saves its ID in the by ID.
  - If the by name does not contain its name, saves its name in the by name.
  - When `c.part`:
    - Sets the list to `partsOf.get(c.part)` (falling back to an empty list).
    - Appends `c` to the list.
    - Saves its part in the parts of.
- Walks through each `c` in the index's components:
  - When `isLayoutContainer(c, byName)`:
    - Walks through each ch in `c.children ?? []`:
      - If the by name already contains the ch and the parent of does not contain the ch, saves the ch in the parent of.
- Returns `byId`, `byName`, `parentOf`, and `partsOf`.

*Source: [componentsModel.ts:106–127](../../../../../packages/studio/src/page/componentsModel.ts#L106-L127)*

### `breadcrumbOf(component, hierarchy)`

*Takes `component` (`Component`) and `hierarchy` (`Hierarchy`); returns list of `Component`.*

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

*Takes `root` (`Component`) and `hierarchy` (`Hierarchy`); returns list of `Component`.*

```mermaid
flowchart TD
    s1(["descendantsOf"])
    s2["Set out"]
    s1 --> s2
    s3["Set seen"]
    s2 --> s3
    s4["Set walk(c)"]
    s3 --> s4
    s5["walk(root)"]
    s4 --> s5
    s6(["Return out"])
    s5 --> s6
```

- Sets the out to an empty list.
- Sets the seen to `new Set([root.name])`.
- Helper **`walk(c)`:**
  - Walks through each name in `c.children ?? []`:
    - When `!(seen.has(name))`:
      - Adds the name to the seen.
      - Calls `hierarchy.byName.get(name)`.
      - When the child exists:
        - Appends the child to the out.
        - Calls `walk(child)`.
- Calls `walk(root)`.
- Returns the out.

*Source: [componentsModel.ts:141–157](../../../../../packages/studio/src/page/componentsModel.ts#L141-L157)*

### `isLayoutComponent(component, hierarchy)`

*Takes `component` (`Component`) and `hierarchy` (`Hierarchy`); returns yes/no flag.*

Returns whether `isLayoutContainer(component, hierarchy.byName)` or the hierarchy's parent of already contains the component's name.

*Source: [componentsModel.ts:159–161](../../../../../packages/studio/src/page/componentsModel.ts#L159-L161)*

### `modelPropName(component)`

*Takes `component` (`Component`); returns optional text.*

```mermaid
flowchart TD
    s1(["modelPropName"])
    s2{"the component's model is missing?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["component.model.module.toLowerCase()"]
    s2 --> s4
    s5["component.model.state.toLowerCase()"]
    s4 --> s5
    s6["Finds the matching item in component.props ((…"]
    s5 --> s6
    s7{"the exact exists?"}
    s6 --> s7
    s8["Return exact.name"]
    s7 -- "Yes" --> s8
    s9["Finds the matching item in component.stories …"]
    s7 --> s9
    s10{"the model story exists?"}
    s9 --> s10
    s11["Finds the matching item in Object.keys(mode…"]
    s10 -- "Yes" --> s11
    s12(["Return component.props.find((p) = p.kind =…"])
    s10 --> s12
```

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

*Takes `target` (`Component`), `story` (optional `Story`), `simState`, and optional `edits` (map from text to `Arg`); returns map from text to any value.*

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

- Tracks UI state `info` (initially `() => cachedPreview() ?? { url: null, mode: "none" }`).
- Within a managed resource scope (on mount/change of []):
  - Sets the active to true.
  - Calls `fetchPreview().then( (res) => { if (active) setInfo(res); }, () => { if (active) setInf…`.
  - Updates the active to false.
- Returns the info.

*Source: [componentsModel.ts:195–206](../../../../../packages/studio/src/page/componentsModel.ts#L195-L206)*

### `useModelSim(moduleName, active?)`

*Takes `moduleName` (optional text) and optional `active` (yes/no flag); returns `{ sim: any; loading: boolean; busy: boolean; stepCount: any; step: (event: unknown, by?: unknown) => Promise<void>; reset: () => Promise<void>; }`.*

```mermaid
flowchart TD
    s1(["useModelSim"])
    s2["tracks UI state result (initially undefined)"]
    s1 --> s2
    s3["tracks UI state busyState (initially undefine…"]
    s2 --> s3
    s4["keeps a mutable reference reqRef across rende…"]
    s3 --> s4
    s5["keeps a mutable reference busyRef across rend…"]
    s4 --> s5
    s6["on mount/change of [moduleName, active]"]
    s5 --> s6
    s7["Set current"]
    s6 --> s7
    s8["Set sim"]
    s7 --> s8
    s9["Set step count"]
    s8 --> s9
    s10["Boolean(moduleName && active && !current)"]
    s9 --> s10
    s11["Boolean(moduleName && active && busyState?.mo…"]
    s10 --> s11
    s12["Set runSimRequest(body, nextSteps)"]
    s11 --> s12
    s13["Set step(event, by)"]
    s12 --> s13
    s14["Set reset()"]
    s13 --> s14
    s15(["Return { sim, loading, busy, stepCount, st…"])
    s14 --> s15
```

- Tracks UI state `result` (initially `undefined`).
- Tracks UI state `busyState` (initially `undefined`).
- Keeps a mutable reference `reqRef` across renders (starting at `0`).
- Keeps a mutable reference `busyRef` across renders (starting at `false`).
- Within a managed resource scope (on mount/change of [moduleName, active]):
  - Sets the request to `++reqRef.current`.
  - Updates `busyRef.current = false`.
  - Sets the cancelled to false.
  - If the module name is missing or the active is missing, updates the cancelled to true.
  - Calls `postSim({ module: moduleName }).then( (sim) => { if (!cancelled && reqRef.current === r…`.
  - Updates the cancelled to true.
- Sets the current to the result when the module name exists and the active exists and the result's module is the module name, otherwise nothing (`undefined`).
- Sets the sim to `current?.sim`.
- Sets the step count to `current?.stepCount` (falling back to 0).
- Calls `Boolean(moduleName && active && !current)`.
- Calls `Boolean(moduleName && active && busyState?.module === moduleName)`.
- Helper **`runSimRequest(body, nextSteps)`:**
  - Sets the request to `++reqRef.current`.
  - Sets the token to an empty object.
  - Updates `busyRef.current = true`.
  - Calls `setBusyState({ module: body.module, token })`.
  - Tries the following:
    - Awaits `postSim(body)`.
    - If the request reference's current is the request, calls `setResult({ module: body.module, sim: next, stepCount: nextSteps })`.
    If `error (err)` occurs:
      - Calls `toast(err instanceof Error ? err.message : "Simulation request failed")`.
    Always afterwards:
      - If the request reference's current is the request, updates `busyRef.current = false`.
      - Calls `setBusyState((cur) => (cur?.token === token ? undefined : cur))`.
- Helper **`step(event, by)`** — Returns if the module name is missing or the active is missing or `!sim?.available` or `busyRef.current`, then awaits `runSimRequest({ module: moduleName, state: sim.state, event, by }, stepCount + 1)`.
- Helper **`reset()`** — Returns if the module name is missing or the active is missing, then awaits `runSimRequest({ module: moduleName }, 0)`.
- Returns `sim`, `loading`, `busy`, `stepCount`, `step`, and `reset`.

*Source: [componentsModel.ts:208–263](../../../../../packages/studio/src/page/componentsModel.ts#L208-L263)*

### `dispatchPreviewAction(prop, actionArgs, sim, step, busy?)`

*Takes `prop` (text), `actionArgs` (list of any value), `sim` (optional `SimResult`), `step` (function returning async completion), and optional `busy` (yes/no flag); returns text.*

```mermaid
flowchart TD
    s1(["dispatchPreviewAction"])
    s2["Set summary"]
    s1 --> s2
    s3{"the busy exists or !sim?.available or !sim.…?"}
    s2 --> s3
    s4["Return summary"]
    s3 -- "Yes" --> s4
    s5["/^on([A-Z]\w*)$/.exec(prop)"]
    s3 --> s5
    s6{"the match is missing?"}
    s5 --> s6
    s7["Return summary"]
    s6 -- "Yes" --> s7
    s8["Set base"]
    s6 --> s8
    s9["Set candidates"]
    s8 --> s9
    s10["Finds the matching item in sim.enabledEvents …"]
    s9 --> s10
    s11{"the ev exists?"}
    s10 --> s11
    s12["void step(ev.sampleEvent, ev.sender)"]
    s11 -- "Yes" --> s12
    s13(["Return summary"])
    s11 --> s13
```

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
