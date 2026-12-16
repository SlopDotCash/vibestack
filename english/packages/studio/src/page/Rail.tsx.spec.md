# Rail.tsx

*Source: [packages/studio/src/page/Rail.tsx](../../../../../packages/studio/src/page/Rail.tsx) · TypeScript · rev `42bc2f0463c1`*

## Behavior

### `StoryToc(spec)`

*Accepts props `spec` (`Working`).*

Returns nothing (`null`) if the spec's outline stories length is missing, sets the jump to `(storyId: number) => { const id = ui(spec.file, storyId); S.open.add(id); redraw();…`, and renders a layout, iterating over `spec.outline.stories`.

*Source: [Rail.tsx:14–39](../../../../../packages/studio/src/page/Rail.tsx#L14-L39)*

### `StateToc(spec)`

*Accepts props `spec` (`Working`).*

- Tracks UI state `statesOpen` (initially `true`).
- Tracks UI state `edgesOpen` (initially `true`).
- Calls `graphOf(spec.file)`.
- Returns nothing (`null`) if the graph is missing or the graph's nodes length is missing.
- Sets the seen to whether `new Set<string>()`.
- Calls `graph.edges.filter((e) => { if (seen.has(e.name)) return false; seen.add(e.name); retur…`.
- Renders a layout, composed of `Icon`, `Dot`.

*Source: [Rail.tsx:41–88](../../../../../packages/studio/src/page/Rail.tsx#L41-L88)*

### `TreeHeader(title, open, onToggle, current, onOpen, count, children?)`

*Accepts props `title` (`string`), `open` (`boolean`), `onToggle` (`() => void`), `current` (`boolean`), `onOpen` (`() => void`), `count` (`ReactNode`), and optional `children` (`ReactNode`).*

Renders a layout, composed of `Icon`.

*Source: [Rail.tsx:90–107](../../../../../packages/studio/src/page/Rail.tsx#L90-L107)*

### `ComponentTree(index)`

*Accepts props `index` (`ComponentIndex`).*

- Tracks UI state `open` (initially `true`).
- Tracks UI state `searching` (initially `false`).
- Tracks UI state `filter` (initially `""`).
- Calls `useMemo(() => splitComponents(index), [index])`.
- Sets the in components to S.view === "components" || S.view === "split.
- Calls `filter.trim().toLowerCase().split(/\s+/).filter(Boolean)`.
- Sets the matches to `(c: Component) => !words.length || words.every((w) => `${c.name} ${c.package} ${c.m…`.
- Calls `layouts.filter(({ component }) => matches(component))`.
- Calls `primitives.filter(({ component }) => matches(component))`.
- Sets the render section to `(title: string, children: ReactNode) => ( <div className="flex flex-col gap-0.5"> <…`.
- Renders a "Filter components" layout, composed of `TreeHeader`, `IconButton`, `Input`.

*Source: [Rail.tsx:109–176](../../../../../packages/studio/src/page/Rail.tsx#L109-L176)*

### `PrototypeTree()`

Tracks UI state `open` (initially `true`), sets the files to `S.prototypes?.files ?? []`, sets the total notes to `S.prototypes?.notes.length ?? 0`, and renders a layout, composed of `TreeHeader`, iterating over `files`.

*Source: [Rail.tsx:178–224](../../../../../packages/studio/src/page/Rail.tsx#L178-L224)*

### `Rail()`

- Sets the fails to `failures().bySpec`.
- Tracks UI state `specsOpen` (initially `true`).
- Tracks UI state `name` (initially `""`).
- Tracks UI state `adding` (initially `false`).
- Tracks UI state `over` (initially `""`).
- Sets the create to `() => { if (!name.trim()) return; newSpec(name.trim()); setName(""); setAdding(fals…`.
- Sets the show new spec to whether the adding exists or `!!S.snap` and the s' specs is empty.
- Sets the verdict to `S.snap?.session.verdict`.
- Renders a "Specs" layout, composed of `Icon`, `IconButton`, `Skeleton`, `Dot`, `StoryToc`, `StateToc`, iterating over `S.specs`.

*Source: [Rail.tsx:226–322](../../../../../packages/studio/src/page/Rail.tsx#L226-L322)*
