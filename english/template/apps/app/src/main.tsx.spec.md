# main.tsx

*Source: [template/apps/app/src/main.tsx](../../../../../template/apps/app/src/main.tsx) · TypeScript · rev `7371b9d21307`*

## Overview

```mermaid
flowchart LR
    container["container"]
    root["root"]
    latest["latest"]
    runtimeOf["runtimeOf"]
    show["show"]
    container --> root
    root --> container
    latest --> runtimeOf
    show --> root
```

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Greeter`** | type | `ReturnType<typeof runtimeOf>` | [main.tsx:17](../../../../../template/apps/app/src/main.tsx#L17) |

## Behavior

### `container`

*Returns `HTMLElement` or none.*

Calls `document.getElementById("root")`.

*Source: [main.tsx:13](../../../../../template/apps/app/src/main.tsx#L13)*

### `(module top-level)`

Throws an error ("index.html has no #root") if the container is missing.

*Source: [main.tsx:14](../../../../../template/apps/app/src/main.tsx#L14)*

### `root`

Calls `createRoot(container)`.

*Source: [main.tsx:15](../../../../../template/apps/app/src/main.tsx#L15)*

### `runtimeOf(layer)`

*Takes `layer` (same type as `greeter`).*

Delegates to `ManagedRuntime.make(Layer.provide(layer, KeyValueStore.layerStorage(() => localStorage)…`.

*Source: [main.tsx:16](../../../../../template/apps/app/src/main.tsx#L16)*

### `latest`

Calls `runtimeOf(greeter)`.

*Source: [main.tsx:19](../../../../../template/apps/app/src/main.tsx#L19)*

### `carried`

*Returns text.*

Calls `nameIn(location.search)`.

*Source: [main.tsx:21](../../../../../template/apps/app/src/main.tsx#L21)*

### `show(runtime)`

*Takes `runtime` (`Greeter`).*

- Sets the greeted to the opened.
- Awaits `ready(runtime)`.
- If the runtime is not the latest, delegates to `runtime.dispose()`.
- Calls `flushSync(() => root.render(<StrictMode><App runtime={runtime} greeted={greeted} /></St…`.
- Sets the previous to the showing.
- Updates the showing to the runtime.
- Delegates to `previous?.dispose()`.

*Source: [main.tsx:24–33](../../../../../template/apps/app/src/main.tsx#L24-L33)*

### `(module top-level)`

Reads `void show(latest)`.

*Source: [main.tsx:35](../../../../../template/apps/app/src/main.tsx#L35)*

### `(module top-level)`

- Helper **`import.meta.hot?.accept("./greeter.vibe")`:**
  - Returns if the saved is missing.
  - If the saved's greeter is not a layer, delegates to `import.meta.hot?.invalidate("greeter.vibe no longer exports greeter")`.
  - Updates the latest to `runtimeOf(saved.greeter as typeof greeter)`.
  - Reads `void show(latest)`.

*Source: [main.tsx:37–42](../../../../../template/apps/app/src/main.tsx#L37-L42)*
