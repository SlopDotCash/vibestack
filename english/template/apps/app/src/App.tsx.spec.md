# App.tsx

*Source: [template/apps/app/src/App.tsx](../../../../../template/apps/app/src/App.tsx) · TypeScript · rev `dd5f26894007`*

## Types & Contracts

- **`AppProps`** *(interface)* — `runtime: ManagedRuntime.ManagedRuntime<Machine, unknown>`, `greeted?: Exit.Exit<Greeted, unknown>` · [App.tsx:36–41](../../../../../template/apps/app/src/App.tsx#L36-L41)

## Behavior

### `Reply({ name })`

spec/app/echo.md, "Story: Hear back"

*Takes `{ name }: { name: string }`.*

- Calls `useState<Echo>()` (as `[echo, setEcho]`).
- Calls `useState(false)` (as `[sending, setSending]`).
- Computes `ask` as `async () => { setSending(true); try { setEcho(await Effect.runPromise(hearBack(name…`.
- Returns `<output data-story='spec/app/echo.md, "Story: Hear back"' data-quint="deliver" aria-label…` if `echo` and `!canResend(echo)`.
- Returns `<section className="flex flex-col gap-2"> <p className="text-sm text-muted-foreground">{e…`.

*Source: [App.tsx:14–34](../../../../../template/apps/app/src/App.tsx#L14-L34)*

### `App({ runtime, greeted })`

The greeter: Greet is offered exactly when the rules allow greeting the name typed, and each greeting, the one a link gave included, is said to a screen reader as the spec's `out` says it.

*Takes `{ runtime, greeted }: AppProps`.*

- Calls `useMachine(runtime)` (as `{ state, cause, can }`).
- Calls `useState("")` (as `[name, setName]`).
- Calls `useState(greeted)` (as `[last, setLast]`).
- Calls `useState(0)` (as `[announcementId, setAnnouncementId]`).
- Calls `useState(false)` (as `[submitting, setSubmitting]`).
- Calls `useRef(false)` (as `submittingRef`).
- Calls `useRef<HTMLInputElement>(null)` (as `nameRef`).
- Returns `<Alert variant="destructive" className="m-6">Cannot read the saved greeter</Alert>` if `cause`.
- Returns `null` if `state` is missing or false.
- Computes `submit` as `async () => { if (submittingRef.current) return; submittingRef.current = true; setS…`.
- Returns `<main data-story='spec/app/index.md, "Story: Say hello"' data-quint="greet" className="mx…`.

*Source: [App.tsx:48–94](../../../../../template/apps/app/src/App.tsx#L48-L94)*
