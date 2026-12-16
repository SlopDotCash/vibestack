# App.tsx

*Source: [apps/site/src/App.tsx](../../../../apps/site/src/App.tsx) · TypeScript · rev `3541141029b8`*

## Behavior

### `CopyMark(copied)`

*Accepts props `copied` (`boolean`).*

Renders a layout, with conditional content.

*Source: [App.tsx:16–33](../../../../apps/site/src/App.tsx#L16-L33)*

### `AgentMark(id)`

*Accepts props `id` (`AgentLauncherId`).*

If the ID is "muse", renders a layout, then renders a layout.

*Source: [App.tsx:46–66](../../../../apps/site/src/App.tsx#L46-L66)*

### `HeroPromptPicker()`

- Tracks UI state `modeId` (initially `"new"`).
- Tracks UI state `copiedMode` (initially `null`).
- Calls `useRef<Partial<Record<PromptModeId, HTMLButtonElement | null>>>({})`.
- Calls `Math.max(0, AGENT_PROMPTS.findIndex((item) => item.id === modeId))`.
- Sets the active prompt to `AGENT_PROMPTS[activeIndex] ?? AGENT_PROMPTS[0]`.
- Sets the is copied to whether the copied mode is the active prompt's ID.
- Sets the select mode to `(id: PromptModeId) => { setModeId(id); setCopiedMode(null); }`.
- Sets the on tab key down to `(event: KeyboardEvent<HTMLButtonElement>) => { const last = AGENT_PROMPTS.length - …`.
- Sets the copy prompt to `async () => { const clipboard = navigator.clipboard; if (!clipboard) return; try { …`.
- Renders a "Project mode" layout, composed of `Button`, `CopyMark`, `AgentMark`, iterating over `AGENT_PROMPTS` and `AGENT_LAUNCHERS`.

*Source: [App.tsx:68–204](../../../../apps/site/src/App.tsx#L68-L204)*

### `App()`

Renders a "Ship apps. Not slop." view, composed of `SiteHeader`, `HeroPromptPicker`, `ExplainerVideo`, `StudioWindow`, `StackFooter`.

*Source: [App.tsx:206–247](../../../../apps/site/src/App.tsx#L206-L247)*
