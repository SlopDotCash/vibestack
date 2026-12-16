# Build.tsx

*Source: [packages/studio/src/page/Build.tsx](../../../../../packages/studio/src/page/Build.tsx) · TypeScript · rev `e00c7515c677`*

## Types & Contracts

- **`PaletteItem`** *(interface)* — `id: string`, `kind: string`, `title: string`, `detail: string`, `run: () => void` · [Build.tsx:307](../../../../../packages/studio/src/page/Build.tsx#L307)

## Behavior

### `elapsed(job, now)`

*Takes `job: JobView`, `now: number`; returns `string`.*

Calls `Math.round(((job.finished ?? now) - job.started) / 1000)` (as `s`), then returns `s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s``.

*Source: [Build.tsx:17](../../../../../packages/studio/src/page/Build.tsx#L17)*

### `Elapsed({ job })`

A running job's time, ticking.

*Takes `{ job }: { job: JobView }`.*

Calls `useState(() => Date.now())` (as `[now, setNow]`), calls `useEffect(() => { if (job.status !== "running") return; const t = setInterval(() => set…`, and returns `<span className="text-xs text-muted-foreground tabular-nums">{elapsed(job, now)}</span>`.

*Source: [Build.tsx:19–23](../../../../../packages/studio/src/page/Build.tsx#L19-L23)*

### `Stage({ name, state, mark, label })`

*Takes `{ name, state, mark, label }: { name: string; state: StageState; mark: string…`.*

Returns `<div className="relative flex flex-col items-center gap-1.5 text-xs text-muted-foreground…`.

*Source: [Build.tsx:30–36](../../../../../packages/studio/src/page/Build.tsx#L30-L36)*

### `Stages({ running })`

The stages of the last check, or the one running, as one row of marks.

*Takes `{ running }: { running: boolean }`.*

Returns `<ol aria-label="Stages" className="m-0 flex list-none flex-wrap gap-x-2.5 gap-y-1 p-0 tex…`.

*Source: [Build.tsx:40–52](../../../../../packages/studio/src/page/Build.tsx#L40-L52)*

### `QrCode({ text, qr })`

`text` drawn as the QR code `qr` the server made of it, its dark modules dark in either theme.

*Takes `{ text, qr }: { text: string; qr: QrModules }`.*

Returns `<svg role="img" aria-label={`QR code for ${text}`} viewBox={`0 0 ${qr.size} ${qr.size}`} …`.

*Source: [Build.tsx:55–61](../../../../../packages/studio/src/page/Build.tsx#L55-L61)*

### `Devices({ device })`

Where a phone, simulator or emulator opens the app: its address on the network, or the commands that serve it there.

*Takes `{ device }: { device: DeviceView }`.*

Computes `copy` as `(command: string) => { navigator.clipboard.writeText(command).then(() => toast("Com…`, returns `null` if `device.network` is missing or false and `device.commands` is empty, and returns `<div role="group" aria-label="On a device" className="flex flex-col gap-2"> {device.netwo…`.

*Source: [Build.tsx:66–91](../../../../../packages/studio/src/page/Build.tsx#L66-L91)*

### `diff(a, b)`

Line diff (../markdown.ts, `edits`), with three lines of context around each change.

*Takes `a: string`, `b: string`; returns `any[]`.*

Calls `edits(a.split("\n"), b.split("\n"))` (as `ops`), calls `ops.map((_, k) => ops.slice(Math.max(0, k - 3), k + 4).some(({ op }) => op !== " "))` (as `near`), and returns the result of `ops.flatMap(({ op, item, at }, k) => near[k] ? [<div key={at} className={cn("px-2.5 whi…`.

*Source: [Build.tsx:94–99](../../../../../packages/studio/src/page/Build.tsx#L94-L99)*

### `Ask({ open, onOpenChange, title, ac…)`

A question before acting: what will happen, a way out, and the one action. `wide` for what needs reading.

*Takes `{ open, onOpenChange, title, ac…: StoryBinding & { open: boolean; onOpenChange: (…`.*

Returns `<Dialog open={open} onOpenChange={onOpenChange}> <DialogContent className={cn("max-h-[86v…`.

*Source: [Build.tsx:102–116](../../../../../packages/studio/src/page/Build.tsx#L102-L116)*

### `PublishDialog({ open, onOpenChange })`

What publishing writes: each changed spec's diff. Refused while a spec has a heading that is empty or not unique.

*Takes `{ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) …`.*

- Computes `dirty` as `open ? dirtySpecs() : []`.
- Computes `dirtyKey` as `open ? dirty.map((s) => `${s.file}\0${s.deleted}\0${s.orig ?? ""}\0${publishedText(…`.
- Calls `useMemo(() => { if (!dirtyKey) return []; return dirtySpecs().map((spec) => ({ file: sp…` (as `diffs`).
- Returns `null` if `open` is missing or false.
- Calls `dirty.filter((s) => !s.deleted && !headingsAreSound(s.outline)).map((s) => s.file)` (as `unsound`).
- Returns `<Ask data-story='spec/index.md, "Story: Edit, then publish"' data-quint="publish" wide op…`.

*Source: [Build.tsx:119–144](../../../../../packages/studio/src/page/Build.tsx#L119-L144)*

### `ReviewDialog({ open, onOpenChange })`

Everything a sign-off records, to read before it does, or that the next check records where the project needs no sign-off (spec/index.md, "Story: Sign off").

*Takes `{ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) …`.*

Returns `null` if `open` is missing or false, computes `review` as `S.snap?.review ?? []`, computes `signOff` as `S.snap?.signOff`, and returns `<Ask data-story='spec/index.md, "Story: Sign off"' data-quint="signOff" wide open={open} …`.

*Source: [Build.tsx:147–163](../../../../../packages/studio/src/page/Build.tsx#L147-L163)*

### `BuildDrawer()`

On-demand right Activity Drawer holding Build, Sync, Check stages, App controls, and live Job logs.

- Calls `useRef<HTMLPreElement>(null)` (as `logRef`).
- Computes `snap` as `S.snap`.
- Computes `job` as `snap ? [snap.jobs.agent, snap.jobs.accept, snap.jobs.build].filter((j): j is JobVie…`.
- Computes `drawer` as `S.drawer`.
- Computes `logLength` as `job?.log.length ?? 0`.
- Calls `useEffect(() => { if (drawer && logRef.current) logRef.current.scrollTop = logRef.curre…`.
- Returns `null` if `drawer` is missing or false.
- Returns `<aside aria-label="Build" className="fixed top-12 right-0 bottom-0 z-30 flex w-90 max-w-[…` if `snap` is missing or false.
- Computes `{ job: running }` as `snap.session`.
- Computes `{ jobs, check, manifest }` as `snap`.
- Calls `failing(check?.results)` (as `blocking`).
- Computes `review` as `snap.review.length`.
- Calls `pipelineSteps()` (as `steps`).
- Computes `copyPrompt` as `() => { navigator.clipboard.writeText(snap.prompt).then(() => toast("Sync prompt co…`.
- Computes `appUrl` as `(snap.session.previewing ? snap.app.url : undefined) ?? S.device?.local ?? S.device…`.
- Computes `elsewhere` as `!snap.session.previewing && appUrl !== undefined`.
- Returns `<aside aria-label="Build" className="fixed top-12 right-0 bottom-0 z-30 flex w-90 max-w-[…`.

*Source: [Build.tsx:166–305](../../../../../packages/studio/src/page/Build.tsx#L166-L305)*

### `paletteItems(_ver)`

*Takes `_ver: number`; returns `PaletteItem[]`.*

- Computes `out` as `[]`.
- **For const spec of S.specs:**
  - If `spec.deleted`, reads `continue;`.
  - Calls `specLabel(spec.file)` (as `label`).
  - Calls `out.push({ id: `spec:${spec.file}`, kind: "Spec", title: spec.outline.title || label, d…`.
  - **For const node of nodesOfOutline(spec.file, spec.outline):**
    - Calls `(node.rule ?? node.story).title.trim()` (as `title`).
    - If `title` is missing or false, reads `continue;`.
    - Calls `out.push({ id: `node:${node.id}`, kind: node.rule ? "Rule" : "Story", title, detail: la…`.
  - Calls `graphOf(spec.file)` (as `graph`).
  - **If** `graph`:
    - **For const n of graph.nodes:**
      - Calls `out.push({ id: `state:${spec.file}:${n.id}`, kind: "State", title: n.label, detail: lab…`.
    - Computes `seenEdges` as `new Set<string>()`.
    - **For const e of graph.edges:**
      - If `seenEdges` already contains `e.name`, reads `continue;`.
      - Calls `seenEdges.add(e.name)`.
      - Calls `out.push({ id: `edge:${spec.file}:${e.id}`, kind: "Transition", title: e.name, detail: …`.
- **For const c of S.components?.components ?? []:**
  - Calls `out.push({ id: `comp:${c.id}`, kind: "Component", title: c.name, detail: c.model?.spec …`.
- **For const proto of S.prototypes?.files ?? []:**
  - Calls `out.push({ id: `proto:${proto.file}`, kind: "Prototype", title: proto.title || proto.fi…`.
- **For const note of S.prototypes?.notes ?? []:**
  - Calls `out.push({ id: `protonote:${note.id}`, kind: "Note", title: note.note, detail: note.fil…`.
- Returns `out`.

*Source: [Build.tsx:309–361](../../../../../packages/studio/src/page/Build.tsx#L309-L361)*

### `CommandPalette()`

⌘K Jump Palette across specs, stories, rules, states, transitions, and components.

- Calls `useState("")` (as `[query, setQuery]`).
- Calls `useState(0)` (as `[cursor, setCursor]`).
- Calls `useId()` (as `listboxId`).
- Calls `studioVersion()` (as `ver`).
- Computes `open` as `S.cmdOpen`.
- Calls `useMemo(() => (open ? paletteItems(ver) : []), [open, ver])` (as `allItems`).
- Returns `null` if `open` is missing or false.
- Calls `query.trim().toLowerCase().split(/\s+/).filter(Boolean)` (as `words`).
- Calls `allItems.filter((item) => words.every((w) => `${item.kind} ${item.title} ${item.detail}…` (as `items`).
- Calls `Math.min(cursor, Math.max(0, items.length - 1))` (as `active`).
- Computes `activeOptionId` as `items[active] ? `${listboxId}-${active}` : undefined`.
- Computes `close` as `() => { setQuery(""); setCursor(0); setCmdOpen(false); }`.
- Computes `pick` as `(item: PaletteItem | undefined) => { if (!item) return; close(); item.run(); }`.
- Returns `<Dialog open={open} onOpenChange={(nextOpen) => { if (!nextOpen) close(); }}> <DialogCont…`.

*Source: [Build.tsx:364–410](../../../../../packages/studio/src/page/Build.tsx#L364-L410)*

### `BuildOverlays({ publishing, setPublishing, di…)`

Lazy-loaded overlay bundle: Activity Drawer, Command Palette, and Publish/Review/Confirm Dialogs.

*Takes `{ publishing, setPublishing, di…: { publishing: boolean; setPublishing: (open: bo…`.*

Computes `dirty` as `discarding ? dirtySpecs() : []`, then returns `<> <BuildDrawer /> <CommandPalette /> <PublishDialog open={publishing} onOpenChange={setP…`.

*Source: [Build.tsx:413–439](../../../../../packages/studio/src/page/Build.tsx#L413-L439)*
