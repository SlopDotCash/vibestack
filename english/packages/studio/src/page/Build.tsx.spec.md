# Build.tsx

*Source: [packages/studio/src/page/Build.tsx](../../../../../packages/studio/src/page/Build.tsx) · TypeScript · rev `e00c7515c677`*

## Types & Contracts

- **`PaletteItem`** *(interface)* — `id: string`, `kind: string`, `title: string`, `detail: string`, `run: () => void` · [Build.tsx:307](../../../../../packages/studio/src/page/Build.tsx#L307)

## Behavior

### `elapsed(job, now)`

*Takes `job` (`JobView`) and `now` (`number`); returns `string`.*

Calls `Math.round(((job.finished ?? now) - job.started) / 1000)` (as `s`), then returns `s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s``.

*Source: [Build.tsx:17](../../../../../packages/studio/src/page/Build.tsx#L17)*

### `Elapsed(job)`

A running job's time, ticking.

*Accepts props `job` (`JobView`).*

Tracks UI state `now` (initially `() => Date.now()`), calls `useEffect(() => { if (job.status !== "running") return; const t = setInterval(() => set…`, and renders a `<span>` view.

*Source: [Build.tsx:19–23](../../../../../packages/studio/src/page/Build.tsx#L19-L23)*

### `Stage(name, state, mark, label)`

*Accepts props `name` (`string`), `state` (`StageState`), `mark` (`string | number`), and `label` (`string`).*

Renders a `<div>` view, composed of `<Spinner>`.

*Source: [Build.tsx:30–36](../../../../../packages/studio/src/page/Build.tsx#L30-L36)*

### `Stages(running)`

The stages of the last check, or the one running, as one row of marks.

*Accepts props `running` (`boolean`).*

Renders a "Stages" `<ol>` view, composed of `<Spinner>`, iterating over `stagesOf(S.snap?.check?.results ?? [], …`.

*Source: [Build.tsx:40–52](../../../../../packages/studio/src/page/Build.tsx#L40-L52)*

### `QrCode(text, qr)`

`text` drawn as the QR code `qr` the server made of it, its dark modules dark in either theme.

*Accepts props `text` (`string`) and `qr` (`QrModules`).*

Renders a `<svg>` view.

*Source: [Build.tsx:55–61](../../../../../packages/studio/src/page/Build.tsx#L55-L61)*

### `Devices(device)`

Where a phone, simulator or emulator opens the app: its address on the network, or the commands that serve it there.

*Accepts props `device` (`DeviceView`).*

Sets `copy` to `(command: string) => { navigator.clipboard.writeText(command).then(() => toast("Com…`, returns `null` if `device.network` is missing or false and `device.commands` is empty, and renders a "On a device" `<div>` view, composed of `<QrCode>`, `<IconButton>`, iterating over `device.network.urls` and `device.commands`.

*Source: [Build.tsx:66–91](../../../../../packages/studio/src/page/Build.tsx#L66-L91)*

### `diff(a, b)`

Line diff (../markdown.ts, `edits`), with three lines of context around each change.

*Takes `a` (`string`) and `b` (`string`); returns `any[]`.*

Calls `edits(a.split("\n"), b.split("\n"))` (as `ops`), calls `ops.map((_, k) => ops.slice(Math.max(0, k - 3), k + 4).some(({ op }) => op !== " "))` (as `near`), and returns the result of `ops.flatMap(({ op, item, at }, k) => near[k] ? [<div key={at} className={cn("px-2.5 whi…`.

*Source: [Build.tsx:94–99](../../../../../packages/studio/src/page/Build.tsx#L94-L99)*

### `Ask(open, onOpenChange, title, action, disabled?, wide?, onConfirm, children, binding)`

A question before acting: what will happen, a way out, and the one action. `wide` for what needs reading.

*Accepts props `open`, `onOpenChange`, `title`, `action`, optional `disabled`, optional `wide`, `onConfirm`, `children`, and `binding`.*

Renders a `<Dialog>` component, composed of `<DialogContent>`, `<DialogTitle>`, `<DialogClose>`, `<Button>`.

*Source: [Build.tsx:102–116](../../../../../packages/studio/src/page/Build.tsx#L102-L116)*

### `PublishDialog(open, onOpenChange)`

What publishing writes: each changed spec's diff. Refused while a spec has a heading that is empty or not unique.

*Accepts props `open` (`boolean`) and `onOpenChange` (`(open: boolean) => void`).*

- Sets `dirty` to `dirtySpecs()` when `open`, otherwise `[]`.
- Sets `dirtyKey` to `open ? dirty.map((s) => `${s.file}\0${s.deleted}\0${s.orig ?? ""}\0${publishedText(…`.
- Calls `useMemo(() => { if (!dirtyKey) return []; return dirtySpecs().map((spec) => ({ file: sp…` (as `diffs`).
- Returns `null` if `open` is missing or false.
- Calls `dirty.filter((s) => !s.deleted && !headingsAreSound(s.outline)).map((s) => s.file)` (as `unsound`).
- Renders a `<Ask>` component, composed of `<Alert>`, iterating over `diffs`.

*Source: [Build.tsx:119–144](../../../../../packages/studio/src/page/Build.tsx#L119-L144)*

### `ReviewDialog(open, onOpenChange)`

Everything a sign-off records, to read before it does, or that the next check records where the project needs no sign-off (spec/index.md, "Story: Sign off").

*Accepts props `open` (`boolean`) and `onOpenChange` (`(open: boolean) => void`).*

Returns `null` if `open` is missing or false, sets `review` to `S.snap?.review ?? []`, sets `signOff` to `S.snap?.signOff`, and renders a `<Ask>` component, composed of `<Markdown>`, `<Quint>`, iterating over `review`.

*Source: [Build.tsx:147–163](../../../../../packages/studio/src/page/Build.tsx#L147-L163)*

### `BuildDrawer()`

On-demand right Activity Drawer holding Build, Sync, Check stages, App controls, and live Job logs.

- Calls `useRef<HTMLPreElement>(null)` (as `logRef`).
- Sets `snap` to `S.snap`.
- Sets `job` to `snap ? [snap.jobs.agent, snap.jobs.accept, snap.jobs.build].filter((j): j is JobVie…`.
- Sets `drawer` to `S.drawer`.
- Sets `logLength` to `job?.log.length ?? 0`.
- Calls `useEffect(() => { if (drawer && logRef.current) logRef.current.scrollTop = logRef.curre…`.
- Returns `null` if `drawer` is missing or false.
- If `snap` is missing or false, renders a "Build" `<aside>` view, composed of `<Skeleton>`.
- Sets `{ job: running }` to `snap.session`.
- Sets `{ jobs, check, manifest }` to `snap`.
- Calls `failing(check?.results)` (as `blocking`).
- Sets `review` to `snap.review.length`.
- Calls `pipelineSteps()` (as `steps`).
- Sets `copyPrompt` to `() => { navigator.clipboard.writeText(snap.prompt).then(() => toast("Sync prompt co…`.
- Sets `appUrl` to `(snap.session.previewing ? snap.app.url : undefined) ?? S.device?.local ?? S.device…`.
- Sets `elsewhere` to `!snap.session.previewing && appUrl !== undefined`.
- Renders a "Build" `<aside>` view, composed of `<IconButton>`, `<Stage>`, `<Button>`, `<Icon>`, `<Tooltip>`, `<Dot>`, iterating over `steps`, `manifest.changes`, `snap.agents`, and `blocking`.

*Source: [Build.tsx:166–305](../../../../../packages/studio/src/page/Build.tsx#L166-L305)*

### `paletteItems(_ver)`

*Takes `_ver` (`number`); returns `PaletteItem[]`.*

- Sets `out` to `[]`.
- **For each `spec` in `S.specs`:**
  - If `spec.deleted`, skips to the next iteration.
  - Calls `specLabel(spec.file)` (as `label`).
  - Appends `{ id: `spec:${spec.file}`, kind: "Spec", title: spec.outlin…` to `out`.
  - **For each `node` in `nodesOfOutline(spec.file, spec.outline)`:**
    - Calls `(node.rule ?? node.story).title.trim()` (as `title`).
    - If `title` is missing or false, skips to the next iteration.
    - Appends `{ id: `node:${node.id}`, kind: node.rule ? "Rule" : "Story"…` to `out`.
  - Calls `graphOf(spec.file)` (as `graph`).
  - **If** `graph`:
    - **For each `n` in `graph.nodes`:**
      - Appends `{ id: `state:${spec.file}:${n.id}`, kind: "State", title: n…` to `out`.
    - Sets `seenEdges` to `new Set<string>()`.
    - **For each `e` in `graph.edges`:**
      - If `seenEdges` already contains `e.name`, skips to the next iteration.
      - Calls `seenEdges.add(e.name)`.
      - Appends `{ id: `edge:${spec.file}:${e.id}`, kind: "Transition", titl…` to `out`.
- **For each `c` in `S.components?.components ?? []`:**
  - Appends `{ id: `comp:${c.id}`, kind: "Component", title: c.name, det…` to `out`.
- **For each `proto` in `S.prototypes?.files ?? []`:**
  - Appends `{ id: `proto:${proto.file}`, kind: "Prototype", title: prot…` to `out`.
- **For each `note` in `S.prototypes?.notes ?? []`:**
  - Appends `{ id: `protonote:${note.id}`, kind: "Note", title: note.not…` to `out`.
- Returns `out`.

*Source: [Build.tsx:309–361](../../../../../packages/studio/src/page/Build.tsx#L309-L361)*

### `CommandPalette()`

⌘K Jump Palette across specs, stories, rules, states, transitions, and components.

- Tracks UI state `query` (initially `""`).
- Tracks UI state `cursor` (initially `0`).
- Calls `useId()` (as `listboxId`).
- Calls `studioVersion()` (as `ver`).
- Sets `open` to `S.cmdOpen`.
- Calls `useMemo(() => (open ? paletteItems(ver) : []), [open, ver])` (as `allItems`).
- Returns `null` if `open` is missing or false.
- Calls `query.trim().toLowerCase().split(/\s+/).filter(Boolean)` (as `words`).
- Calls `allItems.filter((item) => words.every((w) => `${item.kind} ${item.title} ${item.detail}…` (as `items`).
- Calls `Math.min(cursor, Math.max(0, items.length - 1))` (as `active`).
- Sets `activeOptionId` to ``${listboxId}-${active}`` when `items[active]`, otherwise `undefined`.
- Sets `close` to `() => { setQuery(""); setCursor(0); setCmdOpen(false); }`.
- Sets `pick` to `(item: PaletteItem | undefined) => { if (!item) return; close(); item.run(); }`.
- Renders a `<Dialog>` component, composed of `<DialogContent>`, `<DialogTitle>`, `<Icon>`, `<Input>`.

*Source: [Build.tsx:364–410](../../../../../packages/studio/src/page/Build.tsx#L364-L410)*

### `BuildOverlays(publishing, setPublishing, discarding, setDiscarding)`

Lazy-loaded overlay bundle: Activity Drawer, Command Palette, and Publish/Review/Confirm Dialogs.

*Accepts props `publishing` (`boolean`), `setPublishing` (`(open: boolean) => void`), `discarding` (`boolean`), and `setDiscarding` (`(open: boolean) => void`).*

Sets `dirty` to `dirtySpecs()` when `discarding`, otherwise `[]`, then renders a UI fragment, composed of `<BuildDrawer>`, `<CommandPalette>`, `<PublishDialog>`, `<ReviewDialog>`, `<Ask>`.

*Source: [Build.tsx:413–439](../../../../../packages/studio/src/page/Build.tsx#L413-L439)*
