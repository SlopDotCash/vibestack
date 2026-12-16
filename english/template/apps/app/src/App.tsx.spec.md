# App.tsx

*Source: [template/apps/app/src/App.tsx](../../../../../template/apps/app/src/App.tsx) · TypeScript · rev `dd5f26894007`*

## Types & Contracts

- **`AppProps`** *(interface)* — `runtime: ManagedRuntime.ManagedRuntime<Machine, unknown>`, `greeted?: Exit.Exit<Greeted, unknown>` · [App.tsx:36–41](../../../../../template/apps/app/src/App.tsx#L36-L41)

## Behavior

### `Reply(name)`

spec/app/echo.md, "Story: Hear back"

*Accepts props `name` (`string`).*

- Tracks UI state `echo` (initially `undefined`).
- Tracks UI state `sending` (initially `false`).
- Sets `ask` to `async () => { setSending(true); try { setEcho(await Effect.runPromise(hearBack(name…`.
- If `echo` and `!canResend(echo)`, renders a "Reply" `<output>` view.
- Renders a `<section>` view, composed of `<Button>`.

*Source: [App.tsx:14–34](../../../../../template/apps/app/src/App.tsx#L14-L34)*

### `App(runtime, greeted)`

The greeter: Greet is offered exactly when the rules allow greeting the name typed, and each greeting, the one a link gave included, is said to a screen reader as the spec's `out` says it.

*Accepts props `runtime` and `greeted`.*

- Calls `useMachine(runtime)` (as `{ state, cause, can }`).
- Tracks UI state `name` (initially `""`).
- Tracks UI state `last` (initially `greeted`).
- Tracks UI state `announcementId` (initially `0`).
- Tracks UI state `submitting` (initially `false`).
- Calls `useRef(false)` (as `submittingRef`).
- Calls `useRef<HTMLInputElement>(null)` (as `nameRef`).
- If `cause`, renders a `<Alert>` component.
- Returns `null` if `state` is missing or false.
- Sets `submit` to `async () => { if (submittingRef.current) return; submittingRef.current = true; setS…`.
- Renders a "Greetings" `<main>` view, composed of `<Input>`, `<Button>`, `<Reply>`, `<Alert>`.

*Source: [App.tsx:48–94](../../../../../template/apps/app/src/App.tsx#L48-L94)*
