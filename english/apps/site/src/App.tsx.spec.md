# App.tsx

*Source: [apps/site/src/App.tsx](../../../../apps/site/src/App.tsx) · TypeScript · rev `3541141029b8`*

## Behavior

### `CopyMark(copied)`

*Accepts props `copied` (`boolean`).*

Renders a `<svg>` view, with conditional content.

*Source: [App.tsx:16–33](../../../../apps/site/src/App.tsx#L16-L33)*

### `AgentMark(id)`

*Accepts props `id` (`AgentLauncherId`).*

If `id` is "muse", renders a `<svg>` view, then renders a `<svg>` view.

*Source: [App.tsx:46–66](../../../../apps/site/src/App.tsx#L46-L66)*

### `HeroPromptPicker()`

- Tracks UI state `modeId` (initially `"new"`).
- Tracks UI state `copiedMode` (initially `null`).
- Calls `useRef<Partial<Record<PromptModeId, HTMLButtonElement | null>>>({})` (as `tabRef`).
- Calls `Math.max(0, AGENT_PROMPTS.findIndex((item) => item.id === modeId))` (as `activeIndex`).
- Sets `activePrompt` to `AGENT_PROMPTS[activeIndex] ?? AGENT_PROMPTS[0]`.
- Sets `isCopied` to `copiedMode === activePrompt.id`.
- Sets `selectMode` to `(id: PromptModeId) => { setModeId(id); setCopiedMode(null); }`.
- Sets `onTabKeyDown` to `(event: KeyboardEvent<HTMLButtonElement>) => { const last = AGENT_PROMPTS.length - …`.
- Sets `copyPrompt` to `async () => { const clipboard = navigator.clipboard; if (!clipboard) return; try { …`.
- Renders a "Project mode" `<div>` view, composed of `<Button>`, `<CopyMark>`, `<AgentMark>`, iterating over `AGENT_PROMPTS` and `AGENT_LAUNCHERS`.

*Source: [App.tsx:68–204](../../../../apps/site/src/App.tsx#L68-L204)*

### `App()`

Renders a `<div>` view, composed of `<SiteHeader>`, `<HeroPromptPicker>`, `<ExplainerVideo>`, `<StudioWindow>`, `<StackFooter>`.

*Source: [App.tsx:206–247](../../../../apps/site/src/App.tsx#L206-L247)*
