# Prototypes.tsx

*Source: [packages/studio/src/page/Prototypes.tsx](../../../../../packages/studio/src/page/Prototypes.tsx) · TypeScript · rev `cb999982d2c1`*

## Overview

```mermaid
flowchart LR
    NoteComposer["NoteComposer"]
    AnchorPreview["AnchorPreview"]
    NoteCard["NoteCard"]
    NotesPanel["NotesPanel"]
    PrototypeToolbar["PrototypeToolbar"]
    StoryLinks["StoryLinks"]
    Prototypes["Prototypes"]
    NoteComposer --> AnchorPreview
    NoteCard --> AnchorPreview
    NotesPanel --> NoteComposer
    NotesPanel --> NoteCard
    PrototypeToolbar --> StoryLinks
    Prototypes --> NotesPanel
    Prototypes --> PrototypeToolbar
```

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`NotesScope`** | type | "page" or "all" | [Prototypes.tsx:24](../../../../../packages/studio/src/page/Prototypes.tsx#L24) |

## Behavior

### `AnchorPreview(sel?, txt?)`

*Accepts props optional `sel` (text) and optional `txt` (text).*

Returns nothing (`null`) if the sel is missing and the txt is missing, then renders a layout, with conditional content.

*Source: [Prototypes.tsx:26–34](../../../../../packages/studio/src/page/Prototypes.tsx#L26-L34)*

### `NoteComposer(pick)`

*Accepts props `pick` (`ProtoPickDraft`).*

- Tracks UI state `text` (initially `""`).
- Tracks UI state `saving` (initially `false`).
- Helper **`submit()`:**
  - Trims whitespace from `text`.
  - Returns if the trimmed is missing or the saving exists.
  - Calls `setSaving(true)`.
  - Awaits `mutatePrototypeNote({ op: "add", file: pick.file, xy: pick.xy, ...(pick.sel ? { sel: pi…`.
  - Calls `setSaving(false)`.
  - When the response exists:
    - Calls `setText("")`.
    - Calls `clearProtoPick()`.
- Renders a "Mobile viewport" layout, composed of `Tooltip`, `Icon`, `AnchorPreview`, `Textarea`, `Button`.

*Source: [Prototypes.tsx:36–112](../../../../../packages/studio/src/page/Prototypes.tsx#L36-L112)*

### `NoteCard(note, pinNum, active, showFile)`

*Accepts props `note` (`PrototypeNote`), `pinNum` (number), `active` (yes/no flag), and `showFile` (yes/no flag).*

```mermaid
flowchart TD
    s1(["NoteCard"])
    s2["tracks UI state editing (initially false)"]
    s1 --> s2
    s3["tracks UI state draft (initially note.note)"]
    s2 --> s3
    s4["tracks UI state busy (initially false)"]
    s3 --> s4
    s5["Set startEdit()"]
    s4 --> s5
    s6["Set saveEdit()"]
    s5 --> s6
    s7["Set resolve()"]
    s6 --> s7
    s8["renders a Mobile viewport layout, composed of…"]
    s7 --> s8
```

- Tracks UI state `editing` (initially `false`).
- Tracks UI state `draft` (initially `note.note`).
- Tracks UI state `busy` (initially `false`).
- Helper **`startEdit()`** — Calls `setDraft(note.note)`, then calls `setEditing(true)`.
- Helper **`saveEdit()`:**
  - Trims whitespace from `draft`.
  - Returns if the trimmed is missing or the busy exists.
  - When the trimmed is the note's note:
    - Calls `setEditing(false)`.
    - Returns.
  - Calls `setBusy(true)`.
  - Awaits `mutatePrototypeNote({ op: "edit", id: note.id, note: trimmed })`.
  - Calls `setBusy(false)`.
  - If the response exists, calls `setEditing(false)`.
- Helper **`resolve()`:**
  - Returns if the busy exists.
  - Calls `setBusy(true)`.
  - Awaits `mutatePrototypeNote({ op: "delete", id: note.id })`.
  - Calls `setBusy(false)`.
- Renders a "Mobile viewport" layout, composed of `Icon`, `IconButton`, `AnchorPreview`, `Textarea`, `Button`.

*Source: [Prototypes.tsx:114–234](../../../../../packages/studio/src/page/Prototypes.tsx#L114-L234)*

### `NotesPanel(files, activeFile, notes)`

*Accepts props `files` (list of `PrototypeFile`), `activeFile` (`PrototypeFile`), and `notes` (list of `PrototypeNote`).*

- Tracks UI state `scope` (initially `"page"`).
- Sets the effective scope to the scope when the files' length exceeds 1, otherwise "page".
- Helper **`pinNumbers (memoized on [notes])`:**
  - Sets the counts to `new Map<string, number>()`.
  - Sets the map to `new Map<string, number>()`.
  - Walks through each `n` in the notes:
    - Sets the next to `(counts.get(n.file) ?? 0) + 1`.
    - Saves its file in the counts.
    - Saves its ID in the map.
  - Returns the map.
- Memoizes `visibleNotes` when [effectiveScope, notes, activeFile.file] changes.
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

*Accepts props `files` (list of `PrototypeFile`), `activeFile` (`PrototypeFile`), `openTabUrl` (text), and `totalOpenNotes` (number).*

Sets the mode items to `[ { id: "interact", label: "Interact" }, { id: "comment", label: "Comment" }, ]`, then renders a "Prototype file" layout, composed of `StoryLinks`, `Tooltip`, `Icon`, `ViewportToggle`, `IconButton`, `Button`, iterating over `files` and `modeItems`.

*Source: [Prototypes.tsx:352–435](../../../../../packages/studio/src/page/Prototypes.tsx#L352-L435)*

### `Prototypes()`

- Calls `useStudio()`.
- Sets the snap to the s' prototypes.
- If the snap is missing, renders a layout, composed of `Skeleton`.
- Sets the active file to `snap.files.find((f) => f.file === S.selectedProto)` (falling back to `snap.files[0]`).
- If the active file is missing, renders a layout, composed of `Alert`, `EmptyState`.
- Sets the frame file to `S.protoFrameFile && snap.files.some((f) => f.file === S.protoFrameFile) ? S.protoFr…`.
- Calls `prototypeUrl(snap.slot, snap.token, frameFile, snap.filesStamp)`.
- Calls `prototypeUrl(snap.slot, snap.token, activeFile.file, snap.filesStamp)`.
- Sets the frame key to ``${snap.slot}:${frameFile}:${snap.filesStamp}:${S.protoReloadNonce}``.
- Renders a layout, composed of `Alert`, `PrototypeToolbar`, `NotesPanel`.

*Source: [Prototypes.tsx:437–520](../../../../../packages/studio/src/page/Prototypes.tsx#L437-L520)*
