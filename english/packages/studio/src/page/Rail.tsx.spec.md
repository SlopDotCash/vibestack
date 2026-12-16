# Rail.tsx

*Source: [packages/studio/src/page/Rail.tsx](../../../../../packages/studio/src/page/Rail.tsx) · TypeScript · rev `42bc2f0463c1`*

## Behavior

### `StoryToc(spec)`

*Accepts props `spec` (`Working`).*

Returns `null` if `spec.outline.stories.length` is missing or false, sets `jump` to `(storyId: number) => { const id = ui(spec.file, storyId); S.open.add(id); redraw();…`, and renders a `<div>` view, iterating over `spec.outline.stories`.

*Source: [Rail.tsx:14–39](../../../../../packages/studio/src/page/Rail.tsx#L14-L39)*

### `StateToc(spec)`

*Accepts props `spec` (`Working`).*

- Tracks UI state `statesOpen` (initially `true`).
- Tracks UI state `edgesOpen` (initially `true`).
- Calls `graphOf(spec.file)` (as `graph`).
- Returns `null` if `graph` is missing or false or `graph.nodes.length` is missing or false.
- Sets `seen` to `new Set<string>()`.
- Calls `graph.edges.filter((e) => { if (seen.has(e.name)) return false; seen.add(e.name); retur…` (as `transitions`).
- Renders a `<div>` view, composed of `<Icon>`, `<Dot>`.

*Source: [Rail.tsx:41–88](../../../../../packages/studio/src/page/Rail.tsx#L41-L88)*

### `TreeHeader(title, open, onToggle, current, onOpen, count, children?)`

*Accepts props `title` (`string`), `open` (`boolean`), `onToggle` (`() => void`), `current` (`boolean`), `onOpen` (`() => void`), `count` (`ReactNode`), and optional `children` (`ReactNode`).*

Renders a `<div>` view, composed of `<Icon>`.

*Source: [Rail.tsx:90–107](../../../../../packages/studio/src/page/Rail.tsx#L90-L107)*

### `ComponentTree(index)`

*Accepts props `index` (`ComponentIndex`).*

- Tracks UI state `open` (initially `true`).
- Tracks UI state `searching` (initially `false`).
- Tracks UI state `filter` (initially `""`).
- Calls `useMemo(() => splitComponents(index), [index])` (as `{ layouts, primitives }`).
- Sets `inComponents` to `S.view === "components" || S.view === "split"`.
- Calls `filter.trim().toLowerCase().split(/\s+/).filter(Boolean)` (as `words`).
- Sets `matches` to `(c: Component) => !words.length || words.every((w) => `${c.name} ${c.package} ${c.m…`.
- Calls `layouts.filter(({ component }) => matches(component))` (as `filteredLayouts`).
- Calls `primitives.filter(({ component }) => matches(component))` (as `filteredPrimitives`).
- Sets `renderSection` to `(title: string, children: ReactNode) => ( <div className="flex flex-col gap-0.5"> <…`.
- Renders a "Filter components" `<div>` view, composed of `<TreeHeader>`, `<IconButton>`, `<Input>`.

*Source: [Rail.tsx:109–176](../../../../../packages/studio/src/page/Rail.tsx#L109-L176)*

### `PrototypeTree()`

Tracks UI state `open` (initially `true`), sets `files` to `S.prototypes?.files ?? []`, sets `totalNotes` to `S.prototypes?.notes.length ?? 0`, and renders a `<div>` view, composed of `<TreeHeader>`, iterating over `files`.

*Source: [Rail.tsx:178–224](../../../../../packages/studio/src/page/Rail.tsx#L178-L224)*

### `Rail()`

- Sets `fails` to `failures().bySpec`.
- Tracks UI state `specsOpen` (initially `true`).
- Tracks UI state `name` (initially `""`).
- Tracks UI state `adding` (initially `false`).
- Tracks UI state `over` (initially `""`).
- Sets `create` to `() => { if (!name.trim()) return; newSpec(name.trim()); setName(""); setAdding(fals…`.
- Sets `showNewSpec` to `adding || (!!S.snap && S.specs.length === 0)`.
- Sets `verdict` to `S.snap?.session.verdict`.
- Renders a "Specs" `<aside>` view, composed of `<Icon>`, `<IconButton>`, `<Skeleton>`, `<Dot>`, `<StoryToc>`, `<StateToc>`, iterating over `S.specs`.

*Source: [Rail.tsx:226–322](../../../../../packages/studio/src/page/Rail.tsx#L226-L322)*
