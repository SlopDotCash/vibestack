# App.tsx

*Source: [packages/studio/src/page/App.tsx](../../../../../packages/studio/src/page/App.tsx) · TypeScript · rev `a8d9aea3e64c`*

## Overview

```mermaid
flowchart LR
    App["App"]
    ChunkErrorBoundary["ChunkErrorBoundary"]
    Prototypes["Prototypes"]
    App --> ChunkErrorBoundary
    App --> Prototypes
```

## Data Shapes & Contracts

### `ChunkErrorBoundary` *(Class)* · [App.tsx:18–33](../../../../../packages/studio/src/page/App.tsx#L18-L33)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **state** | `{ failed: boolean; }` | required |

## Behavior

### `Components`

Calls `lazy(() => import("./Components.tsx").then((m) => ({ default: m.Components })))`.

*Source: [App.tsx:12](../../../../../packages/studio/src/page/App.tsx#L12)*

### `StateGraph`

Calls `lazy(() => import("./StateGraph.tsx").then((m) => ({ default: m.StateGraph })))`.

*Source: [App.tsx:13](../../../../../packages/studio/src/page/App.tsx#L13)*

### `SplitView`

Calls `lazy(() => import("./SplitView.tsx").then((m) => ({ default: m.SplitView })))`.

*Source: [App.tsx:14](../../../../../packages/studio/src/page/App.tsx#L14)*

### `Prototypes`

Calls `lazy(() => import("./Prototypes.tsx").then((m) => ({ default: m.Prototypes })))`.

*Source: [App.tsx:15](../../../../../packages/studio/src/page/App.tsx#L15)*

### `BuildOverlays`

Calls `lazy(() => import("./Build.tsx").then((m) => ({ default: m.BuildOverlays })))`.

*Source: [App.tsx:16](../../../../../packages/studio/src/page/App.tsx#L16)*

### `ChunkErrorBoundary.getDerivedStateFromError()`

*Returns `{ failed: boolean; }`.*

Returns `{ failed: true }`.

*Source: [App.tsx:20](../../../../../packages/studio/src/page/App.tsx#L20)*

### `ChunkErrorBoundary.render()`

Returns the this's props children if the this's state failed is missing, then renders a layout, composed of `Alert`, `Button`.

*Source: [App.tsx:21–32](../../../../../packages/studio/src/page/App.tsx#L21-L32)*

### `ViewFallback()`

Renders a layout, composed of `Skeleton`.

*Source: [App.tsx:35–40](../../../../../packages/studio/src/page/App.tsx#L35-L40)*

### `ToastBar()`

Calls `useStudioSelector(() => S.toast)`, then renders a layout, with conditional content.

*Source: [App.tsx:42–52](../../../../../packages/studio/src/page/App.tsx#L42-L52)*

### `App()`

```mermaid
flowchart TD
    s1(["App"])
    s2["useStudio()"]
    s1 --> s2
    s3["tracks UI state publishing (initially false)"]
    s2 --> s3
    s4["tracks UI state discarding (initially false)"]
    s3 --> s4
    s5["Set openPublish()"]
    s4 --> s5
    s6["Set has overlay"]
    s5 --> s6
    s7["on mount/change of []"]
    s6 --> s7
    s8["current()"]
    s7 --> s8
    s9["Set graph"]
    s8 --> s9
    s10["renders a UI section, composed of TopBar, Rai…"]
    s9 --> s10
```

- Calls `useStudio()`.
- Tracks UI state `publishing` (initially `false`).
- Tracks UI state `discarding` (initially `false`).
- Helper **`openPublish()`** — If the s' publishing is missing and `can({ type: "publish", changes: 0 })`, calls `setPublishing(true)`.
- Sets the has overlay to whether `S.drawer` or `S.cmdOpen` or the publishing exists or the discarding exists or `S.reviewOpen` or `S.overwrite.le…`.
- Within a managed resource scope (on mount/change of []):
  - Calls `connect()`.
  - Helper **`keys(e)`:**
    - Calls `/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? "")`.
    - When `e.metaKey` or `e.ctrlKey` and `e.key.toLowerCase()` is "s":
      - Calls `e.preventDefault()`.
      - Calls `openPublish()`.
    - Otherwise:
      - When `e.metaKey` or `e.ctrlKey` and `e.key.toLowerCase()` is "k":
        - Calls `e.preventDefault()`.
        - Calls `setCmdOpen(!S.cmdOpen)`.
      - Otherwise:
        - When `e.metaKey` or `e.ctrlKey` and the e's key is "\\":
          - Calls `e.preventDefault()`.
          - Calls `toggleRail()`.
        - Otherwise:
          - When `e.metaKey` or `e.ctrlKey` and the e's shift key is missing and `e.key.toLowerCase()` is "z" and the typing is missing and `S.history.length`:
            - Calls `e.preventDefault()`.
            - Calls `undo()`.
          - Otherwise:
            - When the e's metadata key is missing and the e's ctrl key is missing and the e's alt key is missing and the typing is missing and the s' view is "prototypes" and `e.key.toLowerCase()` is "c" and `!document.querySelector("[rol…`:
              - Calls `e.preventDefault()`.
              - Calls `toggleProtoMode()`.
            - Otherwise:
              - When the e's key is "Escape" and `!document.querySelector("[role=dialog]")`:
                - When the typing exists and `S.editing.size`:
                  - Sets the ID to `document.activeElement?.closest<HTMLElement>("[data-uid]")?.dataset.uid`.
                  - When the ID exists and the s' editing already contains the ID:
                    - Calls `doneEditing(id)`.
                    - Calls `focusRow(id)`.
                - Otherwise:
                  - If `S.drawer`, calls `setDrawer(false)`.
  - Helper **`leaving(e)`** — If `dirtySpecs().length`, calls `e.preventDefault()`.
  - Calls `document.addEventListener("keydown", keys)`.
  - Calls `window.addEventListener("beforeunload", leaving)`.
  - Calls `disconnect()`.
  - Calls `document.removeEventListener("keydown", keys)`.
  - Calls `window.removeEventListener("beforeunload", leaving)`.
- Calls `current()`.
- Sets the graph to `graphOf(spec.file)` when the spec exists, otherwise nothing (`undefined`).
- Renders a UI section, composed of `TopBar`, `Rail`, `Alert`, `ChunkErrorBoundary`, `Suspense`, `Prototypes`.

*Source: [App.tsx:54–143](../../../../../packages/studio/src/page/App.tsx#L54-L143)*
