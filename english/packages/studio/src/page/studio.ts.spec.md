# Module Specification: `studio.ts`

- **Source:** `packages/studio/src/page/studio.ts` (TypeScript, rev `25afcacb5b06`)
- **Coverage:** 140 explained · 5 partial · 0 opaque (145 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Working` | `file: string`, `base: string \| null`, `orig: string \| null`, `was: Outline`, `outline: Outline`, `deleted: boolean` — *Intent: One spec as this page holds it: the outline being edited, and what it was when loaded (`base` is its hash on disk).* | `studio.ts:L28` |
| export type | `StudioView` | (typeof STUDIO_VIEWS)[number] | `studio.ts:L32` |
| export interface | `ProtoPickDraft` | readonly `file: string`, readonly `xy: PctPoint`, readonly `sel?: string`, readonly `txt?: string`, readonly `at?: PctPoint`, readonly `vp?: PrototypeViewport` | `studio.ts:L34-L41` |
| export interface | `EditableItem` | `key: number` | `studio.ts:L51` |
| export interface | `DragItem` | `uid: string`, `kind: "story" \| "rule"` — *Intent: What is being dragged, for drop targets across Spec and Rail.* | `studio.ts:L119` |
| export interface | `PreviewHostInfo` | `url: string \| null`, `mode: "embedded" \| "storybook" \| "none"`, `error?: string` | `studio.ts:L699` |
| export type | `StageMark` | "passed" \| "failed" \| "skipped" \| "running" \| "" | `studio.ts:L853` |
| export type | `StageState` | "idle" \| "todo" \| "active" \| "running" \| "ok" \| "bad" | `studio.ts:L1137` |
| export interface | `PipelineStep` | `name: string`, `state: StageState`, `count: number`, `label: string` | `studio.ts:L1138` |

## Behaviors

### `ui` (exported function)

- **Author intent (jsdoc):** A story or rule on the page: `<file>#<number>`, or `<file>#head` for the title.
- **Inputs:** `file: string`, `id: number | "head"`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${file}#${id}``.

<details>
<summary>Details & Provenance (`studio.ts:L30`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/studio.ts:30-30` (offsets `1686..1759`, hash `3aca8486a3d7`)

</details>

### `STUDIO_VIEWS` (exported value)

- **Contract (declared/inferred):** Returns `readonly ["specs", "states", "components", "split", "prototypes"]`

**Execution sequence:**
1. Sets `STUDIO_VIEWS` to `["specs", "states", "components", "split", "prototypes"]`.

<details>
<summary>Details & Provenance (`studio.ts:L31`, status: explained)</summary>

- Raw return type: `readonly ["specs", "states", "components", "split", "prototypes"]`
- Source span: `packages/studio/src/page/studio.ts:31-31` (offsets `1760..1854`, hash `f7aa5600a53e`)

</details>

### `startupView` (function)

- **Contract (declared/inferred):** Returns `"specs" | "states" | "components" | "split" | "prototypes"`

**Execution sequence:**
1. Stores as `raw`: Calls `startupParams.get("view")`.
2. **If** `raw && (STUDIO_VIEWS as readonly string[]).includes(raw)`:
   1. Returns `raw`.
3. Returns `startupProto ? "prototypes" : "specs"`.

<details>
<summary>Details & Provenance (`studio.ts:L45-L49`, status: explained)</summary>

- Raw return type: `"specs" | "states" | "components" | "split" | "prototypes"`
- Source span: `packages/studio/src/page/studio.ts:45-49` (offsets `2271..2492`, hash `57aa76aa45a8`)

</details>

### `makeEditableItem` (exported function)

- **Inputs:** `quint: boolean`, `text: string`
- **Contract (declared/inferred):** Returns `EditableItem`

**Execution sequence:**
1. Returns `{ quint, text, key: ++nextItemKey }`.

<details>
<summary>Details & Provenance (`studio.ts:L53`, status: explained)</summary>

- Raw return type: `EditableItem`
- Source span: `packages/studio/src/page/studio.ts:53-53` (offsets `2574..2692`, hash `5a398382edb1`)

</details>

### `cssEscape` (exported function)

- **Inputs:** `value: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `typeof CSS !== "undefined" && typeof CSS.escape === "function" ? CSS.escape(value) : valu…`.

<details>
<summary>Details & Provenance (`studio.ts:L55-L59`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/studio.ts:55-59` (offsets `2694..2881`, hash `a26be1b52d73`)

</details>

### `S` (exported value)

- **Contract (declared/inferred):** Returns `{ projects: { id: string; name: string; }[]; project: string; snap: Snapshot | undefined; offline: boolean; specs: Working[]; sel: string; open: Set<string>; collapsedRules: Set<s…`

**Execution sequence:**
1. Sets `S` to `{ projects: [] as { id: string; name: string }[], project: startupParams.get("proje…`.

<details>
<summary>Details & Provenance (`studio.ts:L61-L107`, status: explained)</summary>

- Raw return type: `{ projects: { id: string; name: string; }[]; project: string; snap: Snapshot | undefined; offline: boolean; specs: Working[]; sel: string; open: Set<string>; collapsedRules: Set<s…`
- Source span: `packages/studio/src/page/studio.ts:61-107` (offsets `2883..4976`, hash `d00f8164be7d`)

</details>

### `studioVersion` (exported function)

- **Author intent (jsdoc):** Current render revision of the studio store, incremented on each `redraw()`.
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns `version`.

<details>
<summary>Details & Provenance (`studio.ts:L115`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/studio/src/page/studio.ts:115-115` (offsets `5258..5301`, hash `117873fbc366`)

</details>

### `structureVersion` (exported function)

- **Author intent (jsdoc):** Structural revision of specs & stories (add/remove/move/retitle/merge/undo), excluding rule-body typing and job ticks.
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns `structureVer`.

<details>
<summary>Details & Provenance (`studio.ts:L117`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/studio/src/page/studio.ts:117-117` (offsets `5428..5479`, hash `38e472774ebe`)

</details>

### `dragging` (exported value)

- **Contract (declared/inferred):** Returns `DragItem | null`

**Execution sequence:**
1. Sets `dragging` to `null`.

<details>
<summary>Details & Provenance (`studio.ts:L120`, status: explained)</summary>

- Raw return type: `DragItem | null`
- Source span: `packages/studio/src/page/studio.ts:120-120` (offsets `5615..5659`, hash `dc2958c6ea19`)

</details>

### `setDragging` (exported function)

- **Inputs:** `next: DragItem | null`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: dragging = next.

<details>
<summary>Details & Provenance (`studio.ts:L121`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:121-121` (offsets `5660..5731`, hash `075e1939d335`)

</details>

### `syncDirtyState` (function)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!S.snap || S.publishing || S.offline`:
   1. Returns `void`.
2. Sets `dirty` to `dirtySpecs().length > 0`.
3. **If** `dirty === lastReportedDirty`:
   1. Returns `void`.
4. Mutates state: lastReportedDirty = dirty.
5. Calls `api("dirty", { unpublished: dirty }).then((res) => { if (S.snap && res?.session) S.snap…`.

<details>
<summary>Details & Provenance (`studio.ts:L123-L133`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:123-133` (offsets `5776..6180`, hash `eeb7f8dfece0`)

</details>

### `redraw` (exported function)

- **Author intent (jsdoc):** Redraw every component that reads the page's state.
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: Increments `version`.
2. Calls `syncDirtyState()`.
3. Calls `syncProtoBridge()`.
4. Calls `listeners.forEach((l) => l())`.

<details>
<summary>Details & Provenance (`studio.ts:L136`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:136-136` (offsets `6241..6352`, hash `970e39573d91`)

</details>

### `subscribe` (function)

- **Inputs:** `l: () => void`
- **Contract (declared/inferred):** Returns `() => boolean`

**Execution sequence:**
1. Calls `listeners.add(l)`.
2. Returns `() => listeners.delete(l)`.

<details>
<summary>Details & Provenance (`studio.ts:L137`, status: explained)</summary>

- Raw return type: `() => boolean`
- Source span: `packages/studio/src/page/studio.ts:137-137` (offsets `6353..6446`, hash `016d4a3f3894`)

</details>

### `useStudio` (exported function)

- **Author intent (jsdoc):** The page's state, redrawn whenever it changes.
- **Contract (declared/inferred):** Returns `{ projects: { id: string; name: string; }[]; project: string; snap: Snapshot | undefined; offline: boolean; specs: Working[]; sel: string; open: Set<string>; collapsedRules: Set<s…`

**Execution sequence:**
1. Calls `useSyncExternalStore(subscribe, () => version)`.
2. Returns `S`.

<details>
<summary>Details & Provenance (`studio.ts:L139-L142`, status: explained)</summary>

- Raw return type: `{ projects: { id: string; name: string; }[]; project: string; snap: Snapshot | undefined; offline: boolean; specs: Working[]; sel: string; open: Set<string>; collapsedRules: Set<s…`
- Source span: `packages/studio/src/page/studio.ts:139-142` (offsets `6501..6598`, hash `0766e648ec9f`)

</details>

### `useStudioSelector` (exported function)

- **Author intent (jsdoc):** Subscribe to a derived slice of `S`, re-rendering only when `equals(prev, next)` is false.
- **Inputs:** `selector: () => T`, `equals: (a: T, b: T) => boolean`
- **Contract (declared/inferred):** Returns `T`

**Execution sequence:**
1. Stores as `ref`: Calls `useRef<{ has: boolean; value: T }>({ has: false, value: undefined as T })`.
2. Returns result of: Calls `useSyncExternalStore(subscribe, () => { const next = selector(); if (ref.current.has &&…`.

<details>
<summary>Details & Provenance (`studio.ts:L144-L152`, status: explained)</summary>

- Raw return type: `T`
- Source span: `packages/studio/src/page/studio.ts:144-152` (offsets `6697..7126`, hash `53b8da8fdb40`)

</details>

### `toast` (exported function)

- **Inputs:** `text: string`, `action?: { label: string; run: () => void }`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: S.toast = { text, action }.
2. Calls `clearTimeout(toastTimer)`.
3. Mutates state: toastTimer = setTimeout(() => { S.toast = undefined; redraw(); }, action….
4. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L155-L160`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:155-160` (offsets `7187..7432`, hash `fe02ee4ae5a0`)

</details>

### `setView` (exported function)

- **Author intent (comment):** --- view, theme and navigation helpers ------------------------------------------------------------------------
- **Inputs:** `v: StudioView`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `(v === "components" || v === "split") && !S.components`:
   1. Returns `void`.
2. Mutates state: S.view = v.
3. **If** `v === "prototypes" && S.selectedProto`:
   1. Mutates state: S.protoFrameFile = S.selectedProto.
4. **If** `v !== "specs"`:
   1. Mutates state: S.peekComponent = undefined.
5. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L164-L170`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:164-170` (offsets `7550..7819`, hash `e0172f4f68be`)

</details>

### `setDensity` (exported function)

- **Inputs:** `density: "prose" | "quint"`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: S.density = density.
2. Calls `S.collapsedRules.clear()`.
3. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L172-L176`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:172-176` (offsets `7821..7942`, hash `edb5d2e14019`)

</details>

### `toggleRail` (exported function)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: S.railCollapsed = !S.railCollapsed.
2. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L178-L181`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:178-181` (offsets `7944..8026`, hash `bff437c73b7a`)

</details>

### `ruleBodyVisible` (exported function)

- **Inputs:** `id: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `S.density === "quint" ? !S.collapsedRules.has(id) : S.open.has(id)`.

<details>
<summary>Details & Provenance (`studio.ts:L183-L185`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/page/studio.ts:183-185` (offsets `8028..8161`, hash `df0488323cd7`)

</details>

### `toggleRuleBody` (exported function)

- **Inputs:** `id: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `S.density === "quint"`:
   1. **If** `!S.collapsedRules.delete(id)`:
      1. Calls `S.collapsedRules.add(id)`.
   **Otherwise:**
      1. **If** `!S.open.delete(id)`:
         1. Calls `S.open.add(id)`.
2. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L187-L194`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:187-194` (offsets `8163..8375`, hash `9704cfc0e483`)

</details>

### `setAllStoriesOpen` (exported function)

- **Inputs:** `spec: Working`, `open: boolean`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for-of)** over `const story of spec.outline.stories`:
   1. Stores as `id`: Calls `ui(spec.file, story.id)`. *(callee intent: A story or rule on the page: `<file>#<number>`, or `<file>#head` for the title.)*
   2. **If** `open`:
      1. Calls `S.open.add(id)`.
      **Otherwise:**
         1. Mutates state: Removes `id` from `S.open`.
2. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L196-L203`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:196-203` (offsets `8377..8604`, hash `c6857e4668b2`)

</details>

### `setDrawer` (exported function)

- **Inputs:** `open: boolean`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: S.drawer = open.
2. **If** `open`:
   1. Calls `findDevice()`. *(callee intent: Ask the server where a device opens the app now, showing nothing of an earlier answer and keeping only the latest one.)*
   2. Returns `void`.
3. Mutates state: S.device = undefined.
4. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L205-L210`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:205-210` (offsets `8606..8743`, hash `0dc6627839cb`)

</details>

### `findDevice` (exported function)

- **Author intent (jsdoc):** Ask the server where a device opens the app now, showing nothing of an earlier answer and keeping only the latest one.
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `asked` to `++deviceAsked`.
2. Mutates state: S.device = undefined.
3. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*
4. Calls `(api("device") as Promise<DeviceView>).then((device) => { if (asked !== deviceAsked) re…`.

<details>
<summary>Details & Provenance (`studio.ts:L215-L227`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:215-227` (offsets `8893..9216`, hash `d4d451fbf784`)

</details>

### `setCmdOpen` (exported function)

- **Inputs:** `open: boolean`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: S.cmdOpen = open.
2. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L229-L232`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:229-232` (offsets `9218..9295`, hash `dc4f6996a33c`)

</details>

### `setReviewOpen` (exported function)

- **Inputs:** `open: boolean`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: S.reviewOpen = open.
2. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L234-L237`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:234-237` (offsets `9297..9380`, hash `e26b9047428f`)

</details>

### `openStateFocus` (exported function)

- **Inputs:** `file: string`, `opts?: { node?: string; edge?: string }`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: S.sel = file.
2. Mutates state: S.view = "states".
3. Mutates state: S.focusNode = opts?.node.
4. Mutates state: S.focusEdge = opts?.edge.
5. Mutates state: S.peekComponent = undefined.
6. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L239-L246`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:239-246` (offsets `9382..9607`, hash `6d3032f5f307`)

</details>

### `openComponent` (exported function)

- **Inputs:** `idOrName?: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!S.components`:
   1. Returns `void`.
2. **If** `idOrName`:
   1. Stores as `match`: Calls `S.components.components.find((c) => c.id === idOrName || c.name === idOrName)`.
   2. Mutates state: S.selectedComponentId = match?.id ?? idOrName.
3. Mutates state: S.view = "components".
4. Mutates state: S.peekComponent = undefined.
5. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L248-L257`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:248-257` (offsets `9609..9928`, hash `4885dc85dd5d`)

</details>

### `prototypeUrl` (exported function)

- **Inputs:** `slot: number`, `token: string`, `file: string`, `filesStamp: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `encoded`: Calls `file.split("/").map(encodeURIComponent).join("/")`.
2. Returns ``/prototypes/${encodeURIComponent(token)}/${slot}/${encoded}?h=${encodeURIComponent(files…`.

<details>
<summary>Details & Provenance (`studio.ts:L259-L262`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/studio.ts:259-262` (offsets `9930..10210`, hash `79e6d7b031ca`)

</details>

### `isPctPoint` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `Array.isArray(value) && value.length === 2 && typeof value[0] === "number" && Number.isFi…`.

<details>
<summary>Details & Provenance (`studio.ts:L271-L278`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/page/studio.ts:271-278` (offsets `10420..10673`, hash `95947b447a56`)

</details>

### `parseProtoMessage` (function)

- **Inputs:** `data: unknown`
- **Contract (declared/inferred):** Returns `ProtoToParentMessage | undefined`

**Execution sequence:**
1. **If** `!data || typeof data !== "object"`:
   1. Returns `undefined`.
2. Sets `raw` to `data`.
3. **If** `raw.type === "vs-proto:ready" && typeof raw.file === "string" && typeof raw.tit…`:
   1. Returns `{ type: "vs-proto:ready", file: raw.file, title: raw.title }`.
4. **If** `raw.type === "vs-proto:pick" && typeof raw.token === "string" && typeof raw.fil…`:
   1. Returns `{ type: "vs-proto:pick", token: raw.token, file: raw.file, xy: raw.xy, ...(typeof raw.sel…`.
5. **If** `raw.type === "vs-proto:selectPin" && typeof raw.token === "string" && typeof ra…`:
   1. Returns `{ type: "vs-proto:selectPin", token: raw.token, id: raw.id }`.
6. Returns `undefined`.

<details>
<summary>Details & Provenance (`studio.ts:L280-L301`, status: explained)</summary>

- Raw return type: `ProtoToParentMessage | undefined`
- Source span: `packages/studio/src/page/studio.ts:280-301` (offsets `10675..11667`, hash `4cae2ae9686d`)

</details>

### `currentProtoPins` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `ProtoPin[]`

**Execution sequence:**
1. Sets `notes` to `S.prototypes?.notes ?? []`.
2. Sets `pins` to `[]`.
3. **Loops (for-of)** over `const n of notes`:
   1. **If** `n.file !== file`:
      1. **[Opaque expression]** `continue;` (`studio.ts:L307`).
   2. Calls `pins.push({ id: n.id, num: pins.length + 1, xy: n.xy, ...(n.sel ? { sel: n.sel } : {}),…`.
4. Returns `pins`.

<details>
<summary>Details & Provenance (`studio.ts:L303-L318`, status: explained)</summary>

- Raw return type: `ProtoPin[]`
- Source span: `packages/studio/src/page/studio.ts:303-318` (offsets `11669..12084`, hash `4a8b720564fa`)

</details>

### `postToProto` (function)

- **Inputs:** `msg: ParentToProtoMessage`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `win` to `protoFrame?.contentWindow`.
2. **If** `!win`:
   1. Returns `void`.
3. Calls `win.postMessage(msg, "*")`.

<details>
<summary>Details & Provenance (`studio.ts:L320-L324`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:320-324` (offsets `12086..12227`, hash `e1ab30c1e9cf`)

</details>

### `syncProtoBridge` (function)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `S.view !== "prototypes" || !protoReady || !protoToken || !protoFrame?.contentWi…`:
   1. Returns `void`.
2. Sets `file` to `S.selectedProto ?? S.prototypes?.files[0]?.file`.
3. **If** `!file`:
   1. Returns `void`.
4. Sets `msg` to `{ type: "vs-proto:sync", token: protoToken, mode: S.protoMode, pins: currentProtoPi…`.
5. Stores as `key`: Calls `JSON.stringify(msg)`.
6. **If** `key === lastProtoSyncKey`:
   1. Returns `void`.
7. Mutates state: lastProtoSyncKey = key.
8. Calls `postToProto(msg)`.

<details>
<summary>Details & Provenance (`studio.ts:L326-L341`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:326-341` (offsets `12229..12759`, hash `b84fa79659af`)

</details>

### `sendProtoFocus` (function)

- **Inputs:** `note: PrototypeNote`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!protoReady || !protoToken`:
   1. Returns `void`.
2. Calls `postToProto({ type: "vs-proto:focus", token: protoToken, id: note.id, ...(note.sel ? { …`.

<details>
<summary>Details & Provenance (`studio.ts:L343-L352`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:343-352` (offsets `12761..13002`, hash `92bbb6426a89`)

</details>

### `attachProtoFrame` (exported function)

- **Inputs:** `el: HTMLIFrameElement | null`
- **Contract (declared/inferred):** Returns `(() => void) | undefined`

**Execution sequence:**
1. **If** `!el`:
   1. Returns `void`.
2. Mutates state: protoFrame = el.
3. Mutates state: protoReady = false.
4. Mutates state: protoToken = undefined.
5. Mutates state: lastProtoSyncKey = "".
6. Sets `onMessage` to `(ev: MessageEvent) => { const win = protoFrame?.contentWindow; if (!win || ev.sourc…`.
7. Calls `window.addEventListener("message", onMessage)`.
8. Calls `window.removeEventListener("message", onMessage)`.
9. **If** `protoFrame === el`:
   1. Mutates state: protoFrame = null.
   2. Mutates state: protoReady = false.
   3. Mutates state: protoToken = undefined.
   4. Mutates state: lastProtoSyncKey = "".
   5. **If** `S.selectedProto`:
      1. Mutates state: S.protoFrameFile = S.selectedProto.

<details>
<summary>Details & Provenance (`studio.ts:L354-L415`, status: explained)</summary>

- Raw return type: `(() => void) | undefined`
- Source span: `packages/studio/src/page/studio.ts:354-415` (offsets `13004..15098`, hash `ee972bb3fd8f`)

</details>

### `openPrototype` (exported function)

- **Inputs:** `file?: string`, `noteId?: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `wasPrototypes` to `S.view === "prototypes"`.
2. Sets `target` to `file ?? S.selectedProto ?? S.prototypes?.files[0]?.file`.
3. Stores as `switching`: Calls `Boolean(target && target !== S.selectedProto)`.
4. **If** `target`:
   1. Mutates state: S.selectedProto = target.
   2. **If** `!wasPrototypes || switching || !S.protoFrameFile`:
      1. Mutates state: S.protoFrameFile = target.
      2. **If** `switching`:
         1. Mutates state: Increments `S.protoReloadNonce`.
   3. **If** `S.protoPick && S.protoPick.file !== target`:
      1. Mutates state: S.protoPick = undefined.
5. Sets `note` to `noteId ? S.prototypes?.notes.find((n) => n.id === noteId) : undefined`.
6. **If** `noteId !== undefined`:
   1. Mutates state: S.activeProtoNoteId = noteId.
   2. Mutates state: S.protoNotesOpen = true.
7. Mutates state: S.view = "prototypes".
8. Mutates state: S.peekComponent = undefined.
9. **If** `note`:
   1. **If** `wasPrototypes && !switching && protoReady`:
      1. Mutates state: pendingProtoFocus = undefined.
      2. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*
      3. Calls `sendProtoFocus(note)`.
      4. Returns `void`.
   2. Mutates state: pendingProtoFocus = note.
10. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L417-L446`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:417-446` (offsets `15100..16077`, hash `68180339a7fe`)

</details>

### `focusProtoNote` (exported function)

- **Inputs:** `note: PrototypeNote`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `openPrototype(note.file, note.id)`.

<details>
<summary>Details & Provenance (`studio.ts:L448-L450`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:448-450` (offsets `16079..16171`, hash `3123df0814da`)

</details>

### `setProtoMode` (exported function)

- **Inputs:** `mode: ProtoMode`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `S.protoMode === mode`:
   1. Returns `void`.
2. Mutates state: S.protoMode = mode.
3. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L452-L456`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:452-456` (offsets `16173..16292`, hash `cc9bf30372a6`)

</details>

### `toggleProtoMode` (exported function)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: S.protoMode = S.protoMode === "comment" ? "interact" : "comment".
2. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L458-L461`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:458-461` (offsets `16294..16411`, hash `b782cd577179`)

</details>

### `setProtoViewport` (exported function)

- **Inputs:** `viewport: "desktop" | "mobile"`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `S.protoViewport === viewport`:
   1. Returns `void`.
2. Mutates state: S.protoViewport = viewport.
3. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L463-L467`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:463-467` (offsets `16413..16567`, hash `d8e4516cb88d`)

</details>

### `setProtoNotesOpen` (exported function)

- **Inputs:** `open: boolean`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `S.protoNotesOpen === open`:
   1. Returns `void`.
2. Mutates state: S.protoNotesOpen = open.
3. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L469-L473`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:469-473` (offsets `16569..16701`, hash `666244861b71`)

</details>

### `startProtoPageNote` (exported function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: S.protoPick = { file, xy: [50, 8], ...(S.protoViewport === "mobile" ? { v….
2. Mutates state: S.protoNotesOpen = true.
3. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L475-L483`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:475-483` (offsets `16703..16911`, hash `4aca4fe666c6`)

</details>

### `clearProtoPick` (exported function)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!S.protoPick`:
   1. Returns `void`.
2. Mutates state: S.protoPick = undefined.
3. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L485-L489`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:485-489` (offsets `16913..17016`, hash `988468f2fdf9`)

</details>

### `reloadPrototype` (exported function)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `active` to `S.selectedProto ?? S.prototypes?.files[0]?.file`.
2. **If** `!active`:
   1. Returns `void`.
3. Mutates state: S.protoFrameFile = active.
4. Mutates state: Increments `S.protoReloadNonce`.
5. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L491-L497`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:491-497` (offsets `17018..17209`, hash `2cc6a8e77776`)

</details>

### `applyPrototypesSnapshot` (function)

- **Inputs:** `snap: PrototypesSnapshot`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `prev` to `S.prototypes`.
2. Sets `filesChanged` to `prev?.filesStamp !== snap.filesStamp || prev?.slot !== snap.slot`.
3. Mutates state: S.prototypes = snap.
4. **If** `!S.selectedProto || !snap.files.some((f) => f.file === S.selectedProto)`:
   1. Mutates state: S.selectedProto = snap.files[0]?.file.
   2. Mutates state: S.protoFrameFile = S.selectedProto.
   3. Mutates state: S.protoPick = undefined.
   **Otherwise:**
      1. **If** `filesChanged || !S.protoFrameFile`:
         1. Mutates state: S.protoFrameFile = S.selectedProto.
5. **If** `S.activeProtoNoteId && !snap.notes.some((n) => n.id === S.activeProtoNoteId)`:
   1. Mutates state: S.activeProtoNoteId = undefined.
6. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L499-L514`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:499-514` (offsets `17211..17840`, hash `5fb1e4c9a000`)

</details>

### `refreshPrototypes` (exported function)

- **Contract (declared/inferred):** Asynchronously returns `Promise<PrototypesSnapshot | undefined>`

**Execution sequence:**
1. Sets `seq` to `++protoReqSeq`.
2. Stores as `snap`: Awaits `api("prototypes")`.
3. **If** `seq !== protoReqSeq`:
   1. Returns `undefined`.
4. Calls `applyPrototypesSnapshot(snap)`.
5. Returns `snap`.

<details>
<summary>Details & Provenance (`studio.ts:L516-L522`, status: explained)</summary>

- Raw return type: `Promise<PrototypesSnapshot | undefined>`
- Source span: `packages/studio/src/page/studio.ts:516-522` (offsets `17842..18112`, hash `62c30d0571f0`)

</details>

### `mutatePrototypeNote` (exported function)

- **Inputs:** `op: ProtoNoteOp`
- **Contract (declared/inferred):** Asynchronously returns `Promise<ProtoNoteMutationResult | undefined>`

**Execution sequence:**
1. Sets `deletedNote` to `op.op === "delete" ? S.prototypes?.notes.find((n) => n.id === op.id) : undefined`.
2. **Runs protected scope** with failure handling:
   1. Stores as `res`: Awaits `api("prototypes/notes", op)`.
   2. Mutates state: Increments `protoReqSeq`.
   3. **If** `op.op === "add" && res.id`:
      1. Mutates state: S.activeProtoNoteId = res.id.
      2. Mutates state: S.protoNotesOpen = true.
   4. Calls `applyPrototypesSnapshot(res.snapshot)`.
   5. **If** `op.op === "delete" && deletedNote`:
      1. Sets `undone` to `false`.
      2. Calls `toast("Note resolved", { label: "Undo", run: () => { if (undone) return; undone = true;…`.
   6. Returns `res`.
   **On failure** (`error (e)`):
      1. Calls `toast(e instanceof Error ? e.message : String(e))`.
      2. Returns `undefined`.

<details>
<summary>Details & Provenance (`studio.ts:L524-L562`, status: explained)</summary>

- Raw return type: `Promise<ProtoNoteMutationResult | undefined>`
- Source span: `packages/studio/src/page/studio.ts:524-562` (offsets `18114..19457`, hash `0a235307156d`)

</details>

### `peekComponent` (exported function)

- **Inputs:** `name?: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: S.peekComponent = !name || S.peekComponent === name ? undefined : name.
2. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L564-L567`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:564-567` (offsets `19459..19593`, hash `8c933ec008b9`)

</details>

### `isDarkTheme` (exported function)

- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `S.theme === "dark" || (S.theme === "system" && typeof window !== "undefined" && window.ma…`.

<details>
<summary>Details & Provenance (`studio.ts:L569-L571`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/page/studio.ts:569-571` (offsets `19595..19786`, hash `3a2b983483f5`)

</details>

### `toggleTheme` (exported function)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: S.theme = isDarkTheme() ? "light" : "dark".
2. Calls `document.documentElement.classList.remove("light", "dark")`.
3. Calls `document.documentElement.classList.add(S.theme)`.
4. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L573-L578`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:573-578` (offsets `19788..19992`, hash `08b5d9d146dc`)

</details>

### `stripQuote` (exported function)

- **Author intent (jsdoc):** Strip leading Markdown blockquote `> ` markers from a story narrative for clean inline editing.
- **Inputs:** `body: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `trimmed`: Calls `body.trim()`.
2. **If** `!trimmed`:
   1. Returns `""`.
3. Stores as `lines`: Calls `trimmed.split("\n")`.
4. **If** `lines.every((l) => !l.trim() || /^\s*>/.test(l))`:
   1. Returns result of: Calls `lines.map((l) => l.replace(/^\s*>\s?/, "")).join("\n").trim()`.
5. Returns `trimmed`.

<details>
<summary>Details & Provenance (`studio.ts:L581-L589`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/studio.ts:581-589` (offsets `20097..20398`, hash `761f79fee8b4`)

</details>

### `quoteBody` (exported function)

- **Author intent (jsdoc):** Format a story narrative as a Markdown blockquote; empty text becomes a blank line.
- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `trimmed`: Calls `text.trim()`.
2. **If** `!trimmed`:
   1. Returns `"\n"`.
3. Stores as `quoted`: Calls `trimmed.split("\n").map((l) => (l.trim() ? (l.trimStart().startsWith(">") ? l.trimStart…`.
4. Returns ``\n${quoted}\n\n``.

<details>
<summary>Details & Provenance (`studio.ts:L592-L597`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/studio.ts:592-597` (offsets `20491..20769`, hash `cdf8bf6a0d4a`)

</details>

### `working` (function)

- **Author intent (comment):** --- the working copy ------------------------------------------------------------------------------------------
- **Inputs:** `spec: SpecView`
- **Contract (declared/inferred):** Returns `Working`

**Execution sequence:**
1. Returns `{ file: spec.file, base: spec.hash, orig: spec.text, was: spec.outline, outline: spec.out…`.

<details>
<summary>Details & Provenance (`studio.ts:L601`, status: explained)</summary>

- Raw return type: `Working`
- Source span: `packages/studio/src/page/studio.ts:601-601` (offsets `20887..21046`, hash `eae4adbd3cd5`)

</details>

### `once` (function)

- **Author intent (jsdoc):** `work()`, done again only when `key()` is another value.
- **Inputs:** `key: () => unknown`, `work: () => T`
- **Contract (declared/inferred):** Returns `() => T`

**Execution sequence:**
1. Sets `at` to `once`.
2. Sets `value` to `undefined`.
3. Stores as `k`: Calls `key()`.
4. **If** `k !== at`:
   1. Mutates state: at = k.
   2. Mutates state: value = work().
5. Returns `value`.

<details>
<summary>Details & Provenance (`studio.ts:L603-L606`, status: explained)</summary>

- Raw return type: `() => T`
- Source span: `packages/studio/src/page/studio.ts:603-606` (offsets `21111..21304`, hash `8048a88351d8`)

</details>

### `publishedText` (exported function)

- **Author intent (jsdoc):** The text a spec would be published as: as it was if nothing changed, tidied if something did.
- **Inputs:** `spec: Working`
- **Contract (declared/inferred):** Returns `string | null`

**Execution sequence:**
1. **If** `spec.deleted`:
   1. Returns `null`.
2. Sets `text` to `written.get(spec.outline) ?? { raw: textOf(spec.outline) }`.
3. Mutates state: Stores `spec.outline` → `text` in `written`.
4. Returns `text.raw === spec.orig ? text.raw : (text.tidy ??= textOf(spec.outline, true))`.

<details>
<summary>Details & Provenance (`studio.ts:L610-L615`, status: explained)</summary>

- Raw return type: `string | null`
- Source span: `packages/studio/src/page/studio.ts:610-615` (offsets `21598..21882`, hash `d6bec8d36e29`)

</details>

### `isDirty` (exported function)

- **Inputs:** `spec: Working`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `spec.deleted || spec.orig === null || publishedText(spec) !== spec.orig`.

<details>
<summary>Details & Provenance (`studio.ts:L616`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/page/studio.ts:616-616` (offsets `21883..21997`, hash `b8937f85b290`)

</details>

### `dirtySpecs` (exported function)

- **Contract (declared/inferred):** Returns `Working[]`

**Execution sequence:**
1. Returns result of: Calls `S.specs.filter(isDirty)`.

<details>
<summary>Details & Provenance (`studio.ts:L617`, status: explained)</summary>

- Raw return type: `Working[]`
- Source span: `packages/studio/src/page/studio.ts:617-617` (offsets `21998..22054`, hash `07e860baa6e6`)

</details>

### `session` (function)

- **Author intent (jsdoc):** The session as this page sees it: the server's, and whether there is anything to publish.
- **Contract (declared/inferred):** Returns `Session`

**Execution sequence:**
1. Returns `{ ...S.snap!.session, unpublished: dirtySpecs().length > 0 }`.

<details>
<summary>Details & Provenance (`studio.ts:L619`, status: explained)</summary>

- Raw return type: `Session`
- Source span: `packages/studio/src/page/studio.ts:619-619` (offsets `22152..22246`, hash `2c7e06518b59`)

</details>

### `can` (exported function)

- **Inputs:** `event: SessionEvent`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `!!S.snap && allowed(session(), event)`.

<details>
<summary>Details & Provenance (`studio.ts:L620`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/studio.ts:620-620` (offsets `22247..22329`, hash `0bef37f5a669`)

</details>

### `current` (exported function)

- **Contract (declared/inferred):** Returns `Working | undefined`

**Execution sequence:**
1. Returns result of: Calls `S.specs.find((s) => s.file === S.sel)`.

<details>
<summary>Details & Provenance (`studio.ts:L621`, status: explained)</summary>

- Raw return type: `Working | undefined`
- Source span: `packages/studio/src/page/studio.ts:621-621` (offsets `22330..22397`, hash `51e3bff53f7f`)

</details>

### `specDir` (exported function)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `S.snap?.specDir ?? "spec"`.

<details>
<summary>Details & Provenance (`studio.ts:L622`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/studio.ts:622-622` (offsets `22398..22453`, hash `c8fc1162ed65`)

</details>

### `specLabel` (exported function)

- **Author intent (jsdoc):** A spec's name in the rail: its path below specDir/, and its directory for an index.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `prefix` to ``${specDir()}/``.
2. Sets `rel` to `file.startsWith(prefix) ? file.slice(prefix.length) : file`.
3. Returns `rel.replace(/\.md$/, "").replace(/(^|\/)index$/, "") || "index"`.

<details>
<summary>Details & Provenance (`studio.ts:L624-L628`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/studio.ts:624-628` (offsets `22545..22774`, hash `e7a1c1886b0a`)

</details>

### `clip` (exported function)

- **Author intent (jsdoc):** `text` cut to at most `max` characters, the last an ellipsis, and never between the halves of a surrogate pair.
- **Inputs:** `text: string`, `max: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `chars`: Calls `Array.from(text)`.
2. Returns `chars.length > max ? `${chars.slice(0, max - 1).join("")}…` : text`.

<details>
<summary>Details & Provenance (`studio.ts:L630-L633`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/studio.ts:630-633` (offsets `22894..23064`, hash `dde721d8218c`)

</details>

### `graphOf` (exported function)

- **Author intent (jsdoc):** The state-machine and story-link graph of one spec, preferring a live draft graph for dirty specs.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `SpecModelGraph | undefined`

**Execution sequence:**
1. Stores as `spec`: Calls `S.specs.find((s) => s.file === file)`.
2. Returns `(spec && isDirty(spec) ? S.draftGraphs.get(file) : undefined) ?? S.snap?.graphs?.[file]`.

<details>
<summary>Details & Provenance (`studio.ts:L636-L639`, status: explained)</summary>

- Raw return type: `SpecModelGraph | undefined`
- Source span: `packages/studio/src/page/studio.ts:636-639` (offsets `23172..23392`, hash `1fb27f1bf7f8`)

</details>

### `storyChanged` (exported function)

- **Author intent (jsdoc):** Whether a story or rule differs from what was loaded: new, edited, or somewhere else.
- **Inputs:** `spec: Working`, `s: Story`, `i: number`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `was`: Calls `spec.was.stories.findIndex((x) => x.id === s.id)`.
2. Returns `was < 0 || was !== i || spec.was.stories[was].title !== s.title || spec.was.stories[was].…`.

<details>
<summary>Details & Provenance (`studio.ts:L642-L645`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/page/studio.ts:642-645` (offsets `23487..23734`, hash `db18555dcdec`)

</details>

### `ruleChanged` (exported function)

- **Inputs:** `spec: Working`, `s: Story`, `r: Rule`, `j: number`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `home`: Calls `spec.was.stories.find((x) => x.rules.some((y) => y.id === r.id))`.
2. Sets `was` to `home?.rules.findIndex((y) => y.id === r.id) ?? -1`.
3. Returns `!home || home.id !== s.id || was !== j || home.rules[was].title !== r.title || home.rules…`.

<details>
<summary>Details & Provenance (`studio.ts:L646-L650`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/page/studio.ts:646-650` (offsets `23735..24078`, hash `60f8d025c7f1`)

</details>

### `soleHeading` (exported function)

- **Author intent (jsdoc):** Whether `title` is non-empty and appears once among `titles` (spec/outline.md, "Every story and rule needs a heading, unique where it is").
- **Inputs:** `titles: string[]`, `title: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `!!title && titles.filter((t) => t === title).length === 1`.

<details>
<summary>Details & Provenance (`studio.ts:L652`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/page/studio.ts:652-652` (offsets `24226..24348`, hash `fc884522d128`)

</details>

### `merge` (function)

- **Author intent (jsdoc):** The specs on disk, with the ones this page changed kept, and those that changed on disk underneath them noted.
- **Inputs:** `snap: Snapshot`, `mine: Working[]`
- **Contract (declared/inferred):** Returns `Working[]`

**Execution sequence:**
1. Sets `keys` to `(specs: Working[]) => new Map(specs.flatMap((w) => nodesOfOutline(w.file, w.outline…`.
2. Stores as `before`: Calls `keys(mine)`.
3. Sets `out` to `[]`.
4. Mutates state: S.conflicts = [].
5. **Loops (for-of)** over `const d of mine`:
   1. **If** `!isDirty(d)`:
      1. **[Opaque expression]** `continue;` (`studio.ts:L661`).
   2. **If** `(snap.specs.find((x) => x.file === d.file)?.hash ?? null) !== d.base`:
      1. Calls `S.conflicts.push(d.file)`.
   3. Calls `out.push(d)`.
6. **Loops (for-of)** over `const f of snap.specs`:
   1. **If** `!out.some((o) => o.file === f.file)`:
      1. Calls `out.push(working(f))`.
7. Calls `out.sort((a, b) => specOrder(a.file, b.file, snap.specDir))`.
8. Stores as `after`: Calls `keys(out)`.
9. Sets `idToKey` to `new Map<string, string>()`.
10. **Loops (for-of)** over `const [k, v] of before`:
   1. Mutates state: Stores `v` → `k` in `idToKey`.
11. Sets `remap` to `(id: string) => { const key = idToKey.get(id); return key ? after.get(key) : id; }`.
12. Mutates state: S.open = new Set([...S.open].flatMap((id) => remap(id) ?? [])).
13. Mutates state: S.collapsedRules = new Set([...S.collapsedRules].flatMap((id) => remap(id) ?? ….
14. Mutates state: S.editing = new Set([...S.editing].flatMap((id) => remap(id) ?? [])).
15. Mutates state: S.items = new Map([...S.items].flatMap(([id, v]) => { const to = rema….
16. **Loops (for-of)** over `const f of [...S.draftGraphs.keys()]`:
   1. **If** `!out.some((w) => w.file === f && isDirty(w))`:
      1. Mutates state: Removes `f` from `S.draftGraphs`.
17. Mutates state: Increments `structureVer`.
18. Returns `out`.

<details>
<summary>Details & Provenance (`studio.ts:L655-L682`, status: explained)</summary>

- Raw return type: `Working[]`
- Source span: `packages/studio/src/page/studio.ts:655-682` (offsets `24468..25959`, hash `4be8786f8403`)

</details>

### `query` (function)

- **Author intent (jsdoc):** Which project a request is about; the server's own choice until the page knows.
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `S.project ? `?project=${encodeURIComponent(S.project)}` : ""`.

<details>
<summary>Details & Provenance (`studio.ts:L687`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/studio.ts:687-687` (offsets `26164..26247`, hash `4265ec7ae943`)

</details>

### `api` (function)

- **Inputs:** `route: string`, `body?: unknown`
- **Contract (declared/inferred):** Asynchronously returns `Promise<any>`

**Execution sequence:**
1. Stores as `res`: Awaits `fetch(`/api/${route}${query()}`, body === undefined ? {} : { method: "POST", headers: {…`.
2. Stores as `json`: Awaits `res.json().catch(() => ({}))`.
3. **If** `!res.ok`:
   1. **Throws** `Object.assign(new Error(json.error ?? res.statusText), { status: res.status, bo…`.
4. Returns `json`.

<details>
<summary>Details & Provenance (`studio.ts:L688-L693`, status: explained)</summary>

- Raw return type: `Promise<any>`
- Source span: `packages/studio/src/page/studio.ts:688-693` (offsets `26248..26657`, hash `6b1bdb03faab`)

</details>

### `postSim` (exported function)

- **Inputs:** `body: { module: string; state?: unknown; event?: unkn…`
- **Contract (declared/inferred):** Returns `Promise<SimResult>`

**Execution sequence:**
1. Returns result of: Calls `api("sim", body)`.

<details>
<summary>Details & Provenance (`studio.ts:L695-L697`, status: explained)</summary>

- Raw return type: `Promise<SimResult>`
- Source span: `packages/studio/src/page/studio.ts:695-697` (offsets `26659..26829`, hash `42b183282e90`)

</details>

### `clearPreviewCache` (exported function)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: previewCache = undefined.

<details>
<summary>Details & Provenance (`studio.ts:L702-L704`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:702-704` (offsets `27056..27123`, hash `9892868f9579`)

</details>

### `cachedPreview` (exported function)

- **Contract (declared/inferred):** Returns `PreviewHostInfo | undefined`

**Execution sequence:**
1. Returns `previewCache && previewCache.project === S.project ? previewCache.value : undefined`.

<details>
<summary>Details & Provenance (`studio.ts:L706-L708`, status: explained)</summary>

- Raw return type: `PreviewHostInfo | undefined`
- Source span: `packages/studio/src/page/studio.ts:706-708` (offsets `27125..27283`, hash `95d3f1a7a7fd`)

</details>

### `fetchPreview` (exported function)

- **Contract (declared/inferred):** Returns `Promise<PreviewHostInfo>`

**Execution sequence:**
1. Sets `project` to `S.project`.
2. **If** `previewCache && previewCache.project === project`:
   1. Returns `previewCache.promise`.
3. Sets `entry` to `{ project, promise: (api("preview") as Promise<PreviewHostInfo>).then( (res) => { i…`.
4. Mutates state: previewCache = entry.
5. Returns `entry.promise`.

<details>
<summary>Details & Provenance (`studio.ts:L710-L729`, status: explained)</summary>

- Raw return type: `Promise<PreviewHostInfo>`
- Source span: `packages/studio/src/page/studio.ts:710-729` (offsets `27285..27978`, hash `ff3bcf6e30f0`)

</details>

### `postGraph` (exported function)

- **Inputs:** `file: string`, `text: string`
- **Contract (declared/inferred):** Returns `Promise<SpecModelGraph>`

**Execution sequence:**
1. Returns result of: Calls `api("graph", { file, text })`.

<details>
<summary>Details & Provenance (`studio.ts:L731-L733`, status: explained)</summary>

- Raw return type: `Promise<SpecModelGraph>`
- Source span: `packages/studio/src/page/studio.ts:731-733` (offsets `27980..28128`, hash `ee2ca8463da4`)

</details>

### `refresh` (exported function)

- **Inputs:** `published?: { specs: Map<string, { text: string | null; out…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. **If** `S.publishing && !published`:
   1. Returns `void`.
2. Stores as `snap`: Awaits `api("project")`.
3. Sets `components` to `shouldFetchComponents(snap) ? await api("components").catch((err: { status?: number…`.
4. **If** `S.publishing && !published`:
   1. Returns `void`.
5. Sets `acknowledge` to `(specs: Working[]) => specs.filter((spec) => { const sent = published?.specs.get(sp…`.
6. **If** `published`:
   1. Mutates state: S.specs = acknowledge(S.specs).
   2. Mutates state: S.history = S.history.slice(published.history).map(acknowledge).
7. Stores as `hadComponents`: Calls `Boolean(S.components?.components.length)`.
8. Mutates state: S.snap = snap.
9. Mutates state: lastReportedDirty = snap.session.unpublished.
10. Mutates state: S.components = components.
11. **If** `!hadComponents && Boolean(components?.components.length)`:
   1. Calls `clearPreviewCache()`.
12. **If** `!components && (S.view === "components" || S.view === "split")`:
   1. Mutates state: S.view = "specs".
13. Mutates state: S.specs = merge(snap, S.specs).
14. **If** `!S.specs.some((s) => s.file === S.sel)`:
   1. Mutates state: S.sel = S.specs[0]?.file ?? "".
15. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L735-L768`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/studio/src/page/studio.ts:735-768` (offsets `28130..29666`, hash `9ba4c8e1bd9f`)

</details>

### `start` (exported function)

- **Author intent (jsdoc):** Ask the server to act; what it refuses, the page says.
- **Inputs:** `route: string`, `body: unknown`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `api(route, body).catch((e: Error) => toast(e.message))`.

<details>
<summary>Details & Provenance (`studio.ts:L771-L773`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:771-773` (offsets `29730..29848`, hash `615aef9e7bce`)

</details>

### `connect` (exported function)

- **Author intent (jsdoc):** Follow what the server says of the project, loading it all again whenever the connection opens.
- **Contract (declared/inferred):** Returns `() => void`

**Execution sequence:**
1. Sets `events` to `new EventSource(`/api/events${query()}`)`.
2. Sets `load` to `async () => { const { projects, open } = await api("projects") as { projects: { id:…`.
3. Mutates state: events.onopen = () => { S.offline = false; clearPreviewCache(); load().catc….
4. Mutates state: events.onerror = () => { S.offline = true; redraw(); }.
5. Calls `events.addEventListener("files", () => { refresh().catch((e: Error) => toast(e.message)…`.
6. Calls `events.addEventListener("prototypes", () => { refreshPrototypes().catch((e: Error) => t…`.
7. Calls `events.addEventListener("job", (e) => { if (!S.snap) return; const { session, jobs, che…`.
8. Returns `() => events.close()`.

<details>
<summary>Details & Provenance (`studio.ts:L776-L799`, status: explained)</summary>

- Raw return type: `() => void`
- Source span: `packages/studio/src/page/studio.ts:776-799` (offsets `29953..31276`, hash `1c5044b2f2c2`)

</details>

### `specOf` (function)

- **Author intent (jsdoc):** The spec a result is about, if it is about one.
- **Inputs:** `r: Result`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns `r.where?.startsWith(`${specDir()}/`) ? r.where : S.snap?.specs.find((s) => `${s.module}.t…`.

<details>
<summary>Details & Provenance (`studio.ts:L804`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/studio/src/page/studio.ts:804-804` (offsets `31452..31595`, hash `3bb642ddf20b`)

</details>

### `locate` (exported function)

- **Author intent (jsdoc):** Where on the page a result belongs: the rules it concerns, or else its spec.
- **Inputs:** `r: Result`
- **Contract (declared/inferred):** Returns `{ file: string; key?: string; } | undefined`

**Execution sequence:**
1. Stores as `file`: Calls `specOf(r)`. *(callee intent: The spec a result is about, if it is about one.)*
2. Returns `r.rules?.[0] ?? (file ? { file } : undefined)`.

<details>
<summary>Details & Provenance (`studio.ts:L806-L809`, status: explained)</summary>

- Raw return type: `{ file: string; key?: string; } | undefined`
- Source span: `packages/studio/src/page/studio.ts:806-809` (offsets `31680..31847`, hash `a57840f514f2`)

</details>

### `failing` (exported function)

- **Author intent (jsdoc):** A check's failing results that stop the work: all but review's, which wait on them or on a sign-off. Where the project needs no sign-off, review's are what stop it once nothing else fails.
- **Inputs:** `results: Result[]`
- **Contract (declared/inferred):** Returns `Result[]`

**Execution sequence:**
1. Stores as `stopped`: Calls `results.filter((r) => !r.ok && r.stage !== "review" && r.stage !== "skipped")`.
2. Returns `stopped.length || S.snap?.signOff !== false ? stopped : results.filter((r) => !r.ok && r.…`.

<details>
<summary>Details & Provenance (`studio.ts:L814-L817`, status: explained)</summary>

- Raw return type: `Result[]`
- Source span: `packages/studio/src/page/studio.ts:814-817` (offsets `32051..32328`, hash `383f5dd32e6a`)

</details>

### `failures` (exported value)

- **Author intent (jsdoc):** Failing check results by the rules they concern (`nodeId`), and by the specs they concern.
- **Contract (declared/inferred):** Returns `() => { byKey: Map<string, Result[]>; bySpec: Map<string, Result[]>; }`

**Execution sequence:**
1. Stores as `failures`: Calls `once(() => S.snap?.check, () => { const byKey = new Map<string, Result[]>(); const bySp…`. *(callee intent: `work()`, done again only when `key()` is another value.)*

<details>
<summary>Details & Provenance (`studio.ts:L820-L829`, status: explained)</summary>

- Raw return type: `() => { byKey: Map<string, Result[]>; bySpec: Map<string, Result[]>; }`
- Source span: `packages/studio/src/page/studio.ts:820-829` (offsets `32428..32973`, hash `554fa9c4466b`)

</details>

### `reveal` (exported function)

- **Author intent (jsdoc):** Show the spec a result is about and open the rule it names.
- **Inputs:** `file: string`, `key?: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `select(file)`.
2. Stores as `spec`: Calls `S.specs.find((s) => s.file === file)`.
3. Sets `node` to `spec && key ? nodesOfOutline(file, spec.outline).find((n) => n.key === key) : undef…`.
4. **If** `!node`:
   1. Returns `void`.
5. Stores as `id`: Calls `ui(file, (node.rule ?? node.story).id)`. *(callee intent: A story or rule on the page: `<file>#<number>`, or `<file>#head` for the title.)*
6. Calls `S.open.add(ui(file, node.story.id))`.
7. Calls `S.open.add(id)`.
8. Mutates state: Removes `id` from `S.collapsedRules`.
9. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*
10. **If** `pendingRevealRaf`:
   1. Calls `cancelAnimationFrame(pendingRevealRaf)`.
11. Mutates state: pendingRevealRaf = requestAnimationFrame(() => { pendingRevealRaf = 0; documen….

<details>
<summary>Details & Provenance (`studio.ts:L834-L849`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:834-849` (offsets `33069..33715`, hash `681823875a6a`)

</details>

### `stagesOf` (exported function)

- **Author intent (jsdoc):** Where each stage stands in a check, running or done: failed, passed, skipped (a skipped result names its stages before its reason), or, while it runs, the first stage that has not reported yet. `simulated` counts the proof obligations accepted as simulated only.
- **Inputs:** `results: Result[]`, `running: boolean`
- **Contract (declared/inferred):** Returns `{ stage: "always" | "sometimes" | "review" | "model" | "replay" | "types" | "proof" | "tests" | "traces" | "verify" | "explore" | "prototype"; mark: StageMark; simulated: number; …`

**Execution sequence:**
1. Sets `skipped` to `(r: Result) => (r.stage === "skipped" ? r.summary.split(/ of |: /)[0].split(/, | an…`.
2. Sets `waiting` to `running`.
3. Returns result of: Calls `STAGES.map((stage) => { const own = results.filter((r) => r.stage === stage); const mar…`.

<details>
<summary>Details & Provenance (`studio.ts:L859-L870`, status: explained)</summary>

- Raw return type: `{ stage: "always" | "sometimes" | "review" | "model" | "replay" | "types" | "proof" | "tests" | "traces" | "verify" | "explore" | "prototype"; mark: StageMark; simulated: number; …`
- Source span: `packages/studio/src/page/studio.ts:859-870` (offsets `34321..35009`, hash `a117e8964191`)

</details>

### `reviewOf` (exported function)

- **Author intent (jsdoc):** What review asks of a story or rule, if anything.
- **Inputs:** `spec: Working`, `key: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns `S.snap?.review.find((r) => r.file === spec.file && r.key === key)?.status`.

<details>
<summary>Details & Provenance (`studio.ts:L872`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/studio/src/page/studio.ts:872-872` (offsets `35067..35197`, hash `64e8313de871`)

</details>

### `reviewCount` (exported function)

- **Author intent (jsdoc):** How much waits for sign-off in one spec.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns `S.snap?.review.filter((r) => r.file === file).length ?? 0`.

<details>
<summary>Details & Provenance (`studio.ts:L874`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/studio/src/page/studio.ts:874-874` (offsets `35246..35349`, hash `27b343c4d412`)

</details>

### `find` (exported function)

- **Author intent (jsdoc):** Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions").
- **Inputs:** `id: string`
- **Contract (declared/inferred):** Returns `{ spec: Working; s: any; story: any; r?: undefined; rule?: undefined; } | { spec: Working; s: any; story: any; r: any; rule: any; } | undefined`

**Execution sequence:**
1. **Loops (for-of)** over `const spec of S.specs`:
   1. **Loops (for-of)** over `const [s, story] of spec.outline.stories.entries()`:
      1. **If** `ui(spec.file, story.id) === id`:
         1. Returns `{ spec, s, story }`.
      2. Stores as `r`: Calls `story.rules.findIndex((x) => ui(spec.file, x.id) === id)`.
      3. **If** `r >= 0`:
         1. Returns `{ spec, s, story, r, rule: story.rules[r] }`.

<details>
<summary>Details & Provenance (`studio.ts:L879-L885`, status: explained)</summary>

- Raw return type: `{ spec: Working; s: any; story: any; r?: undefined; rule?: undefined; } | { spec: Working; s: any; story: any; r: any; rule: any; } | undefined`
- Source span: `packages/studio/src/page/studio.ts:879-885` (offsets `35567..35903`, hash `647ddfce0172`)

</details>

### `apply` (exported function)

- **Author intent (jsdoc):** Apply events to a spec's outline, all or none: false, and nothing changed, if the outline refuses one.
- **Inputs:** `spec: Working`, `events: Edit[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `o` to `spec.outline`.
2. **Loops (for-of)** over `const e of events`:
   1. **If** `!enabled(o, e)`:
      1. Returns `false`.
   2. Mutates state: o = step(o, e).
3. Mutates state: spec.outline = o.
4. **If** `events.some((e) => e.type !== "editRule")`:
   1. Mutates state: Increments `structureVer`.
5. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*
6. Returns `true`.

<details>
<summary>Details & Provenance (`studio.ts:L887-L897`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/page/studio.ts:887-897` (offsets `36014..36299`, hash `b794d4e9639a`)

</details>

### `remember` (function)

- **Author intent (jsdoc):** Every change but typing is undoable; typing is undone a whole edit at a time. A copy shares its outlines and texts, which no edit changes.
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `S.history.push(S.specs.map((s) => ({ ...s })))`.
2. **If** `S.history.length > 50`:
   1. Calls `S.history.shift()`.

<details>
<summary>Details & Provenance (`studio.ts:L899-L902`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:899-902` (offsets `36446..36567`, hash `715beb494846`)

</details>

### `change` (exported function)

- **Inputs:** `fn: () => boolean | void`, `message?: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `remember()`. *(callee intent: Every change but typing is undoable; typing is undone a whole edit at a time. A copy shares its outlines and texts, which no edit changes.)*
2. **If** `fn() === false`:
   1. Mutates state: S.specs = S.history.pop()!.
   2. Returns result of: Calls `toast("The outline does not allow that")`.
3. Mutates state: Increments `structureVer`.
4. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*
5. **If** `message`:
   1. Calls `toast(message, { label: "Undo", run: undo })`.

<details>
<summary>Details & Provenance (`studio.ts:L903-L909`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:903-909` (offsets `36568..36846`, hash `e26cb778d742`)

</details>

### `undo` (exported function)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `was`: Calls `S.history.pop()`.
2. **If** `!was`:
   1. Returns `void`.
3. Mutates state: S.specs = was.
4. Calls `S.editing.clear()`.
5. Calls `S.items.clear()`.
6. Calls `S.draftGraphs.clear()`.
7. Mutates state: Increments `structureVer`.
8. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L910-L919`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:910-919` (offsets `36847..37036`, hash `0c56f312a070`)

</details>

### `focusLater` (exported function)

- **Author intent (jsdoc):** Focus after the next redraw, keeping an active field's selection (spec/outline.md, "A rule's heading and body can be changed").
- **Inputs:** `selector: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `pendingFocusRaf`:
   1. Calls `cancelAnimationFrame(pendingFocusRaf)`.
2. Mutates state: pendingFocusRaf = requestAnimationFrame(() => { pendingFocusRaf = 0; const el….

<details>
<summary>Details & Provenance (`studio.ts:L923-L932`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:923-932` (offsets `37198..37643`, hash `f01eed08148a`)

</details>

### `focusRow` (exported function)

- **Author intent (jsdoc):** Focus the line of a story or rule (./Spec.tsx, `Row`).
- **Inputs:** `id: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Returns result of: Calls `focusLater(`[data-uid="${cssEscape(id)}"] [data-row]`)`. *(callee intent: Focus after the next redraw, keeping an active field's selection (spec/outline.md, "A rule's heading and body can be changed").)*

<details>
<summary>Details & Provenance (`studio.ts:L934`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:934-934` (offsets `37706..37801`, hash `94e6f0ab9a61`)

</details>

### `editNode` (exported function)

- **Author intent (jsdoc):** Open a story or rule for editing, as one undoable change.
- **Inputs:** `id: string`, `undoable: boolean`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `undoable && !S.editing.has(id)`:
   1. Calls `remember()`. *(callee intent: Every change but typing is undoable; typing is undone a whole edit at a time. A copy shares its outlines and texts, which no edit changes.)*
2. Stores as `found`: Calls `find(id)`. *(callee intent: Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions").)*
3. **If** `found?.rule && !S.items.has(id)`:
   1. Stores as `parsed`: Calls `itemsOf(found.rule.body)`.
   2. Mutates state: Stores `id` → `parsed.length ? parsed.map((item) => makeEditab…` in `S.items`.
4. Calls `S.editing.add(id)`.
5. Calls `S.open.add(id)`.
6. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*
7. Calls `focusLater(`[data-uid="${cssEscape(id)}"] input[data-heading]`)`. *(callee intent: Focus after the next redraw, keeping an active field's selection (spec/outline.md, "A rule's heading and body can be changed").)*

<details>
<summary>Details & Provenance (`studio.ts:L937-L948`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:937-948` (offsets `37868..38341`, hash `40a45701c633`)

</details>

### `doneEditing` (exported function)

- **Author intent (jsdoc):** Stop editing a story or rule; its edits stay in the working copy.
- **Inputs:** `id: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: Removes `id` from `S.editing`.
2. Mutates state: Removes `id` from `S.items`.
3. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L950-L954`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:950-954` (offsets `38415..38516`, hash `ae89d7b59a0a`)

</details>

### `toggle` (exported function)

- **Inputs:** `id: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!S.open.delete(id)`:
   1. Calls `S.open.add(id)`.
2. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L955-L958`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:955-958` (offsets `38517..38609`, hash `7b243652adb2`)

</details>

### `select` (exported function)

- **Inputs:** `file: string`, `keepView: boolean`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: S.sel = file.
2. **If** `!keepView || S.view === "components" || S.view === "prototypes"`:
   1. Mutates state: S.view = "specs".
3. Mutates state: S.peekComponent = undefined.
4. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L959-L964`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:959-964` (offsets `38610..38816`, hash `9cc9fbf5ff0e`)

</details>

### `addStory` (exported function)

- **Author intent (comment):** spec/outline.md, "Story: Shape the outline"
- **Inputs:** `spec: Working`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `id` to `spec.outline.counter`.
2. Calls `change(() => apply(spec, { type: "addStory", at: spec.outline.stories.length, title: "S…`.

<details>
<summary>Details & Provenance (`studio.ts:L967-L970`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:967-970` (offsets `38865..39106`, hash `3db9efbda8ce`)

</details>

### `addRule` (exported function)

- **Inputs:** `spec: Working`, `s: number`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `id` to `spec.outline.counter`.
2. Calls `S.open.add(ui(spec.file, spec.outline.stories[s].id))`.
3. Calls `change(() => apply(spec, { type: "addRule", s, at: spec.outline.stories[s].rules.length…`.

<details>
<summary>Details & Provenance (`studio.ts:L971-L975`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:971-975` (offsets `39107..39420`, hash `fd4a38da51ec`)

</details>

### `addRuleFromGraph` (exported function)

- **Author intent (jsdoc):** Add a rule (and its story if missing) from the visual StateGraph editor, as real outline events.
- **Inputs:** `spec: Working`, `storyTitle: string`, `heading: string`, `quint: string`, `prose: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `title` to `storyTitle.trim() || "Story: Transitions"`.
2. Stores as `ruleTitle`: Calls `heading.trim()`.
3. **If** `!ruleTitle`:
   1. Returns `false`.
4. Sets `items` to `[ ...(prose.trim() ? [{ quint: false, text: prose.trim() }] : []), ...(quint.trim()…`.
5. Sets `body` to `items.length ? bodyOf(items) : "\n"`.
6. Sets `ok` to `false`.
7. Calls `change(() => { const existing = spec.outline.stories.findIndex((s) => s.title.trim() ==…`.
8. **If** `ok`:
   1. Stores as `text`: Calls `publishedText(spec)`. *(callee intent: The text a spec would be published as: as it was if nothing changed, tidied if something did.)*
   2. **If** `text !== null`:
      1. **[Opaque expression]** `void postGraph(spec.file, text).then((g) => { S.draftGraphs.set(spec.file, g); redr…` (`studio.ts:L1003`).
9. Returns `ok`.

<details>
<summary>Details & Provenance (`studio.ts:L977-L1006`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/page/studio.ts:977-1006` (offsets `39525..40786`, hash `d99b0a985852`)

</details>

### `removeNode` (exported function)

- **Inputs:** `id: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `f`: Calls `find(id)`. *(callee intent: Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions").)*
2. **If** `!f`:
   1. Returns `void`.
3. Calls `change(() => apply(f.spec, f.rule ? { type: "removeRule", s: f.s, r: f.r! } : { type: "…`.

<details>
<summary>Details & Provenance (`studio.ts:L1007-L1011`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:1007-1011` (offsets `40787..41047`, hash `7492738adcb8`)

</details>

### `editStory` (exported function)

- **Author intent (jsdoc):** A story's heading and text, or a rule's heading and blocks, as one outline event (spec/outline.md).
- **Inputs:** `id: string`, `title: string`, `body: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `f`: Calls `find(id)`. *(callee intent: Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions").)*
2. **If** `f`:
   1. Calls `apply(f.spec, { type: "editStory", s: f.s, title, body })`. *(callee intent: Apply events to a spec's outline, all or none: false, and nothing changed, if the outline refuses one.)*

<details>
<summary>Details & Provenance (`studio.ts:L1013-L1016`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:1013-1016` (offsets `41155..41315`, hash `5c4bb42a9fb2`)

</details>

### `editRule` (exported function)

- **Inputs:** `id: string`, `title: string`, `items: EditableItem[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `f`: Calls `find(id)`. *(callee intent: Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions").)*
2. **If** `f?.rule`:
   1. Calls `apply(f.spec, { type: "editRule", s: f.s, r: f.r!, title, body: bodyOf(items) })`. *(callee intent: Apply events to a spec's outline, all or none: false, and nothing changed, if the outline refuses one.)*

<details>
<summary>Details & Provenance (`studio.ts:L1017-L1020`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:1017-1020` (offsets `41316..41516`, hash `ff4df99985ef`)

</details>

### `retitle` (exported function)

- **Inputs:** `spec: Working`, `title: string`, `body: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `apply(spec, { type: "retitle", title, body: textBody(body) })`. *(callee intent: Apply events to a spec's outline, all or none: false, and nothing changed, if the outline refuses one.)*

<details>
<summary>Details & Provenance (`studio.ts:L1021-L1023`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:1021-1023` (offsets `41517..41653`, hash `e7319c820aeb`)

</details>

### `storyInto` (function)

- **Author intent (jsdoc):** The events that put a story, and its rules after it, into another spec at position `at`.
- **Inputs:** `at: number`, `story: Story`
- **Contract (declared/inferred):** Returns `Edit[]`

**Execution sequence:**
1. Returns `[ { type: "addStory", at, title: story.title, body: story.body, origin: story.origin }, .…`.

<details>
<summary>Details & Provenance (`studio.ts:L1026-L1029`, status: explained)</summary>

- Raw return type: `Edit[]`
- Source span: `packages/studio/src/page/studio.ts:1026-1029` (offsets `41751..42022`, hash `1004dd51f6a0`)

</details>

### `applyPair` (function)

- **Inputs:** `firstSpec: Working`, `firstEvents: Edit[]`, `secondSpec: Working`, `secondEvents: Edit[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `first` to `firstSpec.outline`.
2. **Loops (for-of)** over `const e of firstEvents`:
   1. **If** `!enabled(first, e)`:
      1. Returns `false`.
   2. Mutates state: first = step(first, e).
3. Sets `second` to `secondSpec.outline`.
4. **Loops (for-of)** over `const e of secondEvents`:
   1. **If** `!enabled(second, e)`:
      1. Returns `false`.
   2. Mutates state: second = step(second, e).
5. Mutates state: firstSpec.outline = first.
6. Mutates state: secondSpec.outline = second.
7. Mutates state: Increments `structureVer`.
8. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*
9. Returns `true`.

<details>
<summary>Details & Provenance (`studio.ts:L1031-L1047`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/page/studio.ts:1031-1047` (offsets `42024..42521`, hash `eb7f01226fa0`)

</details>

### `move` (exported function)

- **Author intent (jsdoc):** Move a story or rule before or after another, into a story, or to the end of another spec: one outline event for a move within a spec, and a removal and additions, keeping each one's key, for a move between specs.
- **Inputs:** `dragged: string`, `target: { uid?: string; where?: "before" | "after"; spe…`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `from`: Calls `find(dragged)`. *(callee intent: Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions").)*
2. **If** `!from || dragged === target.uid`:
   1. Returns `void`.
3. Calls `change(() => { if (target.spec) { const into = S.specs.find((s) => s.file === target.sp…`.

<details>
<summary>Details & Provenance (`studio.ts:L1053-L1082`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:1053-1082` (offsets `42751..44544`, hash `a273d35496d8`)

</details>

### `nudge` (exported function)

- **Inputs:** `id: string`, `by: number`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `f`: Calls `find(id)`. *(callee intent: Where a story or rule is now: its spec, and its position (spec/outline.md, "Positions").)*
2. **If** `!f`:
   1. Returns `void`.
3. Calls `change(() => apply(f.spec, f.rule ? { type: "moveRule", s: f.s, r: f.r!, dest: f.s, at:…`.
4. Calls `focusRow(id)`. *(callee intent: Focus the line of a story or rule (./Spec.tsx, `Row`).)*

<details>
<summary>Details & Provenance (`studio.ts:L1083-L1088`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:1083-1088` (offsets `44545..44803`, hash `c72bbae7a88e`)

</details>

### `newSpec` (exported function)

- **Author intent (jsdoc):** A new spec at `spec/<path>/index.md`, empty and unpublished, linked from the nearest spec above it, so publishing hands both to the agent (spec/index.md, "Story: Edit, then publish").
- **Inputs:** `path: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `dir`: Calls `specDir()`.
2. Sets `file` to ``${dir}/${path}/index.md``.
3. **If** `!/^([a-z][A-Za-z0-9]*\/)*[a-z][A-Za-z0-9]*$/.test(path)`:
   1. Returns result of: Calls `toast("A spec's path is names like billing or billing/payments")`.
4. **If** `S.specs.some((s) => s.file === file || s.file === `${dir}/${path}.md`)`:
   1. Returns result of: Calls `toast(`${file} already exists`)`.
5. Stores as `name`: Calls `path.split("/").pop()`.
6. Sets `empty` to `{ title: name[0].toUpperCase() + name.slice(1), body: "\n", stories: [], counter: 1…`.
7. Calls `change(() => { S.specs.push({ file, base: null, orig: null, was: empty, outline: empty,…`.

<details>
<summary>Details & Provenance (`studio.ts:L1094-L1112`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:1094-1112` (offsets `45003..46075`, hash `f565d0a14558`)

</details>

### `deleteSpec` (exported function)

- **Inputs:** `spec: Working`, `deleted: boolean`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Returns result of: Calls `change(() => { spec.deleted = deleted; }, deleted ? `${spec.file} will be deleted on pu…`.

<details>
<summary>Details & Provenance (`studio.ts:L1113`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:1113-1113` (offsets `46076..46246`, hash `e2883cf5c546`)

</details>

### `keepMine` (exported function)

- **Author intent (jsdoc):** A spec changed on disk while this page edits it: keep these edits over it, or take what is on disk.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `fresh`: Calls `S.snap!.specs.find((s) => s.file === file)`.
2. Stores as `mine`: Calls `S.specs.find((s) => s.file === file)`.
3. Mutates state: mine.base = fresh?.hash ?? null.
4. Mutates state: mine.orig = fresh?.text ?? null.
5. Mutates state: S.conflicts = S.conflicts.filter((f) => f !== file).
6. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L1116-L1123`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:1116-1123` (offsets `46355..46648`, hash `5ab542b6751e`)

</details>

### `takeTheirs` (exported function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `fresh`: Calls `S.snap!.specs.find((s) => s.file === file)`.
2. Mutates state: S.specs = S.specs.flatMap((s) => (s.file !== file ? [s] : fresh ? [wo….
3. Mutates state: S.conflicts = S.conflicts.filter((f) => f !== file).
4. Sets `prefix` to ``${file}#``.
5. **Loops (for-of)** over `const id of [...S.editing]`:
   1. **If** `id.startsWith(prefix)`:
      1. Mutates state: Removes `id` from `S.editing`.
6. **Loops (for-of)** over `const id of [...S.items.keys()]`:
   1. **If** `id.startsWith(prefix)`:
      1. Mutates state: Removes `id` from `S.items`.
7. Mutates state: Removes `file` from `S.draftGraphs`.
8. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*

<details>
<summary>Details & Provenance (`studio.ts:L1124-L1133`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:1124-1133` (offsets `46649..47143`, hash `23391da8dc34`)

</details>

### `discard` (exported function)

- **Author intent (comment):** spec/index.md, "Edits stay in the page until they are published or discarded"
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Returns result of: Calls `change(() => { S.specs = S.snap!.specs.map(working); S.conflicts = []; S.editing.clear(…`.

<details>
<summary>Details & Provenance (`studio.ts:L1135`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/studio.ts:1135-1135` (offsets `47225..47387`, hash `bb939e6703c9`)

</details>

### `pipelineSteps` (exported function)

- **Contract (declared/inferred):** Returns `PipelineStep[]`

**Execution sequence:**
1. Sets `snap` to `S.snap`.
2. Sets `dirty` to `dirtySpecs().length`.
3. **If** `!snap`:
   1. Returns `[]`.
4. Sets `{ job: running, verdict, waiting }` to `snap.session`.
5. Sets `blocking` to `failing(snap.check?.results).length`.
6. Sets `review` to `snap.review.length`.
7. Returns `[ { name: "Edit", state: dirty ? "active" : "idle", count: dirty, label: dirty ? `${dirty…`.

<details>
<summary>Details & Provenance (`studio.ts:L1140-L1159`, status: explained)</summary>

- Raw return type: `PipelineStep[]`
- Source span: `packages/studio/src/page/studio.ts:1140-1159` (offsets `47566..48932`, hash `cba384325ed9`)

</details>

### `publish` (exported function)

- **Author intent (comment):** --- publishing ------------------------------------------------------------------------------------------------------
- **Inputs:** `force: boolean`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. **If** `S.publishing`:
   1. Returns `void`.
2. Stores as `dirty`: Calls `dirtySpecs()`.
3. Sets `submitted` to `new Map(dirty.map((spec) => [spec.file, { text: publishedText(spec), outline: spec.…`.
4. Sets `history` to `S.history.length`.
5. Stores as `origins`: Calls `dirty.filter((s) => !s.deleted).flatMap((spec) => nodesOfOutline(spec.file, spec.outlin…`.
6. Mutates state: S.publishing = true.
7. **Runs protected scope** with failure handling:
   1. Awaits `api("publish", { files: dirty.map((s) => ({ file: s.file, base: s.base, text: submitted…`.
   **On failure** (`error (e)`):
      1. Mutates state: S.publishing = false.
      2. Sets `err` to `e`.
      3. **If** `err.status !== 409 || !err.body?.conflicts`:
         1. Returns result of: Calls `toast(err.message)`.
      4. Mutates state: S.overwrite = err.body.conflicts.
      5. Returns result of: Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*
8. **Runs protected scope** with failure handling:
   1. Awaits `refresh({ specs: submitted, history })`.
   **On failure** (`error (e)`):
      1. Mutates state: S.publishing = false.
      2. Returns result of: Calls `toast(`Published; could not reload: ${(e as Error).message}`)`.
9. Mutates state: S.publishing = false.
10. Calls `redraw()`. *(callee intent: Redraw every component that reads the page's state.)*
11. Calls `toast("Published")`.

<details>
<summary>Details & Provenance (`studio.ts:L1163-L1189`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/studio/src/page/studio.ts:1163-1189` (offsets `49056..50357`, hash `c49dd3661bd3`)

</details>
