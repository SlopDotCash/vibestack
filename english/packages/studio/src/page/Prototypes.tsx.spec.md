# Prototypes.tsx

*Source: [packages/studio/src/page/Prototypes.tsx](../../../../../packages/studio/src/page/Prototypes.tsx) · TypeScript · rev `cb999982d2c1`*

## Types & Contracts

- **`NotesScope`** *(type)* — "page" | "all" · [Prototypes.tsx:24](../../../../../packages/studio/src/page/Prototypes.tsx#L24)

## Behavior

### `AnchorPreview(sel?, txt?)`

*Accepts props optional `sel` (`string`) and optional `txt` (`string`).*

Returns `null` if `sel` is missing or false and `txt` is missing or false, then renders a `<div>` view, with conditional content.

*Source: [Prototypes.tsx:26–34](../../../../../packages/studio/src/page/Prototypes.tsx#L26-L34)*

### `NoteComposer(pick)`

*Accepts props `pick` (`ProtoPickDraft`).*

Tracks UI state `text` (initially `""`), tracks UI state `saving` (initially `false`), sets `submit` to `async () => { const trimmed = text.trim(); if (!trimmed || saving) return; setSavin…`, and renders a "Mobile viewport" `<form>` view, composed of `<Tooltip>`, `<Icon>`, `<AnchorPreview>`, `<Textarea>`, `<Button>`.

*Source: [Prototypes.tsx:36–112](../../../../../packages/studio/src/page/Prototypes.tsx#L36-L112)*

### `NoteCard(note, pinNum, active, showFile)`

*Accepts props `note` (`PrototypeNote`), `pinNum` (`number`), `active` (`boolean`), and `showFile` (`boolean`).*

- Tracks UI state `editing` (initially `false`).
- Tracks UI state `draft` (initially `note.note`).
- Tracks UI state `busy` (initially `false`).
- Sets `startEdit` to `() => { setDraft(note.note); setEditing(true); }`.
- Sets `saveEdit` to `async () => { const trimmed = draft.trim(); if (!trimmed || busy) return; if (trimm…`.
- Sets `resolve` to `async () => { if (busy) return; setBusy(true); await mutatePrototypeNote({ op: "del…`.
- Renders a "Mobile viewport" `<article>` view, composed of `<Icon>`, `<IconButton>`, `<AnchorPreview>`, `<Textarea>`, `<Button>`.

*Source: [Prototypes.tsx:114–234](../../../../../packages/studio/src/page/Prototypes.tsx#L114-L234)*

### `NotesPanel(files, activeFile, notes)`

*Accepts props `files` (`readonly PrototypeFile[]`), `activeFile` (`PrototypeFile`), and `notes` (`readonly PrototypeNote[]`).*

- Tracks UI state `scope` (initially `"page"`).
- Sets `effectiveScope` to `scope` when `files.length` exceeds `1`, otherwise `"page"`.
- Calls `useMemo(() => { const counts = new Map<string, number>(); const map = new Map<string, n…` (as `pinNumbers`).
- Calls `useMemo( () => (effectiveScope === "all" ? notes : notes.filter((n) => n.file === activ…` (as `visibleNotes`).
- Renders a "Prototype notes" `<aside>` view, composed of `<Button>`, `<Icon>`, `<NoteComposer>`, `<NoteCard>`, iterating over `(["page", "all"] as const)`.

*Source: [Prototypes.tsx:236–327](../../../../../packages/studio/src/page/Prototypes.tsx#L236-L327)*

### `StoryLinks(file)`

*Accepts props `file` (`PrototypeFile`).*

- Returns `null` if `!file.stories?.length`.
- Sets `links` to `new Set(file.stories)`.
- Calls `S.specs.filter((spec) => !spec.deleted).flatMap((spec) => spec.outline.stories .map((st…` (as `found`).
- **If** `found.length` is `1` and `links.size` is `1`:
  - Sets `story` to `found[0]`.
  - Renders a `<button>` view.
- Renders a "Open linked story" `<select>` view, iterating over `found`.

*Source: [Prototypes.tsx:329–350](../../../../../packages/studio/src/page/Prototypes.tsx#L329-L350)*

### `PrototypeToolbar(files, activeFile, openTabUrl, totalOpenNotes)`

*Accepts props `files` (`readonly PrototypeFile[]`), `activeFile` (`PrototypeFile`), `openTabUrl` (`string`), and `totalOpenNotes` (`number`).*

Sets `modeItems` to `[ { id: "interact", label: "Interact" }, { id: "comment", label: "Comment" }, ]`, then renders a "Prototype file" `<div>` view, composed of `<StoryLinks>`, `<Tooltip>`, `<Icon>`, `<ViewportToggle>`, `<IconButton>`, `<Button>`, iterating over `files` and `modeItems`.

*Source: [Prototypes.tsx:352–435](../../../../../packages/studio/src/page/Prototypes.tsx#L352-L435)*

### `Prototypes()`

- Calls `useStudio()`.
- Sets `snap` to `S.prototypes`.
- If `snap` is missing or false, renders a `<div>` view, composed of `<Skeleton>`.
- Sets `activeFile` to `snap.files.find((f) => f.file === S.selectedProto) ?? snap.files[0]`.
- If `activeFile` is missing or false, renders a `<div>` view, composed of `<Alert>`, `<EmptyState>`.
- Sets `frameFile` to `S.protoFrameFile && snap.files.some((f) => f.file === S.protoFrameFile) ? S.protoFr…`.
- Calls `prototypeUrl(snap.slot, snap.token, frameFile, snap.filesStamp)` (as `frameSrc`).
- Calls `prototypeUrl(snap.slot, snap.token, activeFile.file, snap.filesStamp)` (as `openTabUrl`).
- Sets `frameKey` to ``${snap.slot}:${frameFile}:${snap.filesStamp}:${S.protoReloadNonce}``.
- Renders a `<div>` view, composed of `<Alert>`, `<PrototypeToolbar>`, `<NotesPanel>`.

*Source: [Prototypes.tsx:437–520](../../../../../packages/studio/src/page/Prototypes.tsx#L437-L520)*
