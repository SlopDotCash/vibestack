# Rail.tsx

*Source: [packages/studio/src/page/Rail.tsx](../../../../../packages/studio/src/page/Rail.tsx) · TypeScript · rev `42bc2f0463c1`*

## Behavior

### `StoryToc({ spec })`

*Takes `{ spec }: { spec: Working }`.*

Returns `null` if `spec.outline.stories.length` is missing or false, computes `jump` as `(storyId: number) => { const id = ui(spec.file, storyId); S.open.add(id); redraw();…`, and returns `<div className="mt-1 ml-3 flex flex-col gap-0.5 border-l border-border pl-2"> {spec.outli…`.

*Source: [Rail.tsx:14–39](../../../../../packages/studio/src/page/Rail.tsx#L14-L39)*

### `StateToc({ spec })`

*Takes `{ spec }: { spec: Working }`.*

- Calls `useState(true)` (as `[statesOpen, setStatesOpen]`).
- Calls `useState(true)` (as `[edgesOpen, setEdgesOpen]`).
- Calls `graphOf(spec.file)` (as `graph`).
- Returns `null` if `graph` is missing or false or `graph.nodes.length` is missing or false.
- Computes `seen` as `new Set<string>()`.
- Calls `graph.edges.filter((e) => { if (seen.has(e.name)) return false; seen.add(e.name); retur…` (as `transitions`).
- Returns `<div className="mt-2 flex flex-col gap-2"> <div> <button type="button" aria-expanded={sta…`.

*Source: [Rail.tsx:41–88](../../../../../packages/studio/src/page/Rail.tsx#L41-L88)*

### `TreeHeader({ title, open, onToggle, curren…)`

*Takes `{ title, open, onToggle, curren…: { title: string; open: boolean; onToggle: () =>…`.*

Returns `<div className="flex items-center gap-0.5"> <button type="button" aria-label={`${open ? "…`.

*Source: [Rail.tsx:90–107](../../../../../packages/studio/src/page/Rail.tsx#L90-L107)*

### `ComponentTree({ index })`

*Takes `{ index }: { index: ComponentIndex }`.*

- Calls `useState(true)` (as `[open, setOpen]`).
- Calls `useState(false)` (as `[searching, setSearching]`).
- Calls `useState("")` (as `[filter, setFilter]`).
- Calls `useMemo(() => splitComponents(index), [index])` (as `{ layouts, primitives }`).
- Computes `inComponents` as `S.view === "components" || S.view === "split"`.
- Calls `filter.trim().toLowerCase().split(/\s+/).filter(Boolean)` (as `words`).
- Computes `matches` as `(c: Component) => !words.length || words.every((w) => `${c.name} ${c.package} ${c.m…`.
- Calls `layouts.filter(({ component }) => matches(component))` (as `filteredLayouts`).
- Calls `primitives.filter(({ component }) => matches(component))` (as `filteredPrimitives`).
- Computes `renderSection` as `(title: string, children: ReactNode) => ( <div className="flex flex-col gap-0.5"> <…`.
- Returns `<div className="flex flex-col gap-1.5 border-t border-border pt-3"> <TreeHeader title="Co…`.

*Source: [Rail.tsx:109–176](../../../../../packages/studio/src/page/Rail.tsx#L109-L176)*

### `PrototypeTree()`

Calls `useState(true)` (as `[open, setOpen]`), computes `files` as `S.prototypes?.files ?? []`, computes `totalNotes` as `S.prototypes?.notes.length ?? 0`, and returns `<div className="flex flex-col gap-1 border-t border-border pt-3"> <TreeHeader title="Prot…`.

*Source: [Rail.tsx:178–224](../../../../../packages/studio/src/page/Rail.tsx#L178-L224)*

### `Rail()`

- Computes `fails` as `failures().bySpec`.
- Calls `useState(true)` (as `[specsOpen, setSpecsOpen]`).
- Calls `useState("")` (as `[name, setName]`).
- Calls `useState(false)` (as `[adding, setAdding]`).
- Calls `useState("")` (as `[over, setOver]`).
- Computes `create` as `() => { if (!name.trim()) return; newSpec(name.trim()); setName(""); setAdding(fals…`.
- Computes `showNewSpec` as `adding || (!!S.snap && S.specs.length === 0)`.
- Computes `verdict` as `S.snap?.session.verdict`.
- Returns `<aside aria-label="Specs" className="flex w-56 flex-none flex-col overflow-hidden border-…`.

*Source: [Rail.tsx:226–322](../../../../../packages/studio/src/page/Rail.tsx#L226-L322)*
