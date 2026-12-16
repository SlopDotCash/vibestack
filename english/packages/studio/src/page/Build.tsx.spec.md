# Module Specification: `Build.tsx`

- **Source:** `packages/studio/src/page/Build.tsx` (TypeScript, rev `e00c7515c677`)
- **Coverage:** 18 explained · 0 partial · 0 opaque (18 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `PaletteItem` | `id: string`, `kind: string`, `title: string`, `detail: string`, `run: () => void` | `Build.tsx:L307` |

## Behaviors

### `elapsed` (function)

- **Inputs:** `job: JobView`, `now: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `s`: Calls `Math.round(((job.finished ?? now) - job.started) / 1000)`.
2. Returns `s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s``.

<details>
<summary>Details & Provenance (`Build.tsx:L17`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/Build.tsx:17-17` (offsets `1188..1370`, hash `8101e7f24547`)

</details>

### `Elapsed` (function)

- **Author intent (jsdoc):** A running job's time, ticking.
- **Inputs:** `{ job }: { job: JobView }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `[now, setNow]`: Calls `useState(() => Date.now())`.
2. Calls `useEffect(() => { if (job.status !== "running") return; const t = setInterval(() => set…`.
3. Returns `<span className="text-xs text-muted-foreground tabular-nums">{elapsed(job, now)}</span>`.

<details>
<summary>Details & Provenance (`Build.tsx:L19-L23`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Build.tsx:19-23` (offsets `1409..1768`, hash `5d5340ca0e08`)

</details>

### `Stage` (function)

- **Inputs:** `{ name, state, mark, label }: { name: string; state: StageState; mark: string…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<div className="relative flex flex-col items-center gap-1.5 text-xs text-muted-foreground…`.

<details>
<summary>Details & Provenance (`Build.tsx:L30-L36`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Build.tsx:30-36` (offsets `2041..2602`, hash `7f5143ce8d21`)

</details>

### `Stages` (function)

- **Author intent (jsdoc):** The stages of the last check, or the one running, as one row of marks.
- **Inputs:** `{ running }: { running: boolean }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<ol aria-label="Stages" className="m-0 flex list-none flex-wrap gap-x-2.5 gap-y-1 p-0 tex…`.

<details>
<summary>Details & Provenance (`Build.tsx:L40-L52`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Build.tsx:40-52` (offsets `2894..3739`, hash `d883b81afebb`)

</details>

### `QrCode` (function)

- **Author intent (jsdoc):** `text` drawn as the QR code `qr` the server made of it, its dark modules dark in either theme.
- **Inputs:** `{ text, qr }: { text: string; qr: QrModules }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<svg role="img" aria-label={`QR code for ${text}`} viewBox={`0 0 ${qr.size} ${qr.size}`} …`.

<details>
<summary>Details & Provenance (`Build.tsx:L55-L61`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Build.tsx:55-61` (offsets `3843..4191`, hash `ec33d8fffeb8`)

</details>

### `Devices` (function)

- **Author intent (jsdoc):** Where a phone, simulator or emulator opens the app: its address on the network, or the commands that serve it there.
- **Inputs:** `{ device }: { device: DeviceView }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `copy` to `(command: string) => { navigator.clipboard.writeText(command).then(() => toast("Com…`.
2. **If** `!device.network && device.commands.length === 0`:
   1. Returns `null`.
3. Returns `<div role="group" aria-label="On a device" className="flex flex-col gap-2"> {device.netwo…`.

<details>
<summary>Details & Provenance (`Build.tsx:L66-L91`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Build.tsx:66-91` (offsets `4465..5875`, hash `4220e1f5e9be`)

</details>

### `diff` (function)

- **Author intent (jsdoc):** Line diff (../markdown.ts, `edits`), with three lines of context around each change.
- **Inputs:** `a: string`, `b: string`
- **Contract (declared/inferred):** Returns `any[]`

**Execution sequence:**
1. Stores as `ops`: Calls `edits(a.split("\n"), b.split("\n"))`.
2. Stores as `near`: Calls `ops.map((_, k) => ops.slice(Math.max(0, k - 3), k + 4).some(({ op }) => op !== " "))`.
3. Returns result of: Calls `ops.flatMap(({ op, item, at }, k) => near[k] ? [<div key={at} className={cn("px-2.5 whi…`.

<details>
<summary>Details & Provenance (`Build.tsx:L94-L99`, status: explained)</summary>

- Raw return type: `any[]`
- Source span: `packages/studio/src/page/Build.tsx:94-99` (offsets `5969..6474`, hash `616dece82bfe`)

</details>

### `Ask` (exported function)

- **Author intent (jsdoc):** A question before acting: what will happen, a way out, and the one action. `wide` for what needs reading.
- **Inputs:** `{ open, onOpenChange, title, ac…: StoryBinding & { open: boolean; onOpenChange: (…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<Dialog open={open} onOpenChange={onOpenChange}> <DialogContent className={cn("max-h-[86v…`.

<details>
<summary>Details & Provenance (`Build.tsx:L102-L116`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Build.tsx:102-116` (offsets `6589..7660`, hash `052ec1557459`)

</details>

### `PublishDialog` (exported function)

- **Author intent (jsdoc):** What publishing writes: each changed spec's diff. Refused while a spec has a heading that is empty or not unique.
- **Inputs:** `{ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) …`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `dirty` to `open ? dirtySpecs() : []`.
2. Sets `dirtyKey` to `open ? dirty.map((s) => `${s.file}\0${s.deleted}\0${s.orig ?? ""}\0${publishedText(…`.
3. Stores as `diffs`: Calls `useMemo(() => { if (!dirtyKey) return []; return dirtySpecs().map((spec) => ({ file: sp…`.
4. **If** `!open`:
   1. Returns `null`.
5. Stores as `unsound`: Calls `dirty.filter((s) => !s.deleted && !headingsAreSound(s.outline)).map((s) => s.file)`.
6. Returns `<Ask data-story='spec/index.md, "Story: Edit, then publish"' data-quint="publish" wide op…`.

<details>
<summary>Details & Provenance (`Build.tsx:L119-L144`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Build.tsx:119-144` (offsets `7783..9396`, hash `114caccbe321`)

</details>

### `ReviewDialog` (exported function)

- **Author intent (jsdoc):** Everything a sign-off records, to read before it does, or that the next check records where the project needs no sign-off (spec/index.md, "Story: Sign off").
- **Inputs:** `{ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) …`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `!open`:
   1. Returns `null`.
2. Sets `review` to `S.snap?.review ?? []`.
3. Sets `signOff` to `S.snap?.signOff`.
4. Returns `<Ask data-story='spec/index.md, "Story: Sign off"' data-quint="signOff" wide open={open} …`.

<details>
<summary>Details & Provenance (`Build.tsx:L147-L163`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Build.tsx:147-163` (offsets `9563..10565`, hash `f4d4fb59b2d3`)

</details>

### `BuildDrawer` (exported function)

- **Author intent (jsdoc):** On-demand right Activity Drawer holding Build, Sync, Check stages, App controls, and live Job logs.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `logRef`: Calls `useRef<HTMLPreElement>(null)`.
2. Sets `snap` to `S.snap`.
3. Sets `job` to `snap ? [snap.jobs.agent, snap.jobs.accept, snap.jobs.build].filter((j): j is JobVie…`.
4. Sets `drawer` to `S.drawer`.
5. Sets `logLength` to `job?.log.length ?? 0`.
6. Calls `useEffect(() => { if (drawer && logRef.current) logRef.current.scrollTop = logRef.curre…`.
7. **If** `!drawer`:
   1. Returns `null`.
8. **If** `!snap`:
   1. Returns `<aside aria-label="Build" className="fixed top-12 right-0 bottom-0 z-30 flex w-90 max-w-[…`.
9. Sets `{ job: running }` to `snap.session`.
10. Sets `{ jobs, check, manifest }` to `snap`.
11. Stores as `blocking`: Calls `failing(check?.results)`.
12. Sets `review` to `snap.review.length`.
13. Stores as `steps`: Calls `pipelineSteps()`.
14. Sets `copyPrompt` to `() => { navigator.clipboard.writeText(snap.prompt).then(() => toast("Sync prompt co…`.
15. Sets `appUrl` to `(snap.session.previewing ? snap.app.url : undefined) ?? S.device?.local ?? S.device…`.
16. Sets `elsewhere` to `!snap.session.previewing && appUrl !== undefined`.
17. Returns `<aside aria-label="Build" className="fixed top-12 right-0 bottom-0 z-30 flex w-90 max-w-[…`.

<details>
<summary>Details & Provenance (`Build.tsx:L166-L305`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Build.tsx:166-305` (offsets `10674..20455`, hash `ce1fec9dc4d4`)

</details>

### `paletteItems` (function)

- **Inputs:** `_ver: number`
- **Contract (declared/inferred):** Returns `PaletteItem[]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. **Loops (for-of)** over `const spec of S.specs`:
   1. **If** `spec.deleted`:
      1. **[Opaque expression]** `continue;` (`Build.tsx:L312`).
   2. Stores as `label`: Calls `specLabel(spec.file)`.
   3. Calls `out.push({ id: `spec:${spec.file}`, kind: "Spec", title: spec.outline.title || label, d…`.
   4. **Loops (for-of)** over `const node of nodesOfOutline(spec.file, spec.outline)`:
      1. Stores as `title`: Calls `(node.rule ?? node.story).title.trim()`.
      2. **If** `!title`:
         1. **[Opaque expression]** `continue;` (`Build.tsx:L317`).
      3. Calls `out.push({ id: `node:${node.id}`, kind: node.rule ? "Rule" : "Story", title, detail: la…`.
   5. Stores as `graph`: Calls `graphOf(spec.file)`.
   6. **If** `graph`:
      1. **Loops (for-of)** over `const n of graph.nodes`:
         1. Calls `out.push({ id: `state:${spec.file}:${n.id}`, kind: "State", title: n.label, detail: lab…`.
      2. Sets `seenEdges` to `new Set<string>()`.
      3. **Loops (for-of)** over `const e of graph.edges`:
         1. **If** `seenEdges.has(e.name)`:
            1. **[Opaque expression]** `continue;` (`Build.tsx:L333`).
         2. Calls `seenEdges.add(e.name)`.
         3. Calls `out.push({ id: `edge:${spec.file}:${e.id}`, kind: "Transition", title: e.name, detail: …`.
3. **Loops (for-of)** over `const c of S.components?.components ?? []`:
   1. Calls `out.push({ id: `comp:${c.id}`, kind: "Component", title: c.name, detail: c.model?.spec …`.
4. **Loops (for-of)** over `const proto of S.prototypes?.files ?? []`:
   1. Calls `out.push({ id: `proto:${proto.file}`, kind: "Prototype", title: proto.title || proto.fi…`.
5. **Loops (for-of)** over `const note of S.prototypes?.notes ?? []`:
   1. Calls `out.push({ id: `protonote:${note.id}`, kind: "Note", title: note.note, detail: note.fil…`.
6. Returns `out`.

<details>
<summary>Details & Provenance (`Build.tsx:L309-L361`, status: explained)</summary>

- Raw return type: `PaletteItem[]`
- Source span: `packages/studio/src/page/Build.tsx:309-361` (offsets `20557..22533`, hash `bf6cfaa9fbe2`)

</details>

### `CommandPalette` (exported function)

- **Author intent (jsdoc):** ⌘K Jump Palette across specs, stories, rules, states, transitions, and components.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `[query, setQuery]`: Calls `useState("")`.
2. Stores as `[cursor, setCursor]`: Calls `useState(0)`.
3. Stores as `listboxId`: Calls `useId()`.
4. Stores as `ver`: Calls `studioVersion()`.
5. Sets `open` to `S.cmdOpen`.
6. Stores as `allItems`: Calls `useMemo(() => (open ? paletteItems(ver) : []), [open, ver])`.
7. **If** `!open`:
   1. Returns `null`.
8. Stores as `words`: Calls `query.trim().toLowerCase().split(/\s+/).filter(Boolean)`.
9. Stores as `items`: Calls `allItems.filter((item) => words.every((w) => `${item.kind} ${item.title} ${item.detail}…`.
10. Stores as `active`: Calls `Math.min(cursor, Math.max(0, items.length - 1))`.
11. Sets `activeOptionId` to `items[active] ? `${listboxId}-${active}` : undefined`.
12. Sets `close` to `() => { setQuery(""); setCursor(0); setCmdOpen(false); }`.
13. Sets `pick` to `(item: PaletteItem | undefined) => { if (!item) return; close(); item.run(); }`.
14. Returns `<Dialog open={open} onOpenChange={(nextOpen) => { if (!nextOpen) close(); }}> <DialogCont…`.

<details>
<summary>Details & Provenance (`Build.tsx:L364-L410`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Build.tsx:364-410` (offsets `22625..25806`, hash `587c7e8632cf`)

</details>

### `BuildOverlays` (exported function)

- **Author intent (jsdoc):** Lazy-loaded overlay bundle: Activity Drawer, Command Palette, and Publish/Review/Confirm Dialogs.
- **Inputs:** `{ publishing, setPublishing, di…: { publishing: boolean; setPublishing: (open: bo…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `dirty` to `discarding ? dirtySpecs() : []`.
2. Returns `<> <BuildDrawer /> <CommandPalette /> <PublishDialog open={publishing} onOpenChange={setP…`.

<details>
<summary>Details & Provenance (`Build.tsx:L413-L439`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Build.tsx:413-439` (offsets `25913..27011`, hash `30fb9d6ed57f`)

</details>
