# Module Specification: `App.tsx`

- **Source:** `apps/site/src/App.tsx` (TypeScript, rev `3541141029b8`)
- **Coverage:** 5 explained · 0 partial · 0 opaque (5 declarations)

## Behaviors

### `CopyMark` (function)

- **Inputs:** `{ copied }: { readonly copied: boolean }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<svg viewBox="0 0 16 16" aria-hidden className="size-3.5 fill-none stroke-current" stroke…`.

<details>
<summary>Details & Provenance (`App.tsx:L16-L33`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/App.tsx:16-33` (offsets `499..920`, hash `f9af322f9acf`)

</details>

### `AgentMark` (function)

- **Inputs:** `{ id }: { readonly id: AgentLauncherId }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `id === "muse"`:
   1. Returns `<svg viewBox="0 0 24 24" aria-hidden className="size-5 flex-none fill-none stroke-current…`.
2. Returns `<svg viewBox="0 0 24 24" aria-hidden className="size-5 flex-none fill-current"> <path fil…`.

<details>
<summary>Details & Provenance (`App.tsx:L46-L66`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/App.tsx:46-66` (offsets `4969..5703`, hash `74380a993afe`)

</details>

### `HeroPromptPicker` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `[modeId, setModeId]`: Calls `useState<PromptModeId>("new")`.
2. Stores as `[copiedMode, setCopiedMode]`: Calls `useState<PromptModeId | null>(null)`.
3. Stores as `tabRef`: Calls `useRef<Partial<Record<PromptModeId, HTMLButtonElement | null>>>({})`.
4. Stores as `activeIndex`: Calls `Math.max(0, AGENT_PROMPTS.findIndex((item) => item.id === modeId))`.
5. Sets `activePrompt` to `AGENT_PROMPTS[activeIndex] ?? AGENT_PROMPTS[0]`.
6. Sets `isCopied` to `copiedMode === activePrompt.id`.
7. Sets `selectMode` to `(id: PromptModeId) => { setModeId(id); setCopiedMode(null); }`.
8. Sets `onTabKeyDown` to `(event: KeyboardEvent<HTMLButtonElement>) => { const last = AGENT_PROMPTS.length - …`.
9. Sets `copyPrompt` to `async () => { const clipboard = navigator.clipboard; if (!clipboard) return; try { …`.
10. Returns `<div className="mt-12 flex w-full max-w-3xl flex-col items-center gap-4"> <div role="tabl…`.

<details>
<summary>Details & Provenance (`App.tsx:L68-L204`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/App.tsx:68-204` (offsets `5705..10631`, hash `a0657021859a`)

</details>

### `App` (exported function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<div className="flex min-h-dvh flex-col bg-background text-foreground"> <SiteHeader /> <m…`.

<details>
<summary>Details & Provenance (`App.tsx:L206-L247`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/App.tsx:206-247` (offsets `10633..11962`, hash `3400b8341a0d`)

</details>
