# Module Specification: `Rail.tsx`

- **Source:** `packages/studio/src/page/Rail.tsx` (TypeScript, rev `42bc2f0463c1`)
- **Coverage:** 7 explained · 0 partial · 0 opaque (7 declarations)

## Behaviors

### `StoryToc` (function)

- **Inputs:** `{ spec }: { spec: Working }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `!spec.outline.stories.length`:
   1. Returns `null`.
2. Sets `jump` to `(storyId: number) => { const id = ui(spec.file, storyId); S.open.add(id); redraw();…`.
3. Returns `<div className="mt-1 ml-3 flex flex-col gap-0.5 border-l border-border pl-2"> {spec.outli…`.

<details>
<summary>Details & Provenance (`Rail.tsx:L14-L39`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Rail.tsx:14-39` (offsets `747..1985`, hash `d742dcfb11d7`)

</details>

### `StateToc` (function)

- **Inputs:** `{ spec }: { spec: Working }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `[statesOpen, setStatesOpen]`: Calls `useState(true)`.
2. Stores as `[edgesOpen, setEdgesOpen]`: Calls `useState(true)`.
3. Stores as `graph`: Calls `graphOf(spec.file)`.
4. **If** `!graph || !graph.nodes.length`:
   1. Returns `null`.
5. Sets `seen` to `new Set<string>()`.
6. Stores as `transitions`: Calls `graph.edges.filter((e) => { if (seen.has(e.name)) return false; seen.add(e.name); retur…`.
7. Returns `<div className="mt-2 flex flex-col gap-2"> <div> <button type="button" aria-expanded={sta…`.

<details>
<summary>Details & Provenance (`Rail.tsx:L41-L88`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Rail.tsx:41-88` (offsets `1987..4801`, hash `482e1e34662f`)

</details>

### `TreeHeader` (function)

- **Inputs:** `{ title, open, onToggle, curren…: { title: string; open: boolean; onToggle: () =>…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<div className="flex items-center gap-0.5"> <button type="button" aria-label={`${open ? "…`.

<details>
<summary>Details & Provenance (`Rail.tsx:L90-L107`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Rail.tsx:90-107` (offsets `4803..5870`, hash `187d5bd12b92`)

</details>

### `ComponentTree` (function)

- **Inputs:** `{ index }: { index: ComponentIndex }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `[open, setOpen]`: Calls `useState(true)`.
2. Stores as `[searching, setSearching]`: Calls `useState(false)`.
3. Stores as `[filter, setFilter]`: Calls `useState("")`.
4. Stores as `{ layouts, primitives }`: Calls `useMemo(() => splitComponents(index), [index])`.
5. Sets `inComponents` to `S.view === "components" || S.view === "split"`.
6. Stores as `words`: Calls `filter.trim().toLowerCase().split(/\s+/).filter(Boolean)`.
7. Sets `matches` to `(c: Component) => !words.length || words.every((w) => `${c.name} ${c.package} ${c.m…`.
8. Stores as `filteredLayouts`: Calls `layouts.filter(({ component }) => matches(component))`.
9. Stores as `filteredPrimitives`: Calls `primitives.filter(({ component }) => matches(component))`.
10. Sets `renderSection` to `(title: string, children: ReactNode) => ( <div className="flex flex-col gap-0.5"> <…`.
11. Returns `<div className="flex flex-col gap-1.5 border-t border-border pt-3"> <TreeHeader title="Co…`.

<details>
<summary>Details & Provenance (`Rail.tsx:L109-L176`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Rail.tsx:109-176` (offsets `5872..9890`, hash `80ba95aaadc8`)

</details>

### `PrototypeTree` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `[open, setOpen]`: Calls `useState(true)`.
2. Sets `files` to `S.prototypes?.files ?? []`.
3. Sets `totalNotes` to `S.prototypes?.notes.length ?? 0`.
4. Returns `<div className="flex flex-col gap-1 border-t border-border pt-3"> <TreeHeader title="Prot…`.

<details>
<summary>Details & Provenance (`Rail.tsx:L178-L224`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Rail.tsx:178-224` (offsets `9892..12041`, hash `2cfbe585dbd7`)

</details>

### `Rail` (exported function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `fails` to `failures().bySpec`.
2. Stores as `[specsOpen, setSpecsOpen]`: Calls `useState(true)`.
3. Stores as `[name, setName]`: Calls `useState("")`.
4. Stores as `[adding, setAdding]`: Calls `useState(false)`.
5. Stores as `[over, setOver]`: Calls `useState("")`.
6. Sets `create` to `() => { if (!name.trim()) return; newSpec(name.trim()); setName(""); setAdding(fals…`.
7. Sets `showNewSpec` to `adding || (!!S.snap && S.specs.length === 0)`.
8. Sets `verdict` to `S.snap?.session.verdict`.
9. Returns `<aside aria-label="Specs" className="flex w-56 flex-none flex-col overflow-hidden border-…`.

<details>
<summary>Details & Provenance (`Rail.tsx:L226-L322`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Rail.tsx:226-322` (offsets `12043..18513`, hash `7d3c152fd001`)

</details>
