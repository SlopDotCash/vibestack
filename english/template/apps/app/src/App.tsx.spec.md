# App.tsx

*Source: [template/apps/app/src/App.tsx](../../../../../template/apps/app/src/App.tsx) · TypeScript · rev `dd5f26894007`*

## Data Shapes & Contracts

### `AppProps` *(Data Shape)* · [App.tsx:36–41](../../../../../template/apps/app/src/App.tsx#L36-L41)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **runtime** | `ManagedRuntime.ManagedRuntime<Machine, unknown>` | required |
| **greeted** | `Exit.Exit<Greeted, unknown>` | optional |

## Behavior

### `Reply(name)`

spec/app/echo.md, "Story: Hear back"

*Accepts props `name` (text).*

- Tracks UI state `echo` (initially `undefined`).
- Tracks UI state `sending` (initially `false`).
- Helper **`ask()`:**
  - Calls `setSending(true)`.
  - Runs with guaranteed cleanup:
    - Calls `setEcho(await Effect.runPromise(hearBack(name, echo)))`.
    Always afterwards: calls `setSending(false)`.
- If the echo exists and the echo cannot resend, renders a "Reply" layout.
- Renders a layout, composed of `Button`.

*Source: [App.tsx:14–34](../../../../../template/apps/app/src/App.tsx#L14-L34)*

### `App(runtime, greeted)`

The greeter: Greet is offered exactly when the rules allow greeting the name typed, and each greeting, the one a link gave included, is said to a screen reader as the spec's `out` says it.

*Accepts props `runtime` and `greeted`.*

```mermaid
flowchart TD
    s1(["App"])
    s2["useMachine(runtime)"]
    s1 --> s2
    s3["tracks UI state name (initially )"]
    s2 --> s3
    s4["tracks UI state last (initially greeted)"]
    s3 --> s4
    s5["tracks UI state announcementId (initially 0)"]
    s4 --> s5
    s6["tracks UI state submitting (initially false)"]
    s5 --> s6
    s7["keeps a mutable reference submittingRef acros…"]
    s6 --> s7
    s8["keeps a mutable reference nameRef across rend…"]
    s7 --> s8
    s9{"the cause exists?"}
    s8 --> s9
    s10["renders a Alert component"]
    s9 -- "Yes" --> s10
    s11{"the state is missing?"}
    s9 --> s11
    s12["Return null"]
    s11 -- "Yes" --> s12
    s13["Set submit()"]
    s11 --> s13
    s14["renders a Greetings layout, composed of Input…"]
    s13 --> s14
```

- Calls `useMachine(runtime)`.
- Tracks UI state `name` (initially `""`).
- Tracks UI state `last` (initially `greeted`).
- Tracks UI state `announcementId` (initially `0`).
- Tracks UI state `submitting` (initially `false`).
- Keeps a mutable reference `submittingRef` across renders (starting at `false`).
- Keeps a mutable reference `nameRef` across renders (starting at `null`).
- If the cause exists, renders a `Alert` component.
- Returns nothing (`null`) if the state is missing.
- Helper **`submit()`:**
  - Returns if `submittingRef.current`.
  - Updates `submittingRef.current = true`.
  - Calls `setSubmitting(true)`.
  - Runs with guaranteed cleanup:
    - Awaits `runtime.runPromiseExit(typed({ type: "greet", name }))`.
    - Calls `setLast(exit)`.
    - Calls `setAnnouncementId((id) => id + 1)`.
    - Returns if the exit is a failure.
    - Calls `setName("")`.
    - Calls `nameRef.current?.focus()`.
    Always afterwards:
      - Updates `submittingRef.current = false`.
      - Calls `setSubmitting(false)`.
- Renders a "Greetings" layout, composed of `Input`, `Button`, `Reply`, `Alert`.

*Source: [App.tsx:48–94](../../../../../template/apps/app/src/App.tsx#L48-L94)*
