# TopBar.tsx

*Source: [packages/studio/src/page/TopBar.tsx](../../../../../packages/studio/src/page/TopBar.tsx) · TypeScript · rev `e0b004d3a0e0`*

## Behavior

### `pipelineHeadline(steps)`

*Takes `steps` (`PipelineStep[]`); returns `{ text: string; state: StageState; }`.*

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

*Accepts props `onPublish` (`() => void`) and `onDiscard` (`() => void`).*

- Sets the snap to the s' snap.
- Calls `dirtySpecs()`.
- Calls `pipelineSteps()`.
- Sets the review to `snap?.review.length ?? 0`.
- Sets the running to snap?.session.job && snap.session.job !== "Idle.
- Sets the has components to `!!S.components`.
- Calls `isDarkTheme()`.
- Sets the active project to `S.projects.find((p) => p.id === S.project)?.name ?? snap?.project.name ?? "Vibestac…`.
- Sets the blocking to `failing(snap?.check?.results).length`.
- Calls `MODES.filter((m) => !m.needsComponents || hasComponents)`.
- Sets the open prototype notes to `S.prototypes?.notes.length ?? 0`.
- Sets the headline to `pipelineHeadline(steps)` when `steps.length`, otherwise nothing (`undefined`).
- Sets the status mark to "bad" when the blocking exists, otherwise `snap?.session.waiting ? "review" : snap?.session.previewing ? "o…`.
- Renders a "Project" layout, composed of `IconButton`, `Icon`, `Tooltip`, `Spinner`, `Button`, iterating over `S.projects`, `visibleModes`, and `steps`.

*Source: [TopBar.tsx:40–160](../../../../../packages/studio/src/page/TopBar.tsx#L40-L160)*
