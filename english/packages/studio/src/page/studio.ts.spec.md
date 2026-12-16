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

Sets the studio views (`STUDIO_VIEWS`) to `["specs", "states", "components", "split", "prototypes"]`.

*Source: [studio.ts:31](../../../../../packages/studio/src/page/studio.ts#L31)*

### `startupView()`

*Returns `"specs" | "states" | "components" | "split" | "prototypes"`.*

Looks up "view" in the startup parameters, then returns the raw when the raw exists and `(STUDIO_VIEWS as readonly string[]).includes(raw)`, otherwise returns startupProto ? "prototypes" : "specs.

*Source: [studio.ts:45–49](../../../../../packages/studio/src/page/studio.ts#L45-L49)*

### `makeEditableItem(quint, text)`

*Takes `quint` (`boolean`) and `text` (`string`); returns `EditableItem`.*

Returns `{ quint, text, key: ++nextItemKey }`.

*Source: [studio.ts:53](../../../../../packages/studio/src/page/studio.ts#L53)*

### `cssEscape(value)`

*Takes `value` (`string`); returns `string`.*

Returns whether the css (`CSS`) is not a undefined and `typeof CSS.escape` is `"function" ? CSS.escape(value) : valu…`.

*Source: [studio.ts:55–59](../../../../../packages/studio/src/page/studio.ts#L55-L59)*

### `S`

*Returns `{ projects: { id: string; name: string; }[]; project: string; snap: Snapshot | undefined; offline: boolean; specs: Working[]; sel: string; open: Set<string>; collapsedRules: Set<s…`.*

Sets `S` to `{ projects: [] as { id: string; name: string }[], project: startupParams.get("proje…`.

*Source: [studio.ts:61–107](../../../../../packages/studio/src/page/studio.ts#L61-L107)*

### `studioVersion()`

Current render revision of the studio store, incremented on each `redraw()`.

*Returns `number`.*

Returns the version.

*Source: [studio.ts:115](../../../../../packages/studio/src/page/studio.ts#L115)*

### `structureVersion()`

Structural revision of specs & stories (add/remove/move/retitle/merge/undo), excluding rule-body typing and job ticks.

*Returns `number`.*

Returns the structure ver.

*Source: [studio.ts:117](../../../../../packages/studio/src/page/studio.ts#L117)*

### `dragging`

*Returns `DragItem | null`.*

Sets the dragging to nothing (`null`).

*Source: [studio.ts:120](../../../../../packages/studio/src/page/studio.ts#L120)*

### `setDragging(next)`

*Takes `next` (`DragItem | null`).*

Updates the dragging to the next.

*Source: [studio.ts:121](../../../../../packages/studio/src/page/studio.ts#L121)*

### `syncDirtyState()`

- Returns if the s' snap is missing or `S.publishing` or `S.offline`.
- Sets the dirty to whether `dirtySpecs().length` exceeds 0.
- Returns if the dirty is the last reported dirty.
- Updates the last reported dirty to the dirty.
- Calls `api("dirty", { unpublished: dirty }).then((res) => { if (S.snap && res?.session) S.snap…`.

*Source: [studio.ts:123–133](../../../../../packages/studio/src/page/studio.ts#L123-L133)*

### `redraw()`

Redraw every component that reads the page's state.

Increments the version, calls `syncDirtyState()`, calls `syncProtoBridge()`, and calls `listeners.forEach((l) => l())`.

*Source: [studio.ts:136](../../../../../packages/studio/src/page/studio.ts#L136)*

### `subscribe(l)`

*Takes `l` (`() => void`); returns `() => boolean`.*

Adds the l to the listeners, then returns `() => listeners.delete(l)`.

*Source: [studio.ts:137](../../../../../packages/studio/src/page/studio.ts#L137)*

### `useStudio()`

The page's state, redrawn whenever it changes.

*Returns `{ projects: { id: string; name: string; }[]; project: string; snap: Snapshot | undefined; offline: boolean; specs: Working[]; sel: string; open: Set<string>; collapsedRules: Set<s…`.*

Calls `useSyncExternalStore(subscribe, () => version)`, then returns `S`.

*Source: [studio.ts:139–142](../../../../../packages/studio/src/page/studio.ts#L139-L142)*

### `useStudioSelector(selector, equals?)`

Subscribe to a derived slice of `S`, re-rendering only when `equals(prev, next)` is false.

*Takes `selector` (`() => T`) and optional `equals` (`(a: T, b: T) => boolean`); returns `T`.*

Calls `useRef<{ has: boolean; value: T }>({ has: false, value: undefined as T })`, then delegates to `useSyncExternalStore(subscribe, () => { const next = selector(); if (ref.current.has &&…`.

*Source: [studio.ts:144–152](../../../../../packages/studio/src/page/studio.ts#L144-L152)*

### `toast(text, action?)`

*Takes `text` (`string`) and optional `action` (`{ label: string; run: () => void }`).*

Updates `S.toast = { text, action }`, calls `clearTimeout(toastTimer)`, updates the toast timer to `setTimeout(() => { S.toast = undefined; redraw(); }, action…`, and calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:155–160](../../../../../packages/studio/src/page/studio.ts#L155-L160)*

### `setView(v)`

--- view, theme and navigation helpers ------------------------------------------------------------------------

*Takes `v` (`StudioView`).*

- Returns if the v is "components" or the v is "split" and the s' components is missing.
- Updates `S.view = v`.
- If the v is "prototypes" and `S.selectedProto`, updates `S.protoFrameFile = S.selectedProto`.
- If the v is not "specs", updates `S.peekComponent = undefined`.
- Calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:164–170](../../../../../packages/studio/src/page/studio.ts#L164-L170)*

### `setDensity(density)`

*Takes `density` (`"prose" | "quint"`).*

Updates `S.density = density`, calls `S.collapsedRules.clear()`, and calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:172–176](../../../../../packages/studio/src/page/studio.ts#L172-L176)*

### `toggleRail()`

Updates `S.railCollapsed = !S.railCollapsed`, then calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:178–181](../../../../../packages/studio/src/page/studio.ts#L178-L181)*

### `ruleBodyVisible(id)`

*Takes `id` (`string`); returns `boolean`.*

Returns whether `S.density === "quint" ? !S.collapsedRules.has(id) : S.open.has(id)`.

*Source: [studio.ts:183–185](../../../../../packages/studio/src/page/studio.ts#L183-L185)*

### `toggleRuleBody(id)`

*Takes `id` (`string`).*

- When the s' density is "quint":
  - If `!S.collapsedRules.delete(id)`, calls `S.collapsedRules.add(id)`.
- Otherwise:
  - If `!S.open.delete(id)`, calls `S.open.add(id)`.
- Calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:187–194](../../../../../packages/studio/src/page/studio.ts#L187-L194)*

### `setAllStoriesOpen(spec, open)`

*Takes `spec` (`Working`) and `open` (`boolean`).*

- Walks through each story in the spec's outline stories:
  - Calls `ui(spec.file, story.id)` (A story or rule on the page: `<file>#<number>`, or `<file>#head` for the title.).
  - When the open exists:
    - Calls `S.open.add(id)`.
  - Otherwise:
    - Removes the ID from the s' open.
- Calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:196–203](../../../../../packages/studio/src/page/studio.ts#L196-L203)*

### `setDrawer(open)`

*Takes `open` (`boolean`).*

- Updates `S.drawer = open`.
- When the open exists:
  - Calls `findDevice()` (Ask the server where a device opens the app now, showing nothing of an earlier answer and keeping only the latest one.).
  - Returns.
- Updates `S.device = undefined`.
- Calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:205–210](../../../../../packages/studio/src/page/studio.ts#L205-L210)*

### `findDevice()`

Ask the server where a device opens the app now, showing nothing of an earlier answer and keeping only the latest one.

Sets the asked to `++deviceAsked`, updates `S.device = undefined`, calls `redraw()` (Redraw every component that reads the page's state.), and calls `(api("device") as Promise<DeviceView>).then((device) => { if (asked !== deviceAsked) re…`.

*Source: [studio.ts:215–227](../../../../../packages/studio/src/page/studio.ts#L215-L227)*

### `setCmdOpen(open)`

*Takes `open` (`boolean`).*

Updates `S.cmdOpen = open`, then calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:229–232](../../../../../packages/studio/src/page/studio.ts#L229-L232)*

### `setReviewOpen(open)`

*Takes `open` (`boolean`).*

Updates `S.reviewOpen = open`, then calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:234–237](../../../../../packages/studio/src/page/studio.ts#L234-L237)*

### `openStateFocus(file, opts?)`

*Takes `file` (`string`) and optional `opts` (`{ node?: string; edge?: string }`).*

- Updates `S.sel = file`.
- Updates `S.view = "states"`.
- Updates `S.focusNode = opts?.node`.
- Updates `S.focusEdge = opts?.edge`.
- Updates `S.peekComponent = undefined`.
- Calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:239–246](../../../../../packages/studio/src/page/studio.ts#L239-L246)*

### `openComponent(idOrName?)`

*Takes optional `idOrName` (`string`).*

- Returns if the s' components is missing.
- When the ID or name exists:
  - Finds the entry in the s's components components whose ID matches `idOrName || c.name === idOrName`.
  - Updates `S.selectedComponentId = match?.id ?? idOrName`.
- Updates `S.view = "components"`.
- Updates `S.peekComponent = undefined`.
- Calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:248–257](../../../../../packages/studio/src/page/studio.ts#L248-L257)*

### `prototypeUrl(slot, token, file, filesStamp)`

*Takes `slot` (`number`), `token` (`string`), `file` (`string`), and `filesStamp` (`string`); returns `string`.*

Calls `file.split("/").map(encodeURIComponent).join("/")`, then returns ``/prototypes/${encodeURIComponent(token)}/${slot}/${encoded}?h=${encodeURIComponent(files…`.

*Source: [studio.ts:259–262](../../../../../packages/studio/src/page/studio.ts#L259-L262)*

### `isPctPoint(value)`

*Takes `value`; returns `boolean`.*

Returns whether `Array.isArray(value)` and the value's length is 2 and `typeof value[0]` is "number" and `Number.isFi…`.

*Source: [studio.ts:271–278](../../../../../packages/studio/src/page/studio.ts#L271-L278)*

### `parseProtoMessage(data)`

*Takes `data`; returns `ProtoToParentMessage | undefined`.*

- Returns nothing (`undefined`) if the data is missing or the data is not an object.
- Sets the raw to the data.
- Returns `{ type: "vs-proto:ready", file: raw.file, title: raw.title }` if the raw's type is "vs-proto:ready" and the raw's file is a string and the raw's title is a string.
- Returns `{ type: "vs-proto:pick", token: raw.token, file: raw.file, xy: raw.xy, ...(typeof raw.sel…` if the raw's type is "vs-proto:pick" and the raw's token is a string and the raw's file is a string and `isPctPoint(raw.xy)`.
- Returns `{ type: "vs-proto:selectPin", token: raw.token, id: raw.id }` when the raw's type is "vs-proto:selectPin" and the raw's token is a string and the raw's ID is a string, otherwise returns nothing (`undefined`).

*Source: [studio.ts:280–301](../../../../../packages/studio/src/page/studio.ts#L280-L301)*

### `currentProtoPins(file)`

*Takes `file` (`string`); returns `ProtoPin[]`.*

- Sets the notes to `S.prototypes?.notes ?? []`.
- Sets the pins to an empty list.
- Walks through each n in the notes:
  - If its file is the file, appends `{ id: n.id, num: pins.length + 1, xy: n.xy, ...(n.sel ? { s…` to the pins.
- Returns the pins.

*Source: [studio.ts:303–318](../../../../../packages/studio/src/page/studio.ts#L303-L318)*

### `postToProto(msg)`

*Takes `msg` (`ParentToProtoMessage`).*

Sets the win to `protoFrame?.contentWindow`, returns if the win is missing, and calls `win.postMessage(msg, "*")`.

*Source: [studio.ts:320–324](../../../../../packages/studio/src/page/studio.ts#L320-L324)*

### `syncProtoBridge()`

- Returns if the s' view is not "prototypes" or the prototype ready is missing or the prototype token is missing or `!protoFrame?.contentWindow`.
- Sets the file to `S.selectedProto ?? S.prototypes?.files[0]?.file`.
- Returns if the file is missing.
- Sets the message to `{ type: "vs-proto:sync", token: protoToken, mode: S.protoMode, pins: currentProtoPi…`.
- Calls `JSON.stringify(msg)`.
- Returns if the key is the last prototype sync key.
- Updates the last prototype sync key to the key.
- Calls `postToProto(msg)`.

*Source: [studio.ts:326–341](../../../../../packages/studio/src/page/studio.ts#L326-L341)*

### `sendProtoFocus(note)`

*Takes `note` (`PrototypeNote`).*

Returns if the prototype ready is missing or the prototype token is missing, then calls `postToProto({ type: "vs-proto:focus", token: protoToken, id: note.id, ...(note.sel ? { …`.

*Source: [studio.ts:343–352](../../../../../packages/studio/src/page/studio.ts#L343-L352)*

### `attachProtoFrame(el)`

*Takes `el` (`HTMLIFrameElement | null`); returns `(() => void) | undefined`.*

- Returns if the element is missing.
- Updates the prototype frame to the element.
- Updates the prototype ready to false.
- Updates the prototype token to nothing (`undefined`).
- Updates the last prototype sync key to "".
- Sets the on message to `(ev: MessageEvent) => { const win = protoFrame?.contentWindow; if (!win || ev.sourc…`.
- Calls `window.addEventListener("message", onMessage)`.
- Calls `window.removeEventListener("message", onMessage)`.
- When the prototype frame is the element:
  - Clears the prototype frame.
  - Updates the prototype ready to false.
  - Updates the prototype token to nothing (`undefined`).
  - Updates the last prototype sync key to "".
  - If `S.selectedProto`, updates `S.protoFrameFile = S.selectedProto`.

*Source: [studio.ts:354–415](../../../../../packages/studio/src/page/studio.ts#L354-L415)*

### `openPrototype(file?, noteId?)`

*Takes optional `file` (`string`) and optional `noteId` (`string`).*

- Sets the was prototypes to S.view === "prototypes.
- Sets the target to `file ?? S.selectedProto ?? S.prototypes?.files[0]?.file`.
- Calls `Boolean(target && target !== S.selectedProto)`.
- When the target exists:
  - Updates `S.selectedProto = target`.
  - When the was prototypes is missing or the switching exists or the s' prototype frame file is missing:
    - Updates `S.protoFrameFile = target`.
    - If the switching exists, increments the s' prototype reload nonce.
  - If `S.protoPick` and the s's prototype pick file is not the target, updates `S.protoPick = undefined`.
- Sets the note to `S.prototypes?.notes.find((n) => n.id === noteId)` when the note ID exists, otherwise nothing (`undefined`).
- When the note ID is present:
  - Updates `S.activeProtoNoteId = noteId`.
  - Updates `S.protoNotesOpen = true`.
- Updates `S.view = "prototypes"`.
- Updates `S.peekComponent = undefined`.
- When the note exists:
  - When the was prototypes exists and the switching is missing and the prototype ready exists:
    - Updates the pending prototype focus to nothing (`undefined`).
    - Calls `redraw()` (Redraw every component that reads the page's state.).
    - Calls `sendProtoFocus(note)`.
    - Returns.
  - Updates the pending prototype focus to the note.
- Calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:417–446](../../../../../packages/studio/src/page/studio.ts#L417-L446)*

### `focusProtoNote(note)`

*Takes `note` (`PrototypeNote`).*

Calls `openPrototype(note.file, note.id)`.

*Source: [studio.ts:448–450](../../../../../packages/studio/src/page/studio.ts#L448-L450)*

### `setProtoMode(mode)`

*Takes `mode` (`ProtoMode`).*

Returns if the s' prototype mode is the mode, updates `S.protoMode = mode`, and calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:452–456](../../../../../packages/studio/src/page/studio.ts#L452-L456)*

### `toggleProtoMode()`

Updates `S.protoMode = S.protoMode === "comment" ? "interact" : "comment"`, then calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:458–461](../../../../../packages/studio/src/page/studio.ts#L458-L461)*

### `setProtoViewport(viewport)`

*Takes `viewport` (`"desktop" | "mobile"`).*

Returns if the s' prototype viewport is the viewport, updates `S.protoViewport = viewport`, and calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:463–467](../../../../../packages/studio/src/page/studio.ts#L463-L467)*

### `setProtoNotesOpen(open)`

*Takes `open` (`boolean`).*

Returns if the s' prototype notes open is the open, updates `S.protoNotesOpen = open`, and calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:469–473](../../../../../packages/studio/src/page/studio.ts#L469-L473)*

### `startProtoPageNote(file)`

*Takes `file` (`string`).*

Updates `S.protoPick = { file, xy: [50, 8], ...(S.protoViewport === "mobile" ? { v…`, updates `S.protoNotesOpen = true`, and calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:475–483](../../../../../packages/studio/src/page/studio.ts#L475-L483)*

### `clearProtoPick()`

Returns if the s' prototype pick is missing, updates `S.protoPick = undefined`, and calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:485–489](../../../../../packages/studio/src/page/studio.ts#L485-L489)*

### `reloadPrototype()`

- Sets the active to `S.selectedProto ?? S.prototypes?.files[0]?.file`.
- Returns if the active is missing.
- Updates `S.protoFrameFile = active`.
- Increments the s' prototype reload nonce.
- Calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:491–497](../../../../../packages/studio/src/page/studio.ts#L491-L497)*

### `applyPrototypesSnapshot(snap)`

*Takes `snap` (`PrototypesSnapshot`).*

- Sets the previous to the s' prototypes.
- Sets the files changed to whether the previous' files stamp is not the snap's files stamp or the previous' slot is not the snap's slot.
- Updates `S.prototypes = snap`.
- When the s' selected prototype is missing or `!snap.files.some((f) => f.file === S.selectedProto)`:
  - Updates `S.selectedProto = snap.files[0]?.file`.
  - Updates `S.protoFrameFile = S.selectedProto`.
  - Updates `S.protoPick = undefined`.
- Otherwise:
  - If the files changed exists or the s' prototype frame file is missing, updates `S.protoFrameFile = S.selectedProto`.
- If `S.activeProtoNoteId` and `!snap.notes.some((n) => n.id === S.activeProtoNoteId)`, updates `S.activeProtoNoteId = undefined`.
- Calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:499–514](../../../../../packages/studio/src/page/studio.ts#L499-L514)*

### `refreshPrototypes()`

*Asynchronously returns `Promise<PrototypesSnapshot | undefined>`.*

- Sets the seq to `++protoReqSeq`.
- Awaits `api("prototypes")`.
- Returns nothing (`undefined`) if the seq is not the prototype request seq.
- Calls `applyPrototypesSnapshot(snap)`.
- Returns the snap.

*Source: [studio.ts:516–522](../../../../../packages/studio/src/page/studio.ts#L516-L522)*

### `mutatePrototypeNote(op)`

*Takes `op` (`ProtoNoteOp`); asynchronously returns `Promise<ProtoNoteMutationResult | undefined>`.*

- Sets the deleted note to `S.prototypes?.notes.find((n) => n.id === op.id)` when the op's op is "delete", otherwise nothing (`undefined`).
- Tries the following:
  - Awaits `api("prototypes/notes", op)`.
  - Increments the prototype request seq.
  - When the op's op is "add" and `res.id`:
    - Updates `S.activeProtoNoteId = res.id`.
    - Updates `S.protoNotesOpen = true`.
  - Calls `applyPrototypesSnapshot(res.snapshot)`.
  - When the op's op is "delete" and the deleted note exists:
    - Sets the undone to false.
    - Calls `toast("Note resolved", { label: "Undo", run: () => { if (undone) return; undone = true;…`.
  - Returns the response.
  If `error (e)` occurs:
    - Calls `toast(e instanceof Error ? e.message : String(e))`.
    - Returns nothing (`undefined`).

*Source: [studio.ts:524–562](../../../../../packages/studio/src/page/studio.ts#L524-L562)*

### `peekComponent(name?)`

*Takes optional `name` (`string`).*

Updates `S.peekComponent = !name || S.peekComponent === name ? undefined : name`, then calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:564–567](../../../../../packages/studio/src/page/studio.ts#L564-L567)*

### `isDarkTheme()`

*Returns `boolean`.*

Returns whether the s' theme is "dark" or `(S.theme === "system" && typeof window !== "undefined" && window.ma…`.

*Source: [studio.ts:569–571](../../../../../packages/studio/src/page/studio.ts#L569-L571)*

### `toggleTheme()`

Updates `S.theme = isDarkTheme() ? "light" : "dark"`, calls `document.documentElement.classList.remove("light", "dark")`, calls `document.documentElement.classList.add(S.theme)`, and calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:573–578](../../../../../packages/studio/src/page/studio.ts#L573-L578)*

### `stripQuote(body)`

Strip leading Markdown blockquote `> ` markers from a story narrative for clean inline editing.

*Takes `body` (`string`); returns `string`.*

- Calls `body.trim()`.
- Returns "" if the trimmed is missing.
- Calls `trimmed.split("\n")`.
- If `lines.every((l) => !l.trim() || /^\s*>/.test(l))`, delegates to `lines.map((l) => l.replace(/^\s*>\s?/, "")).join("\n").trim()`.
- Returns the trimmed.

*Source: [studio.ts:581–589](../../../../../packages/studio/src/page/studio.ts#L581-L589)*

### `quoteBody(text)`

Format a story narrative as a Markdown blockquote; empty text becomes a blank line.

*Takes `text` (`string`); returns `string`.*

Calls `text.trim()`, returns "\n" if the trimmed is missing, calls `trimmed.split("\n").map((l) => (l.trim() ? (l.trimStart().startsWith(">") ? l.trimStart…`, and returns ``\n${quoted}\n\n``.

*Source: [studio.ts:592–597](../../../../../packages/studio/src/page/studio.ts#L592-L597)*

### `working(spec)`

--- the working copy ------------------------------------------------------------------------------------------

*Takes `spec` (`SpecView`); returns `Working`.*

Returns `{ file: spec.file, base: spec.hash, orig: spec.text, was: spec.outline, outline: spec.out…`.

*Source: [studio.ts:601](../../../../../packages/studio/src/page/studio.ts#L601)*

### `once(key, work)`

`work()`, done again only when `key()` is another value.

*Takes `key` (`() => unknown`) and `work` (`() => T`); returns `() => T`.*

- Sets the at to the once.
- Sets the value to nothing (`undefined`).
- Calls `key()`.
- When the k is not the at:
  - Updates the at to the k.
  - Updates the value to `work()`.
- Returns the value.

*Source: [studio.ts:603–606](../../../../../packages/studio/src/page/studio.ts#L603-L606)*

### `publishedText(spec)`

The text a spec would be published as: as it was if nothing changed, tidied if something did.

*Takes `spec` (`Working`); returns `string | null`.*

Returns nothing (`null`) if `spec.deleted`, sets the text to `written.get(spec.outline) ?? { raw: textOf(spec.outline) }`, saves the spec's outline in the written, and returns whether `text.raw === spec.orig ? text.raw : (text.tidy ??= textOf(spec.outline, true))`.

*Source: [studio.ts:610–615](../../../../../packages/studio/src/page/studio.ts#L610-L615)*

### `isDirty(spec)`

*Takes `spec` (`Working`); returns `boolean`.*

Returns whether `spec.deleted` or the spec's orig is not set or `publishedText(spec)` is not the spec's orig.

*Source: [studio.ts:616](../../../../../packages/studio/src/page/studio.ts#L616)*

### `dirtySpecs()`

*Returns `Working[]`.*

Delegates to `S.specs.filter(isDirty)`.

*Source: [studio.ts:617](../../../../../packages/studio/src/page/studio.ts#L617)*

### `session()`

The session as this page sees it: the server's, and whether there is anything to publish.

*Returns `Session`.*

Returns whether `{ ...S.snap!.session, unpublished: dirtySpecs().length > 0 }`.

*Source: [studio.ts:619](../../../../../packages/studio/src/page/studio.ts#L619)*

### `can(event)`

*Takes `event` (`SessionEvent`).*

Returns whether `!!S.snap` and `allowed(session(), event)`.

*Source: [studio.ts:620](../../../../../packages/studio/src/page/studio.ts#L620)*

### `current()`

*Returns `Working | undefined`.*

Finds the entry in the s' specs whose file matches the s' sel.

*Source: [studio.ts:621](../../../../../packages/studio/src/page/studio.ts#L621)*

### `specDir()`

*Returns `string`.*

Returns S.snap?.specDir ?? "spec.

*Source: [studio.ts:622](../../../../../packages/studio/src/page/studio.ts#L622)*

### `specLabel(file)`

A spec's name in the rail: its path below specDir/, and its directory for an index.

*Takes `file` (`string`); returns `string`.*

Sets the prefix to ``${specDir()}/``, sets the direction to `file.slice(prefix.length)` when the file starts with prefix, otherwise the file, and returns rel.replace(/\.md$/, "").replace(/(^|\/)index$/, "") || "index.

*Source: [studio.ts:624–628](../../../../../packages/studio/src/page/studio.ts#L624-L628)*

### `clip(text, max)`

`text` cut to at most `max` characters, the last an ellipsis, and never between the halves of a surrogate pair.

*Takes `text` (`string`) and `max` (`number`); returns `string`.*

Calls `Array.from(text)`, then returns whether the chars' length exceeds `max ? `${chars.slice(0, max - 1).join("")}…` : text`.

*Source: [studio.ts:630–633](../../../../../packages/studio/src/page/studio.ts#L630-L633)*

### `graphOf(file)`

The state-machine and story-link graph of one spec, preferring a live draft graph for dirty specs.

*Takes `file` (`string`); returns `SpecModelGraph | undefined`.*

Finds the entry in the s' specs whose file matches the file, then returns whether `(spec && isDirty(spec) ? S.draftGraphs.get(file) : undefined) ?? S.snap?.graphs?.[file]`.

*Source: [studio.ts:636–639](../../../../../packages/studio/src/page/studio.ts#L636-L639)*

### `storyChanged(spec, s, i)`

Whether a story or rule differs from what was loaded: new, edited, or somewhere else.

*Takes `spec` (`Working`), `s` (`Story`), and `i` (`number`); returns `boolean`.*

Finds the position in the spec's was stories whose ID matches the s' ID, then returns whether the was is below 0 or the was is not the i or `spec.was.stories[was].title` is not the s' title or `spec.was.stories[was].…`.

*Source: [studio.ts:642–645](../../../../../packages/studio/src/page/studio.ts#L642-L645)*

### `ruleChanged(spec, s, r, j)`

*Takes `spec` (`Working`), `s` (`Story`), `r` (`Rule`), and `j` (`number`); returns `boolean`.*

Finds the entry in the spec's was stories where `x.rules.some((y) => y.id === r.id)`, sets the was to `home?.rules.findIndex((y) => y.id === r.id) ?? -1`, and returns whether the home is missing or the home's ID is not the s' ID or the was is not the j or `home.rules[was].title` is not the r's title or `home.rules…`.

*Source: [studio.ts:646–650](../../../../../packages/studio/src/page/studio.ts#L646-L650)*

### `soleHeading(titles, title)`

Whether `title` is non-empty and appears once among `titles` (spec/outline.md, "Every story and rule needs a heading, unique where it is").

*Takes `titles` (`string[]`) and `title` (`string`); returns `boolean`.*

Returns `!!title && titles.filter((t) => t === title).length === 1`.

*Source: [studio.ts:652](../../../../../packages/studio/src/page/studio.ts#L652)*

### `merge(snap, mine)`

The specs on disk, with the ones this page changed kept, and those that changed on disk underneath them noted.

*Takes `snap` (`Snapshot`) and `mine` (`Working[]`); returns `Working[]`.*

- Sets the keys to `(specs: Working[]) => new Map(specs.flatMap((w) => nodesOfOutline(w.file, w.outline…`.
- Calls `keys(mine)`.
- Sets the out to an empty list.
- Updates `S.conflicts = []`.
- Walks through each d in the mine:
  - When `isDirty(d)`:
    - If `(snap.specs.find((x) => x.file === d.file)?.hash ?? null) !== d.base`, appends its file to the s' conflicts.
    - Appends the d to the out.
- Walks through each f in the snap's specs:
  - If `!out.some((o) => o.file === f.file)`, appends `working(f)` to the out.
- Calls `out.sort((a, b) => specOrder(a.file, b.file, snap.specDir))`.
- Calls `keys(out)`.
- Sets the ID to key to whether `new Map<string, string>()`.
- For each `[k, v]` in `before`:
  - Saves the v in the ID to key.
- Sets the remap to `(id: string) => { const key = idToKey.get(id); return key ? after.get(key) : id; }`.
- Updates `S.open = new Set([...S.open].flatMap((id) => remap(id) ?? []))`.
- Updates `S.collapsedRules = new Set([...S.collapsedRules].flatMap((id) => remap(id) ?? …`.
- Updates `S.editing = new Set([...S.editing].flatMap((id) => remap(id) ?? []))`.
- Updates `S.items = new Map([...S.items].flatMap(([id, v]) => { const to = rema…`.
- Evicts any entries from the s' draft graphs where `!out.some((w) => w.file === f && isDirty(w))`.
- Increments the structure ver.
- Returns the out.

*Source: [studio.ts:655–682](../../../../../packages/studio/src/page/studio.ts#L655-L682)*

### `query()`

Which project a request is about; the server's own choice until the page knows.

*Returns `string`.*

Returns S.project ? `?project=${encodeURIComponent(S.project)}` : ".

*Source: [studio.ts:687](../../../../../packages/studio/src/page/studio.ts#L687)*

### `api(route, body?)`

*Takes `route` (`string`) and optional `body`; asynchronously returns `Promise<any>`.*

Awaits `fetch(`/api/${route}${query()}`, body === undefined ? {} : { method: "POST", headers: {…`, awaits `res.json().catch(() => ({}))`, throws `Object.assign(new Error(json.error ?? res.statusText), { status: res.status, bo…` if the response's ok is missing, and returns the JSON.

*Source: [studio.ts:688–693](../../../../../packages/studio/src/page/studio.ts#L688-L693)*

### `postSim(body)`

*Takes `body` (`{ module: string; state?: unknown; event?: unknown; by?: un…`); returns `Promise<SimResult>`.*

Delegates to `api("sim", body)`.

*Source: [studio.ts:695–697](../../../../../packages/studio/src/page/studio.ts#L695-L697)*

### `clearPreviewCache()`

Updates the preview cache to nothing (`undefined`).

*Source: [studio.ts:702–704](../../../../../packages/studio/src/page/studio.ts#L702-L704)*

### `cachedPreview()`

*Returns `PreviewHostInfo | undefined`.*

Returns whether the preview cache exists and the preview cache's project is `S.project ? previewCache.value : undefined`.

*Source: [studio.ts:706–708](../../../../../packages/studio/src/page/studio.ts#L706-L708)*

### `fetchPreview()`

*Returns `Promise<PreviewHostInfo>`.*

- Sets the project to the s' project.
- Returns the preview cache's promise if the preview cache exists and the preview cache's project is the project.
- Sets the entry to `{ project, promise: (api("preview") as Promise<PreviewHostInfo>).then( (res) => { i…`.
- Updates the preview cache to the entry.
- Returns the entry's promise.

*Source: [studio.ts:710–729](../../../../../packages/studio/src/page/studio.ts#L710-L729)*

### `postGraph(file, text)`

*Takes `file` (`string`) and `text` (`string`); returns `Promise<SpecModelGraph>`.*

Delegates to `api("graph", { file, text })`.

*Source: [studio.ts:731–733](../../../../../packages/studio/src/page/studio.ts#L731-L733)*

### `refresh(published?)`

*Takes optional `published` (`{ specs: Map<string, { text: string | null; outline: Outlin…`).*

- Returns if `S.publishing` and the published is missing.
- Awaits `api("project")`.
- Sets the components to `shouldFetchComponents(snap) ? await api("components").catch((err: { status?: number…`.
- Returns if `S.publishing` and the published is missing.
- Sets the acknowledge to `(specs: Working[]) => specs.filter((spec) => { const sent = published?.specs.get(sp…`.
- When the published exists:
  - Updates `S.specs = acknowledge(S.specs)`.
  - Updates `S.history = S.history.slice(published.history).map(acknowledge)`.
- Calls `Boolean(S.components?.components.length)`.
- Updates `S.snap = snap`.
- Updates the last reported dirty to the snap's session unpublished.
- Updates `S.components = components`.
- If the had components is missing and `Boolean(components?.components.length)`, calls `clearPreviewCache()`.
- If the components is missing and the s' view is "components" or the s' view is "split", updates `S.view = "specs"`.
- Updates `S.specs = merge(snap, S.specs)`.
- If `!S.specs.some((s) => s.file === S.sel)`, updates `S.sel = S.specs[0]?.file ?? ""`.
- Calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:735–768](../../../../../packages/studio/src/page/studio.ts#L735-L768)*

### `start(route, body?)`

Ask the server to act; what it refuses, the page says.

*Takes `route` (`string`) and optional `body`.*

Calls `api(route, body).catch((e: Error) => toast(e.message))`.

*Source: [studio.ts:771–773](../../../../../packages/studio/src/page/studio.ts#L771-L773)*

### `connect()`

Follow what the server says of the project, loading it all again whenever the connection opens.

*Returns `() => void`.*

- Sets the events to `new EventSource(`/api/events${query()}`)`.
- Sets the load to `async () => { const { projects, open } = await api("projects") as { projects: { id:…`.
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

Calls `specOf(r)` (The spec a result is about, if it is about one.), then returns `r.rules?.[0] ?? (file ? { file } : undefined)`.

*Source: [studio.ts:806–809](../../../../../packages/studio/src/page/studio.ts#L806-L809)*

### `failing(results?)`

A check's failing results that stop the work: all but review's, which wait on them or on a sign-off. Where the project needs no sign-off, review's are what stop it once nothing else fails.

*Takes optional `results` (`Result[]`); returns `Result[]`.*

Calls `results.filter((r) => !r.ok && r.stage !== "review" && r.stage !== "skipped")`, then returns `stopped.length || S.snap?.signOff !== false ? stopped : results.filter((r) => !r.ok && r.…`.

*Source: [studio.ts:814–817](../../../../../packages/studio/src/page/studio.ts#L814-L817)*

### `failures`

Failing check results by the rules they concern (`nodeId`), and by the specs they concern.

*Returns `() => { byKey: Map<string, Result[]>; bySpec: Map<string, Result[]>; }`.*

Calls `once(() => S.snap?.check, () => { const byKey = new Map<string, Result[]>(); const bySp…` (`work()`, done again only when `key()` is another value.).

*Source: [studio.ts:820–829](../../../../../packages/studio/src/page/studio.ts#L820-L829)*

### `reveal(file, key?)`

Show the spec a result is about and open the rule it names.

*Takes `file` (`string`) and optional `key` (`string`).*

- Calls `select(file)`.
- Finds the entry in the s' specs whose file matches the file.
- Sets the node to `nodesOfOutline(file, spec.outline).find((n) => n.key === key)` when the spec exists and the key exists, otherwise `undef…`.
- Returns if the node is missing.
- Calls `ui(file, (node.rule ?? node.story).id)` (A story or rule on the page: `<file>#<number>`, or `<file>#head` for the title.).
- Calls `S.open.add(ui(file, node.story.id))`.
- Calls `S.open.add(id)`.
- Removes the ID from the s' collapsed rules.
- Calls `redraw()` (Redraw every component that reads the page's state.).
- If the pending reveal raf exists, calls `cancelAnimationFrame(pendingRevealRaf)`.
- Updates the pending reveal raf to `requestAnimationFrame(() => { pendingRevealRaf = 0; documen…`.

*Source: [studio.ts:834–849](../../../../../packages/studio/src/page/studio.ts#L834-L849)*

### `stagesOf(results, running)`

Where each stage stands in a check, running or done: failed, passed, skipped (a skipped result names its stages before its reason), or, while it runs, the first stage that has not reported yet. `simulated` counts the proof obligations accepted as simulated only.

*Takes `results` (`Result[]`) and `running` (`boolean`); returns `{ stage: "always" | "sometimes" | "review" | "model" | "replay" | "types" | "proof" | "tests" | "traces" | "verify" | "explore" | "prototype"; mark: StageMark; simulated: number; …`.*

Sets the skipped to `(r: Result) => (r.stage === "skipped" ? r.summary.split(/ of |: /)[0].split(/, | an…`, sets the waiting to the running, and delegates to `STAGES.map((stage) => { const own = results.filter((r) => r.stage === stage); const mar…`.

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

- Walks through each spec in the s' specs:
  - For each `[s, story]` in `spec.outline.stories.entries()`:
    - Returns `spec`, `s`, and `story` if `ui(spec.file, story.id)` is the ID.
    - Finds the position in the story's rules where `ui(spec.file, x.id)` is the ID.
    - Returns `{ spec, s, story, r, rule: story.rules[r] }` if the r is at least 0.

*Source: [studio.ts:879–885](../../../../../packages/studio/src/page/studio.ts#L879-L885)*

### `apply(spec, events)`

Apply events to a spec's outline, all or none: false, and nothing changed, if the outline refuses one.

*Takes `spec` (`Working`) and `events` (`Edit[]`); returns `boolean`.*

- Sets the o to the spec's outline.
- Walks through each e in the events:
  - Returns false if `!enabled(o, e)`.
  - Updates the o to `step(o, e)`.
- Updates `spec.outline = o`.
- If `events.some((e) => e.type !== "editRule")`, increments the structure ver.
- Calls `redraw()` (Redraw every component that reads the page's state.).
- Returns true.

*Source: [studio.ts:887–897](../../../../../packages/studio/src/page/studio.ts#L887-L897)*

### `remember()`

Every change but typing is undoable; typing is undone a whole edit at a time. A copy shares its outlines and texts, which no edit changes.

Appends `S.specs.map((s) => ({ ...s }))` to the s' history, then if the s's history length exceeds 50, calls `S.history.shift()`.

*Source: [studio.ts:899–902](../../../../../packages/studio/src/page/studio.ts#L899-L902)*

### `change(fn, message?)`

*Takes `fn` (`() => boolean | void`) and optional `message` (`string`).*

- Calls `remember()` (Every change but typing is undoable; typing is undone a whole edit at a time. A copy shares its outlines and texts, which no edit changes.).
- When `fn()` is false:
  - Updates `S.specs = S.history.pop()!`.
  - Delegates to `toast("The outline does not allow that")`.
- Increments the structure ver.
- Calls `redraw()` (Redraw every component that reads the page's state.).
- If the message exists, calls `toast(message, { label: "Undo", run: undo })`.

*Source: [studio.ts:903–909](../../../../../packages/studio/src/page/studio.ts#L903-L909)*

### `undo()`

- Calls `S.history.pop()`.
- Returns if the was is missing.
- Updates `S.specs = was`.
- Calls `S.editing.clear()`.
- Calls `S.items.clear()`.
- Calls `S.draftGraphs.clear()`.
- Increments the structure ver.
- Calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:910–919](../../../../../packages/studio/src/page/studio.ts#L910-L919)*

### `focusLater(selector)`

Focus after the next redraw, keeping an active field's selection (spec/outline.md, "A rule's heading and body can be changed").

*Takes `selector` (`string`).*

If the pending focus raf exists, calls `cancelAnimationFrame(pendingFocusRaf)`, then updates the pending focus raf to `requestAnimationFrame(() => { pendingFocusRaf = 0; const el…`.

*Source: [studio.ts:923–932](../../../../../packages/studio/src/page/studio.ts#L923-L932)*

### `focusRow(id)`

Focus the line of a story or rule (./Spec.tsx, `Row`).

*Takes `id` (`string`).*

Delegates to `focusLater(`[data-uid="${cssEscape(id)}"] [data-row]`)` (Focus after the next redraw, keeping an active field's selection (spec/outline.md, "A rule's heading and body can be changed").).

*Source: [studio.ts:934](../../../../../packages/studio/src/page/studio.ts#L934)*

### `editNode(id, undoable?)`

Open a story or rule for editing, as one undoable change.

*Takes `id` (`string`) and optional `undoable` (`boolean`).*

- If the undoable exists and the s' editing does not contain the ID, calls `remember()` (Every change but typing is undoable; typing is undone a whole edit at a time. A copy shares its outlines and texts, which no edit changes.).
- Calls `find(id)` (Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions").).
- When `found?.rule` and the s' items does not contain the ID:
  - Calls `itemsOf(found.rule.body)`.
  - Saves the ID in the s' items.
- Calls `S.editing.add(id)`.
- Calls `S.open.add(id)`.
- Calls `redraw()` (Redraw every component that reads the page's state.).
- Calls `focusLater(`[data-uid="${cssEscape(id)}"] input[data-heading]`)` (Focus after the next redraw, keeping an active field's selection (spec/outline.md, "A rule's heading and body can be changed").).

*Source: [studio.ts:937–948](../../../../../packages/studio/src/page/studio.ts#L937-L948)*

### `doneEditing(id)`

Stop editing a story or rule; its edits stay in the working copy.

*Takes `id` (`string`).*

Removes the ID from the s' editing, removes the ID from the s' items, and calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:950–954](../../../../../packages/studio/src/page/studio.ts#L950-L954)*

### `toggle(id)`

*Takes `id` (`string`).*

If `!S.open.delete(id)`, calls `S.open.add(id)`, then calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:955–958](../../../../../packages/studio/src/page/studio.ts#L955-L958)*

### `select(file, keepView?)`

*Takes `file` (`string`) and optional `keepView` (`boolean`).*

Updates `S.sel = file`, if the keep view is missing or the s' view is "components" or the s' view is "prototypes", updates `S.view = "specs"`, updates `S.peekComponent = undefined`, and calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:959–964](../../../../../packages/studio/src/page/studio.ts#L959-L964)*

### `addStory(spec)`

spec/outline.md, "Story: Shape the outline"

*Takes `spec` (`Working`).*

Sets the ID to the spec's outline counter, then calls `change(() => apply(spec, { type: "addStory", at: spec.outline.stories.length, title: "S…`.

*Source: [studio.ts:967–970](../../../../../packages/studio/src/page/studio.ts#L967-L970)*

### `addRule(spec, s)`

*Takes `spec` (`Working`) and `s` (`number`).*

Sets the ID to the spec's outline counter, calls `S.open.add(ui(spec.file, spec.outline.stories[s].id))`, and calls `change(() => apply(spec, { type: "addRule", s, at: spec.outline.stories[s].rules.length…`.

*Source: [studio.ts:971–975](../../../../../packages/studio/src/page/studio.ts#L971-L975)*

### `addRuleFromGraph(spec, storyTitle, heading, quint, prose?)`

Add a rule (and its story if missing) from the visual StateGraph editor, as real outline events.

*Takes `spec` (`Working`), `storyTitle` (`string`), `heading` (`string`), `quint` (`string`), and optional `prose` (`string`); returns `boolean`.*

- Sets the title to storyTitle.trim() || "Story: Transitions.
- Calls `heading.trim()`.
- Returns false if the rule title is missing.
- Sets the items to `[ ...(prose.trim() ? [{ quint: false, text: prose.trim() }] : []), ...(quint.trim()…`.
- Sets the body to `bodyOf(items)` when `items.length`, otherwise "\n".
- Sets the ok to false.
- Calls `change(() => { const existing = spec.outline.stories.findIndex((s) => s.title.trim() ==…`.
- When the ok exists:
  - Calls `publishedText(spec)` (The text a spec would be published as: as it was if nothing changed, tidied if something did.).
  - If the text is set, reads `void postGraph(spec.file, text).then((g) => { S.draftGraphs.set(spec.file, g); redr…`.
- Returns the ok.

*Source: [studio.ts:977–1006](../../../../../packages/studio/src/page/studio.ts#L977-L1006)*

### `removeNode(id)`

*Takes `id` (`string`).*

Calls `find(id)` (Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions").), returns if the f is missing, and calls `change(() => apply(f.spec, f.rule ? { type: "removeRule", s: f.s, r: f.r! } : { type: "…`.

*Source: [studio.ts:1007–1011](../../../../../packages/studio/src/page/studio.ts#L1007-L1011)*

### `editStory(id, title, body)`

A story's heading and text, or a rule's heading and blocks, as one outline event (spec/outline.md).

*Takes `id` (`string`), `title` (`string`), and `body` (`string`).*

Calls `find(id)` (Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions").), then if the f exists, calls `apply(f.spec, { type: "editStory", s: f.s, title, body })` (Apply events to a spec's outline, all or none: false, and nothing changed, if the outline refuses one.).

*Source: [studio.ts:1013–1016](../../../../../packages/studio/src/page/studio.ts#L1013-L1016)*

### `editRule(id, title, items?)`

*Takes `id` (`string`), `title` (`string`), and optional `items` (`EditableItem[]`).*

Calls `find(id)` (Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions").), then if `f?.rule`, calls `apply(f.spec, { type: "editRule", s: f.s, r: f.r!, title, body: bodyOf(items) })` (Apply events to a spec's outline, all or none: false, and nothing changed, if the outline refuses one.).

*Source: [studio.ts:1017–1020](../../../../../packages/studio/src/page/studio.ts#L1017-L1020)*

### `retitle(spec, title, body)`

*Takes `spec` (`Working`), `title` (`string`), and `body` (`string`).*

Calls `apply(spec, { type: "retitle", title, body: textBody(body) })` (Apply events to a spec's outline, all or none: false, and nothing changed, if the outline refuses one.).

*Source: [studio.ts:1021–1023](../../../../../packages/studio/src/page/studio.ts#L1021-L1023)*

### `storyInto(at, story)`

The events that put a story, and its rules after it, into another spec at position `at`.

*Takes `at` (`number`) and `story` (`Story`); returns `Edit[]`.*

Returns `[ { type: "addStory", at, title: story.title, body: story.body, origin: story.origin }, .…`.

*Source: [studio.ts:1026–1029](../../../../../packages/studio/src/page/studio.ts#L1026-L1029)*

### `applyPair(firstSpec, firstEvents, secondSpec, secondEvents)`

*Takes `firstSpec` (`Working`), `firstEvents` (`Edit[]`), `secondSpec` (`Working`), and `secondEvents` (`Edit[]`); returns `boolean`.*

- Sets the first to the first spec's outline.
- Walks through each e in the first events:
  - Returns false if `!enabled(first, e)`.
  - Updates the first to `step(first, e)`.
- Sets the second to the second spec's outline.
- Walks through each e in the second events:
  - Returns false if `!enabled(second, e)`.
  - Updates the second to `step(second, e)`.
- Updates `firstSpec.outline = first`.
- Updates `secondSpec.outline = second`.
- Increments the structure ver.
- Calls `redraw()` (Redraw every component that reads the page's state.).
- Returns true.

*Source: [studio.ts:1031–1047](../../../../../packages/studio/src/page/studio.ts#L1031-L1047)*

### `move(dragged, target)`

Move a story or rule before or after another, into a story, or to the end of another spec: one outline event for a move within a spec, and a removal and additions, keeping each one's key, for a move between specs.

*Takes `dragged` (`string`) and `target` (`{ uid?: string; where?: "before" | "after"; spec?: string }`).*

Calls `find(dragged)` (Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions").), returns if the from is missing or the dragged is the target's uid, and calls `change(() => { if (target.spec) { const into = S.specs.find((s) => s.file === target.sp…`.

*Source: [studio.ts:1053–1082](../../../../../packages/studio/src/page/studio.ts#L1053-L1082)*

### `nudge(id, by)`

*Takes `id` (`string`) and `by` (`number`).*

Calls `find(id)` (Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions").), returns if the f is missing, calls `change(() => apply(f.spec, f.rule ? { type: "moveRule", s: f.s, r: f.r!, dest: f.s, at:…`, and calls `focusRow(id)` (Focus the line of a story or rule (./Spec.tsx, `Row`).).

*Source: [studio.ts:1083–1088](../../../../../packages/studio/src/page/studio.ts#L1083-L1088)*

### `newSpec(path)`

A new spec at `spec/<path>/index.md`, empty and unpublished, linked from the nearest spec above it, so publishing hands both to the agent (spec/index.md, "Story: Edit, then publish").

*Takes `path` (`string`).*

- Calls `specDir()`.
- Sets the file to ``${dir}/${path}/index.md``.
- If `!/^([a-z][A-Za-z0-9]*\/)*[a-z][A-Za-z0-9]*$/.test(path)`, delegates to `toast("A spec's path is names like billing or billing/payments")`.
- If `S.specs.some((s) => s.file === file || s.file === `${dir}/${path}.md`)`, delegates to `toast(`${file} already exists`)`.
- Calls `path.split("/").pop()`.
- Sets the empty to `{ title: name[0].toUpperCase() + name.slice(1), body: "\n", stories: [], counter: 1…`.
- Calls `change(() => { S.specs.push({ file, base: null, orig: null, was: empty, outline: empty,…`.

*Source: [studio.ts:1094–1112](../../../../../packages/studio/src/page/studio.ts#L1094-L1112)*

### `deleteSpec(spec, deleted)`

*Takes `spec` (`Working`) and `deleted` (`boolean`).*

Delegates to `change(() => { spec.deleted = deleted; }, deleted ? `${spec.file} will be deleted on pu…`.

*Source: [studio.ts:1113](../../../../../packages/studio/src/page/studio.ts#L1113)*

### `keepMine(file)`

A spec changed on disk while this page edits it: keep these edits over it, or take what is on disk.

*Takes `file` (`string`).*

- Finds the entry in `S.snap!.specs` whose file matches the file.
- Finds the entry in the s' specs whose file matches the file.
- Updates `mine.base = fresh?.hash ?? null`.
- Updates `mine.orig = fresh?.text ?? null`.
- Updates `S.conflicts = S.conflicts.filter((f) => f !== file)`.
- Calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:1116–1123](../../../../../packages/studio/src/page/studio.ts#L1116-L1123)*

### `takeTheirs(file)`

*Takes `file` (`string`).*

- Finds the entry in `S.snap!.specs` whose file matches the file.
- Updates `S.specs = S.specs.flatMap((s) => (s.file !== file ? [s] : fresh ? [wo…`.
- Updates `S.conflicts = S.conflicts.filter((f) => f !== file)`.
- Sets the prefix to ``${file}#``.
- Evicts any entries from the s' editing where the ID starts with prefix.
- Evicts any entries from the s' items where the ID starts with prefix.
- Removes the file from the s' draft graphs.
- Calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:1124–1133](../../../../../packages/studio/src/page/studio.ts#L1124-L1133)*

### `discard()`

spec/index.md, "Edits stay in the page until they are published or discarded"

Delegates to `change(() => { S.specs = S.snap!.specs.map(working); S.conflicts = []; S.editing.clear(…`.

*Source: [studio.ts:1135](../../../../../packages/studio/src/page/studio.ts#L1135)*

### `pipelineSteps()`

*Returns `PipelineStep[]`.*

- Sets the snap to the s' snap.
- Sets the dirty to `dirtySpecs().length`.
- Returns an empty list if the snap is missing.
- Sets `{ job: running, verdict, waiting }` to the snap's session.
- Sets the blocking to `failing(snap.check?.results).length`.
- Sets the review to the snap's review length.
- Returns `[ { name: "Edit", state: dirty ? "active" : "idle", count: dirty, label: dirty ? `${dirty…`.

*Source: [studio.ts:1140–1159](../../../../../packages/studio/src/page/studio.ts#L1140-L1159)*

### `publish(force?)`

--- publishing ------------------------------------------------------------------------------------------------------

*Takes optional `force` (`boolean`).*

- Returns if `S.publishing`.
- Calls `dirtySpecs()`.
- Sets the submitted to `new Map(dirty.map((spec) => [spec.file, { text: publishedText(spec), outline: spec.…`.
- Sets the history to the s's history length.
- Calls `dirty.filter((s) => !s.deleted).flatMap((spec) => nodesOfOutline(spec.file, spec.outlin…`.
- Updates `S.publishing = true`.
- Tries the following:
  - Awaits `api("publish", { files: dirty.map((s) => ({ file: s.file, base: s.base, text: submitted…`.
  If `error (e)` occurs:
    - Updates `S.publishing = false`.
    - Sets the error to the e.
    - If the error's status is not 409 or `!err.body?.conflicts`, delegates to `toast(err.message)`.
    - Updates `S.overwrite = err.body.conflicts`.
    - Delegates to `redraw()` (Redraw every component that reads the page's state.).
- Tries the following:
  - Awaits `refresh({ specs: submitted, history })`.
  If `error (e)` occurs:
    - Updates `S.publishing = false`.
    - Delegates to `toast(`Published; could not reload: ${(e as Error).message}`)`.
- Updates `S.publishing = false`.
- Calls `redraw()` (Redraw every component that reads the page's state.).
- Calls `toast("Published")`.

*Source: [studio.ts:1163–1189](../../../../../packages/studio/src/page/studio.ts#L1163-L1189)*
