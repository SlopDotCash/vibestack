# TopBar.tsx

*Source: [packages/studio/src/page/TopBar.tsx](../../../../../packages/studio/src/page/TopBar.tsx) · TypeScript · rev `e0b004d3a0e0`*

## Behavior

### `pipelineHeadline(steps)`

*Takes `steps: PipelineStep[]`; returns `{ text: string; state: StageState; }`.*

- Calls `steps.find((s) => s.state === "running")` (as `running`).
- Returns `{ text: `${running.name}…`, state: "running" }` if `running`.
- Calls `steps.find((s) => s.state === "bad")` (as `bad`).
- Returns `{ text: bad.label, state: "bad" }` if `bad`.
- Calls `steps.find((s) => s.state === "active")` (as `active`).
- Returns `{ text: active.label, state: "active" }` if `active`.
- Calls `steps.find((s) => s.state === "todo" && s.count > 0)` (as `todo`).
- Returns `{ text: todo.label, state: "todo" }` if `todo`.
- Calls `steps.find((s) => s.name === "Check")` (as `check`).
- Returns `{ text: "All green", state: "ok" }` if `check?.state` is "ok".
- Returns `{ text: "In step", state: "idle" }`.

*Source: [TopBar.tsx:25–37](../../../../../packages/studio/src/page/TopBar.tsx#L25-L37)*

### `TopBar({ onPublish, onDiscard })`

The 48px Top Bar: sidebar toggle, project switcher, active lens switcher, compact status stepper, and icon actions.

*Takes `{ onPublish, onDiscard }: { onPublish: () => void; onDiscard: () => void }`.*

- Computes `snap` as `S.snap`.
- Calls `dirtySpecs()` (as `dirty`).
- Calls `pipelineSteps()` (as `steps`).
- Computes `review` as `snap?.review.length ?? 0`.
- Computes `running` as `snap?.session.job && snap.session.job !== "Idle"`.
- Computes `hasComponents` as `!!S.components`.
- Calls `isDarkTheme()` (as `dark`).
- Computes `activeProject` as `S.projects.find((p) => p.id === S.project)?.name ?? snap?.project.name ?? "Vibestac…`.
- Computes `blocking` as `failing(snap?.check?.results).length`.
- Calls `MODES.filter((m) => !m.needsComponents || hasComponents)` (as `visibleModes`).
- Computes `openProtoNotes` as `S.prototypes?.notes.length ?? 0`.
- Computes `headline` as `steps.length ? pipelineHeadline(steps) : undefined`.
- Computes `statusMark` as `blocking ? "bad" : snap?.session.waiting ? "review" : snap?.session.previewing ? "o…`.
- Returns `<header className="flex h-12 flex-none items-center justify-between gap-2 border-b border…`.

*Source: [TopBar.tsx:40–160](../../../../../packages/studio/src/page/TopBar.tsx#L40-L160)*
