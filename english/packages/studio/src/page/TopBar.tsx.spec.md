# TopBar.tsx

*Source: [packages/studio/src/page/TopBar.tsx](../../../../../packages/studio/src/page/TopBar.tsx) · TypeScript · rev `e0b004d3a0e0`*

## Behavior

### `pipelineHeadline(steps)`

*Takes `steps` (`PipelineStep[]`); returns `{ text: string; state: StageState; }`.*

- Finds the matching item in `steps` ((s) => s.state === "running") (as `running`).
- Returns `{ text: `${running.name}…`, state: "running" }` if `running`.
- Finds the matching item in `steps` ((s) => s.state === "bad") (as `bad`).
- Returns `{ text: bad.label, state: "bad" }` if `bad`.
- Finds the matching item in `steps` ((s) => s.state === "active") (as `active`).
- Returns `{ text: active.label, state: "active" }` if `active`.
- Finds the matching item in `steps` ((s) => s.state === "todo" && s.count > 0) (as `todo`).
- Returns `{ text: todo.label, state: "todo" }` if `todo`.
- Finds the matching item in `steps` ((s) => s.name === "Check") (as `check`).
- Returns `{ text: "All green", state: "ok" }` if `check?.state` is "ok".
- Returns `{ text: "In step", state: "idle" }`.

*Source: [TopBar.tsx:25–37](../../../../../packages/studio/src/page/TopBar.tsx#L25-L37)*

### `TopBar(onPublish, onDiscard)`

The 48px Top Bar: sidebar toggle, project switcher, active lens switcher, compact status stepper, and icon actions.

*Accepts props `onPublish` (`() => void`) and `onDiscard` (`() => void`).*

- Sets `snap` to `S.snap`.
- Calls `dirtySpecs()` (as `dirty`).
- Calls `pipelineSteps()` (as `steps`).
- Sets `review` to `snap?.review.length ?? 0`.
- Sets `running` to `snap?.session.job && snap.session.job !== "Idle"`.
- Sets `hasComponents` to `!!S.components`.
- Calls `isDarkTheme()` (as `dark`).
- Sets `activeProject` to `S.projects.find((p) => p.id === S.project)?.name ?? snap?.project.name ?? "Vibestac…`.
- Sets `blocking` to `failing(snap?.check?.results).length`.
- Calls `MODES.filter((m) => !m.needsComponents || hasComponents)` (as `visibleModes`).
- Sets `openProtoNotes` to `S.prototypes?.notes.length ?? 0`.
- Sets `headline` to `pipelineHeadline(steps)` when `steps.length`, otherwise `undefined`.
- Sets `statusMark` to `"bad"` when `blocking`, otherwise `snap?.session.waiting ? "review" : snap?.session.previewing ? "o…`.
- Renders a "Project" `<header>` view, composed of `<IconButton>`, `<Icon>`, `<Tooltip>`, `<Spinner>`, `<Button>`, iterating over `S.projects`, `visibleModes`, and `steps`.

*Source: [TopBar.tsx:40–160](../../../../../packages/studio/src/page/TopBar.tsx#L40-L160)*
