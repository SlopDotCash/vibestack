# Prototypes.tsx

*Source: [packages/studio/src/page/Prototypes.tsx](../../../../../packages/studio/src/page/Prototypes.tsx) · TypeScript · rev `cb999982d2c1`*

## Types & Contracts

- **`NotesScope`** *(type)* — "page" | "all" · [Prototypes.tsx:24](../../../../../packages/studio/src/page/Prototypes.tsx#L24)

## Behavior

### `AnchorPreview({ sel, txt })`

*Takes `{ sel, txt }: { sel?: string; txt?: string }`.*

Returns `null` if `sel` is missing or false and `txt` is missing or false, then returns `<div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-mute…`.

*Source: [Prototypes.tsx:26–34](../../../../../packages/studio/src/page/Prototypes.tsx#L26-L34)*

### `NoteComposer({ pick })`

*Takes `{ pick }: { pick: ProtoPickDraft }`.*

Calls `useState("")` (as `[text, setText]`), calls `useState(false)` (as `[saving, setSaving]`), computes `submit` as `async () => { const trimmed = text.trim(); if (!trimmed || saving) return; setSavin…`, and returns `<form className="flex flex-col gap-2 rounded-md border border-primary/50 bg-background p-…`.

*Source: [Prototypes.tsx:36–112](../../../../../packages/studio/src/page/Prototypes.tsx#L36-L112)*

### `NoteCard({ note, pinNum, active, showFil…)`

*Takes `{ note, pinNum, active, showFil…: { note: PrototypeNote; pinNum: number; active: …`.*

- Calls `useState(false)` (as `[editing, setEditing]`).
- Calls `useState(note.note)` (as `[draft, setDraft]`).
- Calls `useState(false)` (as `[busy, setBusy]`).
- Computes `startEdit` as `() => { setDraft(note.note); setEditing(true); }`.
- Computes `saveEdit` as `async () => { const trimmed = draft.trim(); if (!trimmed || busy) return; if (trimm…`.
- Computes `resolve` as `async () => { if (busy) return; setBusy(true); await mutatePrototypeNote({ op: "del…`.
- Returns `<article aria-label={`Note ${pinNum}`} className={cn( "group flex flex-col gap-1.5 rounde…`.

*Source: [Prototypes.tsx:114–234](../../../../../packages/studio/src/page/Prototypes.tsx#L114-L234)*

### `NotesPanel({ files, activeFile, notes, })`

*Takes `{ files, activeFile, notes, }: { files: readonly PrototypeFile[]; activeFile: …`.*

- Calls `useState<NotesScope>("page")` (as `[scope, setScope]`).
- Computes `effectiveScope` as `files.length > 1 ? scope : "page"`.
- Calls `useMemo(() => { const counts = new Map<string, number>(); const map = new Map<string, n…` (as `pinNumbers`).
- Calls `useMemo( () => (effectiveScope === "all" ? notes : notes.filter((n) => n.file === activ…` (as `visibleNotes`).
- Returns `<aside aria-label="Prototype notes" className="flex min-h-0 flex-col border-l border-bord…`.

*Source: [Prototypes.tsx:236–327](../../../../../packages/studio/src/page/Prototypes.tsx#L236-L327)*

### `StoryLinks({ file })`

*Takes `{ file }: { file: PrototypeFile }`.*

- Returns `null` if `!file.stories?.length`.
- Computes `links` as `new Set(file.stories)`.
- Calls `S.specs.filter((spec) => !spec.deleted).flatMap((spec) => spec.outline.stories .map((st…` (as `found`).
- **If** `found.length` is `1` and `links.size` is `1`:
  - Computes `story` as `found[0]`.
  - Returns `<button type="button" className={cn(focusRing, "truncate text-xs text-primary hover:under…`.
- Returns `<select aria-label="Open linked story" value="" className={cn(focusRing, "max-w-48 trunca…`.

*Source: [Prototypes.tsx:329–350](../../../../../packages/studio/src/page/Prototypes.tsx#L329-L350)*

### `PrototypeToolbar({ files, activeFile, openTabUrl…)`

*Takes `{ files, activeFile, openTabUrl…: { files: readonly PrototypeFile[]; activeFile: …`.*

Computes `modeItems` as `[ { id: "interact", label: "Interact" }, { id: "comment", label: "Comment" }, ]`, then returns `<div className="flex h-10 flex-none items-center justify-between gap-2 border-b border-bo…`.

*Source: [Prototypes.tsx:352–435](../../../../../packages/studio/src/page/Prototypes.tsx#L352-L435)*

### `Prototypes()`

- Calls `useStudio()`.
- Computes `snap` as `S.prototypes`.
- Returns `<div className="mx-auto flex w-full max-w-220 flex-col gap-4 px-8 pt-6"> <Skeleton classN…` if `snap` is missing or false.
- Computes `activeFile` as `snap.files.find((f) => f.file === S.selectedProto) ?? snap.files[0]`.
- Returns `<div className="flex min-h-0 flex-1 flex-col"> {snap.notesError && ( <div className="flex…` if `activeFile` is missing or false.
- Computes `frameFile` as `S.protoFrameFile && snap.files.some((f) => f.file === S.protoFrameFile) ? S.protoFr…`.
- Calls `prototypeUrl(snap.slot, snap.token, frameFile, snap.filesStamp)` (as `frameSrc`).
- Calls `prototypeUrl(snap.slot, snap.token, activeFile.file, snap.filesStamp)` (as `openTabUrl`).
- Computes `frameKey` as ``${snap.slot}:${frameFile}:${snap.filesStamp}:${S.protoReloadNonce}``.
- Returns `<div className="flex min-h-0 flex-1 flex-col overflow-hidden"> {snap.notesError && ( <div…`.

*Source: [Prototypes.tsx:437–520](../../../../../packages/studio/src/page/Prototypes.tsx#L437-L520)*
