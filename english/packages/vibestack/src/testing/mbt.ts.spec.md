# mbt.ts

*Source: [packages/vibestack/src/testing/mbt.ts](../../../../../packages/vibestack/src/testing/mbt.ts) · TypeScript · rev `c1d9a3d96551`*

## Data Shapes & Contracts

### `ModelStepMeta` *(Data Shape)* · [mbt.ts:29–37](../../../../../packages/vibestack/src/testing/mbt.ts#L29-L37)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **path** | text | required, read-only |
| **index** | number | required, read-only |
| **before** | `S` | required, read-only |
| **after** | `S` | required, read-only |
| **allowed** | yes/no flag | required, read-only |
| **by** | `By` | required, read-only |
| **out** | any value | optional, read-only |

### `ModelStateMeta` *(Data Shape)* · [mbt.ts:39–45](../../../../../packages/vibestack/src/testing/mbt.ts#L39-L45)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **path** | text | required, read-only |
| **index** | number | required, read-only |
| **targetState** | text | required, read-only |
| **step** | `ModelStep<S, E>` | optional, read-only |
| **by** | `By` | optional, read-only |

### `ModelAdapter` *(Data Shape)* · [mbt.ts:55–66](../../../../../packages/vibestack/src/testing/mbt.ts#L55-L66)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **setup** | function returning `Ctx` or async `Ctx` | required, read-only |
| **teardown** | function returning nothing or async completion | optional, read-only |
| **events** | `EventHandlers<S, E, By, Ctx>` | required, read-only |
| **assertState** | function returning nothing or `Promise<…` | required, read-only |
| **assertRefusal** | `( event: ModelInput<E, By>, state: S, ctx: Ctx, meta: ModelStepMeta<S, …` | optional, read-only |

### `RunModelOptions` *(Data Shape)* · [mbt.ts:68–72](../../../../../packages/vibestack/src/testing/mbt.ts#L68-L72)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **events** | list of `ModelInput<E, By>` | required, read-only |
| **shape** | `ComparisonShape` | optional, read-only |
| **assertCoverage** | yes/no flag | optional, read-only |

### `ModelRunReport` *(Data Shape)* · [mbt.ts:74–79](../../../../../packages/vibestack/src/testing/mbt.ts#L74-L79)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **strategy** | `PathStrategy` | required, read-only |
| **paths** | number | required, read-only |
| **steps** | number | required, read-only |
| **coverage** | `ModelPlan<S, E>["coverage"]` | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`ModelState`** | type | `O extends { readonly initial: infer S } ? S : never` | [mbt.ts:24](../../../../../packages/vibestack/src/testing/mbt.ts#L24) |
| **`ModelEvent`** | type | `O extends { parseEvent(raw: unknown): infer E } ? Extract<Exclude<E, undefined>, { readonly type: string }> : never` | [mbt.ts:25](../../../../../packages/vibestack/src/testing/mbt.ts#L25) |
| **`ModelSender`** | type | `O extends { parseSender(raw: unknown): infer B } ? Exclude<B, undefined> : undefined` | [mbt.ts:26](../../../../../packages/vibestack/src/testing/mbt.ts#L26) |
| **`ModelInput`** | type | `[By] extends [undefined] ? E : E & { readonly by: By }` | [mbt.ts:27](../../../../../packages/vibestack/src/testing/mbt.ts#L27) |
| **`EventHandlers`** | type | `{ readonly [K in E["type"]]: ( event: Extract<E, { readonly type: K }>, ctx: Ctx, meta: ModelStepMeta<S, By>, ) => void \| Promise<void>; }` | [mbt.ts:47–53](../../../../../packages/vibestack/src/testing/mbt.ts#L47-L53) |

## Behavior

### `wrapModelError(where, error)`

*Takes `where` (text) and `error`; returns `Error`.*

Sets the detail to the error's message when `error instanceof Error`, otherwise `String(error)`, then returns `new Error(`Model test failed at ${where}: ${detail}`, { cause: error })`.

*Source: [mbt.ts:81–84](../../../../../packages/vibestack/src/testing/mbt.ts#L81-L84)*

### `runModel(oracle, adapter, options)`

*Takes `oracle` (`O`), `adapter` (`ModelAdapter<ModelState<O>, ModelEvent<O>, ModelSender<O>, …`), and `options` (`RunModelOptions<ModelState<O>, ModelEvent<O>, ModelSender<O…`); asynchronously returns `ModelRunReport<ModelState<O>, ModelEvent<O>>`.*

```mermaid
flowchart TD
    s1(["runModel"])
    s2{"the options's events length is missing?"}
    s1 --> s2
    s3["Fail: an error (Model test requires at leas…"]
    s2 -- "Yes" --> s3
    s4["Sorts Object.keys(adapter.events)"]
    s2 --> s4
    s5["planModelS, E(oracle as OracleS, E, options.e…"]
    s4 --> s5
    s6{"options.assertCoverage and the plan's cover…?"}
    s5 --> s6
    s7["Fail: an error"]
    s6 -- "Yes" --> s7
    s8["Set runWithContext(body)"]
    s6 --> s8
    s9["Set total steps"]
    s8 --> s9
    s10{"the plan's paths length is missing?"}
    s9 --> s10
    s11["runWithContext(async (ctx) = { try { await …"]
    s10 -- "Yes" --> s11
    s12["For each modelPath in plan.paths"]
    s10 --> s12
    s13(["Return { strategy: plan.strategy, paths: p…"])
    s12 --> s13
```

- Throws an error ("Model test requires at least one event") if the options's events length is missing.
- Sorts `Object.keys(adapter.events)`.
- Calls `planModel<S, E>(oracle as Oracle<S, E>, options.events as readonly Sent<E>[], options.s…`.
- Throws an error if `options.assertCoverage` and the plan's coverage transitions uncovered is non-empty.
- Helper **`runWithContext(body)`:**
  - Awaits `adapter.setup()`.
  - Sets the primary error to nothing (`undefined`).
  - Sets the failed to false.
  - Tries the following:
    - Awaits `body(ctx)`.
    If `error (error)` occurs:
      - Updates the failed to true.
      - Updates the primary error to the error.
  - Tries the following:
    - Awaits `adapter.teardown?.(ctx)`.
    If `error (teardownError)` occurs:
      - Throws `teardownError` if the failed is missing.
      - Sets the primary message to the primary error's message when `primaryError instanceof Error`, otherwise `String(primaryError)`.
      - Sets the teardown message to the teardown error's message when `teardownError instanceof Error`, otherwise `String(teardownError)`.
      - Throws an error.
  - Throws `primaryError` if the failed exists.
- Sets the total steps to 0.
- If the plan's paths length is missing, awaits `runWithContext(async (ctx) => { try { await adapter.assertState(oracle.initial, ctx, { …`.
- Walks through each model path in the plan's paths:
  - Awaits `runWithContext(async (ctx) => { try { await adapter.assertState(oracle.initial, ctx, { …`.
- Returns an object containing `strategy`, `paths`, `steps`, and `coverage`.

*Source: [mbt.ts:86–209](../../../../../packages/vibestack/src/testing/mbt.ts#L86-L209)*
