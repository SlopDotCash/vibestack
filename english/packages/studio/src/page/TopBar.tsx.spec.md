# Module Specification: `TopBar.tsx`

- **Source:** `packages/studio/src/page/TopBar.tsx` (TypeScript, rev `e0b004d3a0e0`)
- **Coverage:** 5 explained · 0 partial · 0 opaque (5 declarations)

## Behaviors

### `pipelineHeadline` (function)

- **Inputs:** `steps: PipelineStep[]`
- **Contract (declared/inferred):** Returns `{ text: string; state: StageState; }`

**Execution sequence:**
1. Stores as `running`: Calls `steps.find((s) => s.state === "running")`.
2. **If** `running`:
   1. Returns `{ text: `${running.name}…`, state: "running" }`.
3. Stores as `bad`: Calls `steps.find((s) => s.state === "bad")`.
4. **If** `bad`:
   1. Returns `{ text: bad.label, state: "bad" }`.
5. Stores as `active`: Calls `steps.find((s) => s.state === "active")`.
6. **If** `active`:
   1. Returns `{ text: active.label, state: "active" }`.
7. Stores as `todo`: Calls `steps.find((s) => s.state === "todo" && s.count > 0)`.
8. **If** `todo`:
   1. Returns `{ text: todo.label, state: "todo" }`.
9. Stores as `check`: Calls `steps.find((s) => s.name === "Check")`.
10. **If** `check?.state === "ok"`:
   1. Returns `{ text: "All green", state: "ok" }`.
11. Returns `{ text: "In step", state: "idle" }`.

<details>
<summary>Details & Provenance (`TopBar.tsx:L25-L37`, status: explained)</summary>

- Raw return type: `{ text: string; state: StageState; }`
- Source span: `packages/studio/src/page/TopBar.tsx:25-37` (offsets `1281..2022`, hash `3bf96045af53`)

</details>

### `TopBar` (exported function)

- **Author intent (jsdoc):** The 48px Top Bar: sidebar toggle, project switcher, active lens switcher, compact status stepper, and icon actions.
- **Inputs:** `{ onPublish, onDiscard }: { onPublish: () => void; onDiscard: () => void }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `snap` to `S.snap`.
2. Stores as `dirty`: Calls `dirtySpecs()`.
3. Stores as `steps`: Calls `pipelineSteps()`.
4. Sets `review` to `snap?.review.length ?? 0`.
5. Sets `running` to `snap?.session.job && snap.session.job !== "Idle"`.
6. Sets `hasComponents` to `!!S.components`.
7. Stores as `dark`: Calls `isDarkTheme()`.
8. Sets `activeProject` to `S.projects.find((p) => p.id === S.project)?.name ?? snap?.project.name ?? "Vibestac…`.
9. Sets `blocking` to `failing(snap?.check?.results).length`.
10. Stores as `visibleModes`: Calls `MODES.filter((m) => !m.needsComponents || hasComponents)`.
11. Sets `openProtoNotes` to `S.prototypes?.notes.length ?? 0`.
12. Sets `headline` to `steps.length ? pipelineHeadline(steps) : undefined`.
13. Sets `statusMark` to `blocking ? "bad" : snap?.session.waiting ? "review" : snap?.session.previewing ? "o…`.
14. Returns `<header className="flex h-12 flex-none items-center justify-between gap-2 border-b border…`.

<details>
<summary>Details & Provenance (`TopBar.tsx:L40-L160`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/TopBar.tsx:40-160` (offsets `2147..9438`, hash `7225afb668c9`)

</details>
