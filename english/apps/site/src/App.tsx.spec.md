# App.tsx

*Source: [apps/site/src/App.tsx](../../../../apps/site/src/App.tsx) · TypeScript · rev `3541141029b8`*

## Behavior

### `CopyMark({ copied })`

*Takes `{ copied }: { readonly copied: boolean }`.*

Returns `<svg viewBox="0 0 16 16" aria-hidden className="size-3.5 fill-none stroke-current" stroke…`.

*Source: [App.tsx:16–33](../../../../apps/site/src/App.tsx#L16-L33)*

### `AgentMark({ id })`

*Takes `{ id }: { readonly id: AgentLauncherId }`.*

Returns `<svg viewBox="0 0 24 24" aria-hidden className="size-5 flex-none fill-none stroke-current…` if `id` is "muse", then returns `<svg viewBox="0 0 24 24" aria-hidden className="size-5 flex-none fill-current"> <path fil…`.

*Source: [App.tsx:46–66](../../../../apps/site/src/App.tsx#L46-L66)*

### `HeroPromptPicker()`

- Calls `useState<PromptModeId>("new")` (as `[modeId, setModeId]`).
- Calls `useState<PromptModeId | null>(null)` (as `[copiedMode, setCopiedMode]`).
- Calls `useRef<Partial<Record<PromptModeId, HTMLButtonElement | null>>>({})` (as `tabRef`).
- Calls `Math.max(0, AGENT_PROMPTS.findIndex((item) => item.id === modeId))` (as `activeIndex`).
- Computes `activePrompt` as `AGENT_PROMPTS[activeIndex] ?? AGENT_PROMPTS[0]`.
- Computes `isCopied` as `copiedMode === activePrompt.id`.
- Computes `selectMode` as `(id: PromptModeId) => { setModeId(id); setCopiedMode(null); }`.
- Computes `onTabKeyDown` as `(event: KeyboardEvent<HTMLButtonElement>) => { const last = AGENT_PROMPTS.length - …`.
- Computes `copyPrompt` as `async () => { const clipboard = navigator.clipboard; if (!clipboard) return; try { …`.
- Returns `<div className="mt-12 flex w-full max-w-3xl flex-col items-center gap-4"> <div role="tabl…`.

*Source: [App.tsx:68–204](../../../../apps/site/src/App.tsx#L68-L204)*

### `App()`

Returns `<div className="flex min-h-dvh flex-col bg-background text-foreground"> <SiteHeader /> <m…`.

*Source: [App.tsx:206–247](../../../../apps/site/src/App.tsx#L206-L247)*
