# conformance.ts

*Source: [packages/vibestack/src/testing/conformance.ts](../../../../../packages/vibestack/src/testing/conformance.ts) · TypeScript · rev `c77161e7bbcc`*

## Data Shapes & Contracts

### `EffectDriver` *(Data Shape)* · [conformance.ts:7–13](../../../../../packages/vibestack/src/testing/conformance.ts#L7-L13)

How an application written with Effect is reached; `R` is what `layer` provides.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **dispatch** | `Effect.Effect<Outcome, unknown, R>` | required |
| **observe** | `Effect.Effect<V, unknown, R>` | required |
| **observeOutput** | `Effect.Effect<unknown, unknown, R>` | optional |
| **observeReceipts** | `Effect.Effect<readonly Filed[], unknown, R>` | optional |
| **receive** | `Effect.Effect<Outcome, unknown, R>` | optional |

## Behavior

### `effectDriver(layer, app)`

A driver from Effect code. Each `reset` releases the runtime and builds `layer` again, so every trace starts from a fresh application and its finalizers run; a layer with `TestClock.layer()` lets the driver move time.

*Takes `layer` (`Layer.Layer<R, LE>`) and `app` (`EffectDriver<E, V, R>`); returns `Driver<E, V> & AsyncDisposable`.*

- Calls `ManagedRuntime.make(layer)`.
- Calls `app.observeOutput?.bind(app)`.
- Calls `app.observeReceipts?.bind(app)`.
- Calls `app.receive?.bind(app)`.
- **`reset()`** — Awaits `runtime.dispose()`, then updates the runtime to `ManagedRuntime.make(layer)`.
- **`dispatch(key, event, by)`** — Delegates to `runtime.runPromise(app.dispatch(key, event, by))`.
- **`observe(key)`** — Delegates to `runtime.runPromise(app.observe(key))`.
- **`[Symbol.asyncDispose]()`** — Delegates to `runtime.dispose()`.

*Source: [conformance.ts:19–31](../../../../../packages/vibestack/src/testing/conformance.ts#L19-L31)*
