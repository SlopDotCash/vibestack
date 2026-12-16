# main.tsx

*Source: [examples/fullstack/src/web/main.tsx](../../../../../examples/fullstack/src/web/main.tsx) · TypeScript · rev `6e07337bd547`*

## Types & Contracts

- **`HotState`** *(interface)* — `root?: Root` · [main.tsx:12–14](../../../../../examples/fullstack/src/web/main.tsx#L12-L14)
- **`ErrorBoundary`** *(class)* — extends Component<{ readonly children: ReactNode }, { readonly failed: boolean }> · [main.tsx:16–31](../../../../../examples/fullstack/src/web/main.tsx#L16-L31)

## Behavior

### `ErrorBoundary.getDerivedStateFromError()`

*Returns `{ failed: boolean; }`.*

Returns `{ failed: true }`.

*Source: [main.tsx:18–20](../../../../../examples/fullstack/src/web/main.tsx#L18-L20)*

### `ErrorBoundary.render()`

Returns `<main role="alert" className="mx-auto max-w-lg px-4 py-8 text-destructive"> Something wen…` if `this.state.failed`, then returns `this.props.children`.

*Source: [main.tsx:21–30](../../../../../examples/fullstack/src/web/main.tsx#L21-L30)*

### `name`

*Returns `string`.*

Calls `crypto.getRandomValues(new Uint32Array(4)).join("-")` (as `name`).

*Source: [main.tsx:33](../../../../../examples/fullstack/src/web/main.tsx#L33)*

### `runtime`

Calls `ManagedRuntime.make(browser(location.origin, name))` (as `runtime`).

*Source: [main.tsx:34](../../../../../examples/fullstack/src/web/main.tsx#L34)*

### `run(use)`

*Takes `use: (tab: Tab.Shape) => Effect.Effect<unknown, unkn…`.*

Returns the result of `runtime.runFork(Effect.flatMap(Effect.service(Tab), use))`.

*Source: [main.tsx:35](../../../../../examples/fullstack/src/web/main.tsx#L35)*

### `listening`

Calls `run((tab) => tab.listen())` (as `listening`).

*Source: [main.tsx:36](../../../../../examples/fullstack/src/web/main.tsx#L36)*

### `App()`

Calls `useMachine(runtime)` (as `{ state: client = initial, cause, send }`), calls `useCallback((op: Op) => { run((tab) => tab.enqueue(op)); }, [])` (as `onEdit`), calls `useCallback((online: boolean) => { if (online) run((tab) => tab.goOnline()); else send(…` (as `onOnline`), and returns `<> {cause !== undefined && ( <div role="alert" className="mx-auto max-w-lg px-4 pt-4 text…`.

*Source: [main.tsx:38–55](../../../../../examples/fullstack/src/web/main.tsx#L38-L55)*

### `(module top-level)`

Calls `root.render( <StrictMode> <ErrorBoundary> <App /> </ErrorBoundary> </StrictMode>, )`.

*Source: [main.tsx:60–66](../../../../../examples/fullstack/src/web/main.tsx#L60-L66)*

### `(IfStatement)()`

Reads `if (import.meta.hot) { import.meta.hot.accept(); import.meta.hot.dispose((data: HotState) => { data…`.

*Source: [main.tsx:68–75](../../../../../examples/fullstack/src/web/main.tsx#L68-L75)*
