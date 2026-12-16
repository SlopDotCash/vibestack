# Prototypes.tsx

*Source: [packages/studio/src/page/Prototypes.tsx](../../../../../packages/studio/src/page/Prototypes.tsx) · TypeScript · rev `cb999982d2c1`*

## Types & Contracts

- **`NotesScope`** *(type)* — "page" | "all" · [Prototypes.tsx:24](../../../../../packages/studio/src/page/Prototypes.tsx#L24)

## Behavior

### `AnchorPreview(sel?, txt?)`

*Accepts props optional `sel` (`string`) and optional `txt` (`string`).*

Returns nothing (`null`) if the sel is missing and the txt is missing, then renders a layout, with conditional content.

*Source: [Prototypes.tsx:26–34](../../../../../packages/studio/src/page/Prototypes.tsx#L26-L34)*

### `NoteComposer(pick)`

*Accepts props `pick` (`ProtoPickDraft`).*

Tracks UI state `text` (initially `""`), tracks UI state `saving` (initially `false`), sets the submit to `async () => { const trimmed = text.trim(); if (!trimmed || saving) return; setSavin…`, and renders a "Mobile viewport" layout, composed of `Tooltip`, `Icon`, `AnchorPreview`, `Textarea`, `Button`.

*Source: [Prototypes.tsx:36–112](../../../../../packages/studio/src/page/Prototypes.tsx#L36-L112)*

### `NoteCard(note, pinNum, active, showFile)`

*Accepts props `note` (`PrototypeNote`), `pinNum` (`number`), `active` (`boolean`), and `showFile` (`boolean`).*

- Tracks UI state `editing` (initially `false`).
- Tracks UI state `draft` (initially `note.note`).
- Tracks UI state `busy` (initially `false`).
- Sets the start edit to `() => { setDraft(note.note); setEditing(true); }`.
- Sets the save edit to `async () => { const trimmed = draft.trim(); if (!trimmed || busy) return; if (trimm…`.
- Sets the resolve to `async () => { if (busy) return; setBusy(true); await mutatePrototypeNote({ op: "del…`.
- Renders a "Mobile viewport" layout, composed of `Icon`, `IconButton`, `AnchorPreview`, `Textarea`, `Button`.

*Source: [Prototypes.tsx:114–234](../../../../../packages/studio/src/page/Prototypes.tsx#L114-L234)*

### `NotesPanel(files, activeFile, notes)`

*Accepts props `files` (`readonly PrototypeFile[]`), `activeFile` (`PrototypeFile`), and `notes` (`readonly PrototypeNote[]`).*

- Tracks UI state `scope` (initially `"page"`).
- Sets the effective scope to the scope when the files' length exceeds 1, otherwise "page".
- Calls `useMemo(() => { const counts = new Map<string, number>(); const map = new Map<string, n…`.
- Calls `useMemo( () => (effectiveScope === "all" ? notes : notes.filter((n) => n.file === activ…`.
- Renders a "Prototype notes" layout, composed of `Button`, `Icon`, `NoteComposer`, `NoteCard`, iterating over `(["page", "all"] as const)`.

*Source: [Prototypes.tsx:236–327](../../../../../packages/studio/src/page/Prototypes.tsx#L236-L327)*

### `StoryLinks(file)`

*Accepts props `file` (`PrototypeFile`).*

- Returns nothing (`null`) if `!file.stories?.length`.
- Sets the links to `new Set(file.stories)`.
- Calls `S.specs.filter((spec) => !spec.deleted).flatMap((spec) => spec.outline.stories .map((st…`.
- When the found's length is 1 and the links' size is 1:
  - Sets the story to the first item in the found.
  - Renders a layout.
- Renders a "Open linked story" layout, iterating over `found`.

*Source: [Prototypes.tsx:329–350](../../../../../packages/studio/src/page/Prototypes.tsx#L329-L350)*

### `PrototypeToolbar(files, activeFile, openTabUrl, totalOpenNotes)`

*Accepts props `files` (`readonly PrototypeFile[]`), `activeFile` (`PrototypeFile`), `openTabUrl` (`string`), and `totalOpenNotes` (`number`).*

Sets the mode items to `[ { id: "interact", label: "Interact" }, { id: "comment", label: "Comment" }, ]`, then renders a "Prototype file" layout, composed of `StoryLinks`, `Tooltip`, `Icon`, `ViewportToggle`, `IconButton`, `Button`, iterating over `files` and `modeItems`.

*Source: [Prototypes.tsx:352–435](../../../../../packages/studio/src/page/Prototypes.tsx#L352-L435)*

### `Prototypes()`

- Calls `useStudio()`.
- Sets the snap to the s' prototypes.
- If the snap is missing, renders a layout, composed of `Skeleton`.
- Sets the active file to `snap.files.find((f) => f.file === S.selectedProto) ?? snap.files[0]`.
- If the active file is missing, renders a layout, composed of `Alert`, `EmptyState`.
- Sets the frame file to `S.protoFrameFile && snap.files.some((f) => f.file === S.protoFrameFile) ? S.protoFr…`.
- Calls `prototypeUrl(snap.slot, snap.token, frameFile, snap.filesStamp)`.
- Calls `prototypeUrl(snap.slot, snap.token, activeFile.file, snap.filesStamp)`.
- Sets the frame key to ``${snap.slot}:${frameFile}:${snap.filesStamp}:${S.protoReloadNonce}``.
- Renders a layout, composed of `Alert`, `PrototypeToolbar`, `NotesPanel`.

*Source: [Prototypes.tsx:437–520](../../../../../packages/studio/src/page/Prototypes.tsx#L437-L520)*
