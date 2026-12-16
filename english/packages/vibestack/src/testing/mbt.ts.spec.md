# mbt.ts

*Source: [packages/vibestack/src/testing/mbt.ts](../../../../../packages/vibestack/src/testing/mbt.ts) · TypeScript · rev `c1d9a3d96551`*

## Types & Contracts

- **`ModelState`** *(type)* — O extends { readonly initial: infer S } ? S : never · [mbt.ts:24](../../../../../packages/vibestack/src/testing/mbt.ts#L24)
- **`ModelEvent`** *(type)* — O extends { parseEvent(raw: unknown): infer E } ? Extract<Exclude<E, undefined>, { readonly type: string }> : never · [mbt.ts:25](../../../../../packages/vibestack/src/testing/mbt.ts#L25)
- **`ModelSender`** *(type)* — O extends { parseSender(raw: unknown): infer B } ? Exclude<B, undefined> : undefined · [mbt.ts:26](../../../../../packages/vibestack/src/testing/mbt.ts#L26)
- **`ModelInput`** *(type)* — [By] extends [undefined] ? E : E & { readonly by: By } · [mbt.ts:27](../../../../../packages/vibestack/src/testing/mbt.ts#L27)
- **`ModelStepMeta`** *(interface)* — readonly `path: string`, readonly `index: number`, readonly `before: S`, readonly `after: S`, readonly `allowed: boolean`, readonly `by: By`, readonly `out?: unknown` · [mbt.ts:29–37](../../../../../packages/vibestack/src/testing/mbt.ts#L29-L37)
- **`ModelStateMeta`** *(interface)* — readonly `path: string`, readonly `index: number`, readonly `targetState: string`, readonly `step?: ModelStep<S, E>`, readonly `by?: By` · [mbt.ts:39–45](../../../../../packages/vibestack/src/testing/mbt.ts#L39-L45)
- **`EventHandlers`** *(type)* — { readonly [K in E["type"]]: ( event: Extract<E, { readonly type: K }>, ctx: Ctx, meta: ModelStepMeta<S, By>, ) => void | Promise<void>; } · [mbt.ts:47–53](../../../../../packages/vibestack/src/testing/mbt.ts#L47-L53)
- **`ModelAdapter`** *(interface)* — readonly `setup: () => Ctx | Promise<Ctx>`, readonly `teardown?: (ctx: Ctx) => void | Promise<void>`, readonly `events: EventHandlers<S, E, By, Ctx>`, readonly `assertState: (state: S, ctx: Ctx, meta: ModelStateMeta<S, E, By>) => void | Promise<…`, readonly `assertRefusal?: ( event: ModelInput<E, By>, state: S, ctx: Ctx, meta: ModelStepMeta<S, …` · [mbt.ts:55–66](../../../../../packages/vibestack/src/testing/mbt.ts#L55-L66)
- **`RunModelOptions`** *(interface)* — readonly `events: readonly ModelInput<E, By>[]`, readonly `shape?: ComparisonShape`, readonly `assertCoverage?: boolean` · [mbt.ts:68–72](../../../../../packages/vibestack/src/testing/mbt.ts#L68-L72)
- **`ModelRunReport`** *(interface)* — readonly `strategy: PathStrategy`, readonly `paths: number`, readonly `steps: number`, readonly `coverage: ModelPlan<S, E>["coverage"]` · [mbt.ts:74–79](../../../../../packages/vibestack/src/testing/mbt.ts#L74-L79)

## Behavior

### `wrapModelError(where, error)`

*Takes `where` (`string`) and `error`; returns `Error`.*

Sets `detail` to `error.message` when `error instanceof Error`, otherwise `String(error)`, then returns `new Error(`Model test failed at ${where}: ${detail}`, { cause: error })`.

*Source: [mbt.ts:81–84](../../../../../packages/vibestack/src/testing/mbt.ts#L81-L84)*

### `runModel(oracle, adapter, options)`

*Takes `oracle` (`O`), `adapter` (`ModelAdapter<ModelState<O>, ModelEvent<O>, ModelSender<O>, …`), and `options` (`RunModelOptions<ModelState<O>, ModelEvent<O>, ModelSender<O…`); asynchronously returns `Promise<ModelRunReport<ModelState<O>, ModelEvent<O>>>`.*

- Reads `type S = ModelState<O>;`.
- Reads `type E = ModelEvent<O>;`.
- Reads `type By = ModelSender<O>;`.
- Throws `Error` (`"Model test requires at least one event"`) if `options.events.length` is missing or false.
- Calls `Object.keys(adapter.events).sort()` (as `transitionNames`).
- Calls `planModel<S, E>(oracle as Oracle<S, E>, options.events as readonly Sent<E>[], options.s…` (as `plan`).
- Throws `Error` if `options.assertCoverage` and `plan.coverage.transitions.uncovered` is non-empty.
- Sets `runWithContext` to `async (body: (ctx: Ctx) => Promise<void>) => { const ctx = await adapter.setup(); l…`.
- Sets `totalSteps` to `0`.
- If `plan.paths.length` is missing or false, awaits `runWithContext(async (ctx) => { try { await adapter.assertState(oracle.initial, ctx, { …`.
- **For each `modelPath` in `plan.paths`:**
  - Awaits `runWithContext(async (ctx) => { try { await adapter.assertState(oracle.initial, ctx, { …`.
- Returns `{ strategy: plan.strategy, paths: plan.paths.length, steps: totalSteps, coverage: plan.co…`.

*Source: [mbt.ts:86–209](../../../../../packages/vibestack/src/testing/mbt.ts#L86-L209)*
