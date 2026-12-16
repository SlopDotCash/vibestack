# main.tsx

*Source: [template/apps/app/src/main.tsx](../../../../../template/apps/app/src/main.tsx) · TypeScript · rev `7371b9d21307`*

## Types & Contracts

- **`Greeter`** *(type)* — ReturnType<typeof runtimeOf> · [main.tsx:17](../../../../../template/apps/app/src/main.tsx#L17)

## Behavior

### `container`

*Returns `HTMLElement | null`.*

Calls `document.getElementById("root")` (as `container`).

*Source: [main.tsx:13](../../../../../template/apps/app/src/main.tsx#L13)*

### `(IfStatement)()`

Reads `if (!container) throw new Error("index.html has no #root");`.

*Source: [main.tsx:14](../../../../../template/apps/app/src/main.tsx#L14)*

### `root`

Calls `createRoot(container)` (as `root`).

*Source: [main.tsx:15](../../../../../template/apps/app/src/main.tsx#L15)*

### `runtimeOf(layer)`

*Takes `layer: typeof greeter`.*

Returns the result of `ManagedRuntime.make(Layer.provide(layer, KeyValueStore.layerStorage(() => localStorage)…`.

*Source: [main.tsx:16](../../../../../template/apps/app/src/main.tsx#L16)*

### `latest`

Calls `runtimeOf(greeter)` (as `latest`).

*Source: [main.tsx:19](../../../../../template/apps/app/src/main.tsx#L19)*

### `carried`

*Returns `string`.*

Calls `nameIn(location.search)` (as `carried`).

*Source: [main.tsx:21](../../../../../template/apps/app/src/main.tsx#L21)*

### `show(runtime)`

*Takes `runtime: Greeter`.*

- Computes `greeted` as `opened`.
- Awaits `ready(runtime)`.
- If `runtime` is not `latest`, returns the result of `runtime.dispose()`.
- Calls `flushSync(() => root.render(<StrictMode><App runtime={runtime} greeted={greeted} /></St…`.
- Computes `previous` as `showing`.
- Updates `showing = runtime`.
- Returns the result of `previous?.dispose()`.

*Source: [main.tsx:24–33](../../../../../template/apps/app/src/main.tsx#L24-L33)*

### `(module top-level)`

Reads `void show(latest)`.

*Source: [main.tsx:35](../../../../../template/apps/app/src/main.tsx#L35)*

### `(module top-level)`

Calls `import.meta.hot?.accept("./greeter.vibe", (saved) => { if (saved === undefined) return;…`.

*Source: [main.tsx:37–42](../../../../../template/apps/app/src/main.tsx#L37-L42)*
