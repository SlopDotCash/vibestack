# Module Specification: `Prototypes.tsx`

- **Source:** `packages/studio/src/page/Prototypes.tsx` (TypeScript, rev `cb999982d2c1`)
- **Coverage:** 8 explained · 0 partial · 0 opaque (8 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| type | `NotesScope` | "page" \| "all" | `Prototypes.tsx:L24` |

## Behaviors

### `AnchorPreview` (function)

- **Inputs:** `{ sel, txt }: { sel?: string; txt?: string }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `!sel && !txt`:
   1. Returns `null`.
2. Returns `<div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-mute…`.

<details>
<summary>Details & Provenance (`Prototypes.tsx:L26-L34`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Prototypes.tsx:26-34` (offsets `678..1062`, hash `897ac44b2960`)

</details>

### `NoteComposer` (function)

- **Inputs:** `{ pick }: { pick: ProtoPickDraft }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `[text, setText]`: Calls `useState("")`.
2. Stores as `[saving, setSaving]`: Calls `useState(false)`.
3. Sets `submit` to `async () => { const trimmed = text.trim(); if (!trimmed || saving) return; setSavin…`.
4. Returns `<form className="flex flex-col gap-2 rounded-md border border-primary/50 bg-background p-…`.

<details>
<summary>Details & Provenance (`Prototypes.tsx:L36-L112`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Prototypes.tsx:36-112` (offsets `1064..3509`, hash `6051b0ab0504`)

</details>

### `NoteCard` (function)

- **Inputs:** `{ note, pinNum, active, showFil…: { note: PrototypeNote; pinNum: number; active: …`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `[editing, setEditing]`: Calls `useState(false)`.
2. Stores as `[draft, setDraft]`: Calls `useState(note.note)`.
3. Stores as `[busy, setBusy]`: Calls `useState(false)`.
4. Sets `startEdit` to `() => { setDraft(note.note); setEditing(true); }`.
5. Sets `saveEdit` to `async () => { const trimmed = draft.trim(); if (!trimmed || busy) return; if (trimm…`.
6. Sets `resolve` to `async () => { if (busy) return; setBusy(true); await mutatePrototypeNote({ op: "del…`.
7. Returns `<article aria-label={`Note ${pinNum}`} className={cn( "group flex flex-col gap-1.5 rounde…`.

<details>
<summary>Details & Provenance (`Prototypes.tsx:L114-L234`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Prototypes.tsx:114-234` (offsets `3511..7576`, hash `16b6ba3e24fa`)

</details>

### `NotesPanel` (function)

- **Inputs:** `{ files, activeFile, notes, }: { files: readonly PrototypeFile[]; activeFile: …`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `[scope, setScope]`: Calls `useState<NotesScope>("page")`.
2. Sets `effectiveScope` to `files.length > 1 ? scope : "page"`.
3. Stores as `pinNumbers`: Calls `useMemo(() => { const counts = new Map<string, number>(); const map = new Map<string, n…`.
4. Stores as `visibleNotes`: Calls `useMemo( () => (effectiveScope === "all" ? notes : notes.filter((n) => n.file === activ…`.
5. Returns `<aside aria-label="Prototype notes" className="flex min-h-0 flex-col border-l border-bord…`.

<details>
<summary>Details & Provenance (`Prototypes.tsx:L236-L327`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Prototypes.tsx:236-327` (offsets `7578..10863`, hash `2b0f062f987e`)

</details>

### `StoryLinks` (function)

- **Inputs:** `{ file }: { file: PrototypeFile }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `!file.stories?.length`:
   1. Returns `null`.
2. Sets `links` to `new Set(file.stories)`.
3. Stores as `found`: Calls `S.specs.filter((spec) => !spec.deleted).flatMap((spec) => spec.outline.stories .map((st…`.
4. **If** `found.length === 1 && links.size === 1`:
   1. Sets `story` to `found[0]`.
   2. Returns `<button type="button" className={cn(focusRing, "truncate text-xs text-primary hover:under…`.
5. Returns `<select aria-label="Open linked story" value="" className={cn(focusRing, "max-w-48 trunca…`.

<details>
<summary>Details & Provenance (`Prototypes.tsx:L329-L350`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Prototypes.tsx:329-350` (offsets `10865..12158`, hash `6cdcfc01661c`)

</details>

### `PrototypeToolbar` (function)

- **Inputs:** `{ files, activeFile, openTabUrl…: { files: readonly PrototypeFile[]; activeFile: …`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `modeItems` to `[ { id: "interact", label: "Interact" }, { id: "comment", label: "Comment" }, ]`.
2. Returns `<div className="flex h-10 flex-none items-center justify-between gap-2 border-b border-bo…`.

<details>
<summary>Details & Provenance (`Prototypes.tsx:L352-L435`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Prototypes.tsx:352-435` (offsets `12160..15369`, hash `a96a07b52217`)

</details>

### `Prototypes` (exported function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Calls `useStudio()`.
2. Sets `snap` to `S.prototypes`.
3. **If** `!snap`:
   1. Returns `<div className="mx-auto flex w-full max-w-220 flex-col gap-4 px-8 pt-6"> <Skeleton classN…`.
4. Sets `activeFile` to `snap.files.find((f) => f.file === S.selectedProto) ?? snap.files[0]`.
5. **If** `!activeFile`:
   1. Returns `<div className="flex min-h-0 flex-1 flex-col"> {snap.notesError && ( <div className="flex…`.
6. Sets `frameFile` to `S.protoFrameFile && snap.files.some((f) => f.file === S.protoFrameFile) ? S.protoFr…`.
7. Stores as `frameSrc`: Calls `prototypeUrl(snap.slot, snap.token, frameFile, snap.filesStamp)`.
8. Stores as `openTabUrl`: Calls `prototypeUrl(snap.slot, snap.token, activeFile.file, snap.filesStamp)`.
9. Sets `frameKey` to ``${snap.slot}:${frameFile}:${snap.filesStamp}:${S.protoReloadNonce}``.
10. Returns `<div className="flex min-h-0 flex-1 flex-col overflow-hidden"> {snap.notesError && ( <div…`.

<details>
<summary>Details & Provenance (`Prototypes.tsx:L437-L520`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Prototypes.tsx:437-520` (offsets `15371..18431`, hash `8bc3e9eec1e6`)

</details>
