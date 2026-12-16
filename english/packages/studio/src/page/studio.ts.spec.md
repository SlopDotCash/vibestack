# studio.ts

*Source: [packages/studio/src/page/studio.ts](../../../../../packages/studio/src/page/studio.ts) · TypeScript · rev `25afcacb5b06`*

## Data Shapes & Contracts

### `Working` *(Data Shape)* · [studio.ts:28](../../../../../packages/studio/src/page/studio.ts#L28)

One spec as this page holds it: the outline being edited, and what it was when loaded (`base` is its hash on disk).

| Field | Type | Notes |
| :--- | :--- | :--- |
| **file** | text | required |
| **base** | text or none | required |
| **orig** | text or none | required |
| **was** | `Outline` | required |
| **outline** | `Outline` | required |
| **deleted** | yes/no flag | required |

### `ProtoPickDraft` *(Data Shape)* · [studio.ts:34–41](../../../../../packages/studio/src/page/studio.ts#L34-L41)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **file** | text | required, read-only |
| **xy** | `PctPoint` | required, read-only |
| **sel** | text | optional, read-only |
| **txt** | text | optional, read-only |
| **at** | `PctPoint` | optional, read-only |
| **vp** | `PrototypeViewport` | optional, read-only |

### `EditableItem` *(Data Shape)* · [studio.ts:51](../../../../../packages/studio/src/page/studio.ts#L51)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **key** | number | required |

### `DragItem` *(Data Shape)* · [studio.ts:119](../../../../../packages/studio/src/page/studio.ts#L119)

What is being dragged, for drop targets across Spec and Rail.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **uid** | text | required |
| **kind** | "story" or "rule" | required |

### `PreviewHostInfo` *(Data Shape)* · [studio.ts:699](../../../../../packages/studio/src/page/studio.ts#L699)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **url** | text or none | required |
| **mode** | "embedded", "storybook", or "none" | required |
| **error** | text | optional |

### `PipelineStep` *(Data Shape)* · [studio.ts:1138](../../../../../packages/studio/src/page/studio.ts#L1138)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required |
| **state** | `StageState` | required |
| **count** | number | required |
| **label** | text | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`StudioView`** | type | `(typeof STUDIO_VIEWS)[number]` | [studio.ts:32](../../../../../packages/studio/src/page/studio.ts#L32) |
| **`StageMark`** | type | `"passed" \| "failed" \| "skipped" \| "running" \| ""` | [studio.ts:853](../../../../../packages/studio/src/page/studio.ts#L853) |
| **`StageState`** | type | `"idle" \| "todo" \| "active" \| "running" \| "ok" \| "bad"` | [studio.ts:1137](../../../../../packages/studio/src/page/studio.ts#L1137) |

## Behavior

### `ui(file, id)`

A story or rule on the page: `<file>#<number>`, or `<file>#head` for the title.

*Takes `file` (text) and `id` (number or `"head"`); returns text.*

Returns ``${file}#${id}``.

*Source: [studio.ts:30](../../../../../packages/studio/src/page/studio.ts#L30)*

### `STUDIO_VIEWS`

*Returns `["specs", "states", "components", "split", "prototypes"]`.*

Sets the studio views (`STUDIO_VIEWS`) to `["specs", "states", "components", "split", "prototypes"]`.

*Source: [studio.ts:31](../../../../../packages/studio/src/page/studio.ts#L31)*

### `startupView()`

*Returns `"specs" | "states" | "components" | "split" | "prototypes"`.*

Looks up "view" in the startup parameters, then returns the raw when the raw exists and `(STUDIO_VIEWS as readonly string[]).includes(raw)`, otherwise returns startupProto ? "prototypes" : "specs.

*Source: [studio.ts:45–49](../../../../../packages/studio/src/page/studio.ts#L45-L49)*

### `makeEditableItem(quint, text)`

*Takes `quint` (yes/no flag) and `text` (text); returns `EditableItem`.*

Returns `{ quint, text, key: ++nextItemKey }`.

*Source: [studio.ts:53](../../../../../packages/studio/src/page/studio.ts#L53)*

### `cssEscape(value)`

*Takes `value` (text); returns text.*

Returns whether the css (`CSS`) is not a undefined and `typeof CSS.escape` is `"function" ? CSS.escape(value) : valu…`.

*Source: [studio.ts:55–59](../../../../../packages/studio/src/page/studio.ts#L55-L59)*

### `S`

*Returns `{ projects: { id: string; name: string; }[]; project: string; snap: Snapshot | undefined; offline: boolean; specs: Working[]; sel: string; open: Set<string>; collapsedRules: Set<s…`.*

Sets `S` to an object containing `projects`, `id`, and `project`.

*Source: [studio.ts:61–107](../../../../../packages/studio/src/page/studio.ts#L61-L107)*

### `studioVersion()`

Current render revision of the studio store, incremented on each `redraw()`.

*Returns number.*

Returns the version.

*Source: [studio.ts:115](../../../../../packages/studio/src/page/studio.ts#L115)*

### `structureVersion()`

Structural revision of specs & stories (add/remove/move/retitle/merge/undo), excluding rule-body typing and job ticks.

*Returns number.*

Returns the structure ver.

*Source: [studio.ts:117](../../../../../packages/studio/src/page/studio.ts#L117)*

### `dragging`

*Returns `DragItem` or none.*

Sets the dragging to nothing (`null`).

*Source: [studio.ts:120](../../../../../packages/studio/src/page/studio.ts#L120)*

### `setDragging(next)`

*Takes `next` (`DragItem` or none).*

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

*Takes `l` (function returning nothing); returns function returning yes/no flag.*

Adds `l` to the listeners, then returns `() => listeners.delete(l)`.

*Source: [studio.ts:137](../../../../../packages/studio/src/page/studio.ts#L137)*

### `useStudio()`

The page's state, redrawn whenever it changes.

*Returns `{ projects: { id: string; name: string; }[]; project: string; snap: Snapshot | undefined; offline: boolean; specs: Working[]; sel: string; open: Set<string>; collapsedRules: Set<s…`.*

Calls `useSyncExternalStore(subscribe, () => version)`, then returns `S`.

*Source: [studio.ts:139–142](../../../../../packages/studio/src/page/studio.ts#L139-L142)*

### `useStudioSelector(selector, equals?)`

Subscribe to a derived slice of `S`, re-rendering only when `equals(prev, next)` is false.

*Takes `selector` (function returning `T`) and optional `equals` (function returning yes/no flag); returns `T`.*

Keeps a mutable reference `ref` across renders (starting at `{ has: false, value: undefined as T }`), then delegates to `useSyncExternalStore(subscribe, () => { const next = selector(); if (ref.current.has &&…`.

*Source: [studio.ts:144–152](../../../../../packages/studio/src/page/studio.ts#L144-L152)*

### `toast(text, action?)`

*Takes `text` (text) and optional `action` (`{ label: string; run: () => void }`).*

Updates `S.toast = { text, action }`, calls `clearTimeout(toastTimer)`, updates the toast timer to `setTimeout(() => { S.toast = undefined; redraw(); }, action…`, and calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:155–160](../../../../../packages/studio/src/page/studio.ts#L155-L160)*

### `setView(v)`

--- view, theme and navigation helpers ------------------------------------------------------------------------

*Takes `v` (`StudioView`).*

```mermaid
flowchart TD
    s1(["setView"])
    s2{"v is components or v is split and the s' co…?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["S.view = v"]
    s2 --> s4
    s5{"v is prototypes and S.selectedProto?"}
    s4 --> s5
    s6["S.protoFrameFile = S.selectedProto"]
    s5 -- "Yes" --> s6
    s7{"v is not specs?"}
    s5 --> s7
    s8["S.peekComponent = undefined"]
    s7 -- "Yes" --> s8
    s9["redraw()"]
    s7 --> s9
```

- Returns if `v` is "components" or `v` is "split" and the s' components is missing.
- Updates `S.view = v`.
- If `v` is "prototypes" and `S.selectedProto`, updates `S.protoFrameFile = S.selectedProto`.
- If `v` is not "specs", updates `S.peekComponent = undefined`.
- Calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:164–170](../../../../../packages/studio/src/page/studio.ts#L164-L170)*

### `setDensity(density)`

*Takes `density` ("prose" or "quint").*

Updates `S.density = density`, calls `S.collapsedRules.clear()`, and calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:172–176](../../../../../packages/studio/src/page/studio.ts#L172-L176)*

### `toggleRail()`

Updates `S.railCollapsed = !S.railCollapsed`, then calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:178–181](../../../../../packages/studio/src/page/studio.ts#L178-L181)*

### `ruleBodyVisible(id)`

*Takes `id` (text); returns yes/no flag.*

Returns whether `S.density === "quint" ? !S.collapsedRules.has(id) : S.open.has(id)`.

*Source: [studio.ts:183–185](../../../../../packages/studio/src/page/studio.ts#L183-L185)*

### `toggleRuleBody(id)`

*Takes `id` (text).*

```mermaid
flowchart TD
    s1(["toggleRuleBody"])
    s2{"the s' density is quint?"}
    s1 --> s2
    s3["Handle branch"]
    s2 -- "Yes" --> s3
    s4["redraw()"]
    s2 --> s4
```

- When the s' density is "quint":
  - If `!S.collapsedRules.delete(id)`, calls `S.collapsedRules.add(id)`.
- Otherwise:
  - If `!S.open.delete(id)`, calls `S.open.add(id)`.
- Calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:187–194](../../../../../packages/studio/src/page/studio.ts#L187-L194)*

### `setAllStoriesOpen(spec, open)`

*Takes `spec` (`Working`) and `open` (yes/no flag).*

- Walks through each story in the spec's outline stories:
  - Calls `ui(spec.file, story.id)` (A story or rule on the page: `<file>#<number>`, or `<file>#head` for the title.).
  - When the open exists:
    - Calls `S.open.add(id)`.
  - Otherwise:
    - Removes the ID from the s' open.
- Calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:196–203](../../../../../packages/studio/src/page/studio.ts#L196-L203)*

### `setDrawer(open)`

*Takes `open` (yes/no flag).*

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

*Takes `open` (yes/no flag).*

Updates `S.cmdOpen = open`, then calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:229–232](../../../../../packages/studio/src/page/studio.ts#L229-L232)*

### `setReviewOpen(open)`

*Takes `open` (yes/no flag).*

Updates `S.reviewOpen = open`, then calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:234–237](../../../../../packages/studio/src/page/studio.ts#L234-L237)*

### `openStateFocus(file, opts?)`

*Takes `file` (text) and optional `opts` (`{ node?: string; edge?: string }`).*

- Updates `S.sel = file`.
- Updates `S.view = "states"`.
- Updates `S.focusNode = opts?.node`.
- Updates `S.focusEdge = opts?.edge`.
- Updates `S.peekComponent = undefined`.
- Calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:239–246](../../../../../packages/studio/src/page/studio.ts#L239-L246)*

### `openComponent(idOrName?)`

*Takes optional `idOrName` (text).*

- Returns if the s' components is missing.
- When the ID or name exists:
  - Finds the entry in the s's components components whose ID matches `idOrName || c.name === idOrName`.
  - Updates `S.selectedComponentId = match?.id ?? idOrName`.
- Updates `S.view = "components"`.
- Updates `S.peekComponent = undefined`.
- Calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:248–257](../../../../../packages/studio/src/page/studio.ts#L248-L257)*

### `prototypeUrl(slot, token, file, filesStamp)`

*Takes `slot` (number), `token` (text), `file` (text), and `filesStamp` (text); returns text.*

Joins `file.split("/").map(encodeURIComponent)` with "/", then returns ``/prototypes/${encodeURIComponent(token)}/${slot}/${encoded}?h=${encodeURIComponent(files…`.

*Source: [studio.ts:259–262](../../../../../packages/studio/src/page/studio.ts#L259-L262)*

### `isPctPoint(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is an array and the value's length is 2 and `typeof value[0]` is "number" and `Number.isFi…`.

*Source: [studio.ts:271–278](../../../../../packages/studio/src/page/studio.ts#L271-L278)*

### `parseProtoMessage(data)`

*Takes `data`; returns optional `ProtoToParentMessage`.*

```mermaid
flowchart TD
    s1(["parseProtoMessage"])
    s2{"the data is missing or the data is not an o…?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Set raw"]
    s2 --> s4
    s5{"the raw's type is vs-proto:ready and the ra…?"}
    s4 --> s5
    s6["Return { type: vs-proto:ready, file: raw.fi…"]
    s5 -- "Yes" --> s6
    s7{"the raw's type is vs-proto:pick and the raw…?"}
    s5 --> s7
    s8["Return { type: vs-proto:pick, token: raw.to…"]
    s7 -- "Yes" --> s8
    s9{"the raw's type is vs-proto:selectPin and th…?"}
    s7 --> s9
    s10["Return { type: vs-proto:selectPin, token: r…"]
    s9 -- "Yes" --> s10
    s11(["Return undefined"])
    s9 --> s11
```

- Returns nothing (`undefined`) if the data is missing or the data is not an object.
- Sets the raw to the data.
- Returns a `"vs-proto:ready"` record with `file` and `title` if the raw's type is "vs-proto:ready" and the raw's file is a string and the raw's title is a string.
- Returns a `"vs-proto:pick"` record with `token`, `file` and `xy` if the raw's type is "vs-proto:pick" and the raw's token is a string and the raw's file is a string and the raw's xy is a pct point.
- Returns a `"vs-proto:selectPin"` record with `token` and `id` when the raw's type is "vs-proto:selectPin" and the raw's token is a string and the raw's ID is a string, otherwise returns nothing (`undefined`).

*Source: [studio.ts:280–301](../../../../../packages/studio/src/page/studio.ts#L280-L301)*

### `currentProtoPins(file)`

*Takes `file` (text); returns list of `ProtoPin`.*

- Sets the notes to `S.prototypes?.notes` (falling back to an empty list).
- Sets the pins to an empty list.
- Walks through each `n` in the notes:
  - If its file is the file, appends an object containing `id`, `num`, and `xy` to the pins.
- Returns the pins.

*Source: [studio.ts:303–318](../../../../../packages/studio/src/page/studio.ts#L303-L318)*

### `postToProto(msg)`

*Takes `msg` (`ParentToProtoMessage`).*

Sets the win to `protoFrame?.contentWindow`, returns if the win is missing, and calls `win.postMessage(msg, "*")`.

*Source: [studio.ts:320–324](../../../../../packages/studio/src/page/studio.ts#L320-L324)*

### `syncProtoBridge()`

```mermaid
flowchart TD
    s1(["syncProtoBridge"])
    s2{"the s' view is not prototypes or the protot…?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["Set file"]
    s2 --> s4
    s5{"the file is missing?"}
    s4 --> s5
    s6["Return void"]
    s5 -- "Yes" --> s6
    s7["Set message"]
    s5 --> s7
    s8["Serializes msg to JSON"]
    s7 --> s8
    s9{"the key is the last prototype sync key?"}
    s8 --> s9
    s10["Return void"]
    s9 -- "Yes" --> s10
    s11["lastProtoSyncKey = key"]
    s9 --> s11
    s12["postToProto(msg)"]
    s11 --> s12
```

- Returns if the s' view is not "prototypes" or the prototype ready is missing or the prototype token is missing or `!protoFrame?.contentWindow`.
- Sets the file to the s' selected prototype (falling back to `S.prototypes?.files[0]?.file`).
- Returns if the file is missing.
- Sets the message to a `"vs-proto:sync"` record with `token`, `mode` and `pins`.
- Serializes `msg` to JSON.
- Returns if the key is the last prototype sync key.
- Updates the last prototype sync key to the key.
- Calls `postToProto(msg)`.

*Source: [studio.ts:326–341](../../../../../packages/studio/src/page/studio.ts#L326-L341)*

### `sendProtoFocus(note)`

*Takes `note` (`PrototypeNote`).*

Returns if the prototype ready is missing or the prototype token is missing, then calls `postToProto({ type: "vs-proto:focus", token: protoToken, id: note.id, ...(note.sel ? { …`.

*Source: [studio.ts:343–352](../../../../../packages/studio/src/page/studio.ts#L343-L352)*

### `attachProtoFrame(el)`

*Takes `el` (`HTMLIFrameElement` or none); returns optional function returning `void)`.*

```mermaid
flowchart TD
    s1(["attachProtoFrame"])
    s2{"the element is missing?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["protoFrame = el"]
    s2 --> s4
    s5["protoReady = false"]
    s4 --> s5
    s6["protoToken = undefined"]
    s5 --> s6
    s7["lastProtoSyncKey ="]
    s6 --> s7
    s8["Set onMessage(ev)"]
    s7 --> s8
    s9["window.addEventListener(message, onMessage)"]
    s8 --> s9
    s10["window.removeEventListener(message, onMessage)"]
    s9 --> s10
    s11{"the prototype frame is the element?"}
    s10 --> s11
    s12["protoFrame = null"]
    s11 -- "Yes" --> s12
```

- Returns if the element is missing.
- Updates the prototype frame to the element.
- Updates the prototype ready to false.
- Updates the prototype token to nothing (`undefined`).
- Updates the last prototype sync key to "".
- Helper **`onMessage(ev)`:**
  - Sets the win to `protoFrame?.contentWindow`.
  - Returns if the win is missing or the ev's source is not the win or the ev's origin is not "null".
  - Calls `parseProtoMessage(ev.data)`.
  - Returns if the message is missing.
  - When the message's type is "vs-proto:ready":
    - Updates the prototype token to `crypto.randomUUID()`.
    - Updates the prototype ready to true.
    - Updates the last prototype sync key to "".
    - When `S.prototypes?.files.some((f) => f.file === msg.file)` and the s' selected prototype is not the message's file:
      - Updates `S.selectedProto = msg.file`.
      - If `S.protoPick` and the s's prototype pick file is not the message's file, updates `S.protoPick = undefined`.
    - Calls `redraw()` (Redraw every component that reads the page's state.).
    - Sets the active file to the s' selected prototype (falling back to the message's file).
    - When the pending prototype focus exists and the pending prototype focus' file is the active file:
      - Sets the note to the pending prototype focus.
      - Updates the pending prototype focus to nothing (`undefined`).
      - Calls `sendProtoFocus(note)`.
    - Returns.
  - Returns if the prototype token is missing or the message's token is not the prototype token.
  - When the message's type is "vs-proto:pick":
    - Sets the target file to the message's file when `S.prototypes?.files.some((f) => f.file === msg.file)`, otherwise the s' selected prototype.
    - Returns if the target file is missing.
    - Updates `S.protoPick = { file: targetFile, xy: msg.xy, ...(msg.sel ? { sel: msg.se…`.
    - Updates `S.protoNotesOpen = true`.
    - Calls `redraw()` (Redraw every component that reads the page's state.).
    - Returns.
  - When the message's type is "vs-proto:selectPin":
    - Updates `S.activeProtoNoteId = msg.id`.
    - Updates `S.protoNotesOpen = true`.
    - Calls `redraw()` (Redraw every component that reads the page's state.).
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

*Takes optional `file` (text) and optional `noteId` (text).*

```mermaid
flowchart TD
    s1(["openPrototype"])
    s2["Set was prototypes"]
    s1 --> s2
    s3["Set target"]
    s2 --> s3
    s4["Boolean(target && target !== S.selectedProto)"]
    s3 --> s4
    s5{"the target exists?"}
    s4 --> s5
    s6["S.selectedProto = target"]
    s5 -- "Yes" --> s6
    s7["Set note"]
    s5 --> s7
    s8{"the note ID is present?"}
    s7 --> s8
    s9["S.activeProtoNoteId = noteId"]
    s8 -- "Yes" --> s9
    s10["S.view = prototypes"]
    s8 --> s10
    s11["S.peekComponent = undefined"]
    s10 --> s11
    s12{"the note exists?"}
    s11 --> s12
    s13["Handle branch"]
    s12 -- "Yes" --> s13
    s14["redraw()"]
    s12 --> s14
```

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

*Takes `viewport` ("desktop" or "mobile").*

Returns if the s' prototype viewport is the viewport, updates `S.protoViewport = viewport`, and calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:463–467](../../../../../packages/studio/src/page/studio.ts#L463-L467)*

### `setProtoNotesOpen(open)`

*Takes `open` (yes/no flag).*

Returns if the s' prototype notes open is the open, updates `S.protoNotesOpen = open`, and calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:469–473](../../../../../packages/studio/src/page/studio.ts#L469-L473)*

### `startProtoPageNote(file)`

*Takes `file` (text).*

Updates `S.protoPick = { file, xy: [50, 8], ...(S.protoViewport === "mobile" ? { v…`, updates `S.protoNotesOpen = true`, and calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:475–483](../../../../../packages/studio/src/page/studio.ts#L475-L483)*

### `clearProtoPick()`

Returns if the s' prototype pick is missing, updates `S.protoPick = undefined`, and calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:485–489](../../../../../packages/studio/src/page/studio.ts#L485-L489)*

### `reloadPrototype()`

- Sets the active to the s' selected prototype (falling back to `S.prototypes?.files[0]?.file`).
- Returns if the active is missing.
- Updates `S.protoFrameFile = active`.
- Increments the s' prototype reload nonce.
- Calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:491–497](../../../../../packages/studio/src/page/studio.ts#L491-L497)*

### `applyPrototypesSnapshot(snap)`

*Takes `snap` (`PrototypesSnapshot`).*

```mermaid
flowchart TD
    s1(["applyPrototypesSnapshot"])
    s2["Set previous"]
    s1 --> s2
    s3["Set files changed"]
    s2 --> s3
    s4["S.prototypes = snap"]
    s3 --> s4
    s5{"the s' selected prototype is missing or !sn…?"}
    s4 --> s5
    s6["S.selectedProto = snap.files[0]?.file"]
    s5 -- "Yes" --> s6
    s7{"S.activeProtoNoteId and !snap.notes.some((n…?"}
    s5 --> s7
    s8["S.activeProtoNoteId = undefined"]
    s7 -- "Yes" --> s8
    s9["redraw()"]
    s7 --> s9
```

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

*Asynchronously returns optional `PrototypesSnapshot`.*

- Sets the seq to `++protoReqSeq`.
- Awaits `api("prototypes")`.
- Returns nothing (`undefined`) if the seq is not the prototype request seq.
- Calls `applyPrototypesSnapshot(snap)`.
- Returns the snap.

*Source: [studio.ts:516–522](../../../../../packages/studio/src/page/studio.ts#L516-L522)*

### `mutatePrototypeNote(op)`

*Takes `op` (`ProtoNoteOp`); asynchronously returns optional `ProtoNoteMutationResult`.*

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

*Takes optional `name` (text).*

Updates `S.peekComponent = !name || S.peekComponent === name ? undefined : name`, then calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:564–567](../../../../../packages/studio/src/page/studio.ts#L564-L567)*

### `isDarkTheme()`

*Returns yes/no flag.*

Returns whether the s' theme is "dark" or `(S.theme === "system" && typeof window !== "undefined" && window.ma…`.

*Source: [studio.ts:569–571](../../../../../packages/studio/src/page/studio.ts#L569-L571)*

### `toggleTheme()`

Updates `S.theme = isDarkTheme() ? "light" : "dark"`, calls `document.documentElement.classList.remove("light", "dark")`, calls `document.documentElement.classList.add(S.theme)`, and calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:573–578](../../../../../packages/studio/src/page/studio.ts#L573-L578)*

### `stripQuote(body)`

Strip leading Markdown blockquote `> ` markers from a story narrative for clean inline editing.

*Takes `body` (text); returns text.*

- Trims whitespace from `body`.
- Returns "" if the trimmed is missing.
- Splits `trimmed` on "\n".
- If `lines.every((l) => !l.trim() || /^\s*>/.test(l))`, trims whitespace from `lines.map((l) => l.replace(/^\s*>\s?/, "")).join("\n")`.
- Returns the trimmed.

*Source: [studio.ts:581–589](../../../../../packages/studio/src/page/studio.ts#L581-L589)*

### `quoteBody(text)`

Format a story narrative as a Markdown blockquote; empty text becomes a blank line.

*Takes `text` (text); returns text.*

Trims whitespace from `text`, returns "\n" if the trimmed is missing, joins `trimmed.split("\n").map((l) => (l.trim() ? (l.trimStart().startsWith(">") ? l.trimStart() : `> ${l}`) : ">"))` with "\n", and returns ``\n${quoted}\n\n``.

*Source: [studio.ts:592–597](../../../../../packages/studio/src/page/studio.ts#L592-L597)*

### `working(spec)`

--- the working copy ------------------------------------------------------------------------------------------

*Takes `spec` (`SpecView`); returns `Working`.*

Returns an object containing `file`, `base`, `orig`, `was`, and `outline`.

*Source: [studio.ts:601](../../../../../packages/studio/src/page/studio.ts#L601)*

### `once(key, work)`

`work()`, done again only when `key()` is another value.

*Takes `key` (function returning any value) and `work` (function returning `T`); returns function returning `T`.*

- Sets the at to the once.
- Sets the value to nothing (`undefined`).
- Calls `key()`.
- When `k` is not the at:
  - Updates the at to `k`.
  - Updates the value to `work()`.
- Returns the value.

*Source: [studio.ts:603–606](../../../../../packages/studio/src/page/studio.ts#L603-L606)*

### `publishedText(spec)`

The text a spec would be published as: as it was if nothing changed, tidied if something did.

*Takes `spec` (`Working`); returns text or none.*

Returns nothing (`null`) if `spec.deleted`, sets the text to `written.get(spec.outline)` (falling back to `{ raw: textOf(spec.outline) }`), saves the spec's outline in the written, and returns whether `text.raw === spec.orig ? text.raw : (text.tidy ??= textOf(spec.outline, true))`.

*Source: [studio.ts:610–615](../../../../../packages/studio/src/page/studio.ts#L610-L615)*

### `isDirty(spec)`

*Takes `spec` (`Working`); returns yes/no flag.*

Returns whether `spec.deleted` or the spec's orig is not set or `publishedText(spec)` is not the spec's orig.

*Source: [studio.ts:616](../../../../../packages/studio/src/page/studio.ts#L616)*

### `dirtySpecs()`

*Returns list of `Working`.*

Filters the s' specs to items `isDirty`.

*Source: [studio.ts:617](../../../../../packages/studio/src/page/studio.ts#L617)*

### `session()`

The session as this page sees it: the server's, and whether there is anything to publish.

*Returns `Session`.*

Returns `{ ...S.snap!.session, unpublished: dirtySpecs().length > 0 }`.

*Source: [studio.ts:619](../../../../../packages/studio/src/page/studio.ts#L619)*

### `can(event)`

*Takes `event` (`SessionEvent`).*

Returns whether `!!S.snap` and `allowed(session(), event)`.

*Source: [studio.ts:620](../../../../../packages/studio/src/page/studio.ts#L620)*

### `current()`

*Returns optional `Working`.*

Finds the entry in the s' specs whose file matches the s' sel.

*Source: [studio.ts:621](../../../../../packages/studio/src/page/studio.ts#L621)*

### `specDir()`

*Returns text.*

Returns S.snap?.specDir ?? "spec.

*Source: [studio.ts:622](../../../../../packages/studio/src/page/studio.ts#L622)*

### `specLabel(file)`

A spec's name in the rail: its path below specDir/, and its directory for an index.

*Takes `file` (text); returns text.*

Sets the prefix to ``${specDir()}/``, sets the direction to `file.slice(prefix.length)` when the file starts with prefix, otherwise the file, and returns rel.replace(/\.md$/, "").replace(/(^|\/)index$/, "") || "index.

*Source: [studio.ts:624–628](../../../../../packages/studio/src/page/studio.ts#L624-L628)*

### `clip(text, max)`

`text` cut to at most `max` characters, the last an ellipsis, and never between the halves of a surrogate pair.

*Takes `text` (text) and `max` (number); returns text.*

Calls `Array.from(text)`, then returns whether the chars' length exceeds `max ? `${chars.slice(0, max - 1).join("")}…` : text`.

*Source: [studio.ts:630–633](../../../../../packages/studio/src/page/studio.ts#L630-L633)*

### `graphOf(file)`

The state-machine and story-link graph of one spec, preferring a live draft graph for dirty specs.

*Takes `file` (text); returns optional `SpecModelGraph`.*

Finds the entry in the s' specs whose file matches the file, then returns whether the spec exists and `isDirty(spec) ? S.draftGraphs.get(file) : undefined` (falling back to `S.snap?.graphs?.[file]`).

*Source: [studio.ts:636–639](../../../../../packages/studio/src/page/studio.ts#L636-L639)*

### `storyChanged(spec, s, i)`

Whether a story or rule differs from what was loaded: new, edited, or somewhere else.

*Takes `spec` (`Working`), `s` (`Story`), and `i` (number); returns yes/no flag.*

Finds the position in the spec's was stories whose ID matches the s' ID, then returns whether the was is below 0 or the was is not `i` or `spec.was.stories[was].title` is not the s' title or `spec.was.stories[was].…`.

*Source: [studio.ts:642–645](../../../../../packages/studio/src/page/studio.ts#L642-L645)*

### `ruleChanged(spec, s, r, j)`

*Takes `spec` (`Working`), `s` (`Story`), `r` (`Rule`), and `j` (number); returns yes/no flag.*

Finds the entry in the spec's was stories where `x.rules.some((y) => y.id === r.id)`, sets the was to `home?.rules.findIndex((y) => y.id === r.id)` (falling back to -1), and returns whether the home is missing or the home's ID is not the s' ID or the was is not `j` or `home.rules[was].title` is not the r's title or `home.rules…`.

*Source: [studio.ts:646–650](../../../../../packages/studio/src/page/studio.ts#L646-L650)*

### `soleHeading(titles, title)`

Whether `title` is non-empty and appears once among `titles` (spec/outline.md, "Every story and rule needs a heading, unique where it is").

*Takes `titles` (list of text) and `title` (text); returns yes/no flag.*

Returns `!!title && titles.filter((t) => t === title).length === 1`.

*Source: [studio.ts:652](../../../../../packages/studio/src/page/studio.ts#L652)*

### `merge(snap, mine)`

The specs on disk, with the ones this page changed kept, and those that changed on disk underneath them noted.

*Takes `snap` (`Snapshot`) and `mine` (list of `Working`); returns list of `Working`.*

```mermaid
flowchart TD
    s1(["merge"])
    s2["Set keys(specs)"]
    s1 --> s2
    s3["keys(mine)"]
    s2 --> s3
    s4["Set out"]
    s3 --> s4
    s5["S.conflicts = []"]
    s4 --> s5
    s6["For each d in mine"]
    s5 --> s6
    s7["For each f in snap.specs"]
    s6 --> s7
    s8["Sorts out"]
    s7 --> s8
    s9["keys(out)"]
    s8 --> s9
    s10["Set ID to key"]
    s9 --> s10
    s11["For each [k, v] in before"]
    s10 --> s11
    s12["Set remap(id)"]
    s11 --> s12
    s13["S.open = new Set([...S.open].flatMap((id) = r…"]
    s12 --> s13
    s14["S.collapsedRules = new Set([...S.collapsedRul…"]
    s13 --> s14
    s15["S.editing = new Set([...S.editing].flatMap((i…"]
    s14 --> s15
    s16["S.items = new Map([...S.items].flatMap(([id, …"]
    s15 --> s16
    s17["For each f in [...S.draftGraphs.keys()]"]
    s16 --> s17
    s18["Increments structureVer"]
    s17 --> s18
    s19(["Return out"])
    s18 --> s19
```

- Helper **`keys(specs)`** — Returns `new Map(specs.flatMap((w) => nodesOfOutline(w.file, w.outline).map((n) => [n.id, ui(w.fil…`.
- Calls `keys(mine)`.
- Sets the out to an empty list.
- Updates `S.conflicts = []`.
- Walks through each `d` in the mine:
  - When `d` is dirty:
    - If `(snap.specs.find((x) => x.file === d.file)?.hash ?? null) !== d.base`, appends its file to the s' conflicts.
    - Appends `d` to the out.
- Walks through each `f` in the snap's specs:
  - If `!out.some((o) => o.file === f.file)`, appends `working(f)` to the out.
- Sorts `out`.
- Calls `keys(out)`.
- Sets the ID to key to `new Map<string, string>()`.
- Walks through each entry (`k` and `v`) in the before:
  - Saves `v` in the ID to key.
- Helper **`remap(id)`** — Looks up the ID in the ID to key, then returns `key ? after.get(key) : id`.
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

*Returns text.*

Returns S.project ? `?project=${encodeURIComponent(S.project)}` : ".

*Source: [studio.ts:687](../../../../../packages/studio/src/page/studio.ts#L687)*

### `api(route, body?)`

*Takes `route` (text) and optional `body`; asynchronously returns any value.*

Awaits `fetch(`/api/${route}${query()}`, body === undefined ? {} : { method: "POST", headers: {…`, awaits `res.json().catch(() => ({}))`, throws `Object.assign(new Error(json.error ?? res.statusText), { status: res.status, bo…` if the response's ok is missing, and returns the JSON.

*Source: [studio.ts:688–693](../../../../../packages/studio/src/page/studio.ts#L688-L693)*

### `postSim(body)`

*Takes `body` (`{ module: string; state?: unknown; event?: unknown; by?: un…`); asynchronously returns `SimResult`.*

Delegates to `api("sim", body)`.

*Source: [studio.ts:695–697](../../../../../packages/studio/src/page/studio.ts#L695-L697)*

### `clearPreviewCache()`

Updates the preview cache to nothing (`undefined`).

*Source: [studio.ts:702–704](../../../../../packages/studio/src/page/studio.ts#L702-L704)*

### `cachedPreview()`

*Returns optional `PreviewHostInfo`.*

Returns whether the preview cache exists and the preview cache's project is `S.project ? previewCache.value : undefined`.

*Source: [studio.ts:706–708](../../../../../packages/studio/src/page/studio.ts#L706-L708)*

### `fetchPreview()`

*Asynchronously returns `PreviewHostInfo`.*

- Sets the project to the s' project.
- Returns the preview cache's promise if the preview cache exists and the preview cache's project is the project.
- Sets the entry to `{ project, promise: (api("preview") as Promise<PreviewHostInfo>).then( (res) => { i…`.
- Updates the preview cache to the entry.
- Returns the entry's promise.

*Source: [studio.ts:710–729](../../../../../packages/studio/src/page/studio.ts#L710-L729)*

### `postGraph(file, text)`

*Takes `file` (text) and `text` (text); asynchronously returns `SpecModelGraph`.*

Delegates to `api("graph", { file, text })`.

*Source: [studio.ts:731–733](../../../../../packages/studio/src/page/studio.ts#L731-L733)*

### `refresh(published?)`

*Takes optional `published` (`{ specs: Map<string, { text: string | null; outline: Outlin…`).*

```mermaid
flowchart TD
    s1(["refresh"])
    s2{"S.publishing and the published is missing?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["api(project)"]
    s2 --> s4
    s5["Set components"]
    s4 --> s5
    s6{"S.publishing and the published is missing?"}
    s5 --> s6
    s7["Return void"]
    s6 -- "Yes" --> s7
    s8["Set acknowledge(specs)"]
    s6 --> s8
    s9{"the published exists?"}
    s8 --> s9
    s10["S.specs = acknowledge(S.specs)"]
    s9 -- "Yes" --> s10
    s11["Boolean(S.components?.components.length)"]
    s9 --> s11
    s12["S.snap = snap"]
    s11 --> s12
    s13["lastReportedDirty = snap.session.unpublished"]
    s12 --> s13
    s14["S.components = components"]
    s13 --> s14
    s15{"the had components is missing and Boolean(c…?"}
    s14 --> s15
    s16["clearPreviewCache()"]
    s15 -- "Yes" --> s16
    s17{"the components is missing and the s' view i…?"}
    s15 --> s17
    s18["S.view = specs"]
    s17 -- "Yes" --> s18
    s19["S.specs = merge(snap, S.specs)"]
    s17 --> s19
    s20{"!S.specs.some((s) = s.file === S.sel)?"}
    s19 --> s20
    s21["S.sel = S.specs[0]?.file ??"]
    s20 -- "Yes" --> s21
    s22["redraw()"]
    s20 --> s22
```

- Returns if `S.publishing` and the published is missing.
- Awaits `api("project")`.
- Sets the components to `shouldFetchComponents(snap) ? await api("components").catch((err: { status?: number…`.
- Returns if `S.publishing` and the published is missing.
- Helper **`acknowledge(specs)`** — Filters the specs to items where `{ const sent = published?.specs.get(spec.file); i…`.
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

*Takes `route` (text) and optional `body`.*

Calls `api(route, body).catch((e: Error) => toast(e.message))`.

*Source: [studio.ts:771–773](../../../../../packages/studio/src/page/studio.ts#L771-L773)*

### `connect()`

Follow what the server says of the project, loading it all again whenever the connection opens.

*Returns function returning nothing.*

```mermaid
flowchart TD
    s1(["connect"])
    s2["Set events"]
    s1 --> s2
    s3["Set load()"]
    s2 --> s3
    s4["events.onopen = () = { S.offline = false; cle…"]
    s3 --> s4
    s5["events.onerror = () = { S.offline = true; red…"]
    s4 --> s5
    s6["Set events.addEventListener(files)"]
    s5 --> s6
    s7["Set events.addEventListener(prototypes)"]
    s6 --> s7
    s8["Set events.addEventListener(job)"]
    s7 --> s8
    s9(["Return () = events.close()"])
    s8 --> s9
```

- Sets the events to `new EventSource(`/api/events${query()}`)`.
- Helper **`load()`:**
  - Awaits `api("projects")`.
  - Updates `S.projects = projects`.
  - Updates `S.project ||= open`.
  - Runs `refresh()` and `refreshPrototypes().catch((e: Error) => toast(e.message))` concurrently.
- Updates `events.onopen = () => { S.offline = false; clearPreviewCache(); load().catc…`.
- Updates `events.onerror = () => { S.offline = true; redraw(); }`.
- Helper **`events.addEventListener("files")`** — Calls `refresh().catch((e: Error) => toast(e.message))`.
- Helper **`events.addEventListener("prototypes")`** — Calls `refreshPrototypes().catch((e: Error) => toast(e.message))`.
- Helper **`events.addEventListener("job")`:**
  - Returns if the s' snap is missing.
  - Parses `(e as MessageEvent).data` as JSON.
  - Sets the ended to S.snap.session.job !== "Idle" && session.job === "Idle.
  - Sets the moved to whether the s's snap session previewing is not the session's previewing or the s's snap app URL is not the app's URL.
  - Calls `Object.assign(S.snap, { session, jobs, check, app })`.
  - If the moved exists and `S.drawer`, calls `findDevice()` (Ask the server where a device opens the app now, showing nothing of an earlier answer and keeping only the latest one.).
  - When the ended exists:
    - Calls `refresh().catch((error: Error) => toast(error.message))`.
  - Otherwise:
    - Calls `redraw()` (Redraw every component that reads the page's state.).
- Returns `() => events.close()`.

*Source: [studio.ts:776–799](../../../../../packages/studio/src/page/studio.ts#L776-L799)*

### `specOf(r)`

The spec a result is about, if it is about one.

*Takes `r` (`Result`); returns optional text.*

Returns `r.where?.startsWith(`${specDir()}/`) ? r.where : S.snap?.specs.find((s) => `${s.module}.t…`.

*Source: [studio.ts:804](../../../../../packages/studio/src/page/studio.ts#L804)*

### `locate(r)`

Where on the page a result belongs: the rules it concerns, or else its spec.

*Takes `r` (`Result`); returns optional `{ file: string; key?: string; }`.*

Calls `specOf(r)` (The spec a result is about, if it is about one.), then returns `r.rules?.[0]` (falling back to `(file ? { file } : undefined)`).

*Source: [studio.ts:806–809](../../../../../packages/studio/src/page/studio.ts#L806-L809)*

### `failing(results?)`

A check's failing results that stop the work: all but review's, which wait on them or on a sign-off. Where the project needs no sign-off, review's are what stop it once nothing else fails.

*Takes optional `results` (list of `Result`); returns list of `Result`.*

Filters the results to items where its ok is missing and its stage is not "review" and its stage is not `"skippe…`, then returns `stopped.length || S.snap?.signOff !== false ? stopped : results.filter((r) => !r.ok && r.…`.

*Source: [studio.ts:814–817](../../../../../packages/studio/src/page/studio.ts#L814-L817)*

### `failures`

Failing check results by the rules they concern (`nodeId`), and by the specs they concern.

*Returns function returning `{ byKey: Map<string, Result[]>; bySpec: Map<string, Result[]>; }`.*

Calls `once(() => S.snap?.check, () => { const byKey = new Map<string, Result[]>(); const bySp…` (`work()`, done again only when `key()` is another value.).

*Source: [studio.ts:820–829](../../../../../packages/studio/src/page/studio.ts#L820-L829)*

### `reveal(file, key?)`

Show the spec a result is about and open the rule it names.

*Takes `file` (text) and optional `key` (text).*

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

*Takes `results` (list of `Result`) and `running` (yes/no flag); returns `{ stage: "always" | "sometimes" | "review" | "model" | "replay" | "types" | "proof" | "tests" | "traces" | "verify" | "explore" | "prototype"; mark: StageMark; simulated: number; …`.*

- Helper **`skipped(r)`** — Returns whether the r's stage is `"skipped" ? r.summary.split(/ of |: /)[0].split(/, | and /) : []`.
- Sets the waiting to the running.
- Transforms each item of the stages (`STAGES`).

*Source: [studio.ts:859–870](../../../../../packages/studio/src/page/studio.ts#L859-L870)*

### `reviewOf(spec, key)`

What review asks of a story or rule, if anything.

*Takes `spec` (`Working`) and `key` (text); returns optional text.*

Returns `S.snap?.review.find((r) => r.file === spec.file && r.key === key)?.status`.

*Source: [studio.ts:872](../../../../../packages/studio/src/page/studio.ts#L872)*

### `reviewCount(file)`

How much waits for sign-off in one spec.

*Takes `file` (text); returns number.*

Returns `S.snap?.review.filter((r) => r.file === file).length` (falling back to 0).

*Source: [studio.ts:874](../../../../../packages/studio/src/page/studio.ts#L874)*

### `find(id)`

Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions").

*Takes `id` (text); returns `{ spec: Working; s: any; story: any; r?: undefined; rule?: undefined; } | { spec: Working; s: any; story: any; r: any; rule: any; } | undefined`.*

- Walks through each spec in the s' specs:
  - Walks through each entry (`s` and `story`) in `spec.outline.stories.entries()`:
    - Returns `spec`, `s`, and `story` if `ui(spec.file, story.id)` is the ID.
    - Finds the position in the story's rules where `ui(spec.file, x.id)` is the ID.
    - Returns `{ spec, s, story, r, rule: story.rules[r] }` if `r` is at least 0.

*Source: [studio.ts:879–885](../../../../../packages/studio/src/page/studio.ts#L879-L885)*

### `apply(spec, events)`

Apply events to a spec's outline, all or none: false, and nothing changed, if the outline refuses one.

*Takes `spec` (`Working`) and `events` (list of `Edit`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["apply"])
    s2["Set o"]
    s1 --> s2
    s3["For each e in events"]
    s2 --> s3
    s4["spec.outline = o"]
    s3 --> s4
    s5{"events.some((e) = e.type !== editRule)?"}
    s4 --> s5
    s6["Increments structureVer"]
    s5 -- "Yes" --> s6
    s7["redraw()"]
    s5 --> s7
    s8(["Return true"])
    s7 --> s8
```

- Sets `o` to the spec's outline.
- Walks through each `e` in the events:
  - Returns false if `!enabled(o, e)`.
  - Updates `o` to `step(o, e)`.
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

*Takes `fn` (function returning yes/no flag or nothing) and optional `message` (text).*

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

*Takes `selector` (text).*

If the pending focus raf exists, calls `cancelAnimationFrame(pendingFocusRaf)`, then updates the pending focus raf to `requestAnimationFrame(() => { pendingFocusRaf = 0; const el…`.

*Source: [studio.ts:923–932](../../../../../packages/studio/src/page/studio.ts#L923-L932)*

### `focusRow(id)`

Focus the line of a story or rule (./Spec.tsx, `Row`).

*Takes `id` (text).*

Delegates to `focusLater(`[data-uid="${cssEscape(id)}"] [data-row]`)` (Focus after the next redraw, keeping an active field's selection (spec/outline.md, "A rule's heading and body can be changed").).

*Source: [studio.ts:934](../../../../../packages/studio/src/page/studio.ts#L934)*

### `editNode(id, undoable?)`

Open a story or rule for editing, as one undoable change.

*Takes `id` (text) and optional `undoable` (yes/no flag).*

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

*Takes `id` (text).*

Removes the ID from the s' editing, removes the ID from the s' items, and calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:950–954](../../../../../packages/studio/src/page/studio.ts#L950-L954)*

### `toggle(id)`

*Takes `id` (text).*

If `!S.open.delete(id)`, calls `S.open.add(id)`, then calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:955–958](../../../../../packages/studio/src/page/studio.ts#L955-L958)*

### `select(file, keepView?)`

*Takes `file` (text) and optional `keepView` (yes/no flag).*

Updates `S.sel = file`, if the keep view is missing or the s' view is "components" or the s' view is "prototypes", updates `S.view = "specs"`, updates `S.peekComponent = undefined`, and calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:959–964](../../../../../packages/studio/src/page/studio.ts#L959-L964)*

### `addStory(spec)`

spec/outline.md, "Story: Shape the outline"

*Takes `spec` (`Working`).*

Sets the ID to the spec's outline counter, then calls `change(() => apply(spec, { type: "addStory", at: spec.outline.stories.length, title: "S…`.

*Source: [studio.ts:967–970](../../../../../packages/studio/src/page/studio.ts#L967-L970)*

### `addRule(spec, s)`

*Takes `spec` (`Working`) and `s` (number).*

Sets the ID to the spec's outline counter, calls `S.open.add(ui(spec.file, spec.outline.stories[s].id))`, and calls `change(() => apply(spec, { type: "addRule", s, at: spec.outline.stories[s].rules.length…`.

*Source: [studio.ts:971–975](../../../../../packages/studio/src/page/studio.ts#L971-L975)*

### `addRuleFromGraph(spec, storyTitle, heading, quint, prose?)`

Add a rule (and its story if missing) from the visual StateGraph editor, as real outline events.

*Takes `spec` (`Working`), `storyTitle` (text), `heading` (text), `quint` (text), and optional `prose` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["addRuleFromGraph"])
    s2["Set title"]
    s1 --> s2
    s3["Trims whitespace from heading"]
    s2 --> s3
    s4{"the rule title is missing?"}
    s3 --> s4
    s5["Return false"]
    s4 -- "Yes" --> s5
    s6["Set items"]
    s4 --> s6
    s7["Set body"]
    s6 --> s7
    s8["Set ok"]
    s7 --> s8
    s9["change(() = { const existing = spec.outline.s…"]
    s8 --> s9
    s10{"the ok exists?"}
    s9 --> s10
    s11["publishedText(spec)"]
    s10 -- "Yes" --> s11
    s12(["Return ok"])
    s10 --> s12
```

- Sets the title to storyTitle.trim() || "Story: Transitions.
- Trims whitespace from `heading`.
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

*Takes `id` (text).*

Calls `find(id)` (Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions").), returns if `f` is missing, and calls `change(() => apply(f.spec, f.rule ? { type: "removeRule", s: f.s, r: f.r! } : { type: "…`.

*Source: [studio.ts:1007–1011](../../../../../packages/studio/src/page/studio.ts#L1007-L1011)*

### `editStory(id, title, body)`

A story's heading and text, or a rule's heading and blocks, as one outline event (spec/outline.md).

*Takes `id` (text), `title` (text), and `body` (text).*

Calls `find(id)` (Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions").), then if `f` exists, calls `apply(f.spec, { type: "editStory", s: f.s, title, body })` (Apply events to a spec's outline, all or none: false, and nothing changed, if the outline refuses one.).

*Source: [studio.ts:1013–1016](../../../../../packages/studio/src/page/studio.ts#L1013-L1016)*

### `editRule(id, title, items?)`

*Takes `id` (text), `title` (text), and optional `items` (list of `EditableItem`).*

Calls `find(id)` (Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions").), then if `f?.rule`, calls `apply(f.spec, { type: "editRule", s: f.s, r: f.r!, title, body: bodyOf(items) })` (Apply events to a spec's outline, all or none: false, and nothing changed, if the outline refuses one.).

*Source: [studio.ts:1017–1020](../../../../../packages/studio/src/page/studio.ts#L1017-L1020)*

### `retitle(spec, title, body)`

*Takes `spec` (`Working`), `title` (text), and `body` (text).*

Calls `apply(spec, { type: "retitle", title, body: textBody(body) })` (Apply events to a spec's outline, all or none: false, and nothing changed, if the outline refuses one.).

*Source: [studio.ts:1021–1023](../../../../../packages/studio/src/page/studio.ts#L1021-L1023)*

### `storyInto(at, story)`

The events that put a story, and its rules after it, into another spec at position `at`.

*Takes `at` (number) and `story` (`Story`); returns list of `Edit`.*

Returns `[ { type: "addStory", at, title: story.title, body: story.body, origin: story.origin }, .…`.

*Source: [studio.ts:1026–1029](../../../../../packages/studio/src/page/studio.ts#L1026-L1029)*

### `applyPair(firstSpec, firstEvents, secondSpec, secondEvents)`

*Takes `firstSpec` (`Working`), `firstEvents` (list of `Edit`), `secondSpec` (`Working`), and `secondEvents` (list of `Edit`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["applyPair"])
    s2["Set first"]
    s1 --> s2
    s3["For each e in firstEvents"]
    s2 --> s3
    s4["Set second"]
    s3 --> s4
    s5["For each e in secondEvents"]
    s4 --> s5
    s6["firstSpec.outline = first"]
    s5 --> s6
    s7["secondSpec.outline = second"]
    s6 --> s7
    s8["Increments structureVer"]
    s7 --> s8
    s9["redraw()"]
    s8 --> s9
    s10(["Return true"])
    s9 --> s10
```

- Sets the first to the first spec's outline.
- Walks through each `e` in the first events:
  - Returns false if `!enabled(first, e)`.
  - Updates the first to `step(first, e)`.
- Sets the second to the second spec's outline.
- Walks through each `e` in the second events:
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

*Takes `dragged` (text) and `target` (`{ uid?: string; where?: "before" | "after"; spec?: string }`).*

Calls `find(dragged)` (Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions").), returns if the from is missing or the dragged is the target's uid, and calls `change(() => { if (target.spec) { const into = S.specs.find((s) => s.file === target.sp…`.

*Source: [studio.ts:1053–1082](../../../../../packages/studio/src/page/studio.ts#L1053-L1082)*

### `nudge(id, by)`

*Takes `id` (text) and `by` (number).*

Calls `find(id)` (Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions").), returns if `f` is missing, calls `change(() => apply(f.spec, f.rule ? { type: "moveRule", s: f.s, r: f.r!, dest: f.s, at:…`, and calls `focusRow(id)` (Focus the line of a story or rule (./Spec.tsx, `Row`).).

*Source: [studio.ts:1083–1088](../../../../../packages/studio/src/page/studio.ts#L1083-L1088)*

### `newSpec(path)`

A new spec at `spec/<path>/index.md`, empty and unpublished, linked from the nearest spec above it, so publishing hands both to the agent (spec/index.md, "Story: Edit, then publish").

*Takes `path` (text).*

- Calls `specDir()`.
- Sets the file to ``${dir}/${path}/index.md``.
- If `!/^([a-z][A-Za-z0-9]*\/)*[a-z][A-Za-z0-9]*$/.test(path)`, delegates to `toast("A spec's path is names like billing or billing/payments")`.
- If `S.specs.some((s) => s.file === file || s.file === `${dir}/${path}.md`)`, delegates to `toast(`${file} already exists`)`.
- Calls `path.split("/").pop()`.
- Sets the empty to an object containing `title`, `body`, `stories`, and `counter`.
- Calls `change(() => { S.specs.push({ file, base: null, orig: null, was: empty, outline: empty,…`.

*Source: [studio.ts:1094–1112](../../../../../packages/studio/src/page/studio.ts#L1094-L1112)*

### `deleteSpec(spec, deleted)`

*Takes `spec` (`Working`) and `deleted` (yes/no flag).*

Delegates to `change(() => { spec.deleted = deleted; }, deleted ? `${spec.file} will be deleted on pu…`.

*Source: [studio.ts:1113](../../../../../packages/studio/src/page/studio.ts#L1113)*

### `keepMine(file)`

A spec changed on disk while this page edits it: keep these edits over it, or take what is on disk.

*Takes `file` (text).*

- Finds the entry in `S.snap!.specs` whose file matches the file.
- Finds the entry in the s' specs whose file matches the file.
- Updates `mine.base = fresh?.hash ?? null`.
- Updates `mine.orig = fresh?.text ?? null`.
- Updates `S.conflicts = S.conflicts.filter((f) => f !== file)`.
- Calls `redraw()` (Redraw every component that reads the page's state.).

*Source: [studio.ts:1116–1123](../../../../../packages/studio/src/page/studio.ts#L1116-L1123)*

### `takeTheirs(file)`

*Takes `file` (text).*

```mermaid
flowchart TD
    s1(["takeTheirs"])
    s2["Finds the matching item in S.snap!.specs ((s)…"]
    s1 --> s2
    s3["S.specs = S.specs.flatMap((s) = (s.file !== f…"]
    s2 --> s3
    s4["S.conflicts = S.conflicts.filter((f) = f !== …"]
    s3 --> s4
    s5["Set prefix"]
    s4 --> s5
    s6["For each id in [...S.editing]"]
    s5 --> s6
    s7["For each id in [...S.items.keys()]"]
    s6 --> s7
    s8["Removes file from S.draftGraphs"]
    s7 --> s8
    s9["redraw()"]
    s8 --> s9
```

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

*Returns list of `PipelineStep`.*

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

*Takes optional `force` (yes/no flag).*

```mermaid
flowchart TD
    s1(["publish"])
    s2{"S.publishing?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["dirtySpecs()"]
    s2 --> s4
    s5["Set submitted"]
    s4 --> s5
    s6["Set history"]
    s5 --> s6
    s7["dirty.filter((s) = !s.deleted).flatMap((spec)…"]
    s6 --> s7
    s8["S.publishing = true"]
    s7 --> s8
    s9["Protected scope + error handlers"]
    s8 --> s9
    s10["Protected scope + error handlers"]
    s9 --> s10
    s11["S.publishing = false"]
    s10 --> s11
    s12["redraw()"]
    s11 --> s12
    s13["toast(Published)"]
    s12 --> s13
```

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
    - Sets the error to `e`.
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
