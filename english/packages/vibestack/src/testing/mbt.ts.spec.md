# Module Specification: `mbt.ts`

- **Source:** `packages/vibestack/src/testing/mbt.ts` (TypeScript, rev `c1d9a3d96551`)
- **Coverage:** 12 explained · 1 partial · 0 opaque (13 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `ModelState` | O extends { readonly initial: infer S } ? S : never | `mbt.ts:L24` |
| export type | `ModelEvent` | O extends { parseEvent(raw: unknown): infer E } ? Extract<Exclude<E, undefined>, { readonly type: string }> : never | `mbt.ts:L25` |
| export type | `ModelSender` | O extends { parseSender(raw: unknown): infer B } ? Exclude<B, undefined> : undefined | `mbt.ts:L26` |
| export type | `ModelInput` | [By] extends [undefined] ? E : E & { readonly by: By } | `mbt.ts:L27` |
| export interface | `ModelStepMeta` | readonly `path: string`, readonly `index: number`, readonly `before: S`, readonly `after: S`, readonly `allowed: boolean`, readonly `by: By`, readonly `out?: unknown` | `mbt.ts:L29-L37` |
| export interface | `ModelStateMeta` | readonly `path: string`, readonly `index: number`, readonly `targetState: string`, readonly `step?: ModelStep<S, E>`, readonly `by?: By` | `mbt.ts:L39-L45` |
| export type | `EventHandlers` | { readonly [K in E["type"]]: ( event: Extract<E, { readonly type: K }>, ctx: Ctx, meta: ModelStepMeta<S, By>, ) => void… | `mbt.ts:L47-L53` |
| export interface | `ModelAdapter` | readonly `setup: () => Ctx \| Promise<Ctx>`, readonly `teardown?: (ctx: Ctx) => void \| Promise<void>`, readonly `events: EventHandlers<S, E, By, Ctx>`, readonly `assertState: (state: S, ctx: Ctx, meta: ModelStateMeta<S, E, By>) => void \| Promise<…`, readonly `assertRefusal?: ( event: ModelInput<E, By>, state: S, ctx: Ctx, meta: ModelStepMeta<S, …` | `mbt.ts:L55-L66` |
| export interface | `RunModelOptions` | readonly `events: readonly ModelInput<E, By>[]`, readonly `shape?: ComparisonShape`, readonly `assertCoverage?: boolean` | `mbt.ts:L68-L72` |
| export interface | `ModelRunReport` | readonly `strategy: PathStrategy`, readonly `paths: number`, readonly `steps: number`, readonly `coverage: ModelPlan<S, E>["coverage"]` | `mbt.ts:L74-L79` |

## Behaviors

### `wrapModelError` (function)

- **Inputs:** `where: string`, `error: unknown`
- **Contract (declared/inferred):** Returns `Error`

**Execution sequence:**
1. Sets `detail` to `error instanceof Error ? error.message : String(error)`.
2. Returns `new Error(`Model test failed at ${where}: ${detail}`, { cause: error })`.

<details>
<summary>Details & Provenance (`mbt.ts:L81-L84`, status: explained)</summary>

- Raw return type: `Error`
- Source span: `packages/vibestack/src/testing/mbt.ts:81-84` (offsets `2294..2514`, hash `bb9e4b327a1a`)

</details>

### `runModel` (exported function)

- **Inputs:** `oracle: O`, `adapter: ModelAdapter<ModelState<O>, ModelEvent<O>, Mode…`, `options: RunModelOptions<ModelState<O>, ModelEvent<O>, M…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<ModelRunReport<ModelState<O>, ModelEvent<O>>>`

**Execution sequence:**
1. **[Opaque expression]** `type S = ModelState<O>;` (`mbt.ts:L91`).
2. **[Opaque expression]** `type E = ModelEvent<O>;` (`mbt.ts:L92`).
3. **[Opaque expression]** `type By = ModelSender<O>;` (`mbt.ts:L93`).
4. **If** `!options.events.length`:
   1. **Throws** `new Error("Model test requires at least one event")`.
5. Stores as `transitionNames`: Calls `Object.keys(adapter.events).sort()`.
6. Stores as `plan`: Calls `planModel<S, E>(oracle as Oracle<S, E>, options.events as readonly Sent<E>[], options.s…`.
7. **If** `options.assertCoverage && plan.coverage.transitions.uncovered.length > 0`:
   1. **Throws** `new Error( `Model test uncovered transitions (${plan.coverage.transitions.accep…`.
8. Sets `runWithContext` to `async (body: (ctx: Ctx) => Promise<void>) => { const ctx = await adapter.setup(); l…`.
9. Sets `totalSteps` to `0`.
10. **If** `!plan.paths.length`:
   1. Awaits `runWithContext(async (ctx) => { try { await adapter.assertState(oracle.initial, ctx, { …`.
11. **Loops (for-of)** over `const modelPath of plan.paths`:
   1. Awaits `runWithContext(async (ctx) => { try { await adapter.assertState(oracle.initial, ctx, { …`.
12. Returns `{ strategy: plan.strategy, paths: plan.paths.length, steps: totalSteps, coverage: plan.co…`.

<details>
<summary>Details & Provenance (`mbt.ts:L86-L209`, status: partial)</summary>

- Raw return type: `Promise<ModelRunReport<ModelState<O>, ModelEvent<O>>>`
- Source span: `packages/vibestack/src/testing/mbt.ts:86-209` (offsets `2516..6962`, hash `8696ec5383d1`)

</details>
