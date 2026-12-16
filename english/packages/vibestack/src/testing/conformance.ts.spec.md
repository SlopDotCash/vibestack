# Module Specification: `conformance.ts`

- **Source:** `packages/vibestack/src/testing/conformance.ts` (TypeScript, rev `c77161e7bbcc`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `EffectDriver` | `dispatch: Effect.Effect<Outcome, unknown, R>`, `observe: Effect.Effect<V, unknown, R>`, `observeOutput?: Effect.Effect<unknown, unknown, R>`, `observeReceipts?: Effect.Effect<readonly Filed[], unknown, R>`, `receive?: Effect.Effect<Outcome, unknown, R>` — *Intent: How an application written with Effect is reached; `R` is what `layer` provides.* | `conformance.ts:L7-L13` |

## Behaviors

### `effectDriver` (exported function)

- **Author intent (jsdoc):** A driver from Effect code. Each `reset` releases the runtime and builds `layer` again, so every trace starts from a fresh application and its finalizers run; a layer with `TestClock.layer()` lets the driver move time.
- **Inputs:** `layer: Layer.Layer<R, LE>`, `app: EffectDriver<E, V, R>`
- **Contract (declared/inferred):** Returns `Driver<E, V> & AsyncDisposable`

**Execution sequence:**
1. Stores as `runtime`: Calls `ManagedRuntime.make(layer)`.
2. Stores as `observeOutput`: Calls `app.observeOutput?.bind(app)`.
3. Stores as `observeReceipts`: Calls `app.observeReceipts?.bind(app)`.
4. Stores as `receive`: Calls `app.receive?.bind(app)`.
5. **Implements service methods:**
   **Method** `reset()`:
      1. Awaits `runtime.dispose()`.
      2. Mutates state: runtime = ManagedRuntime.make(layer).
   **Method** `dispatch(key, event, by)`:
      1. Returns result of: Calls `runtime.runPromise(app.dispatch(key, event, by))`.
   **Method** `observe(key)`:
      1. Returns result of: Calls `runtime.runPromise(app.observe(key))`.
   **Method** `[Symbol.asyncDispose]()`:
      1. Returns result of: Calls `runtime.dispose()`.

<details>
<summary>Details & Provenance (`conformance.ts:L19-L31`, status: explained)</summary>

- Raw return type: `Driver<E, V> & AsyncDisposable`
- Source span: `packages/vibestack/src/testing/conformance.ts:19-31` (offsets `1043..1985`, hash `68b3dadfca24`)

</details>
