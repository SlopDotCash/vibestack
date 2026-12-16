# TopBar.tsx

*Source: [packages/studio/src/page/TopBar.tsx](../../../../../packages/studio/src/page/TopBar.tsx) · TypeScript · rev `e0b004d3a0e0`*

## Behavior

### `PIPELINE_DOT`

| Key | Value |
| :--- | :--- |
| `idle` | "bg-border" |
| `todo` | "bg-warn" |
| `active` | "bg-primary" |
| `ok` | "bg-ok" |
| `bad` | "bg-destructive" |

*Source: [TopBar.tsx:9–11](../../../../../packages/studio/src/page/TopBar.tsx#L9-L11)*

### `PIPELINE_TEXT`

| Key | Value |
| :--- | :--- |
| `idle` | "text-muted-foreground" |
| `todo` | "text-warn" |
| `active` | "text-primary font-medium" |
| `running` | "text-primary font-medium" |
| `ok` | "text-ok" |
| `bad` | "text-destructive font-medium" |

*Source: [TopBar.tsx:12–15](../../../../../packages/studio/src/page/TopBar.tsx#L12-L15)*

### `MODES`

| ID | label | icon | needs components |
| :--- | :--- | :--- | :--- |
| "specs" | "Stories" | "stories" | — |
| "states" | "States" | "graph" | — |
| "components" | "Layout" | "layout" | true |
| "split" | "Split" | "split" | true |
| "prototypes" | "Prototypes" | "prototype" | — |

*Source: [TopBar.tsx:17–23](../../../../../packages/studio/src/page/TopBar.tsx#L17-L23)*

### `pipelineHeadline(steps)`

*Takes `steps` (list of `PipelineStep`); returns `{ text: string; state: StageState; }`.*

```mermaid
flowchart TD
    s1(["pipelineHeadline"])
    s2["Finds the matching item in steps ((s) = s.sta…"]
    s1 --> s2
    s3{"the running exists?"}
    s2 --> s3
    s4["Return { text: ${running.name}…, state: run…"]
    s3 -- "Yes" --> s4
    s5["Finds the matching item in steps ((s) = s.sta…"]
    s3 --> s5
    s6{"the bad exists?"}
    s5 --> s6
    s7["Return { text: bad.label, state: bad }"]
    s6 -- "Yes" --> s7
    s8["Finds the matching item in steps ((s) = s.sta…"]
    s6 --> s8
    s9{"the active exists?"}
    s8 --> s9
    s10["Return { text: active.label, state: active }"]
    s9 -- "Yes" --> s10
    s11["Finds the matching item in steps ((s) = s.sta…"]
    s9 --> s11
    s12{"the todo exists?"}
    s11 --> s12
    s13["Return { text: todo.label, state: todo }"]
    s12 -- "Yes" --> s13
    s14["Finds the matching item in steps ((s) = s.nam…"]
    s12 --> s14
    s15{"the check's state is ok?"}
    s14 --> s15
    s16["Return { text: All green, state: ok }"]
    s15 -- "Yes" --> s16
    s17(["Return { text: In step, state: idle }"])
    s15 --> s17
```

- Finds the entry in the steps whose state matches "running".
- Returns `{ text: `${running.name}…`, state: "running" }` if the running exists.
- Finds the entry in the steps whose state matches "bad".
- Returns `{ text: bad.label, state: "bad" }` if the bad exists.
- Finds the entry in the steps whose state matches "active".
- Returns `{ text: active.label, state: "active" }` if the active exists.
- Finds the entry in the steps whose state matches `"todo" && s.count > 0`.
- Returns `{ text: todo.label, state: "todo" }` if the todo exists.
- Finds the entry in the steps whose name matches "Check".
- Returns `{ text: "All green", state: "ok" }` when the check's state is "ok", otherwise returns `{ text: "In step", state: "idle" }`.

*Source: [TopBar.tsx:25–37](../../../../../packages/studio/src/page/TopBar.tsx#L25-L37)*

### `TopBar(onPublish, onDiscard)`

The 48px Top Bar: sidebar toggle, project switcher, active lens switcher, compact status stepper, and icon actions.

*Accepts props `onPublish` (function returning nothing) and `onDiscard` (function returning nothing).*

- Sets the snap to the s' snap.
- Calls `dirtySpecs()`.
- Calls `pipelineSteps()`.
- Sets the review to `snap?.review.length` (falling back to 0).
- Sets the running to snap?.session.job && snap.session.job !== "Idle.
- Sets the has components to `!!S.components`.
- Calls `isDarkTheme()`.
- Sets the active project to `S.projects.find((p) => p.id === S.project)?.name ?? snap?.project.name ?? "Vibestac…`.
- Sets the blocking to `failing(snap?.check?.results).length`.
- Filters the modes (`MODES`) to items where its needs components is missing or the has components exists.
- Sets the open prototype notes to `S.prototypes?.notes.length` (falling back to 0).
- Sets the headline to `pipelineHeadline(steps)` when `steps.length`, otherwise nothing (`undefined`).
- Sets the status mark to "bad" when the blocking exists, otherwise `snap?.session.waiting ? "review" : snap?.session.previewing ? "o…`.
- Renders a "Project" layout, composed of `IconButton`, `Icon`, `Tooltip`, `Spinner`, `Button`, iterating over `S.projects`, `visibleModes`, and `steps`.

*Source: [TopBar.tsx:40–160](../../../../../packages/studio/src/page/TopBar.tsx#L40-L160)*
