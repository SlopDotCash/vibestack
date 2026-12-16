# Build.tsx

*Source: [packages/studio/src/page/Build.tsx](../../../../../packages/studio/src/page/Build.tsx) · TypeScript · rev `e00c7515c677`*

## Types & Contracts

- **`PaletteItem`** *(interface)* — `id: string`, `kind: string`, `title: string`, `detail: string`, `run: () => void` · [Build.tsx:307](../../../../../packages/studio/src/page/Build.tsx#L307)

## Behavior

### `elapsed(job, now)`

*Takes `job` (`JobView`) and `now` (`number`); returns `string`.*

Calls `Math.round(((job.finished ?? now) - job.started) / 1000)`, then returns whether the s is below `60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s``.

*Source: [Build.tsx:17](../../../../../packages/studio/src/page/Build.tsx#L17)*

### `Elapsed(job)`

A running job's time, ticking.

*Accepts props `job` (`JobView`).*

Tracks UI state `now` (initially `() => Date.now()`), calls `useEffect(() => { if (job.status !== "running") return; const t = setInterval(() => set…`, and renders a layout.

*Source: [Build.tsx:19–23](../../../../../packages/studio/src/page/Build.tsx#L19-L23)*

### `Stage(name, state, mark, label)`

*Accepts props `name` (`string`), `state` (`StageState`), `mark` (`string | number`), and `label` (`string`).*

Renders a layout, composed of `Spinner`.

*Source: [Build.tsx:30–36](../../../../../packages/studio/src/page/Build.tsx#L30-L36)*

### `Stages(running)`

The stages of the last check, or the one running, as one row of marks.

*Accepts props `running` (`boolean`).*

Renders a "Stages" layout, composed of `Spinner`, iterating over `stagesOf(S.snap?.check?.results ?? [], …`.

*Source: [Build.tsx:40–52](../../../../../packages/studio/src/page/Build.tsx#L40-L52)*

### `QrCode(text, qr)`

`text` drawn as the QR code `qr` the server made of it, its dark modules dark in either theme.

*Accepts props `text` (`string`) and `qr` (`QrModules`).*

Renders a layout.

*Source: [Build.tsx:55–61](../../../../../packages/studio/src/page/Build.tsx#L55-L61)*

### `Devices(device)`

Where a phone, simulator or emulator opens the app: its address on the network, or the commands that serve it there.

*Accepts props `device` (`DeviceView`).*

Sets the copy to `(command: string) => { navigator.clipboard.writeText(command).then(() => toast("Com…`, returns nothing (`null`) if the device's network is missing and the device's commands is empty, and renders a "On a device" layout, composed of `QrCode`, `IconButton`, iterating over `device.network.urls` and `device.commands`.

*Source: [Build.tsx:66–91](../../../../../packages/studio/src/page/Build.tsx#L66-L91)*

### `diff(a, b)`

Line diff (../markdown.ts, `edits`), with three lines of context around each change.

*Takes `a` (`string`) and `b` (`string`); returns `any[]`.*

Calls `edits(a.split("\n"), b.split("\n"))`, calls `ops.map((_, k) => ops.slice(Math.max(0, k - 3), k + 4).some(({ op }) => op !== " "))`, and delegates to `ops.flatMap(({ op, item, at }, k) => near[k] ? [<div key={at} className={cn("px-2.5 whi…`.

*Source: [Build.tsx:94–99](../../../../../packages/studio/src/page/Build.tsx#L94-L99)*

### `Ask(open, onOpenChange, title, action, disabled?, wide?, onConfirm, children, binding)`

A question before acting: what will happen, a way out, and the one action. `wide` for what needs reading.

*Accepts props `open`, `onOpenChange`, `title`, `action`, optional `disabled`, optional `wide`, `onConfirm`, `children`, and `binding`.*

Renders a `Dialog` component, composed of `DialogContent`, `DialogTitle`, `DialogClose`, `Button`.

*Source: [Build.tsx:102–116](../../../../../packages/studio/src/page/Build.tsx#L102-L116)*

### `PublishDialog(open, onOpenChange)`

What publishing writes: each changed spec's diff. Refused while a spec has a heading that is empty or not unique.

*Accepts props `open` (`boolean`) and `onOpenChange` (`(open: boolean) => void`).*

- Sets the dirty to `dirtySpecs()` when the open exists, otherwise an empty list.
- Sets the dirty key to `open ? dirty.map((s) => `${s.file}\0${s.deleted}\0${s.orig ?? ""}\0${publishedText(…`.
- Calls `useMemo(() => { if (!dirtyKey) return []; return dirtySpecs().map((spec) => ({ file: sp…`.
- Returns nothing (`null`) if the open is missing.
- Calls `dirty.filter((s) => !s.deleted && !headingsAreSound(s.outline)).map((s) => s.file)`.
- Renders a `Ask` component, composed of `Alert`, iterating over `diffs`.

*Source: [Build.tsx:119–144](../../../../../packages/studio/src/page/Build.tsx#L119-L144)*

### `ReviewDialog(open, onOpenChange)`

Everything a sign-off records, to read before it does, or that the next check records where the project needs no sign-off (spec/index.md, "Story: Sign off").

*Accepts props `open` (`boolean`) and `onOpenChange` (`(open: boolean) => void`).*

Returns nothing (`null`) if the open is missing, sets the review to `S.snap?.review ?? []`, sets the sign off to `S.snap?.signOff`, and renders a `Ask` component, composed of `Markdown`, `Quint`, iterating over `review`.

*Source: [Build.tsx:147–163](../../../../../packages/studio/src/page/Build.tsx#L147-L163)*

### `BuildDrawer()`

On-demand right Activity Drawer holding Build, Sync, Check stages, App controls, and live Job logs.

- Calls `useRef<HTMLPreElement>(null)`.
- Sets the snap to the s' snap.
- Sets the job to `snap ? [snap.jobs.agent, snap.jobs.accept, snap.jobs.build].filter((j): j is JobVie…`.
- Sets the drawer to the s' drawer.
- Sets the log length to `job?.log.length ?? 0`.
- Calls `useEffect(() => { if (drawer && logRef.current) logRef.current.scrollTop = logRef.curre…`.
- Returns nothing (`null`) if the drawer is missing.
- If the snap is missing, renders a "Build" layout, composed of `Skeleton`.
- Sets `{ job: running }` to the snap's session.
- Sets `{ jobs, check, manifest }` to the snap.
- Calls `failing(check?.results)`.
- Sets the review to the snap's review length.
- Calls `pipelineSteps()`.
- Sets the copy prompt to `() => { navigator.clipboard.writeText(snap.prompt).then(() => toast("Sync prompt co…`.
- Sets the app URL to `(snap.session.previewing ? snap.app.url : undefined) ?? S.device?.local ?? S.device…`.
- Sets the elsewhere to whether the snap's session previewing is missing and the app URL is present.
- Renders a "Build" layout, composed of `IconButton`, `Stage`, `Button`, `Icon`, `Tooltip`, `Dot`, iterating over `steps`, `manifest.changes`, `snap.agents`, and `blocking`.

*Source: [Build.tsx:166–305](../../../../../packages/studio/src/page/Build.tsx#L166-L305)*

### `paletteItems(_ver)`

*Takes `_ver` (`number`); returns `PaletteItem[]`.*

- Sets the out to an empty list.
- Walks through each spec in the s' specs:
  - When `!(spec.deleted)`:
    - Calls `specLabel(spec.file)`.
    - Appends `{ id: `spec:${spec.file}`, kind: "Spec", title: spec.outlin…` to the out.
    - Walks through each node in `nodesOfOutline(spec.file, spec.outline)`:
      - Calls `(node.rule ?? node.story).title.trim()`.
      - If the title exists, appends `{ id: `node:${node.id}`, kind: node.rule ? "Rule" : "Story"…` to the out.
    - Calls `graphOf(spec.file)`.
    - When the graph exists:
      - Walks through each n in the graph's nodes:
        - Appends `{ id: `state:${spec.file}:${n.id}`, kind: "State", title: n…` to the out.
      - Sets the seen edges to whether `new Set<string>()`.
      - Walks through each e in the graph's edges:
        - When `!(seenEdges.has(e.name))`:
          - Adds its name to the seen edges.
          - Appends `{ id: `edge:${spec.file}:${e.id}`, kind: "Transition", titl…` to the out.
- Walks through each c in `S.components?.components ?? []`:
  - Appends `{ id: `comp:${c.id}`, kind: "Component", title: c.name, det…` to the out.
- Walks through each prototype in `S.prototypes?.files ?? []`:
  - Appends `{ id: `proto:${proto.file}`, kind: "Prototype", title: prot…` to the out.
- Walks through each note in `S.prototypes?.notes ?? []`:
  - Appends `{ id: `protonote:${note.id}`, kind: "Note", title: note.not…` to the out.
- Returns the out.

*Source: [Build.tsx:309–361](../../../../../packages/studio/src/page/Build.tsx#L309-L361)*

### `CommandPalette()`

⌘K Jump Palette across specs, stories, rules, states, transitions, and components.

- Tracks UI state `query` (initially `""`).
- Tracks UI state `cursor` (initially `0`).
- Calls `useId()`.
- Calls `studioVersion()`.
- Sets the open to the s' cmd open.
- Calls `useMemo(() => (open ? paletteItems(ver) : []), [open, ver])`.
- Returns nothing (`null`) if the open is missing.
- Calls `query.trim().toLowerCase().split(/\s+/).filter(Boolean)`.
- Calls `allItems.filter((item) => words.every((w) => `${item.kind} ${item.title} ${item.detail}…`.
- Calls `Math.min(cursor, Math.max(0, items.length - 1))`.
- Sets the active option ID to ``${listboxId}-${active}`` when `items[active]`, otherwise nothing (`undefined`).
- Sets the close to `() => { setQuery(""); setCursor(0); setCmdOpen(false); }`.
- Sets the pick to `(item: PaletteItem | undefined) => { if (!item) return; close(); item.run(); }`.
- Renders a `Dialog` component, composed of `DialogContent`, `DialogTitle`, `Icon`, `Input`.

*Source: [Build.tsx:364–410](../../../../../packages/studio/src/page/Build.tsx#L364-L410)*

### `BuildOverlays(publishing, setPublishing, discarding, setDiscarding)`

Lazy-loaded overlay bundle: Activity Drawer, Command Palette, and Publish/Review/Confirm Dialogs.

*Accepts props `publishing` (`boolean`), `setPublishing` (`(open: boolean) => void`), `discarding` (`boolean`), and `setDiscarding` (`(open: boolean) => void`).*

Sets the dirty to `dirtySpecs()` when the discarding exists, otherwise an empty list, then renders a UI section, composed of `BuildDrawer`, `CommandPalette`, `PublishDialog`, `ReviewDialog`, `Ask`.

*Source: [Build.tsx:413–439](../../../../../packages/studio/src/page/Build.tsx#L413-L439)*
