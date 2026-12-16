# studio.ts

*Source: [packages/studio/src/page/studio.ts](../../../../../packages/studio/src/page/studio.ts) · TypeScript · rev `25afcacb5b06`*

## Types & Contracts

- **`Working`** *(interface)* — One spec as this page holds it: the outline being edited, and what it was when loaded (`base` is its hash on disk). (`file: string`, `base: string | null`, `orig: string | null`, `was: Outline`, `outline: Outline`, `deleted: boolean`) · [studio.ts:28](../../../../../packages/studio/src/page/studio.ts#L28)
- **`StudioView`** *(type)* — (typeof STUDIO_VIEWS)[number] · [studio.ts:32](../../../../../packages/studio/src/page/studio.ts#L32)
- **`ProtoPickDraft`** *(interface)* — readonly `file: string`, readonly `xy: PctPoint`, readonly `sel?: string`, readonly `txt?: string`, readonly `at?: PctPoint`, readonly `vp?: PrototypeViewport` · [studio.ts:34–41](../../../../../packages/studio/src/page/studio.ts#L34-L41)
- **`EditableItem`** *(interface)* — `key: number` · [studio.ts:51](../../../../../packages/studio/src/page/studio.ts#L51)
- **`DragItem`** *(interface)* — What is being dragged, for drop targets across Spec and Rail. (`uid: string`, `kind: "story" | "rule"`) · [studio.ts:119](../../../../../packages/studio/src/page/studio.ts#L119)
- **`PreviewHostInfo`** *(interface)* — `url: string | null`, `mode: "embedded" | "storybook" | "none"`, `error?: string` · [studio.ts:699](../../../../../packages/studio/src/page/studio.ts#L699)
- **`StageMark`** *(type)* — "passed" | "failed" | "skipped" | "running" | "" · [studio.ts:853](../../../../../packages/studio/src/page/studio.ts#L853)
- **`StageState`** *(type)* — "idle" | "todo" | "active" | "running" | "ok" | "bad" · [studio.ts:1137](../../../../../packages/studio/src/page/studio.ts#L1137)
- **`PipelineStep`** *(interface)* — `name: string`, `state: StageState`, `count: number`, `label: string` · [studio.ts:1138](../../../../../packages/studio/src/page/studio.ts#L1138)

## Behavior

### `ui(file, id)`

A story or rule on the page: `<file>#<number>`, or `<file>#head` for the title.

*Takes `file` (`string`) and `id` (`number | "head"`); returns `string`.*

Returns ``${file}#${id}``.

*Source: [studio.ts:30](../../../../../packages/studio/src/page/studio.ts#L30)*

### `STUDIO_VIEWS`

*Returns `readonly ["specs", "states", "components", "split", "prototypes"]`.*

Sets `STUDIO_VIEWS` to `["specs", "states", "components", "split", "prototypes"]`.

*Source: [studio.ts:31](../../../../../packages/studio/src/page/studio.ts#L31)*

### `startupView()`

*Returns `"specs" | "states" | "components" | "split" | "prototypes"`.*

Calls `startupParams.get("view")` (as `raw`), returns `raw` if `raw` and `(STUDIO_VIEWS as readonly string[]).includes(raw)`, and returns `startupProto ? "prototypes" : "specs"`.

*Source: [studio.ts:45–49](../../../../../packages/studio/src/page/studio.ts#L45-L49)*

### `makeEditableItem(quint, text)`

*Takes `quint` (`boolean`) and `text` (`string`); returns `EditableItem`.*

Returns `{ quint, text, key: ++nextItemKey }`.

*Source: [studio.ts:53](../../../../../packages/studio/src/page/studio.ts#L53)*

### `cssEscape(value)`

*Takes `value` (`string`); returns `string`.*

Returns `typeof CSS !== "undefined" && typeof CSS.escape === "function" ? CSS.escape(value) : valu…`.

*Source: [studio.ts:55–59](../../../../../packages/studio/src/page/studio.ts#L55-L59)*

### `S`

*Returns `{ projects: { id: string; name: string; }[]; project: string; snap: Snapshot | undefined; offline: boolean; specs: Working[]; sel: string; open: Set<string>; collapsedRules: Set<s…`.*

Sets `S` to `{ projects: [] as { id: string; name: string }[], project: startupParams.get("proje…`.

*Source: [studio.ts:61–107](../../../../../packages/studio/src/page/studio.ts#L61-L107)*

### `studioVersion()`

Current render revision of the studio store, incremented on each `redraw()`.

*Returns `number`.*

Returns `version`.

*Source: [studio.ts:115](../../../../../packages/studio/src/page/studio.ts#L115)*

### `structureVersion()`

Structural revision of specs & stories (add/remove/move/retitle/merge/undo), excluding rule-body typing and job ticks.

*Returns `number`.*

Returns `structureVer`.

*Source: [studio.ts:117](../../../../../packages/studio/src/page/studio.ts#L117)*

### `dragging`

*Returns `DragItem | null`.*

Sets `dragging` to `null`.

*Source: [studio.ts:120](../../../../../packages/studio/src/page/studio.ts#L120)*

### `setDragging(next)`

*Takes `next` (`DragItem | null`).*

Updates `dragging = next`.

*Source: [studio.ts:121](../../../../../packages/studio/src/page/studio.ts#L121)*

### `syncDirtyState()`

- Returns if `S.snap` is missing or false or `S.publishing` or `S.offline`.
- Sets `dirty` to `dirtySpecs().length > 0`.
- Returns if `dirty` is `lastReportedDirty`.
- Updates `lastReportedDirty = dirty`.
- Calls `api("dirty", { unpublished: dirty }).then((res) => { if (S.snap && res?.session) S.snap…`.

*Source: [studio.ts:123–133](../../../../../packages/studio/src/page/studio.ts#L123-L133)*

### `redraw()`

Redraw every component that reads the page's state.

Increments `version`, calls `syncDirtyState()`, calls `syncProtoBridge()`, and calls `listeners.forEach((l) => l())`.

*Source: [studio.ts:136](../../../../../packages/studio/src/page/studio.ts#L136)*

### `subscribe(l)`

*Takes `l` (`() => void`); returns `() => boolean`.*

Calls `listeners.add(l)`, then returns `() => listeners.delete(l)`.

*Source: [studio.ts:137](../../../../../packages/studio/src/page/studio.ts#L137)*

### `useStudio()`

The page's state, redrawn whenever it changes.

*Returns `{ projects: { id: string; name: string; }[]; project: string; snap: Snapshot | undefined; offline: boolean; specs: Working[]; sel: string; open: Set<string>; collapsedRules: Set<s…`.*

Calls `useSyncExternalStore(subscribe, () => version)`, then returns `S`.

*Source: [studio.ts:139–142](../../../../../packages/studio/src/page/studio.ts#L139-L142)*

### `useStudioSelector(selector, equals?)`

Subscribe to a derived slice of `S`, re-rendering only when `equals(prev, next)` is false.

*Takes `selector` (`() => T`) and optional `equals` (`(a: T, b: T) => boolean`); returns `T`.*

Calls `useRef<{ has: boolean; value: T }>({ has: false, value: undefined as T })` (as `ref`), then returns the result of `useSyncExternalStore(subscribe, () => { const next = selector(); if (ref.current.has &&…`.

*Source: [studio.ts:144–152](../../../../../packages/studio/src/page/studio.ts#L144-L152)*

### `toast(text, action?)`

*Takes `text` (`string`) and optional `action` (`{ label: string; run: () => void }`).*

Updates `S.toast = { text, action }`, calls `clearTimeout(toastTimer)`, updates `toastTimer = setTimeout(() => { S.toast = undefined; redraw(); }, action…`, and calls `redraw()` — Redraw every component that reads the page's state.

*Source: [studio.ts:155–160](../../../../../packages/studio/src/page/studio.ts#L155-L160)*

### `setView(v)`

--- view, theme and navigation helpers ------------------------------------------------------------------------

*Takes `v` (`StudioView`).*

- Returns if `v` is "components" or `v` is "split" and `S.components` is missing or false.
- Updates `S.view = v`.
- If `v` is "prototypes" and `S.selectedProto`, updates `S.protoFrameFile = S.selectedProto`.
- If `v` is not "specs", updates `S.peekComponent = undefined`.
- Calls `redraw()` — Redraw every component that reads the page's state..

*Source: [studio.ts:164–170](../../../../../packages/studio/src/page/studio.ts#L164-L170)*

### `setDensity(density)`

*Takes `density` (`"prose" | "quint"`).*

Updates `S.density = density`, calls `S.collapsedRules.clear()`, and calls `redraw()` — Redraw every component that reads the page's state.

*Source: [studio.ts:172–176](../../../../../packages/studio/src/page/studio.ts#L172-L176)*

### `toggleRail()`

Updates `S.railCollapsed = !S.railCollapsed`, then calls `redraw()` — Redraw every component that reads the page's state.

*Source: [studio.ts:178–181](../../../../../packages/studio/src/page/studio.ts#L178-L181)*

### `ruleBodyVisible(id)`

*Takes `id` (`string`); returns `boolean`.*

Returns `S.density === "quint" ? !S.collapsedRules.has(id) : S.open.has(id)`.

*Source: [studio.ts:183–185](../../../../../packages/studio/src/page/studio.ts#L183-L185)*

### `toggleRuleBody(id)`

*Takes `id` (`string`).*

- **If** `S.density` is "quint":
  - If `!S.collapsedRules.delete(id)`, calls `S.collapsedRules.add(id)`.
- **Otherwise:**
  - If `!S.open.delete(id)`, calls `S.open.add(id)`.
- Calls `redraw()` — Redraw every component that reads the page's state..

*Source: [studio.ts:187–194](../../../../../packages/studio/src/page/studio.ts#L187-L194)*

### `setAllStoriesOpen(spec, open)`

*Takes `spec` (`Working`) and `open` (`boolean`).*

- **For each `story` in `spec.outline.stories`:**
  - Calls `ui(spec.file, story.id)` — A story or rule on the page: `<file>#<number>`, or `<file>#head` for the title. (as `id`).
  - **If** `open`:
    - Calls `S.open.add(id)`.
  - **Otherwise:**
    - Removes `id` from `S.open`.
- Calls `redraw()` — Redraw every component that reads the page's state..

*Source: [studio.ts:196–203](../../../../../packages/studio/src/page/studio.ts#L196-L203)*

### `setDrawer(open)`

*Takes `open` (`boolean`).*

- Updates `S.drawer = open`.
- **If** `open`:
  - Calls `findDevice()` — Ask the server where a device opens the app now, showing nothing of an earlier answer and keeping only the latest one..
  - Returns.
- Updates `S.device = undefined`.
- Calls `redraw()` — Redraw every component that reads the page's state..

*Source: [studio.ts:205–210](../../../../../packages/studio/src/page/studio.ts#L205-L210)*

### `findDevice()`

Ask the server where a device opens the app now, showing nothing of an earlier answer and keeping only the latest one.

Sets `asked` to `++deviceAsked`, updates `S.device = undefined`, calls `redraw()` — Redraw every component that reads the page's state, and calls `(api("device") as Promise<DeviceView>).then((device) => { if (asked !== deviceAsked) re…`.

*Source: [studio.ts:215–227](../../../../../packages/studio/src/page/studio.ts#L215-L227)*

### `setCmdOpen(open)`

*Takes `open` (`boolean`).*

Updates `S.cmdOpen = open`, then calls `redraw()` — Redraw every component that reads the page's state.

*Source: [studio.ts:229–232](../../../../../packages/studio/src/page/studio.ts#L229-L232)*

### `setReviewOpen(open)`

*Takes `open` (`boolean`).*

Updates `S.reviewOpen = open`, then calls `redraw()` — Redraw every component that reads the page's state.

*Source: [studio.ts:234–237](../../../../../packages/studio/src/page/studio.ts#L234-L237)*

### `openStateFocus(file, opts?)`

*Takes `file` (`string`) and optional `opts` (`{ node?: string; edge?: string }`).*

- Updates `S.sel = file`.
- Updates `S.view = "states"`.
- Updates `S.focusNode = opts?.node`.
- Updates `S.focusEdge = opts?.edge`.
- Updates `S.peekComponent = undefined`.
- Calls `redraw()` — Redraw every component that reads the page's state..

*Source: [studio.ts:239–246](../../../../../packages/studio/src/page/studio.ts#L239-L246)*

### `openComponent(idOrName?)`

*Takes optional `idOrName` (`string`).*

- Returns if `S.components` is missing or false.
- **If** `idOrName`:
  - Finds the matching item in `S.components.components` ((c) => c.id === idOrName || c.name === idOrName) (as `match`).
  - Updates `S.selectedComponentId = match?.id ?? idOrName`.
- Updates `S.view = "components"`.
- Updates `S.peekComponent = undefined`.
- Calls `redraw()` — Redraw every component that reads the page's state..

*Source: [studio.ts:248–257](../../../../../packages/studio/src/page/studio.ts#L248-L257)*

### `prototypeUrl(slot, token, file, filesStamp)`

*Takes `slot` (`number`), `token` (`string`), `file` (`string`), and `filesStamp` (`string`); returns `string`.*

Calls `file.split("/").map(encodeURIComponent).join("/")` (as `encoded`), then returns ``/prototypes/${encodeURIComponent(token)}/${slot}/${encoded}?h=${encodeURIComponent(files…`.

*Source: [studio.ts:259–262](../../../../../packages/studio/src/page/studio.ts#L259-L262)*

### `isPctPoint(value)`

*Takes `value`; returns `boolean`.*

Returns `Array.isArray(value) && value.length === 2 && typeof value[0] === "number" && Number.isFi…`.

*Source: [studio.ts:271–278](../../../../../packages/studio/src/page/studio.ts#L271-L278)*

### `parseProtoMessage(data)`

*Takes `data`; returns `ProtoToParentMessage | undefined`.*

- Returns `undefined` if `data` is missing or false or `data` is not an object.
- Sets `raw` to `data`.
- Returns `{ type: "vs-proto:ready", file: raw.file, title: raw.title }` if `raw.type` is "vs-proto:ready" and `raw.file` is a string and `raw.title` is a string.
- Returns `{ type: "vs-proto:pick", token: raw.token, file: raw.file, xy: raw.xy, ...(typeof raw.sel…` if `raw.type` is "vs-proto:pick" and `raw.token` is a string and `raw.file` is a string and `isPctPoint(raw.xy)`.
- Returns `{ type: "vs-proto:selectPin", token: raw.token, id: raw.id }` if `raw.type` is "vs-proto:selectPin" and `raw.token` is a string and `raw.id` is a string.
- Returns `undefined`.

*Source: [studio.ts:280–301](../../../../../packages/studio/src/page/studio.ts#L280-L301)*

### `currentProtoPins(file)`

*Takes `file` (`string`); returns `ProtoPin[]`.*

- Sets `notes` to `S.prototypes?.notes ?? []`.
- Sets `pins` to `[]`.
- **For each `n` in `notes`:**
  - If `n.file` is not `file`, skips to the next iteration.
  - Appends `{ id: n.id, num: pins.length + 1, xy: n.xy, ...(n.sel ? { s…` to `pins`.
- Returns `pins`.

*Source: [studio.ts:303–318](../../../../../packages/studio/src/page/studio.ts#L303-L318)*

### `postToProto(msg)`

*Takes `msg` (`ParentToProtoMessage`).*

Sets `win` to `protoFrame?.contentWindow`, returns if `win` is missing or false, and calls `win.postMessage(msg, "*")`.

*Source: [studio.ts:320–324](../../../../../packages/studio/src/page/studio.ts#L320-L324)*

### `syncProtoBridge()`

- Returns if `S.view` is not "prototypes" or `protoReady` is missing or false or `protoToken` is missing or false or `!protoFrame?.contentWindow`.
- Sets `file` to `S.selectedProto ?? S.prototypes?.files[0]?.file`.
- Returns if `file` is missing or false.
- Sets `msg` to `{ type: "vs-proto:sync", token: protoToken, mode: S.protoMode, pins: currentProtoPi…`.
- Calls `JSON.stringify(msg)` (as `key`).
- Returns if `key` is `lastProtoSyncKey`.
- Updates `lastProtoSyncKey = key`.
- Calls `postToProto(msg)`.

*Source: [studio.ts:326–341](../../../../../packages/studio/src/page/studio.ts#L326-L341)*

### `sendProtoFocus(note)`

*Takes `note` (`PrototypeNote`).*

Returns if `protoReady` is missing or false or `protoToken` is missing or false, then calls `postToProto({ type: "vs-proto:focus", token: protoToken, id: note.id, ...(note.sel ? { …`.

*Source: [studio.ts:343–352](../../../../../packages/studio/src/page/studio.ts#L343-L352)*

### `attachProtoFrame(el)`

*Takes `el` (`HTMLIFrameElement | null`); returns `(() => void) | undefined`.*

- Returns if `el` is missing or false.
- Updates `protoFrame = el`.
- Updates `protoReady = false`.
- Updates `protoToken = undefined`.
- Updates `lastProtoSyncKey = ""`.
- Sets `onMessage` to `(ev: MessageEvent) => { const win = protoFrame?.contentWindow; if (!win || ev.sourc…`.
- Calls `window.addEventListener("message", onMessage)`.
- Calls `window.removeEventListener("message", onMessage)`.
- **If** `protoFrame` is `el`:
  - Updates `protoFrame = null`.
  - Updates `protoReady = false`.
  - Updates `protoToken = undefined`.
  - Updates `lastProtoSyncKey = ""`.
  - If `S.selectedProto`, updates `S.protoFrameFile = S.selectedProto`.

*Source: [studio.ts:354–415](../../../../../packages/studio/src/page/studio.ts#L354-L415)*

### `openPrototype(file?, noteId?)`

*Takes optional `file` (`string`) and optional `noteId` (`string`).*

- Sets `wasPrototypes` to `S.view === "prototypes"`.
- Sets `target` to `file ?? S.selectedProto ?? S.prototypes?.files[0]?.file`.
- Calls `Boolean(target && target !== S.selectedProto)` (as `switching`).
- **If** `target`:
  - Updates `S.selectedProto = target`.
  - **If** `wasPrototypes` is missing or false or `switching` or `S.protoFrameFile` is missing or false:
    - Updates `S.protoFrameFile = target`.
    - If `switching`, increments `S.protoReloadNonce`.
  - If `S.protoPick` and `S.protoPick.file` is not `target`, updates `S.protoPick = undefined`.
- Sets `note` to `S.prototypes?.notes.find((n) => n.id === noteId)` when `noteId`, otherwise `undefined`.
- **If** `noteId` is present:
  - Updates `S.activeProtoNoteId = noteId`.
  - Updates `S.protoNotesOpen = true`.
- Updates `S.view = "prototypes"`.
- Updates `S.peekComponent = undefined`.
- **If** `note`:
  - **If** `wasPrototypes` and `switching` is missing or false and `protoReady`:
    - Updates `pendingProtoFocus = undefined`.
    - Calls `redraw()` — Redraw every component that reads the page's state..
    - Calls `sendProtoFocus(note)`.
    - Returns.
  - Updates `pendingProtoFocus = note`.
- Calls `redraw()` — Redraw every component that reads the page's state..

*Source: [studio.ts:417–446](../../../../../packages/studio/src/page/studio.ts#L417-L446)*

### `focusProtoNote(note)`

*Takes `note` (`PrototypeNote`).*

Calls `openPrototype(note.file, note.id)`.

*Source: [studio.ts:448–450](../../../../../packages/studio/src/page/studio.ts#L448-L450)*

### `setProtoMode(mode)`

*Takes `mode` (`ProtoMode`).*

Returns if `S.protoMode` is `mode`, updates `S.protoMode = mode`, and calls `redraw()` — Redraw every component that reads the page's state.

*Source: [studio.ts:452–456](../../../../../packages/studio/src/page/studio.ts#L452-L456)*

### `toggleProtoMode()`

Updates `S.protoMode = S.protoMode === "comment" ? "interact" : "comment"`, then calls `redraw()` — Redraw every component that reads the page's state.

*Source: [studio.ts:458–461](../../../../../packages/studio/src/page/studio.ts#L458-L461)*

### `setProtoViewport(viewport)`

*Takes `viewport` (`"desktop" | "mobile"`).*

Returns if `S.protoViewport` is `viewport`, updates `S.protoViewport = viewport`, and calls `redraw()` — Redraw every component that reads the page's state.

*Source: [studio.ts:463–467](../../../../../packages/studio/src/page/studio.ts#L463-L467)*

### `setProtoNotesOpen(open)`

*Takes `open` (`boolean`).*

Returns if `S.protoNotesOpen` is `open`, updates `S.protoNotesOpen = open`, and calls `redraw()` — Redraw every component that reads the page's state.

*Source: [studio.ts:469–473](../../../../../packages/studio/src/page/studio.ts#L469-L473)*

### `startProtoPageNote(file)`

*Takes `file` (`string`).*

Updates `S.protoPick = { file, xy: [50, 8], ...(S.protoViewport === "mobile" ? { v…`, updates `S.protoNotesOpen = true`, and calls `redraw()` — Redraw every component that reads the page's state.

*Source: [studio.ts:475–483](../../../../../packages/studio/src/page/studio.ts#L475-L483)*

### `clearProtoPick()`

Returns if `S.protoPick` is missing or false, updates `S.protoPick = undefined`, and calls `redraw()` — Redraw every component that reads the page's state.

*Source: [studio.ts:485–489](../../../../../packages/studio/src/page/studio.ts#L485-L489)*

### `reloadPrototype()`

- Sets `active` to `S.selectedProto ?? S.prototypes?.files[0]?.file`.
- Returns if `active` is missing or false.
- Updates `S.protoFrameFile = active`.
- Increments `S.protoReloadNonce`.
- Calls `redraw()` — Redraw every component that reads the page's state..

*Source: [studio.ts:491–497](../../../../../packages/studio/src/page/studio.ts#L491-L497)*

### `applyPrototypesSnapshot(snap)`

*Takes `snap` (`PrototypesSnapshot`).*

- Sets `prev` to `S.prototypes`.
- Sets `filesChanged` to `prev?.filesStamp !== snap.filesStamp || prev?.slot !== snap.slot`.
- Updates `S.prototypes = snap`.
- **If** `S.selectedProto` is missing or false or `!snap.files.some((f) => f.file === S.selectedProto)`:
  - Updates `S.selectedProto = snap.files[0]?.file`.
  - Updates `S.protoFrameFile = S.selectedProto`.
  - Updates `S.protoPick = undefined`.
- **Otherwise:**
  - If `filesChanged` or `S.protoFrameFile` is missing or false, updates `S.protoFrameFile = S.selectedProto`.
- If `S.activeProtoNoteId` and `!snap.notes.some((n) => n.id === S.activeProtoNoteId)`, updates `S.activeProtoNoteId = undefined`.
- Calls `redraw()` — Redraw every component that reads the page's state..

*Source: [studio.ts:499–514](../../../../../packages/studio/src/page/studio.ts#L499-L514)*

### `refreshPrototypes()`

*Asynchronously returns `Promise<PrototypesSnapshot | undefined>`.*

- Sets `seq` to `++protoReqSeq`.
- Awaits `api("prototypes")` (as `snap`).
- Returns `undefined` if `seq` is not `protoReqSeq`.
- Calls `applyPrototypesSnapshot(snap)`.
- Returns `snap`.

*Source: [studio.ts:516–522](../../../../../packages/studio/src/page/studio.ts#L516-L522)*

### `mutatePrototypeNote(op)`

*Takes `op` (`ProtoNoteOp`); asynchronously returns `Promise<ProtoNoteMutationResult | undefined>`.*

- Sets `deletedNote` to `S.prototypes?.notes.find((n) => n.id === op.id)` when `op.op` is "delete", otherwise `undefined`.
- **Tries the following:**
  - Awaits `api("prototypes/notes", op)` (as `res`).
  - Increments `protoReqSeq`.
  - **If** `op.op` is "add" and `res.id`:
    - Updates `S.activeProtoNoteId = res.id`.
    - Updates `S.protoNotesOpen = true`.
  - Calls `applyPrototypesSnapshot(res.snapshot)`.
  - **If** `op.op` is "delete" and `deletedNote`:
    - Sets `undone` to `false`.
    - Calls `toast("Note resolved", { label: "Undo", run: () => { if (undone) return; undone = true;…`.
  - Returns `res`.
  **If `error (e)` occurs:**
    - Calls `toast(e instanceof Error ? e.message : String(e))`.
    - Returns `undefined`.

*Source: [studio.ts:524–562](../../../../../packages/studio/src/page/studio.ts#L524-L562)*

### `peekComponent(name?)`

*Takes optional `name` (`string`).*

Updates `S.peekComponent = !name || S.peekComponent === name ? undefined : name`, then calls `redraw()` — Redraw every component that reads the page's state.

*Source: [studio.ts:564–567](../../../../../packages/studio/src/page/studio.ts#L564-L567)*

### `isDarkTheme()`

*Returns `boolean`.*

Returns `S.theme === "dark" || (S.theme === "system" && typeof window !== "undefined" && window.ma…`.

*Source: [studio.ts:569–571](../../../../../packages/studio/src/page/studio.ts#L569-L571)*

### `toggleTheme()`

Updates `S.theme = isDarkTheme() ? "light" : "dark"`, calls `document.documentElement.classList.remove("light", "dark")`, calls `document.documentElement.classList.add(S.theme)`, and calls `redraw()` — Redraw every component that reads the page's state.

*Source: [studio.ts:573–578](../../../../../packages/studio/src/page/studio.ts#L573-L578)*

### `stripQuote(body)`

Strip leading Markdown blockquote `> ` markers from a story narrative for clean inline editing.

*Takes `body` (`string`); returns `string`.*

- Calls `body.trim()` (as `trimmed`).
- Returns `""` if `trimmed` is missing or false.
- Calls `trimmed.split("\n")` (as `lines`).
- If `lines.every((l) => !l.trim() || /^\s*>/.test(l))`, returns the result of `lines.map((l) => l.replace(/^\s*>\s?/, "")).join("\n").trim()`.
- Returns `trimmed`.

*Source: [studio.ts:581–589](../../../../../packages/studio/src/page/studio.ts#L581-L589)*

### `quoteBody(text)`

Format a story narrative as a Markdown blockquote; empty text becomes a blank line.

*Takes `text` (`string`); returns `string`.*

Calls `text.trim()` (as `trimmed`), returns `"\n"` if `trimmed` is missing or false, calls `trimmed.split("\n").map((l) => (l.trim() ? (l.trimStart().startsWith(">") ? l.trimStart…` (as `quoted`), and returns ``\n${quoted}\n\n``.

*Source: [studio.ts:592–597](../../../../../packages/studio/src/page/studio.ts#L592-L597)*

### `working(spec)`

--- the working copy ------------------------------------------------------------------------------------------

*Takes `spec` (`SpecView`); returns `Working`.*

Returns `{ file: spec.file, base: spec.hash, orig: spec.text, was: spec.outline, outline: spec.out…`.

*Source: [studio.ts:601](../../../../../packages/studio/src/page/studio.ts#L601)*

### `once(key, work)`

`work()`, done again only when `key()` is another value.

*Takes `key` (`() => unknown`) and `work` (`() => T`); returns `() => T`.*

- Sets `at` to `once`.
- Sets `value` to `undefined`.
- Calls `key()` (as `k`).
- **If** `k` is not `at`:
  - Updates `at = k`.
  - Updates `value = work()`.
- Returns `value`.

*Source: [studio.ts:603–606](../../../../../packages/studio/src/page/studio.ts#L603-L606)*

### `publishedText(spec)`

The text a spec would be published as: as it was if nothing changed, tidied if something did.

*Takes `spec` (`Working`); returns `string | null`.*

Returns `null` if `spec.deleted`, sets `text` to `written.get(spec.outline) ?? { raw: textOf(spec.outline) }`, saves `spec.outline` in `written`, and returns `text.raw === spec.orig ? text.raw : (text.tidy ??= textOf(spec.outline, true))`.

*Source: [studio.ts:610–615](../../../../../packages/studio/src/page/studio.ts#L610-L615)*

### `isDirty(spec)`

*Takes `spec` (`Working`); returns `boolean`.*

Returns `spec.deleted || spec.orig === null || publishedText(spec) !== spec.orig`.

*Source: [studio.ts:616](../../../../../packages/studio/src/page/studio.ts#L616)*

### `dirtySpecs()`

*Returns `Working[]`.*

Returns the result of `S.specs.filter(isDirty)`.

*Source: [studio.ts:617](../../../../../packages/studio/src/page/studio.ts#L617)*

### `session()`

The session as this page sees it: the server's, and whether there is anything to publish.

*Returns `Session`.*

Returns `{ ...S.snap!.session, unpublished: dirtySpecs().length > 0 }`.

*Source: [studio.ts:619](../../../../../packages/studio/src/page/studio.ts#L619)*

### `can(event)`

*Takes `event` (`SessionEvent`).*

Returns `!!S.snap && allowed(session(), event)`.

*Source: [studio.ts:620](../../../../../packages/studio/src/page/studio.ts#L620)*

### `current()`

*Returns `Working | undefined`.*

Finds the matching item in `S.specs` ((s) => s.file === S.sel).

*Source: [studio.ts:621](../../../../../packages/studio/src/page/studio.ts#L621)*

### `specDir()`

*Returns `string`.*

Returns `S.snap?.specDir ?? "spec"`.

*Source: [studio.ts:622](../../../../../packages/studio/src/page/studio.ts#L622)*

### `specLabel(file)`

A spec's name in the rail: its path below specDir/, and its directory for an index.

*Takes `file` (`string`); returns `string`.*

Sets `prefix` to ``${specDir()}/``, sets `rel` to `file.slice(prefix.length)` when `file` starts with `prefix`, otherwise `file`, and returns `rel.replace(/\.md$/, "").replace(/(^|\/)index$/, "") || "index"`.

*Source: [studio.ts:624–628](../../../../../packages/studio/src/page/studio.ts#L624-L628)*

### `clip(text, max)`

`text` cut to at most `max` characters, the last an ellipsis, and never between the halves of a surrogate pair.

*Takes `text` (`string`) and `max` (`number`); returns `string`.*

Calls `Array.from(text)` (as `chars`), then returns `chars.length > max ? `${chars.slice(0, max - 1).join("")}…` : text`.

*Source: [studio.ts:630–633](../../../../../packages/studio/src/page/studio.ts#L630-L633)*

### `graphOf(file)`

The state-machine and story-link graph of one spec, preferring a live draft graph for dirty specs.

*Takes `file` (`string`); returns `SpecModelGraph | undefined`.*

Finds the matching item in `S.specs` ((s) => s.file === file) (as `spec`), then returns `(spec && isDirty(spec) ? S.draftGraphs.get(file) : undefined) ?? S.snap?.graphs?.[file]`.

*Source: [studio.ts:636–639](../../../../../packages/studio/src/page/studio.ts#L636-L639)*

### `storyChanged(spec, s, i)`

Whether a story or rule differs from what was loaded: new, edited, or somewhere else.

*Takes `spec` (`Working`), `s` (`Story`), and `i` (`number`); returns `boolean`.*

Finds the index in `spec.was.stories` ((x) => x.id === s.id) (as `was`), then returns `was < 0 || was !== i || spec.was.stories[was].title !== s.title || spec.was.stories[was].…`.

*Source: [studio.ts:642–645](../../../../../packages/studio/src/page/studio.ts#L642-L645)*

### `ruleChanged(spec, s, r, j)`

*Takes `spec` (`Working`), `s` (`Story`), `r` (`Rule`), and `j` (`number`); returns `boolean`.*

Finds the matching item in `spec.was.stories` ((x) => x.rules.some((y) => y.id === r.id)) (as `home`), sets `was` to `home?.rules.findIndex((y) => y.id === r.id) ?? -1`, and returns `!home || home.id !== s.id || was !== j || home.rules[was].title !== r.title || home.rules…`.

*Source: [studio.ts:646–650](../../../../../packages/studio/src/page/studio.ts#L646-L650)*

### `soleHeading(titles, title)`

Whether `title` is non-empty and appears once among `titles` (spec/outline.md, "Every story and rule needs a heading, unique where it is").

*Takes `titles` (`string[]`) and `title` (`string`); returns `boolean`.*

Returns `!!title && titles.filter((t) => t === title).length === 1`.

*Source: [studio.ts:652](../../../../../packages/studio/src/page/studio.ts#L652)*

### `merge(snap, mine)`

The specs on disk, with the ones this page changed kept, and those that changed on disk underneath them noted.

*Takes `snap` (`Snapshot`) and `mine` (`Working[]`); returns `Working[]`.*

- Sets `keys` to `(specs: Working[]) => new Map(specs.flatMap((w) => nodesOfOutline(w.file, w.outline…`.
- Calls `keys(mine)` (as `before`).
- Sets `out` to `[]`.
- Updates `S.conflicts = []`.
- **For each `d` in `mine`:**
  - If `!isDirty(d)`, skips to the next iteration.
  - If `(snap.specs.find((x) => x.file === d.file)?.hash ?? null) !== d.base`, appends `d.file` to `S.conflicts`.
  - Appends `d` to `out`.
- **For each `f` in `snap.specs`:**
  - If `!out.some((o) => o.file === f.file)`, appends `working(f)` to `out`.
- Calls `out.sort((a, b) => specOrder(a.file, b.file, snap.specDir))`.
- Calls `keys(out)` (as `after`).
- Sets `idToKey` to `new Map<string, string>()`.
- **For each `[k, v]` in `before`:**
  - Saves `v` in `idToKey`.
- Sets `remap` to `(id: string) => { const key = idToKey.get(id); return key ? after.get(key) : id; }`.
- Updates `S.open = new Set([...S.open].flatMap((id) => remap(id) ?? []))`.
- Updates `S.collapsedRules = new Set([...S.collapsedRules].flatMap((id) => remap(id) ?? …`.
- Updates `S.editing = new Set([...S.editing].flatMap((id) => remap(id) ?? []))`.
- Updates `S.items = new Map([...S.items].flatMap(([id, v]) => { const to = rema…`.
- Removes any entries from `S.draftGraphs` where `!out.some((w) => w.file === f && isDirty(w))`.
- Increments `structureVer`.
- Returns `out`.

*Source: [studio.ts:655–682](../../../../../packages/studio/src/page/studio.ts#L655-L682)*

### `query()`

Which project a request is about; the server's own choice until the page knows.

*Returns `string`.*

Returns `S.project ? `?project=${encodeURIComponent(S.project)}` : ""`.

*Source: [studio.ts:687](../../../../../packages/studio/src/page/studio.ts#L687)*

### `api(route, body?)`

*Takes `route` (`string`) and optional `body`; asynchronously returns `Promise<any>`.*

Awaits `fetch(`/api/${route}${query()}`, body === undefined ? {} : { method: "POST", headers: {…` (as `res`), awaits `res.json().catch(() => ({}))` (as `json`), throws `Object.assign(new Error(json.error ?? res.statusText), { status: res.status, bo…` if `res.ok` is missing or false, and returns `json`.

*Source: [studio.ts:688–693](../../../../../packages/studio/src/page/studio.ts#L688-L693)*

### `postSim(body)`

*Takes `body` (`{ module: string; state?: unknown; event?: unknown; by?: un…`); returns `Promise<SimResult>`.*

Returns the result of `api("sim", body)`.

*Source: [studio.ts:695–697](../../../../../packages/studio/src/page/studio.ts#L695-L697)*

### `clearPreviewCache()`

Updates `previewCache = undefined`.

*Source: [studio.ts:702–704](../../../../../packages/studio/src/page/studio.ts#L702-L704)*

### `cachedPreview()`

*Returns `PreviewHostInfo | undefined`.*

Returns `previewCache && previewCache.project === S.project ? previewCache.value : undefined`.

*Source: [studio.ts:706–708](../../../../../packages/studio/src/page/studio.ts#L706-L708)*

### `fetchPreview()`

*Returns `Promise<PreviewHostInfo>`.*

- Sets `project` to `S.project`.
- Returns `previewCache.promise` if `previewCache` and `previewCache.project` is `project`.
- Sets `entry` to `{ project, promise: (api("preview") as Promise<PreviewHostInfo>).then( (res) => { i…`.
- Updates `previewCache = entry`.
- Returns `entry.promise`.

*Source: [studio.ts:710–729](../../../../../packages/studio/src/page/studio.ts#L710-L729)*

### `postGraph(file, text)`

*Takes `file` (`string`) and `text` (`string`); returns `Promise<SpecModelGraph>`.*

Returns the result of `api("graph", { file, text })`.

*Source: [studio.ts:731–733](../../../../../packages/studio/src/page/studio.ts#L731-L733)*

### `refresh(published?)`

*Takes optional `published` (`{ specs: Map<string, { text: string | null; outline: Outlin…`).*

- Returns if `S.publishing` and `published` is missing or false.
- Awaits `api("project")` (as `snap`).
- Sets `components` to `shouldFetchComponents(snap) ? await api("components").catch((err: { status?: number…`.
- Returns if `S.publishing` and `published` is missing or false.
- Sets `acknowledge` to `(specs: Working[]) => specs.filter((spec) => { const sent = published?.specs.get(sp…`.
- **If** `published`:
  - Updates `S.specs = acknowledge(S.specs)`.
  - Updates `S.history = S.history.slice(published.history).map(acknowledge)`.
- Calls `Boolean(S.components?.components.length)` (as `hadComponents`).
- Updates `S.snap = snap`.
- Updates `lastReportedDirty = snap.session.unpublished`.
- Updates `S.components = components`.
- If `hadComponents` is missing or false and `Boolean(components?.components.length)`, calls `clearPreviewCache()`.
- If `components` is missing or false and `S.view` is "components" or `S.view` is "split", updates `S.view = "specs"`.
- Updates `S.specs = merge(snap, S.specs)`.
- If `!S.specs.some((s) => s.file === S.sel)`, updates `S.sel = S.specs[0]?.file ?? ""`.
- Calls `redraw()` — Redraw every component that reads the page's state..

*Source: [studio.ts:735–768](../../../../../packages/studio/src/page/studio.ts#L735-L768)*

### `start(route, body?)`

Ask the server to act; what it refuses, the page says.

*Takes `route` (`string`) and optional `body`.*

Calls `api(route, body).catch((e: Error) => toast(e.message))`.

*Source: [studio.ts:771–773](../../../../../packages/studio/src/page/studio.ts#L771-L773)*

### `connect()`

Follow what the server says of the project, loading it all again whenever the connection opens.

*Returns `() => void`.*

- Sets `events` to `new EventSource(`/api/events${query()}`)`.
- Sets `load` to `async () => { const { projects, open } = await api("projects") as { projects: { id:…`.
- Updates `events.onopen = () => { S.offline = false; clearPreviewCache(); load().catc…`.
- Updates `events.onerror = () => { S.offline = true; redraw(); }`.
- Calls `events.addEventListener("files", () => { refresh().catch((e: Error) => toast(e.message)…`.
- Calls `events.addEventListener("prototypes", () => { refreshPrototypes().catch((e: Error) => t…`.
- Calls `events.addEventListener("job", (e) => { if (!S.snap) return; const { session, jobs, che…`.
- Returns `() => events.close()`.

*Source: [studio.ts:776–799](../../../../../packages/studio/src/page/studio.ts#L776-L799)*

### `specOf(r)`

The spec a result is about, if it is about one.

*Takes `r` (`Result`); returns `string | undefined`.*

Returns `r.where?.startsWith(`${specDir()}/`) ? r.where : S.snap?.specs.find((s) => `${s.module}.t…`.

*Source: [studio.ts:804](../../../../../packages/studio/src/page/studio.ts#L804)*

### `locate(r)`

Where on the page a result belongs: the rules it concerns, or else its spec.

*Takes `r` (`Result`); returns `{ file: string; key?: string; } | undefined`.*

Calls `specOf(r)` — The spec a result is about, if it is about one. (as `file`), then returns `r.rules?.[0] ?? (file ? { file } : undefined)`.

*Source: [studio.ts:806–809](../../../../../packages/studio/src/page/studio.ts#L806-L809)*

### `failing(results?)`

A check's failing results that stop the work: all but review's, which wait on them or on a sign-off. Where the project needs no sign-off, review's are what stop it once nothing else fails.

*Takes optional `results` (`Result[]`); returns `Result[]`.*

Calls `results.filter((r) => !r.ok && r.stage !== "review" && r.stage !== "skipped")` (as `stopped`), then returns `stopped.length || S.snap?.signOff !== false ? stopped : results.filter((r) => !r.ok && r.…`.

*Source: [studio.ts:814–817](../../../../../packages/studio/src/page/studio.ts#L814-L817)*

### `failures`

Failing check results by the rules they concern (`nodeId`), and by the specs they concern.

*Returns `() => { byKey: Map<string, Result[]>; bySpec: Map<string, Result[]>; }`.*

Calls `once(() => S.snap?.check, () => { const byKey = new Map<string, Result[]>(); const bySp…` — `work()`, done again only when `key()` is another value. (as `failures`).

*Source: [studio.ts:820–829](../../../../../packages/studio/src/page/studio.ts#L820-L829)*

### `reveal(file, key?)`

Show the spec a result is about and open the rule it names.

*Takes `file` (`string`) and optional `key` (`string`).*

- Calls `select(file)`.
- Finds the matching item in `S.specs` ((s) => s.file === file) (as `spec`).
- Sets `node` to `nodesOfOutline(file, spec.outline).find((n) => n.key === key)` when `spec` and `key`, otherwise `undef…`.
- Returns if `node` is missing or false.
- Calls `ui(file, (node.rule ?? node.story).id)` — A story or rule on the page: `<file>#<number>`, or `<file>#head` for the title. (as `id`).
- Calls `S.open.add(ui(file, node.story.id))`.
- Calls `S.open.add(id)`.
- Removes `id` from `S.collapsedRules`.
- Calls `redraw()` — Redraw every component that reads the page's state..
- If `pendingRevealRaf`, calls `cancelAnimationFrame(pendingRevealRaf)`.
- Updates `pendingRevealRaf = requestAnimationFrame(() => { pendingRevealRaf = 0; documen…`.

*Source: [studio.ts:834–849](../../../../../packages/studio/src/page/studio.ts#L834-L849)*

### `stagesOf(results, running)`

Where each stage stands in a check, running or done: failed, passed, skipped (a skipped result names its stages before its reason), or, while it runs, the first stage that has not reported yet. `simulated` counts the proof obligations accepted as simulated only.

*Takes `results` (`Result[]`) and `running` (`boolean`); returns `{ stage: "always" | "sometimes" | "review" | "model" | "replay" | "types" | "proof" | "tests" | "traces" | "verify" | "explore" | "prototype"; mark: StageMark; simulated: number; …`.*

Sets `skipped` to `(r: Result) => (r.stage === "skipped" ? r.summary.split(/ of |: /)[0].split(/, | an…`, sets `waiting` to `running`, and returns the result of `STAGES.map((stage) => { const own = results.filter((r) => r.stage === stage); const mar…`.

*Source: [studio.ts:859–870](../../../../../packages/studio/src/page/studio.ts#L859-L870)*

### `reviewOf(spec, key)`

What review asks of a story or rule, if anything.

*Takes `spec` (`Working`) and `key` (`string`); returns `string | undefined`.*

Returns `S.snap?.review.find((r) => r.file === spec.file && r.key === key)?.status`.

*Source: [studio.ts:872](../../../../../packages/studio/src/page/studio.ts#L872)*

### `reviewCount(file)`

How much waits for sign-off in one spec.

*Takes `file` (`string`); returns `number`.*

Returns `S.snap?.review.filter((r) => r.file === file).length ?? 0`.

*Source: [studio.ts:874](../../../../../packages/studio/src/page/studio.ts#L874)*

### `find(id)`

Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions").

*Takes `id` (`string`); returns `{ spec: Working; s: any; story: any; r?: undefined; rule?: undefined; } | { spec: Working; s: any; story: any; r: any; rule: any; } | undefined`.*

- **For each `spec` in `S.specs`:**
  - **For each `[s, story]` in `spec.outline.stories.entries()`:**
    - Returns `{ spec, s, story }` if `ui(spec.file, story.id)` is `id`.
    - Finds the index in `story.rules` ((x) => ui(spec.file, x.id) === id) (as `r`).
    - Returns `{ spec, s, story, r, rule: story.rules[r] }` if `r` is at least `0`.

*Source: [studio.ts:879–885](../../../../../packages/studio/src/page/studio.ts#L879-L885)*

### `apply(spec, events)`

Apply events to a spec's outline, all or none: false, and nothing changed, if the outline refuses one.

*Takes `spec` (`Working`) and `events` (`Edit[]`); returns `boolean`.*

- Sets `o` to `spec.outline`.
- **For each `e` in `events`:**
  - Returns `false` if `!enabled(o, e)`.
  - Updates `o = step(o, e)`.
- Updates `spec.outline = o`.
- If `events.some((e) => e.type !== "editRule")`, increments `structureVer`.
- Calls `redraw()` — Redraw every component that reads the page's state..
- Returns `true`.

*Source: [studio.ts:887–897](../../../../../packages/studio/src/page/studio.ts#L887-L897)*

### `remember()`

Every change but typing is undoable; typing is undone a whole edit at a time. A copy shares its outlines and texts, which no edit changes.

Appends `S.specs.map((s) => ({ ...s }))` to `S.history`, then if `S.history.length` exceeds `50`, calls `S.history.shift()`.

*Source: [studio.ts:899–902](../../../../../packages/studio/src/page/studio.ts#L899-L902)*

### `change(fn, message?)`

*Takes `fn` (`() => boolean | void`) and optional `message` (`string`).*

- Calls `remember()` — Every change but typing is undoable; typing is undone a whole edit at a time. A copy shares its outlines and texts, which no edit changes..
- **If** `fn()` is `false`:
  - Updates `S.specs = S.history.pop()!`.
  - Returns the result of `toast("The outline does not allow that")`.
- Increments `structureVer`.
- Calls `redraw()` — Redraw every component that reads the page's state..
- If `message`, calls `toast(message, { label: "Undo", run: undo })`.

*Source: [studio.ts:903–909](../../../../../packages/studio/src/page/studio.ts#L903-L909)*

### `undo()`

- Calls `S.history.pop()` (as `was`).
- Returns if `was` is missing or false.
- Updates `S.specs = was`.
- Calls `S.editing.clear()`.
- Calls `S.items.clear()`.
- Calls `S.draftGraphs.clear()`.
- Increments `structureVer`.
- Calls `redraw()` — Redraw every component that reads the page's state..

*Source: [studio.ts:910–919](../../../../../packages/studio/src/page/studio.ts#L910-L919)*

### `focusLater(selector)`

Focus after the next redraw, keeping an active field's selection (spec/outline.md, "A rule's heading and body can be changed").

*Takes `selector` (`string`).*

If `pendingFocusRaf`, calls `cancelAnimationFrame(pendingFocusRaf)`, then updates `pendingFocusRaf = requestAnimationFrame(() => { pendingFocusRaf = 0; const el…`.

*Source: [studio.ts:923–932](../../../../../packages/studio/src/page/studio.ts#L923-L932)*

### `focusRow(id)`

Focus the line of a story or rule (./Spec.tsx, `Row`).

*Takes `id` (`string`).*

Returns the result of `focusLater(`[data-uid="${cssEscape(id)}"] [data-row]`)` — Focus after the next redraw, keeping an active field's selection (spec/outline.md, "A rule's heading and body can be changed").

*Source: [studio.ts:934](../../../../../packages/studio/src/page/studio.ts#L934)*

### `editNode(id, undoable?)`

Open a story or rule for editing, as one undoable change.

*Takes `id` (`string`) and optional `undoable` (`boolean`).*

- If `undoable` and `S.editing` does not contain `id`, calls `remember()` — Every change but typing is undoable; typing is undone a whole edit at a time. A copy shares its outlines and texts, which no edit changes..
- Calls `find(id)` — Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions"). (as `found`).
- **If** `found?.rule` and `S.items` does not contain `id`:
  - Calls `itemsOf(found.rule.body)` (as `parsed`).
  - Saves `id` in `S.items`.
- Calls `S.editing.add(id)`.
- Calls `S.open.add(id)`.
- Calls `redraw()` — Redraw every component that reads the page's state..
- Calls `focusLater(`[data-uid="${cssEscape(id)}"] input[data-heading]`)` — Focus after the next redraw, keeping an active field's selection (spec/outline.md, "A rule's heading and body can be changed")..

*Source: [studio.ts:937–948](../../../../../packages/studio/src/page/studio.ts#L937-L948)*

### `doneEditing(id)`

Stop editing a story or rule; its edits stay in the working copy.

*Takes `id` (`string`).*

Removes `id` from `S.editing`, removes `id` from `S.items`, and calls `redraw()` — Redraw every component that reads the page's state.

*Source: [studio.ts:950–954](../../../../../packages/studio/src/page/studio.ts#L950-L954)*

### `toggle(id)`

*Takes `id` (`string`).*

If `!S.open.delete(id)`, calls `S.open.add(id)`, then calls `redraw()` — Redraw every component that reads the page's state.

*Source: [studio.ts:955–958](../../../../../packages/studio/src/page/studio.ts#L955-L958)*

### `select(file, keepView?)`

*Takes `file` (`string`) and optional `keepView` (`boolean`).*

Updates `S.sel = file`, if `keepView` is missing or false or `S.view` is "components" or `S.view` is "prototypes", updates `S.view = "specs"`, updates `S.peekComponent = undefined`, and calls `redraw()` — Redraw every component that reads the page's state.

*Source: [studio.ts:959–964](../../../../../packages/studio/src/page/studio.ts#L959-L964)*

### `addStory(spec)`

spec/outline.md, "Story: Shape the outline"

*Takes `spec` (`Working`).*

Sets `id` to `spec.outline.counter`, then calls `change(() => apply(spec, { type: "addStory", at: spec.outline.stories.length, title: "S…`.

*Source: [studio.ts:967–970](../../../../../packages/studio/src/page/studio.ts#L967-L970)*

### `addRule(spec, s)`

*Takes `spec` (`Working`) and `s` (`number`).*

Sets `id` to `spec.outline.counter`, calls `S.open.add(ui(spec.file, spec.outline.stories[s].id))`, and calls `change(() => apply(spec, { type: "addRule", s, at: spec.outline.stories[s].rules.length…`.

*Source: [studio.ts:971–975](../../../../../packages/studio/src/page/studio.ts#L971-L975)*

### `addRuleFromGraph(spec, storyTitle, heading, quint, prose?)`

Add a rule (and its story if missing) from the visual StateGraph editor, as real outline events.

*Takes `spec` (`Working`), `storyTitle` (`string`), `heading` (`string`), `quint` (`string`), and optional `prose` (`string`); returns `boolean`.*

- Sets `title` to `storyTitle.trim() || "Story: Transitions"`.
- Calls `heading.trim()` (as `ruleTitle`).
- Returns `false` if `ruleTitle` is missing or false.
- Sets `items` to `[ ...(prose.trim() ? [{ quint: false, text: prose.trim() }] : []), ...(quint.trim()…`.
- Sets `body` to `bodyOf(items)` when `items.length`, otherwise `"\n"`.
- Sets `ok` to `false`.
- Calls `change(() => { const existing = spec.outline.stories.findIndex((s) => s.title.trim() ==…`.
- **If** `ok`:
  - Calls `publishedText(spec)` — The text a spec would be published as: as it was if nothing changed, tidied if something did. (as `text`).
  - If `text` is not null, reads `void postGraph(spec.file, text).then((g) => { S.draftGraphs.set(spec.file, g); redr…`.
- Returns `ok`.

*Source: [studio.ts:977–1006](../../../../../packages/studio/src/page/studio.ts#L977-L1006)*

### `removeNode(id)`

*Takes `id` (`string`).*

Calls `find(id)` — Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions"). (as `f`), returns if `f` is missing or false, and calls `change(() => apply(f.spec, f.rule ? { type: "removeRule", s: f.s, r: f.r! } : { type: "…`.

*Source: [studio.ts:1007–1011](../../../../../packages/studio/src/page/studio.ts#L1007-L1011)*

### `editStory(id, title, body)`

A story's heading and text, or a rule's heading and blocks, as one outline event (spec/outline.md).

*Takes `id` (`string`), `title` (`string`), and `body` (`string`).*

Calls `find(id)` — Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions"). (as `f`), then if `f`, calls `apply(f.spec, { type: "editStory", s: f.s, title, body })` — Apply events to a spec's outline, all or none: false, and nothing changed, if the outline refuses one.

*Source: [studio.ts:1013–1016](../../../../../packages/studio/src/page/studio.ts#L1013-L1016)*

### `editRule(id, title, items?)`

*Takes `id` (`string`), `title` (`string`), and optional `items` (`EditableItem[]`).*

Calls `find(id)` — Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions"). (as `f`), then if `f?.rule`, calls `apply(f.spec, { type: "editRule", s: f.s, r: f.r!, title, body: bodyOf(items) })` — Apply events to a spec's outline, all or none: false, and nothing changed, if the outline refuses one.

*Source: [studio.ts:1017–1020](../../../../../packages/studio/src/page/studio.ts#L1017-L1020)*

### `retitle(spec, title, body)`

*Takes `spec` (`Working`), `title` (`string`), and `body` (`string`).*

Calls `apply(spec, { type: "retitle", title, body: textBody(body) })` — Apply events to a spec's outline, all or none: false, and nothing changed, if the outline refuses one.

*Source: [studio.ts:1021–1023](../../../../../packages/studio/src/page/studio.ts#L1021-L1023)*

### `storyInto(at, story)`

The events that put a story, and its rules after it, into another spec at position `at`.

*Takes `at` (`number`) and `story` (`Story`); returns `Edit[]`.*

Returns `[ { type: "addStory", at, title: story.title, body: story.body, origin: story.origin }, .…`.

*Source: [studio.ts:1026–1029](../../../../../packages/studio/src/page/studio.ts#L1026-L1029)*

### `applyPair(firstSpec, firstEvents, secondSpec, secondEvents)`

*Takes `firstSpec` (`Working`), `firstEvents` (`Edit[]`), `secondSpec` (`Working`), and `secondEvents` (`Edit[]`); returns `boolean`.*

- Sets `first` to `firstSpec.outline`.
- **For each `e` in `firstEvents`:**
  - Returns `false` if `!enabled(first, e)`.
  - Updates `first = step(first, e)`.
- Sets `second` to `secondSpec.outline`.
- **For each `e` in `secondEvents`:**
  - Returns `false` if `!enabled(second, e)`.
  - Updates `second = step(second, e)`.
- Updates `firstSpec.outline = first`.
- Updates `secondSpec.outline = second`.
- Increments `structureVer`.
- Calls `redraw()` — Redraw every component that reads the page's state..
- Returns `true`.

*Source: [studio.ts:1031–1047](../../../../../packages/studio/src/page/studio.ts#L1031-L1047)*

### `move(dragged, target)`

Move a story or rule before or after another, into a story, or to the end of another spec: one outline event for a move within a spec, and a removal and additions, keeping each one's key, for a move between specs.

*Takes `dragged` (`string`) and `target` (`{ uid?: string; where?: "before" | "after"; spec?: string }`).*

Calls `find(dragged)` — Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions"). (as `from`), returns if `from` is missing or false or `dragged` is `target.uid`, and calls `change(() => { if (target.spec) { const into = S.specs.find((s) => s.file === target.sp…`.

*Source: [studio.ts:1053–1082](../../../../../packages/studio/src/page/studio.ts#L1053-L1082)*

### `nudge(id, by)`

*Takes `id` (`string`) and `by` (`number`).*

Calls `find(id)` — Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions"). (as `f`), returns if `f` is missing or false, calls `change(() => apply(f.spec, f.rule ? { type: "moveRule", s: f.s, r: f.r!, dest: f.s, at:…`, and calls `focusRow(id)` — Focus the line of a story or rule (./Spec.tsx, `Row`).

*Source: [studio.ts:1083–1088](../../../../../packages/studio/src/page/studio.ts#L1083-L1088)*

### `newSpec(path)`

A new spec at `spec/<path>/index.md`, empty and unpublished, linked from the nearest spec above it, so publishing hands both to the agent (spec/index.md, "Story: Edit, then publish").

*Takes `path` (`string`).*

- Calls `specDir()` (as `dir`).
- Sets `file` to ``${dir}/${path}/index.md``.
- If `!/^([a-z][A-Za-z0-9]*\/)*[a-z][A-Za-z0-9]*$/.test(path)`, returns the result of `toast("A spec's path is names like billing or billing/payments")`.
- If `S.specs.some((s) => s.file === file || s.file === `${dir}/${path}.md`)`, returns the result of `toast(`${file} already exists`)`.
- Calls `path.split("/").pop()` (as `name`).
- Sets `empty` to `{ title: name[0].toUpperCase() + name.slice(1), body: "\n", stories: [], counter: 1…`.
- Calls `change(() => { S.specs.push({ file, base: null, orig: null, was: empty, outline: empty,…`.

*Source: [studio.ts:1094–1112](../../../../../packages/studio/src/page/studio.ts#L1094-L1112)*

### `deleteSpec(spec, deleted)`

*Takes `spec` (`Working`) and `deleted` (`boolean`).*

Returns the result of `change(() => { spec.deleted = deleted; }, deleted ? `${spec.file} will be deleted on pu…`.

*Source: [studio.ts:1113](../../../../../packages/studio/src/page/studio.ts#L1113)*

### `keepMine(file)`

A spec changed on disk while this page edits it: keep these edits over it, or take what is on disk.

*Takes `file` (`string`).*

- Finds the matching item in `S.snap!.specs` ((s) => s.file === file) (as `fresh`).
- Finds the matching item in `S.specs` ((s) => s.file === file) (as `mine`).
- Updates `mine.base = fresh?.hash ?? null`.
- Updates `mine.orig = fresh?.text ?? null`.
- Updates `S.conflicts = S.conflicts.filter((f) => f !== file)`.
- Calls `redraw()` — Redraw every component that reads the page's state..

*Source: [studio.ts:1116–1123](../../../../../packages/studio/src/page/studio.ts#L1116-L1123)*

### `takeTheirs(file)`

*Takes `file` (`string`).*

- Finds the matching item in `S.snap!.specs` ((s) => s.file === file) (as `fresh`).
- Updates `S.specs = S.specs.flatMap((s) => (s.file !== file ? [s] : fresh ? [wo…`.
- Updates `S.conflicts = S.conflicts.filter((f) => f !== file)`.
- Sets `prefix` to ``${file}#``.
- Removes any entries from `S.editing` where `id` starts with `prefix`.
- Removes any entries from `S.items` where `id` starts with `prefix`.
- Removes `file` from `S.draftGraphs`.
- Calls `redraw()` — Redraw every component that reads the page's state..

*Source: [studio.ts:1124–1133](../../../../../packages/studio/src/page/studio.ts#L1124-L1133)*

### `discard()`

spec/index.md, "Edits stay in the page until they are published or discarded"

Returns the result of `change(() => { S.specs = S.snap!.specs.map(working); S.conflicts = []; S.editing.clear(…`.

*Source: [studio.ts:1135](../../../../../packages/studio/src/page/studio.ts#L1135)*

### `pipelineSteps()`

*Returns `PipelineStep[]`.*

- Sets `snap` to `S.snap`.
- Sets `dirty` to `dirtySpecs().length`.
- Returns `[]` if `snap` is missing or false.
- Sets `{ job: running, verdict, waiting }` to `snap.session`.
- Sets `blocking` to `failing(snap.check?.results).length`.
- Sets `review` to `snap.review.length`.
- Returns `[ { name: "Edit", state: dirty ? "active" : "idle", count: dirty, label: dirty ? `${dirty…`.

*Source: [studio.ts:1140–1159](../../../../../packages/studio/src/page/studio.ts#L1140-L1159)*

### `publish(force?)`

--- publishing ------------------------------------------------------------------------------------------------------

*Takes optional `force` (`boolean`).*

- Returns if `S.publishing`.
- Calls `dirtySpecs()` (as `dirty`).
- Sets `submitted` to `new Map(dirty.map((spec) => [spec.file, { text: publishedText(spec), outline: spec.…`.
- Sets `history` to `S.history.length`.
- Calls `dirty.filter((s) => !s.deleted).flatMap((spec) => nodesOfOutline(spec.file, spec.outlin…` (as `origins`).
- Updates `S.publishing = true`.
- **Tries the following:**
  - Awaits `api("publish", { files: dirty.map((s) => ({ file: s.file, base: s.base, text: submitted…`.
  **If `error (e)` occurs:**
    - Updates `S.publishing = false`.
    - Sets `err` to `e`.
    - If `err.status` is not `409` or `!err.body?.conflicts`, returns the result of `toast(err.message)`.
    - Updates `S.overwrite = err.body.conflicts`.
    - Returns the result of `redraw()` — Redraw every component that reads the page's state..
- **Tries the following:**
  - Awaits `refresh({ specs: submitted, history })`.
  **If `error (e)` occurs:**
    - Updates `S.publishing = false`.
    - Returns the result of `toast(`Published; could not reload: ${(e as Error).message}`)`.
- Updates `S.publishing = false`.
- Calls `redraw()` — Redraw every component that reads the page's state..
- Calls `toast("Published")`.

*Source: [studio.ts:1163–1189](../../../../../packages/studio/src/page/studio.ts#L1163-L1189)*
