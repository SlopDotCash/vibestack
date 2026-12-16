# conformance.ts

*Source: [packages/vibestack/src/testing/conformance.ts](../../../../../packages/vibestack/src/testing/conformance.ts) · TypeScript · rev `c77161e7bbcc`*

## Types & Contracts

- **`EffectDriver`** *(interface)* — How an application written with Effect is reached; `R` is what `layer` provides. (`dispatch: Effect.Effect<Outcome, unknown, R>`, `observe: Effect.Effect<V, unknown, R>`, `observeOutput?: Effect.Effect<unknown, unknown, R>`, `observeReceipts?: Effect.Effect<readonly Filed[], unknown, R>`, `receive?: Effect.Effect<Outcome, unknown, R>`) · [conformance.ts:7–13](../../../../../packages/vibestack/src/testing/conformance.ts#L7-L13)

## Behavior

### `effectDriver(layer, app)`

A driver from Effect code. Each `reset` releases the runtime and builds `layer` again, so every trace starts from a fresh application and its finalizers run; a layer with `TestClock.layer()` lets the driver move time.

*Takes `layer` (`Layer.Layer<R, LE>`) and `app` (`EffectDriver<E, V, R>`); returns `Driver<E, V> & AsyncDisposable`.*

- Calls `ManagedRuntime.make(layer)` (as `runtime`).
- Calls `app.observeOutput?.bind(app)` (as `observeOutput`).
- Calls `app.observeReceipts?.bind(app)` (as `observeReceipts`).
- Calls `app.receive?.bind(app)` (as `receive`).
- **`reset()`** — Awaits `runtime.dispose()`, then updates `runtime = ManagedRuntime.make(layer)`.
- **`dispatch(key, event, by)`** — Returns the result of `runtime.runPromise(app.dispatch(key, event, by))`.
- **`observe(key)`** — Returns the result of `runtime.runPromise(app.observe(key))`.
- **`[Symbol.asyncDispose]()`** — Returns the result of `runtime.dispose()`.

*Source: [conformance.ts:19–31](../../../../../packages/vibestack/src/testing/conformance.ts#L19-L31)*
