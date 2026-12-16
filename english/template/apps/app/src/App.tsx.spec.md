# Module Specification: `App.tsx`

- **Source:** `template/apps/app/src/App.tsx` (TypeScript, rev `dd5f26894007`)
- **Coverage:** 3 explained · 0 partial · 0 opaque (3 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `AppProps` | `runtime: ManagedRuntime.ManagedRuntime<Machine, unknown>`, `greeted?: Exit.Exit<Greeted, unknown>` | `App.tsx:L36-L41` |

## Behaviors

### `Reply` (function)

- **Author intent (comment):** spec/app/echo.md, "Story: Hear back"
- **Inputs:** `{ name }: { name: string }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `[echo, setEcho]`: Calls `useState<Echo>()`.
2. Stores as `[sending, setSending]`: Calls `useState(false)`.
3. Sets `ask` to `async () => { setSending(true); try { setEcho(await Effect.runPromise(hearBack(name…`.
4. **If** `echo && !canResend(echo)`:
   1. Returns `<output data-story='spec/app/echo.md, "Story: Hear back"' data-quint="deliver" aria-label…`.
5. Returns `<section className="flex flex-col gap-2"> <p className="text-sm text-muted-foreground">{e…`.

<details>
<summary>Details & Provenance (`App.tsx:L14-L34`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/apps/app/src/App.tsx:14-34` (offsets `669..1678`, hash `7769282705ea`)

</details>

### `App` (exported function)

- **Author intent (jsdoc):** The greeter: Greet is offered exactly when the rules allow greeting the name typed, and each greeting, the one a link gave included, is said to a screen reader as the spec's `out` says it.
- **Inputs:** `{ runtime, greeted }: AppProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `{ state, cause, can }`: Calls `useMachine(runtime)`.
2. Stores as `[name, setName]`: Calls `useState("")`.
3. Stores as `[last, setLast]`: Calls `useState(greeted)`.
4. Stores as `[announcementId, setAnnouncementId]`: Calls `useState(0)`.
5. Stores as `[submitting, setSubmitting]`: Calls `useState(false)`.
6. Stores as `submittingRef`: Calls `useRef(false)`.
7. Stores as `nameRef`: Calls `useRef<HTMLInputElement>(null)`.
8. **If** `cause`:
   1. Returns `<Alert variant="destructive" className="m-6">Cannot read the saved greeter</Alert>`.
9. **If** `!state`:
   1. Returns `null`.
10. Sets `submit` to `async () => { if (submittingRef.current) return; submittingRef.current = true; setS…`.
11. Returns `<main data-story='spec/app/index.md, "Story: Say hello"' data-quint="greet" className="mx…`.

<details>
<summary>Details & Provenance (`App.tsx:L48-L94`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/apps/app/src/App.tsx:48-94` (offsets `2240..4845`, hash `4a5358ac8771`)

</details>
