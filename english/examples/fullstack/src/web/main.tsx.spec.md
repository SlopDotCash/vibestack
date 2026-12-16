# main.tsx

*Source: [examples/fullstack/src/web/main.tsx](../../../../../examples/fullstack/src/web/main.tsx) · TypeScript · rev `6e07337bd547`*

## Overview

```mermaid
flowchart LR
    runtime["runtime"]
    name["name"]
    run["run"]
    listening["listening"]
    App["App"]
    runtime --> name
    run --> runtime
    listening --> run
    App --> runtime
    App --> run
```

## Data Shapes & Contracts

### `HotState` *(Data Shape)* · [main.tsx:12–14](../../../../../examples/fullstack/src/web/main.tsx#L12-L14)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **root** | `Root` | optional |

### `ErrorBoundary` *(Class)* · [main.tsx:16–31](../../../../../examples/fullstack/src/web/main.tsx#L16-L31)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **state** | `{ failed: boolean; }` | required |

## Behavior

### `ErrorBoundary.getDerivedStateFromError()`

*Returns `{ failed: boolean; }`.*

Returns `{ failed: true }`.

*Source: [main.tsx:18–20](../../../../../examples/fullstack/src/web/main.tsx#L18-L20)*

### `ErrorBoundary.render()`

If `this.state.failed`, renders a layout, then returns the this's props children.

*Source: [main.tsx:21–30](../../../../../examples/fullstack/src/web/main.tsx#L21-L30)*

### `name`

*Returns text.*

Joins `crypto.getRandomValues(new Uint32Array(4))` with "-".

*Source: [main.tsx:33](../../../../../examples/fullstack/src/web/main.tsx#L33)*

### `runtime`

Calls `ManagedRuntime.make(browser(location.origin, name))`.

*Source: [main.tsx:34](../../../../../examples/fullstack/src/web/main.tsx#L34)*

### `run(use)`

*Takes `use`.*

Delegates to `runtime.runFork(Effect.flatMap(Effect.service(Tab), use))`.

*Source: [main.tsx:35](../../../../../examples/fullstack/src/web/main.tsx#L35)*

### `listening`

Calls `run((tab) => tab.listen())`.

*Source: [main.tsx:36](../../../../../examples/fullstack/src/web/main.tsx#L36)*

### `App()`

- Calls `useMachine(runtime)`.
- Helper **`onEdit (memoized on [])`** — Calls `run((tab) => tab.enqueue(op))`.
- Helper **`onOnline (memoized on [send])`:**
  - When the online exists:
    - Calls `run((tab) => tab.goOnline())`.
  - Otherwise:
    - Calls `send({ type: "goOffline" })`.
- Renders a UI section, composed of `TodoPage`.

*Source: [main.tsx:38–55](../../../../../examples/fullstack/src/web/main.tsx#L38-L55)*

### `(module top-level)`

Calls `root.render( <StrictMode> <ErrorBoundary> <App /> </ErrorBoundary> </StrictMode>, )`.

*Source: [main.tsx:60–66](../../../../../examples/fullstack/src/web/main.tsx#L60-L66)*

### `(module top-level)`

- When `import.meta.hot`:
  - Calls `import.meta.hot.accept()`.
  - Calls `import.meta.hot.dispose((data: HotState) => { data.root = root; listening.interruptUnsa…`.

*Source: [main.tsx:68–75](../../../../../examples/fullstack/src/web/main.tsx#L68-L75)*
