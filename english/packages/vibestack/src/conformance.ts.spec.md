# Module Specification: `conformance.ts`

- **Source:** `packages/vibestack/src/conformance.ts` (TypeScript, rev `5fb8207ae826`)
- **Coverage:** 50 explained · 2 partial · 0 opaque (52 declarations)
- **Author intent (jsdoc):** What the application did with an event. Anything else (a crash, a 500, a timeout) must throw.

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `Outcome` | "accepted" \| "refused" — *Intent: What the application did with an event. Anything else (a crash, a 500, a timeout) must throw.* | `conformance.ts:L6` |
| export interface | `Driver` | `reset: void \| Promise<void>`, `dispatch: Outcome \| Promise<Outcome>`, `observe: V \| Promise<V>`, `observeOutput?: unknown \| Promise<unknown>`, `observeReceipts?: readonly Filed[] \| Promise<readonly Filed[]>`, `receive?: Outcome \| Promise<Outcome>` — *Intent: The only hand-written part: how to reach the real application. It may import the spec's types, never its code.* | `conformance.ts:L9-L32` |
| export type | `PathStrategy` | "shortest" \| "transitions" \| "simple" | `conformance.ts:L34` |
| export interface | `ModelStep` | readonly `before: S`, readonly `event: Sent<E>`, readonly `allowed: boolean`, readonly `after: S`, readonly `out?: unknown` | `conformance.ts:L36-L42` |
| export interface | `ModelPath` | readonly `description: string`, readonly `targetState: string`, readonly `steps: readonly ModelStep<S, E>[]`, readonly `events: readonly Sent<E>[]` | `conformance.ts:L44-L49` |
| export interface | `PlanOptions` | readonly `strategy?: PathStrategy`, readonly `stateKey?: (state: S) => string`, readonly `includeRefusals?: boolean`, readonly `maxStates?: number`, readonly `maxDepth?: number`, readonly `maxPaths?: number`, readonly `transitions?: readonly string[]`, readonly `predicates?: Readonly<Record<string, (state: S) => boolean>>`, readonly `seedTraces?: readonly (readonly Sent<E>[])[]`, readonly `hasOutput?: boolean` | `conformance.ts:L51-L62` |
| export interface | `TransitionCoverage` | readonly `total: number`, readonly `accepted: readonly string[]`, readonly `refused: readonly string[]`, readonly `uncovered: readonly string[]` | `conformance.ts:L64-L69` |
| export interface | `ModelPlan` | readonly `strategy: PathStrategy`, readonly `paths: readonly ModelPath<S, E>[]`, readonly `prefixForTransition: ReadonlyMap<string, { readonly prefix: readonly Sent<E>[]; readonly eve…`, readonly `coverage: { readonly states: number; readonly paths: number; readonly truncated: …` | `conformance.ts:L71-L81` |
| export interface | `Filed` | readonly `spec: string`, readonly `effect: string`, readonly `step: string \| null`, readonly `event: unknown` — *Intent: A receipt as the application filed it: for the accepted event of the transition `step`, or a debt, with `step` null.* | `conformance.ts:L84` |
| type | `StepOf` | E extends { readonly type: infer T extends string } ? T : string | `conformance.ts:L86` |
| export interface | `Options` | `view?: (state: S) => V`, `keys?: string[]`, `walks?: number`, `steps?: number`, `seed?: number`, `paths?: PathStrategy \| false`, `stateKey?: (state: S) => string`, `receipts?: { readonly [Step in StepOf<E>]?: readonly string[] }` | `conformance.ts:L88-L106` |
| export interface | `Oracle` | `initial: S`, `enabled: boolean`, `step: S \| { state: S; out: unknown }`, `parseState: S \| undefined`, `parseEvent: E \| undefined`, `parseSender?: unknown` — *Intent: What the generated `gen/<name>.ts` gives the check.* | `conformance.ts:L109-L116` |
| export interface | `Found` | `spec: string`, `source: string`, `sender: boolean`, `events: Sent<E>[]`, `journeys: { story: string; rule: string; events: Sent<E>[] }[]`, `shape: ComparisonShape`, `outputShape?: ComparisonShape`, `traces?: Sent<E>[][]`, `transitions?: string[]` — *Intent: What `pnpm check` found for one spec: the events the simulator took or tried a guard with, a shortest journey to each `sometimes` rule, and where the state holds sets. An event that came from someone carries them as `by`.* | `conformance.ts:L122-L132` |
| export type | `Sent` | E & { by?: unknown } | `conformance.ts:L133` |
| export type | `Trace` | [key: string, sent: Sent<E>][] — *Intent: Events sent to the application, each for one entity: what a failure carries and `replay` takes.* | `conformance.ts:L136` |
| export class | `ConformanceError` | extends Error — *Intent: A disagreement between the application and its spec, with the fewest events that show it, as data to save and replay.* | `conformance.ts:L139-L151` |
| interface | `PreparedEvent` | readonly `sent: Sent<E>`, readonly `raw: E`, readonly `by: unknown`, readonly `type: string`, readonly `key: string` | `conformance.ts:L156-L162` |
| interface | `PrecomputedStep` | `event: E`, `allowed: boolean`, `after: S`, `out?: unknown` | `conformance.ts:L677-L682` |
| export type | `ComparisonShape` | "scalar" \| { set: ComparisonShape } \| { list: ComparisonShape } \| { map: ComparisonShape } \| { fields: Record<string, C… | `conformance.ts:L961` |
| export interface | `Line` | `event?: unknown`, `by?: unknown`, `state?: unknown`, `out?: unknown`, `receipts?: unknown` — *Intent: A recorded line either starts from a state or applies an event; state observations may be sparse.* | `conformance.ts:L1049` |

## Behaviors

### `compareText` (function)

- **Inputs:** `a: string`, `b: string`
- **Contract (declared/inferred):** Returns `1 | 0 | -1`

**Execution sequence:**
1. Returns `a < b ? -1 : a > b ? 1 : 0`.

<details>
<summary>Details & Provenance (`conformance.ts:L153`, status: explained)</summary>

- Raw return type: `1 | 0 | -1`
- Source span: `packages/vibestack/src/conformance.ts:153-153` (offsets `6401..6476`, hash `20530fd30d41`)

</details>

### `eventTypeOf` (function)

- **Inputs:** `sent: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `String((sent as { type?: unknown })?.type ?? "")`.

<details>
<summary>Details & Provenance (`conformance.ts:L154`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/conformance.ts:154-154` (offsets `6477..6573`, hash `2ab10cbaecb5`)

</details>

### `prepareEvent` (function)

- **Inputs:** `sent: Sent<E>`
- **Contract (declared/inferred):** Returns `PreparedEvent<E>`

**Execution sequence:**
1. Sets `{ by, ...raw }` to `sent`.
2. Returns `{ sent, raw: raw as E, by, type: eventTypeOf(sent), key: canonical(sent, "scalar") }`.

<details>
<summary>Details & Provenance (`conformance.ts:L164-L167`, status: explained)</summary>

- Raw return type: `PreparedEvent<E>`
- Source span: `packages/vibestack/src/conformance.ts:164-167` (offsets `6725..6949`, hash `af4949b8cf4a`)

</details>

### `isOutputEnvelope` (function)

- **Inputs:** `oracle: Oracle<S, E>`, `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!value || typeof value !== "object" || Array.isArray(value)`:
   1. Returns `false`.
2. Sets `record` to `value`.
3. Stores as `keys`: Calls `Object.keys(record)`.
4. Returns `keys.length === 2 && Object.hasOwn(record, "state") && Object.hasOwn(record, "out") && Ar…`.

<details>
<summary>Details & Provenance (`conformance.ts:L169-L175`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/conformance.ts:169-175` (offsets `6951..7447`, hash `3d0939b4115e`)

</details>

### `applyPrepared` (function)

- **Inputs:** `oracle: Oracle<S, E>`, `before: S`, `item: PreparedEvent<E>`, `outputFlag: { value: boolean | undefined }`
- **Contract (declared/inferred):** Returns `ModelStep<S, E>`

**Execution sequence:**
1. Stores as `result`: Calls `oracle.step(before, item.raw, item.by)`.
2. **If** `outputFlag.value === undefined`:
   1. Mutates state: outputFlag.value = isOutputEnvelope(oracle, result).
3. Sets `emits` to `outputFlag.value`.
4. Sets `after` to `emits ? (result as { state: S; out: unknown }).state : result as S`.
5. Sets `out` to `emits ? (result as { state: S; out: unknown }).out : undefined`.
6. Returns `{ before, event: item.sent, allowed: true, after, ...(out !== undefined ? { out } : {}) }`.

<details>
<summary>Details & Provenance (`conformance.ts:L177-L189`, status: explained)</summary>

- Raw return type: `ModelStep<S, E>`
- Source span: `packages/vibestack/src/conformance.ts:177-189` (offsets `7449..8054`, hash `a32f33304471`)

</details>

### `stepPrepared` (function)

- **Inputs:** `oracle: Oracle<S, E>`, `before: S`, `item: PreparedEvent<E>`, `outputFlag: { value: boolean | undefined }`
- **Contract (declared/inferred):** Returns `ModelStep<S, E>`

**Execution sequence:**
1. **If** `!oracle.enabled(before, item.raw, item.by)`:
   1. Returns `{ before, event: item.sent, allowed: false, after: before }`.
2. Returns result of: Calls `applyPrepared(oracle, before, item, outputFlag)`.

<details>
<summary>Details & Provenance (`conformance.ts:L191-L199`, status: explained)</summary>

- Raw return type: `ModelStep<S, E>`
- Source span: `packages/vibestack/src/conformance.ts:191-199` (offsets `8056..8392`, hash `4b05e5cbe690`)

</details>

### `orderEventsDiverse` (function)

- **Inputs:** `events: readonly Sent<E>[]`
- **Contract (declared/inferred):** Returns `PreparedEvent<E>[]`

**Execution sequence:**
1. Sets `unique` to `new Map<string, PreparedEvent<E>>()`.
2. **Loops (for-of)** over `const event of events`:
   1. Stores as `prepared`: Calls `prepareEvent(event)`.
   2. **If** `!unique.has(prepared.key)`:
      1. Mutates state: Stores `prepared.key` → `prepared` in `unique`.
3. Stores as `sorted`: Calls `[...unique.entries()].sort(([a], [b]) => compareText(a, b)).map(([, item]) => item)`.
4. Sets `buckets` to `new Map<string, PreparedEvent<E>[]>()`.
5. **Loops (for-of)** over `const item of sorted`:
   1. Sets `byKey` to `item.by === undefined ? "" : canonical(item.by, "scalar")`.
   2. Sets `key` to ``${item.type}\0${byKey}``.
   3. Stores as `list`: Calls `buckets.get(key)`.
   4. **If** `list`:
      1. Calls `list.push(item)`.
      **Otherwise:**
         1. Mutates state: Stores `key` → `[item]` in `buckets`.
6. Sets `ordered` to `[]`.
7. Sets `groups` to `[...buckets.values()]`.
8. **Loops (for)** over `let round = 0; ordered.length < sorted.length; round++`:
   1. **Loops (for-of)** over `const group of groups`:
      1. **If** `round < group.length`:
         1. Calls `ordered.push(group[round]!)`.
9. Returns `ordered`.

<details>
<summary>Details & Provenance (`conformance.ts:L201-L222`, status: explained)</summary>

- Raw return type: `PreparedEvent<E>[]`
- Source span: `packages/vibestack/src/conformance.ts:201-222` (offsets `8394..9349`, hash `947e57890eac`)

</details>

### `describeSteps` (function)

- **Inputs:** `steps: readonly ModelStep<S, E>[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `!steps.length`:
   1. Returns `"initial"`.
2. Returns result of: Calls `steps.map((step) => `${eventTypeOf(step.event)}${step.allowed ? "" : " (refused)"}`).jo…`.

<details>
<summary>Details & Provenance (`conformance.ts:L224-L227`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/conformance.ts:224-227` (offsets `9351..9573`, hash `65a223616811`)

</details>

### `deduplicateSpines` (function)

- **Inputs:** `spines: readonly { targetState: string; steps: readonly…`
- **Contract (declared/inferred):** Returns `{ targetState: string; steps: readonly ModelStep<S, E>[]; }[]`

**Execution sequence:**
1. Sets `eventKeyCache` to `new WeakMap<object, string>()`.
2. Sets `keyOf` to `(event: Sent<E>): string => { if (event !== null && typeof event === "object") { le…`.
3. Stores as `keyed`: Calls `spines.map((spine) => { const keys = spine.steps.map((step) => keyOf(step.event)); retu…`.
4. Calls `keyed.sort((a, b) => b.keys.length - a.keys.length || compareText(a.joined, b.joined))`.
5. Sets `prefixes` to `new Set<string>()`.
6. Sets `kept` to `[]`.
7. **Loops (for-of)** over `const candidate of keyed`:
   1. **If** `prefixes.has(candidate.joined)`:
      1. **[Opaque expression]** `continue;` (`conformance.ts:L247`).
   2. Calls `kept.push(candidate)`.
   3. Sets `prefix` to `undefined`.
   4. **Loops (for-of)** over `const key of candidate.keys`:
      1. Mutates state: prefix = prefix === undefined ? key : `${prefix}\0${key}`.
      2. Calls `prefixes.add(prefix)`.
   5. **If** `candidate.keys.length === 0`:
      1. Calls `prefixes.add("")`.
8. Returns result of: Calls `kept.map((entry) => entry.spine).reverse()`.

<details>
<summary>Details & Provenance (`conformance.ts:L229-L257`, status: explained)</summary>

- Raw return type: `{ targetState: string; steps: readonly ModelStep<S, E>[]; }[]`
- Source span: `packages/vibestack/src/conformance.ts:229-257` (offsets `9575..10860`, hash `7a4d2c81495a`)

</details>

### `collectSimpleSpines` (function)

- **Inputs:** `oracle: Oracle<S, E>`, `ordered: readonly PreparedEvent<E>[]`, `isEnabledAt: (state: S, index: number) => boolean`, `abstractKeyOf: (state: S) => string`, `initialAbstract: string`, `maxDepth: number`, `maxPaths: number`, `outputFlag: { value: boolean | undefined }`
- **Contract (declared/inferred):** Returns `{ spines: { targetState: string; steps: readonly ModelStep<S, E>[]; }[]; truncated: boolean; }`

**Execution sequence:**
1. Sets `simpleSpines` to `[]`.
2. Sets `truncated` to `false`.
3. Sets `visit` to `(state: S, abstractKey: string, visited: Set<string>, steps: ModelStep<S, E>[]) => …`.
4. Calls `visit(oracle.initial, initialAbstract, new Set([initialAbstract]), [])`.
5. Returns `{ spines: deduplicateSpines(simpleSpines), truncated }`.

<details>
<summary>Details & Provenance (`conformance.ts:L262-L301`, status: explained)</summary>

- Raw return type: `{ spines: { targetState: string; steps: readonly ModelStep<S, E>[]; }[]; truncated: boolean; }`
- Source span: `packages/vibestack/src/conformance.ts:262-301` (offsets `10932..12710`, hash `910bcb84d37f`)

</details>

### `attachInlineRefusals` (function)

- **Inputs:** `initial: S`, `ordered: readonly PreparedEvent<E>[]`, `rawSpines: readonly { targetState: string; steps: readonly…`, `isEnabledAt: (state: S, index: number) => boolean`, `modeKeyOf: (state: S) => string`, `includeRefusals: boolean`
- **Contract (declared/inferred):** Returns `ModelPath<S, E>[]`

**Execution sequence:**
1. Sets `emittedRefusedTypes` to `new Set<string>()`.
2. Sets `emittedModeRefusals` to `new Set<string>()`.
3. Sets `totalRefusals` to `0`.
4. Sets `refusalsAt` to `(state: S): ModelStep<S, E>[] => { if (!includeRefusals || totalRefusals >= MAX_INL…`.
5. Returns result of: Calls `rawSpines.map((spine) => { const steps: ModelStep<S, E>[] = []; steps.push(...refusalsA…`.

<details>
<summary>Details & Provenance (`conformance.ts:L303-L356`, status: explained)</summary>

- Raw return type: `ModelPath<S, E>[]`
- Source span: `packages/vibestack/src/conformance.ts:303-356` (offsets `12712..14756`, hash `3df43e2f678c`)

</details>

### `prioritizeSpines` (function)

- **Inputs:** `spines: readonly { targetState: string; steps: readonly…`, `maxPaths: number`, `priorityTargets: ReadonlySet<string>`
- **Contract (declared/inferred):** Returns `{ targetState: string; steps: readonly ModelStep<S, E>[]; }[]`

**Execution sequence:**
1. Sets `selected` to `[]`.
2. Sets `chosen` to `new Set<number>()`.
3. Sets `coveredTypes` to `new Set<string>()`.
4. Sets `coveredTargets` to `new Set<string>()`.
5. **Loops (for-of)** over `const [index, spine] of spines.entries()`:
   1. **If** `selected.length >= maxPaths`:
      1. Returns `selected`.
   2. Stores as `addsType`: Calls `spine.steps.some((step) => step.allowed && !coveredTypes.has(eventTypeOf(step.event)))`.
   3. **If** `!addsType`:
      1. **[Opaque expression]** `continue;` (`conformance.ts:L371`).
   4. Calls `chosen.add(index)`.
   5. Calls `selected.push(spine)`.
   6. **Loops (for-of)** over `const step of spine.steps`:
      1. **If** `step.allowed`:
         1. Calls `coveredTypes.add(eventTypeOf(step.event))`.
   7. Calls `coveredTargets.add(spine.targetState)`.
6. **Loops (for-of)** over `const [index, spine] of spines.entries()`:
   1. **If** `selected.length >= maxPaths`:
      1. Returns `selected`.
   2. **If** `chosen.has(index) || !priorityTargets.has(spine.targetState) || coveredTargets.…`:
      1. **[Opaque expression]** `continue;` (`conformance.ts:L379`).
   3. Calls `chosen.add(index)`.
   4. Calls `selected.push(spine)`.
   5. Calls `coveredTargets.add(spine.targetState)`.
7. **Loops (for-of)** over `const [index, spine] of spines.entries()`:
   1. **If** `selected.length >= maxPaths`:
      1. **[Opaque expression]** `break;` (`conformance.ts:L385`).
   2. **If** `chosen.has(index)`:
      1. **[Opaque expression]** `continue;` (`conformance.ts:L386`).
   3. Calls `selected.push(spine)`.
8. Returns `selected`.

<details>
<summary>Details & Provenance (`conformance.ts:L358-L390`, status: explained)</summary>

- Raw return type: `{ targetState: string; steps: readonly ModelStep<S, E>[]; }[]`
- Source span: `packages/vibestack/src/conformance.ts:358-390` (offsets `14758..16146`, hash `43c0eac3b59b`)

</details>

### `createPlanStateCache` (function)

- **Inputs:** `oracle: Oracle<S, E>`, `ordered: readonly PreparedEvent<E>[]`, `options: PlanOptions<S, E>`
- **Contract (declared/inferred):** Returns `{ maskFor: (state: S) => Uint8Array; isEnabledAt: (state: S, index: number, mask?: Uint8Array<ArrayBufferLike>) => boolean; modeKeyOf: (state: S) => string; abstractKeyOf: (state:…`

**Execution sequence:**
1. Stores as `probeCount`: Calls `Math.min(48, ordered.length)`.
2. Stores as `predicateEntries`: Calls `Object.entries(options.predicates ?? {}).sort(([a], [b]) => compareText(a, b))`.
3. Sets `indicesByType` to `new Map<string, number[]>()`.
4. **Loops (for-of)** over `const [idx, { type }] of ordered.entries()`:
   1. Stores as `list`: Calls `indicesByType.get(type)`.
   2. **If** `list`:
      1. Calls `list.push(idx)`.
      **Otherwise:**
         1. Mutates state: Stores `type` → `[idx]` in `indicesByType`.
5. Stores as `typeIndexGroups`: Calls `[...indicesByType.keys()].sort(compareText).map((name) => indicesByType.get(name)!)`.
6. Sets `objMasks` to `new WeakMap<object, Uint8Array>()`.
7. Sets `primMasks` to `new Map<unknown, Uint8Array>()`.
8. Sets `maskFor` to `(state: S): Uint8Array => { if (state !== null && typeof state === "object") { let …`.
9. Sets `isEnabledAt` to `(state: S, index: number, mask = maskFor(state)): boolean => { const cached = mask[…`.
10. Sets `objModeKey` to `new WeakMap<object, string>()`.
11. Sets `primModeKey` to `new Map<unknown, string>()`.
12. Sets `modeKeyOf` to `(state: S): string => { const isObj = state !== null && typeof state === "object"; …`.
13. Sets `objAbstractKey` to `new WeakMap<object, string>()`.
14. Sets `primAbstractKey` to `new Map<unknown, string>()`.
15. Sets `abstractKeyOf` to `(state: S): string => { const isObj = state !== null && typeof state === "object"; …`.
16. Returns `{ maskFor, isEnabledAt, modeKeyOf, abstractKeyOf }`.

<details>
<summary>Details & Provenance (`conformance.ts:L392-L469`, status: explained)</summary>

- Raw return type: `{ maskFor: (state: S) => Uint8Array; isEnabledAt: (state: S, index: number, mask?: Uint8Array<ArrayBufferLike>) => boolean; modeKeyOf: (state: S) => string; abstractKeyOf: (state:…`
- Source span: `packages/vibestack/src/conformance.ts:392-469` (offsets `16148..19318`, hash `6a8a6736bf99`)

</details>

### `planModel` (exported function)

- **Inputs:** `oracle: Oracle<S, E>`, `events: readonly Sent<E>[]`, `shape: ComparisonShape`, `options: PlanOptions<S, E>`
- **Contract (declared/inferred):** Returns `ModelPlan<S, E>`

**Execution sequence:**
1. Sets `strategy` to `options.strategy ?? "transitions"`.
2. Sets `includeRefusals` to `options.includeRefusals ?? strategy === "transitions"`.
3. Sets `maxStates` to `options.maxStates ?? 256`.
4. Sets `maxDepth` to `options.maxDepth ?? 12`.
5. Sets `maxPaths` to `options.maxPaths ?? 64`.
6. **Loops (for-of)** over `const [name, count] of Object.entries({ maxStates, maxDepth, maxPaths })`:
   1. **If** `!Number.isSafeInteger(count) || count < 0`:
      1. **Throws** `new Error(`model plan ${name} must be a nonnegative safe integer`)`.
7. Stores as `ordered`: Calls `orderEventsDiverse(events)`.
8. Stores as `allTransitions`: Calls `[...new Set([...(options.transitions ?? []), ...ordered.map((item) => item.type)])].sor…`.
9. **If** `!ordered.length || maxStates === 0 || maxPaths === 0`:
   1. Returns `{ strategy, paths: [], prefixForTransition: new Map(), coverage: { states: 1, paths: 0, t…`.
10. Sets `outputFlag` to `{ value: options.hasOutput }`.
11. Stores as `{ maskFor, isEnabledAt, modeKeyOf, abst…`: Calls `createPlanStateCache(oracle, ordered, options)`.
12. **[Opaque expression]** `interface Node { concreteKey: string; abstractKey: string; state: S; steps: ModelStep<S…` (`conformance.ts:L504-L510`).
13. Stores as `initialAbstract`: Calls `abstractKeyOf(oracle.initial)`.
14. Sets `nodes` to `[{ concreteKey: canonical(oracle.initial, shape), abstractKey: initialAbstract, sta…`.
15. Sets `nodeByPath` to `new Map<string, number>([["", 0]])`.
16. Sets `seenConcrete` to `new Set<string>(nodes.map((node) => node.concreteKey))`.
17. Sets `abstractCount` to `new Map<string, number>([[initialAbstract, 1]])`.
18. Sets `abstractFirst` to `new Map<string, number>([[initialAbstract, 0]])`.
19. Sets `acceptedByType` to `new Map<string, { nodeIndex: number; step: ModelStep<S, E> }>()`.
20. Sets `refusedByType` to `new Map<string, { nodeIndex: number; step: ModelStep<S, E> }>()`.
21. Sets `truncated` to `false`.
22. Sets `inspectRefusals` to `(nodeIndex: number) => { const node = nodes[nodeIndex]!; const mask = maskFor(node.…`.
23. **Loops (for)** over `let i = 0; i < nodes.length; i++`:
   1. Sets `node` to `nodes[i]`.
   2. Stores as `mask`: Calls `maskFor(node.state)`.
   3. Sets `expanded` to `new Set<string>()`.
   4. **Loops (for-of)** over `const [idx, item] of ordered.entries()`:
      1. **If** `!isEnabledAt(node.state, idx, mask)`:
         1. **If** `!refusedByType.has(item.type)`:
            1. Mutates state: Stores `item.type` → `{ nodeIndex: i, step: { before: node.state, eve…` in `refusedByType`.
         2. **[Opaque expression]** `continue;` (`conformance.ts:L547`).
      2. Stores as `stepped`: Calls `applyPrepared(oracle, node.state, item, outputFlag)`.
      3. **If** `!acceptedByType.has(item.type)`:
         1. Mutates state: Stores `item.type` → `{ nodeIndex: i, step: stepped }` in `acceptedByType`.
      4. **If** `node.steps.length >= maxDepth`:
         1. **[Opaque expression]** `continue;` (`conformance.ts:L551`).
      5. Stores as `nextConcrete`: Calls `canonical(stepped.after, shape)`.
      6. **If** `seenConcrete.has(nextConcrete)`:
         1. **[Opaque expression]** `continue;` (`conformance.ts:L553`).
      7. Stores as `nextAbstract`: Calls `abstractKeyOf(stepped.after)`.
      8. Sets `edgeKey` to ``${item.type}\0${nextAbstract}``.
      9. **If** `expanded.has(edgeKey)`:
         1. **[Opaque expression]** `continue;` (`conformance.ts:L556`).
      10. Calls `expanded.add(edgeKey)`.
      11. Sets `count` to `abstractCount.get(nextAbstract) ?? 0`.
      12. **If** `count >= MAX_CONCRETE_PER_ABSTRACT`:
         1. **[Opaque expression]** `continue;` (`conformance.ts:L559`).
      13. **If** `nodes.length >= maxStates`:
         1. Mutates state: truncated = true.
         2. **[Opaque expression]** `continue;` (`conformance.ts:L560`).
      14. Calls `seenConcrete.add(nextConcrete)`.
      15. Mutates state: Stores `nextAbstract` → `count + 1` in `abstractCount`.
      16. Sets `nextIndex` to `nodes.length`.
      17. Sets `pathKey` to `node.pathKey ? `${node.pathKey}\0${item.key}` : item.key`.
      18. Calls `nodes.push({ concreteKey: nextConcrete, abstractKey: nextAbstract, state: stepped.after…`.
      19. **If** `!nodeByPath.has(pathKey)`:
         1. Mutates state: Stores `pathKey` → `nextIndex` in `nodeByPath`.
      20. **If** `!abstractFirst.has(nextAbstract)`:
         1. Mutates state: Stores `nextAbstract` → `nextIndex` in `abstractFirst`.
24. **Loops (for-of)** over `const seedTrace of options.seedTraces ?? []`:
   1. Sets `state` to `oracle.initial`.
   2. Sets `prefix` to `[]`.
   3. Sets `prefixKey` to `""`.
   4. **Loops (for-of)** over `const sent of seedTrace`:
      1. Stores as `item`: Calls `prepareEvent(sent)`.
      2. Stores as `stepped`: Calls `stepPrepared(oracle, state, item, outputFlag)`.
      3. **If** `!stepped.allowed`:
         1. **[Opaque expression]** `break;` (`conformance.ts:L584`).
      4. Stores as `existingAccepted`: Calls `acceptedByType.get(item.type)`.
      5. **If** `!existingAccepted || prefix.length < nodes[existingAccepted.nodeIndex]!.steps.l…`:
         1. Stores as `hostIndex`: Calls `nodeByPath.get(prefixKey)`.
         2. **If** `hostIndex === undefined`:
            1. Mutates state: hostIndex = nodes.length.
            2. Calls `nodes.push({ concreteKey: canonical(state, shape), abstractKey: abstractKeyOf(state), s…`.
            3. Mutates state: Stores `prefixKey` → `hostIndex` in `nodeByPath`.
         3. Mutates state: Stores `item.type` → `{ nodeIndex: hostIndex, step: stepped }` in `acceptedByType`.
      6. Calls `prefix.push(stepped)`.
      7. Mutates state: prefixKey = prefixKey ? `${prefixKey}\0${item.key}` : item.key.
      8. Mutates state: state = stepped.after.
      9. Stores as `nextAbstract`: Calls `abstractKeyOf(state)`.
      10. **If** `!abstractFirst.has(nextAbstract)`:
         1. Sets `idx` to `nodes.length`.
         2. Calls `nodes.push({ concreteKey: canonical(state, shape), abstractKey: nextAbstract, state, st…`.
         3. **If** `!nodeByPath.has(prefixKey)`:
            1. Mutates state: Stores `prefixKey` → `idx` in `nodeByPath`.
         4. Mutates state: Stores `nextAbstract` → `idx` in `abstractFirst`.
         5. Calls `inspectRefusals(idx)`.
25. Sets `rawSpines` to `undefined`.
26. **If** `strategy === "simple"`:
   1. Stores as `simple`: Calls `collectSimpleSpines(oracle, ordered, isEnabledAt, abstractKeyOf, initialAbstract, maxDe…`.
   2. Mutates state: rawSpines = simple.spines.
   3. Mutates state: truncated ||= simple.truncated.
   **Otherwise:**
      1. Sets `candidates` to `[]`.
      2. **Loops (for-of)** over `const nodeIndex of abstractFirst.values()`:
         1. Sets `node` to `nodes[nodeIndex]`.
         2. **If** `node.steps.length > 0`:
            1. Calls `candidates.push({ targetState: node.abstractKey, steps: node.steps })`.
      3. **If** `strategy === "transitions"`:
         1. **Loops (for-of)** over `const { nodeIndex, step } of acceptedByType.values()`:
            1. Sets `host` to `nodes[nodeIndex]`.
            2. Calls `candidates.push({ targetState: abstractKeyOf(step.after), steps: [...host.steps, step] …`.
         2. **Loops (for-of)** over `const { nodeIndex } of refusedByType.values()`:
            1. Sets `host` to `nodes[nodeIndex]`.
            2. **If** `host.steps.length > 0`:
               1. Calls `candidates.push({ targetState: host.abstractKey, steps: host.steps })`.
      4. Mutates state: rawSpines = deduplicateSpines(candidates).
      5. **If** `!rawSpines.length && includeRefusals && refusedByType.size > 0`:
         1. Mutates state: rawSpines = [{ targetState: initialAbstract, steps: [] }].
27. **If** `rawSpines.length > maxPaths`:
   1. Sets `refusalTargets` to `new Set([...refusedByType.values()].map(({ nodeIndex }) => nodes[nodeIndex]!.abstra…`.
   2. Mutates state: rawSpines = strategy === "transitions" ? prioritizeSpines(rawSpines, ma….
   3. Mutates state: truncated = true.
28. Stores as `paths`: Calls `attachInlineRefusals(oracle.initial, ordered, rawSpines, isEnabledAt, modeKeyOf, includ…`.
29. Sets `prefixForTransition` to `new Map<string, { readonly prefix: readonly Sent<E>[]; readonly event: Sent<E> }>()`.
30. **Loops (for-of)** over `const [type, { nodeIndex, step }] of acceptedByType`:
   1. Mutates state: Stores `type` → `{ prefix: nodes[nodeIndex]!.steps.map((s) => s.…` in `prefixForTransition`.
31. Stores as `accepted`: Calls `[...new Set(paths.flatMap((p) => p.steps.filter((s) => s.allowed).map((s) => eventTypeO…`.
32. Stores as `refused`: Calls `[...new Set(paths.flatMap((p) => p.steps.filter((s) => !s.allowed).map((s) => eventType…`.
33. Stores as `uncovered`: Calls `allTransitions.filter((t) => !accepted.includes(t))`.
34. Returns `{ strategy, paths, prefixForTransition, coverage: { states: abstractFirst.size, paths: pa…`.

<details>
<summary>Details & Provenance (`conformance.ts:L471-L675`, status: partial)</summary>

- Raw return type: `ModelPlan<S, E>`
- Source span: `packages/vibestack/src/conformance.ts:471-675` (offsets `19320..27971`, hash `d5e28d5f9d1c`)

</details>

### `validateSent` (function)

- **Inputs:** `oracle: Oracle<S, E>`, `found: Found<E>`, `sent: Sent<E>`
- **Contract (declared/inferred):** Returns `string | { event: E; by: unknown; }`

**Execution sequence:**
1. Sets `{ by, ...raw }` to `sent`.
2. Stores as `event`: Calls `oracle.parseEvent(raw)`.
3. **If** `event === undefined`:
   1. Returns ``${show(raw)} is not an event of the spec``.
4. **If** `found.sender ? by === undefined || !oracle.parseSender || oracle.parseSender(by…`:
   1. Returns `found.sender ? "the event needs a valid sender" : "the spec's events have no sender"`.
5. Returns `{ event, by }`.

<details>
<summary>Details & Provenance (`conformance.ts:L684-L691`, status: explained)</summary>

- Raw return type: `string | { event: E; by: unknown; }`
- Source span: `packages/vibestack/src/conformance.ts:684-691` (offsets `28071..28620`, hash `37da8ca7af42`)

</details>

### `check` (exported function)

- **Author intent (jsdoc):** Run the journeys, deterministic model-based paths, probes of a driver that can `receive`, then seeded random walks; throw a ConformanceError at the first disagreement, shrunk to the fewest events that show it, or an Error at the first probe that fails.
- **Inputs:** `oracle: Oracle<S, E>`, `found: Found<E>`, `driver: Driver<E, V>`, `options: Options<S, V, E>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ plans: number; journeys: number; probes: number; walks: number; observed: number; outcomes: Outcome[]; coverage: TransitionCoverage; effects: string; receipts: number | …`

**Execution sequence:**
1. Stores as `{ differ, run, fail, seen, outcomes, ac…`: Calls `runner(oracle, found, driver, options)`. *(callee intent: What `check` and `replay` share: running a trace through the driver beside the oracle, and shrinking one that disagrees.)*
2. Sets `firstKey` to `keys[0]`.
3. Sets `ranTraces` to `new Set<string>()`.
4. Sets `validatedCache` to `new Map<Sent<E>, { event: E; by: unknown } | string>()`.
5. Sets `validatedOf` to `(sent: Sent<E>) => { let cached = validatedCache.get(sent); if (cached === undefine…`.
6. **Loops (for-of)** over `const j of found.journeys`:
   1. Stores as `trace`: Calls `j.events.map((e) => [firstKey, e])`.
   2. Calls `ranTraces.add(canonical(j.events, "scalar"))`.
   3. Stores as `why`: Awaits `differ(trace)`.
   4. **If** `why`:
      1. Awaits `fail(`journey "${j.story}" / "${j.rule}"`, trace, why)`.
7. Sets `plan` to `options.paths === false ? undefined : planModel(oracle, found.events, found.shape, …`.
8. Stores as `checkOutputs`: Calls `Boolean(found.outputShape && driver.observeOutput)`.
9. Sets `executedPlans` to `0`.
10. **Loops (for-of)** over `const modelPath of plan?.paths ?? []`:
   1. Stores as `key`: Calls `canonical(modelPath.events, "scalar")`.
   2. **If** `ranTraces.has(key)`:
      1. **[Opaque expression]** `continue;` (`conformance.ts:L725`).
   3. Calls `ranTraces.add(key)`.
   4. Mutates state: Increments `executedPlans`.
   5. Stores as `trace`: Calls `modelPath.events.map((e) => [firstKey, e])`.
   6. Stores as `precomputed`: Calls `modelPath.steps.map((step) => { if (!step.allowed && checkOutputs && step.out === undef…`.
   7. Stores as `why`: Awaits `differ(trace, precomputed)`.
   8. **If** `why`:
      1. Awaits `fail(`model path "${modelPath.description}"`, trace, why)`.
11. Sets `probes` to `driver.receive ? await probe(oracle, found, driver, firstKey, run, options.view, pl…`.
12. Stores as `preparedWalkEvents`: Calls `found.events.map((sent) => { const { by, ...event } = sent as Sent<E> & Record<string, …`.
13. **[Opaque expression]** `type WalkItem = (typeof preparedWalkEvents)[number];` (`conformance.ts:L743`).
14. Sets `objAllowed` to `new WeakMap<object, { list: WalkItem[]; set: Set<WalkItem> }>()`.
15. Sets `primAllowed` to `new Map<unknown, { list: WalkItem[]; set: Set<WalkItem> }>()`.
16. Sets `allowedForState` to `(state: S) => { const isObj = state !== null && typeof state === "object"; let entr…`.
17. Stores as `random`: Calls `rng(seed)`. *(callee intent: A small seeded generator, so that a walk repeats exactly.)*
18. **Loops (for)** over `let w = 0; w < walks; w++`:
   1. Sets `model` to `new Map<string, S>()`.
   2. Sets `trace` to `[]`.
   3. Sets `precomputed` to `[]`.
   4. **Loops (for)** over `let i = 0; i < steps; i++`:
      1. Sets `key` to `keys[Math.floor(random() * keys.length)]`.
      2. Sets `state` to `model.get(key) ?? oracle.initial`.
      3. Stores as `{ list: allowedList, set: allowedSet }`: Calls `allowedForState(state)`.
      4. Sets `fromAllowed` to `allowedList.length > 0 && random() < 0.75`.
      5. Sets `pool` to `fromAllowed ? allowedList : preparedWalkEvents`.
      6. Sets `picked` to `pool[Math.floor(random() * pool.length)]`.
      7. Calls `trace.push([key, picked.sent])`.
      8. **If** `typeof picked.parsed === "string"`:
         1. **Throws** `new Error(picked.parsed)`.
      9. Sets `allowed` to `fromAllowed || allowedSet.has(picked)`.
      10. Stores as `result`: Calls `oracle.step(state, picked.parsed.event, picked.parsed.by)`.
      11. Sets `{ state: after, out }` to `found.outputShape ? result as { state: S; out: unknown } : { state: result as S, ou…`.
      12. Mutates state: Stores `key` → `after` in `model`.
      13. Calls `precomputed.push({ event: picked.parsed.event, allowed, after, out })`.
   5. Stores as `why`: Awaits `differ(trace, precomputed)`.
   6. **If** `why`:
      1. Awaits `fail(`walk ${w + 1} of seed ${seed}`, trace, why)`.
19. Stores as `knownTransitions`: Calls `[...new Set([...(found.transitions ?? []), ...found.events.map(eventTypeOf)])].sort(com…`.
20. Stores as `accepted`: Calls `[...acceptedTransitions].sort(compareText)`.
21. Stores as `refused`: Calls `[...refusedTransitions].sort(compareText)`.
22. Sets `coverage` to `{ total: knownTransitions.length, accepted, refused, uncovered: knownTransitions.fi…`.
23. Returns `{ plans: executedPlans, journeys: found.journeys.length, probes, walks, observed: seen.si…`.

<details>
<summary>Details & Provenance (`conformance.ts:L698-L802`, status: partial)</summary>

- Raw return type: `Promise<{ plans: number; journeys: number; probes: number; walks: number; observed: number; outcomes: Outcome[]; coverage: TransitionCoverage; effects: string; receipts: number | …`
- Source span: `packages/vibestack/src/conformance.ts:698-802` (offsets `28892..34137`, hash `2646574eb013`)

</details>

### `replay` (exported function)

- **Author intent (jsdoc):** Run exactly `trace`, saved as `from`, through the application; throw a ConformanceError if it still disagrees, and an Error if it holds an event the spec no longer has, which only a person can bring up to date or delete.
- **Inputs:** `oracle: Oracle<S, E>`, `found: Found<E>`, `driver: Driver<E, V>`, `trace: Trace<E>`, `options: Options<S, V, E>`, `from: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Stores as `gone`: Calls `trace.find(([, { by, ...event }]) => oracle.parseEvent(event) === undefined || (found.s…`.
2. **If** `gone`:
   1. **Throws** `new Error(`the spec has outgrown ${from}: ${show(gone[1])} is not one of its ev…`.
3. Stores as `why`: Awaits `runner(oracle, found, driver, options).differ(trace)`.
4. **If** `why`:
   1. **Throws** `new ConformanceError(`conformance to ${found.source}: ${from}, replayed, ${trac…`.

<details>
<summary>Details & Provenance (`conformance.ts:L808-L813`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/conformance.ts:808-813` (offsets `34374..35123`, hash `26051d1e3079`)

</details>

### `probe` (function)

- **Author intent (jsdoc):** Each kind of event, after the shortest journey prefix that allows it: malformed, it must be refused and change nothing; with an extra field and fields that change on a second read, it must do what the clean event does, as the application copies what it decodes (SPEC.md, "Using the generated code"). Returns how many were sent.
- **Inputs:** `oracle: Oracle<S, E>`, `found: Found<E>`, `driver: Driver<E, V>`, `key: string`, `run: (trace: Trace<E>) => Promise<Map<string, S> | s…`, `view: ((state: S) => V) | undefined`, `prefixForTransition: ReadonlyMap<string, { readonly prefix: readonly…`, `filesOf: (step: string) => readonly string[] | undefined`, `filed: { count: number }`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Sets `prefixes` to `[[], ...found.journeys.flatMap((j) => j.events.map((_, i) => j.events.slice(0, i + …`.
2. Sets `after` to `(prefix: Sent<E>[]) => prefix.reduce<S>((s, { by, ...e }) => { const t = transition…`.
3. Sets `sent` to `0`.
4. Sets `typeOf` to `(e: unknown) => (e as { type: string }).type`.
5. **Loops (for-of)** over `const type of new Set(found.events.map(typeOf))`:
   1. Stores as `planned`: Calls `prefixForTransition?.get(type)`.
   2. Stores as `samples`: Calls `found.events.filter((e) => typeOf(e) === type)`.
   3. Sets `[prefix, sample]` to `planned ? [[...planned.prefix], planned.event] as const : prefixes.flatMap((p) => s…`.
   4. Sets `{ by, ...event }` to `sample`.
   5. Stores as `model`: Awaits `run(prefix.map((e) => [key, e]))`.
   6. **If** `typeof model === "string"`:
      1. **Throws** `new Error(`conformance to ${found.source}: before probing ${type}: ${model}`)`.
   7. Stores as `state`: Calls `model.get(key)`.
   8. Stores as `fields`: Calls `Object.keys(event).filter((f) => f !== "type")`.
   9. Sets `malformed` to `[{ ...event, type: `${type}?` }, ...fields.flatMap((f) => [{ ...event, [f]: 1.5 }, …`.
   10. Sets `read` to `new Set<string>()`.
   11. Stores as `sly`: Calls `Object.defineProperties({ ...event, unexpected: "ignored" }, Object.fromEntries(fields.…`.
   12. **Loops (for-of)** over `const raw of [...malformed.filter((raw) => oracle.parseEvent(r…`:
      1. Sets `at` to ``conformance to ${found.source}: probe ${raw === sly ? `${show(event)} with an extr…`.
      2. Sets `expected` to `raw === sly ? transition(oracle, found, state, event, by) : { event: event as E, al…`.
      3. **If** `typeof expected === "string"`:
         1. **Throws** `new Error(`${at}: ${expected}`)`.
      4. Sets `did` to `undefined`.
      5. **Runs protected scope** with failure handling:
         1. Mutates state: did = await driver.receive!(key, raw, by).
         **On failure** (`error (error)`):
            1. **Throws** `new Error(`${at}: the application failed: ${error instanceof Error ? error.mess…`.
      6. Mutates state: Increments `sent`.
      7. **If** `did !== (expected.allowed ? "accepted" : "refused")`:
         1. **Throws** `new Error(`${at}: the application ${show(did)} it, where the spec ${expected.al…`.
      8. **If** `driver.observeReceipts`:
         1. Stores as `receipts`: Awaits `driver.observeReceipts(key)`.
         2. Stores as `problem`: Calls `receiptProblem(oracle, found, expected.event, expected.allowed, receipts, filesOf(type))`. *(callee intent: What is wrong with the receipts the application filed for `event`, which the spec `allowed` or refused: each is a debt, or of this machine and for `event` where the spec accepted it; and, where `files` names the effects an accepted event of its transition files, exactly those, once each.)*
         3. **If** `problem`:
            1. **Throws** `new Error(`${at}: ${problem}`)`.
         4. Mutates state: filed.count += (receipts as unknown[]).length.
      9. Stores as `problem`: Calls `compareObservation(oracle, found, expected.after, await driver.observe(key), view)`. *(callee intent: Compare what the real application exposed, keeping sets independent of their iteration order.)*
      10. **If** `problem`:
         1. **Throws** `new Error(`${at}: ${key} ${problem}`)`.
      11. Mutates state: state = expected.after.
6. Returns `sent`.

<details>
<summary>Details & Provenance (`conformance.ts:L820-L863`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/conformance.ts:820-863` (offsets `35470..39016`, hash `e69de9d9a0db`)

</details>

### `changed` (function)

- **Author intent (jsdoc):** A value that is not `x`, as a field read a second time gives it.
- **Inputs:** `x: unknown`
- **Contract (declared/inferred):** Returns `string | number | boolean | undefined`

**Execution sequence:**
1. Returns `typeof x === "number" ? x + 1_000_000 : typeof x === "string" ? `${x}?` : typeof x === "b…`.

<details>
<summary>Details & Provenance (`conformance.ts:L866`, status: explained)</summary>

- Raw return type: `string | number | boolean | undefined`
- Source span: `packages/vibestack/src/conformance.ts:866-866` (offsets `39090..39236`, hash `f1ff2f527d97`)

</details>

### `lines` (function)

- **Inputs:** `trace: Trace<E>`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `trace.map(([k, e]) => ` ${k} ${show(e)}`).join("\n")`.

<details>
<summary>Details & Provenance (`conformance.ts:L868`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/conformance.ts:868-868` (offsets `39238..39330`, hash `1138702afe54`)

</details>

### `runner` (function)

- **Author intent (jsdoc):** What `check` and `replay` share: running a trace through the driver beside the oracle, and shrinking one that disagrees.
- **Inputs:** `oracle: Oracle<S, E>`, `found: Found<E>`, `driver: Driver<E, V>`, `options: Options<S, V, E>`
- **Contract (declared/inferred):** Returns `{ differ: (trace: Trace<E>, precomputed?: readonly (PrecomputedStep<S, E> | undefined)[]) => Promise<string | undefined>; run: (trace: Trace<E>, precomputed?: readonly (Precompute…`

**Execution sequence:**
1. Sets `{ view, keys = ["a", "b"], walks = 1, s…` to `options`.
2. **If** `!found.events.length`:
   1. **Throws** `new Error(`the simulator found no events of ${found.source}`)`.
3. **If** `!keys.length || keys.some((key) => typeof key !== "string" || !key) || new Set(…`:
   1. **Throws** `new Error("conformance keys must be distinct nonempty strings")`.
4. **Loops (for-of)** over `const [name, count] of Object.entries({ walks, steps, seed })`:
   1. **If** `!Number.isSafeInteger(count) || count < 0`:
      1. **Throws** `new Error(`conformance ${name} must be a nonnegative safe integer`)`.
5. Sets `wanted` to `options.receipts`.
6. **If** `wanted && !driver.observeReceipts`:
   1. **Throws** `new Error("conformance receipts needs a driver with observeReceipts")`.
7. **Loops (for-of)** over `const [step, effects] of Object.entries(wanted ?? {})`:
   1. **If** `found.transitions && !found.transitions.includes(step)`:
      1. **Throws** `new Error(`conformance receipts names ${show(step)}, which is not a transition …`.
   2. **If** `effects !== undefined && (!Array.isArray(effects) || effects.some((effect) => t…`:
      1. **Throws** `new Error(`conformance receipts of ${step} must be a list of effect names`)`.
8. Sets `filesOf` to `(step: string) => wanted && Object.hasOwn(wanted, step) ? wanted[step] : undefined`.
9. Sets `seen` to `new Set<string>()`.
10. Sets `filed` to `{ count: 0 }`.
11. Sets `outcomes` to `new Set<Outcome>()`.
12. Sets `acceptedTransitions` to `new Set<string>()`.
13. Sets `refusedTransitions` to `new Set<string>()`.
14. Sets `run` to `async (trace: Trace<E>, precomputed?: readonly (PrecomputedStep<S, E> | undefined)[…`.
15. Sets `differ` to `async (trace: Trace<E>, precomputed?: readonly (PrecomputedStep<S, E> | undefined)[…`.
16. Sets `fail` to `async (what: string, trace: Trace<E>, initialWhy?: string) => { let why = initialWh…`.
17. Returns `{ differ, run, fail, seen, outcomes, acceptedTransitions, refusedTransitions, filed, file…`.

<details>
<summary>Details & Provenance (`conformance.ts:L871-L959`, status: explained)</summary>

- Raw return type: `{ differ: (trace: Trace<E>, precomputed?: readonly (PrecomputedStep<S, E> | undefined)[]) => Promise<string | undefined>; run: (trace: Trace<E>, precomputed?: readonly (Precompute…`
- Source span: `packages/vibestack/src/conformance.ts:871-959` (offsets `39460..45200`, hash `792c6bf1b77e`)

</details>

### `serializeCanonical` (function)

- **Inputs:** `raw: unknown`, `shape: ComparisonShape`, `seen: Set<object>`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `value` to `raw`.
2. **If** `value !== null && typeof value === "object" && typeof value.toJSON === "functio…`:
   1. Mutates state: value = value.toJSON().
3. **If** `value === null`:
   1. Returns `"null"`.
4. Sets `t` to `typeof value`.
5. **If** `t === "string"`:
   1. Returns result of: Calls `JSON.stringify(value)`.
6. **If** `t === "number"`:
   1. Returns `Number.isFinite(value) ? String(value) : "null"`.
7. **If** `t === "boolean"`:
   1. Returns `value ? "true" : "false"`.
8. **If** `t === "undefined" || t === "function" || t === "symbol"`:
   1. Returns `undefined`.
9. **If** `t === "bigint"`:
   1. Returns result of: Calls `JSON.stringify(value.toString())`.
10. **If** `seen.has(value as object)`:
   1. **Throws** `new TypeError("Cannot canonically serialize a circular structure")`.
11. Calls `seen.add(value as object)`.
12. **Ensures cleanup afterwards** around:
   1. **If** `value instanceof Map`:
      1. Sets `mapShape` to `shape !== "scalar" && "map" in shape ? shape.map : "scalar"`.
      2. Sets `entries` to `[]`.
      3. **Loops (for-of)** over `const [k, v] of value.entries()`:
         1. Sets `ks` to `serializeCanonical(k, "scalar", seen) ?? "null"`.
         2. Sets `vs` to `serializeCanonical(v, mapShape, seen) ?? "null"`.
         3. Calls `entries.push(`[${ks},${vs}]`)`.
      4. **If** `entries.length > 1`:
         1. Calls `entries.sort(compareText)`.
      5. Returns ``Map:[${entries.join(",")}]``.
   2. **If** `value instanceof Set`:
      1. Sets `setElement` to `shape !== "scalar" && "set" in shape ? shape.set : "scalar"`.
      2. Sets `items` to `[]`.
      3. **Loops (for-of)** over `const entry of value.values()`:
         1. Calls `items.push(serializeCanonical(entry, setElement, seen) ?? "null")`.
      4. **If** `items.length > 1`:
         1. Calls `items.sort(compareText)`.
      5. Returns ``Set:[${items.join(",")}]``.
   3. Sets `current` to `shape !== "scalar" && "variants" in shape ? (typeof value.tag === "string" && Objec…`.
   4. **If** `Array.isArray(value)`:
      1. Sets `setElement` to `current !== "scalar" && "set" in current ? current.set : undefined`.
      2. Sets `element` to `setElement ?? (current !== "scalar" && "list" in current ? current.list : "scalar")`.
      3. Sets `len` to `value.length`.
      4. **If** `len === 0`:
         1. Returns `"[]"`.
      5. Sets `items` to `new Array<string>(len)`.
      6. **Loops (for)** over `let i = 0; i < len; i++`:
         1. Mutates state: items[i] = serializeCanonical(value[i], element, seen) ?? "null".
      7. **If** `setElement !== undefined && len > 1`:
         1. Calls `items.sort(compareText)`.
      8. Returns ``[${items.join(",")}]``.
   5. Stores as `keys`: Calls `Object.keys(value)`.
   6. **If** `keys.length === 0`:
      1. Returns `"{}"`.
   7. **If** `keys.length > 1`:
      1. Calls `keys.sort()`.
   8. Sets `fields` to `current !== "scalar" && "fields" in current ? current.fields : undefined`.
   9. Sets `mapShape` to `fields === undefined && current !== "scalar" && "map" in current ? current.map : un…`.
   10. Sets `out` to `"{"`.
   11. Sets `first` to `true`.
   12. **Loops (for-of)** over `const key of keys`:
      1. Sets `childShape` to `fields ? (Object.hasOwn(fields, key) ? fields[key] ?? "scalar" : "scalar") : (mapSh…`.
      2. Stores as `serialized`: Calls `serializeCanonical(value[key], childShape, seen)`.
      3. **If** `serialized === undefined`:
         1. **[Opaque expression]** `continue;` (`conformance.ts:L1023`).
      4. **If** `!first`:
         1. Mutates state: out += ",".
         **Otherwise:**
            1. Mutates state: first = false.
      5. Mutates state: out += `${JSON.stringify(key)}:${serialized}`.
   13. Returns ``${out}}``.
   **Always afterwards (finally):**
      1. Mutates state: Removes `value as object` from `seen`.

<details>
<summary>Details & Provenance (`conformance.ts:L963-L1032`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/conformance.ts:963-1032` (offsets `45419..48740`, hash `ad9dbee60b3d`)

</details>

### `canonical` (exported function)

- **Inputs:** `value: unknown`, `shape: ComparisonShape`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `result`: Calls `serializeCanonical(value, shape)`.
2. **If** `result === undefined`:
   1. **Throws** `new Error("an observation must be a JSON value")`.
3. Returns `result`.

<details>
<summary>Details & Provenance (`conformance.ts:L1034-L1038`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/conformance.ts:1034-1038` (offsets `48742..48971`, hash `353572d53a05`)

</details>

### `show` (function)

- **Inputs:** `x: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `JSON.stringify(x, (_k, v) => (typeof v === "bigint" ? v.toString() : v)) ?? String(x)`.

<details>
<summary>Details & Provenance (`conformance.ts:L1040`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/conformance.ts:1040-1040` (offsets `48973..49088`, hash `942149244276`)

</details>

### `rng` (function)

- **Author intent (jsdoc):** A small seeded generator, so that a walk repeats exactly.
- **Inputs:** `seed: number`
- **Contract (declared/inferred):** Returns `() => number`

**Execution sequence:**
1. Sets `s` to `seed >>> 0 || 1`.
2. Returns `() => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32)`.

<details>
<summary>Details & Provenance (`conformance.ts:L1043-L1046`, status: explained)</summary>

- Raw return type: `() => number`
- Source span: `packages/vibestack/src/conformance.ts:1043-1046` (offsets `49155..49289`, hash `4212345440bc`)

</details>

### `transition` (exported function)

- **Author intent (jsdoc):** Validate an input once for both driver and recorded-trace conformance.
- **Inputs:** `oracle: Oracle<S, E>`, `found: Found<E>`, `before: S`, `raw: unknown`, `by: unknown`
- **Contract (declared/inferred):** Returns `string | { event: E; allowed: boolean; after: S; out?: unknown; }`

**Execution sequence:**
1. Stores as `event`: Calls `oracle.parseEvent(raw)`.
2. **If** `event === undefined`:
   1. Returns ``${show(raw)} is not an event of the spec``.
3. **If** `found.sender ? by === undefined || !oracle.parseSender || oracle.parseSender(by…`:
   1. Returns `found.sender ? "the event needs a valid sender" : "the spec's events have no sender"`.
4. Stores as `result`: Calls `oracle.step(before, event, by)`.
5. Sets `{ state: after, out }` to `found.outputShape ? result as { state: S; out: unknown } : { state: result as S, ou…`.
6. Returns `{ event, allowed: oracle.enabled(before, event, by), after, out }`.

<details>
<summary>Details & Provenance (`conformance.ts:L1052-L1060`, status: explained)</summary>

- Raw return type: `string | { event: E; allowed: boolean; after: S; out?: unknown; }`
- Source span: `packages/vibestack/src/conformance.ts:1052-1060` (offsets `49583..50354`, hash `e054375cc9d3`)

</details>

### `receiptProblem` (exported function)

- **Author intent (jsdoc):** What is wrong with the receipts the application filed for `event`, which the spec `allowed` or refused: each is a debt, or of this machine and for `event` where the spec accepted it; and, where `files` names the effects an accepted event of its transition files, exactly those, once each.
- **Inputs:** `oracle: Oracle<S, E>`, `found: Found<E>`, `event: E`, `allowed: boolean`, `receipts: unknown`, `files?: readonly string[]`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!Array.isArray(receipts)`:
   1. Returns ``the application's receipts are ${show(receipts)}, not a list``.
2. **Loops (for-of)** over `const r of receipts as Filed[]`:
   1. Sets `debt` to `r?.step === null`.
   2. **If** `!r || typeof r !== "object" || typeof r.spec !== "string" || typeof r.effect !=…`:
      1. Returns ``${show(r)} is not a receipt that fileReceipt or fileDebt made``.
   3. **If** `r.spec !== found.spec`:
      1. Returns ``the application filed a receipt of ${r.effect} for ${r.spec}, not for ${found.spec}``.
   4. **If** `debt`:
      1. **[Opaque expression]** `continue;` (`conformance.ts:L1074`).
   5. **If** `!allowed`:
      1. Returns ``the application filed a receipt of ${r.effect} for an event the spec refuses``.
   6. Stores as `parsed`: Calls `oracle.parseEvent(r.event)`.
   7. **If** `r.step !== eventTypeOf(event) || parsed === undefined || canonical(parsed, "sca…`:
      1. Returns ``the application filed a receipt of ${r.effect} for ${show(r.event)}, not for the event t…`.
3. Stores as `got`: Calls `(receipts as Filed[]).filter((r) => r.step !== null).map((r) => r.effect).sort(compareT…`.
4. **If** `allowed && files && show(got) !== show([...files].sort(compareText))`:
   1. Returns ``the application filed receipts of ${show(got)}, where each ${eventTypeOf(event)} the spe…`.

<details>
<summary>Details & Provenance (`conformance.ts:L1067-L1083`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/conformance.ts:1067-1083` (offsets `50662..52140`, hash `1efbb421dd78`)

</details>

### `compareObservationWithCanonical` (function)

- **Inputs:** `oracle: Oracle<S, E>`, `found: Found<E>`, `expected: S`, `raw: unknown`, `view?: (state: S) => V`, `knownWant?: string`
- **Contract (declared/inferred):** Returns `{ problem?: string; have?: string; }`

**Execution sequence:**
1. Sets `actual` to `view ? raw : oracle.parseState(raw)`.
2. **If** `actual === undefined`:
   1. Returns `{ problem: `reads back as ${show(raw)}, which is not a state the spec allows` }`.
3. Sets `shape` to `view ? "scalar" : found.shape`.
4. Sets `want` to `knownWant ?? canonical(view ? view(expected) : expected, shape)`.
5. Stores as `have`: Calls `canonical(actual, shape)`.
6. Returns `want === have ? { have } : { problem: `should be ${want}, but the application has ${have}…`.

<details>
<summary>Details & Provenance (`conformance.ts:L1085-L1092`, status: explained)</summary>

- Raw return type: `{ problem?: string; have?: string; }`
- Source span: `packages/vibestack/src/conformance.ts:1085-1092` (offsets `52142..52789`, hash `656c8de86a09`)

</details>

### `compareObservation` (exported function)

- **Author intent (jsdoc):** Compare what the real application exposed, keeping sets independent of their iteration order.
- **Inputs:** `oracle: Oracle<S, E>`, `found: Found<E>`, `expected: S`, `raw: unknown`, `view?: (state: S) => V`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns `compareObservationWithCanonical(oracle, found, expected, raw, view).problem`.

<details>
<summary>Details & Provenance (`conformance.ts:L1095-L1097`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/conformance.ts:1095-1097` (offsets `52892..53135`, hash `e2117ae3d607`)

</details>

### `departure` (exported function)

- **Author intent (jsdoc):** The first disagreement in a recorded trace. At least one real state must have been observed.
- **Inputs:** `oracle: Oracle<S, E>`, `found: Found<E>`, `lines: unknown[]`
- **Contract (declared/inferred):** Returns `{ line: number; why: string; } | undefined`

**Execution sequence:**
1. Sets `current` to `oracle.initial`.
2. Sets `observed` to `0`.
3. **Loops (for-of)** over `const [i, raw] of lines.entries()`:
   1. Sets `fail` to `(why: string) => ({ line: i + 1, why })`.
   2. **If** `!raw || typeof raw !== "object" || Array.isArray(raw) || Object.keys(raw).some(…`:
      1. Returns result of: Calls `fail(`${show(raw)} is not {event?, by?, state?, out?, receipts?}`)`.
   3. Sets `line` to `raw`.
   4. **If** `line.event === undefined`:
      1. **If** `line.by !== undefined || Object.hasOwn(line, "out") || Object.hasOwn(line, "rec…`:
         1. Returns result of: Calls `fail("a start line has no sender, emitted effects or receipts")`.
      2. **If** `Object.hasOwn(line, "state")`:
         1. Stores as `state`: Calls `oracle.parseState(line.state)`.
         2. **If** `state === undefined`:
            1. Returns result of: Calls `fail(`the program starts from an invalid state ${show(line.state)}`)`.
         3. Mutates state: current = state.
         4. Mutates state: Increments `observed`.
         **Otherwise:**
            1. Mutates state: current = oracle.initial.
      3. **[Opaque expression]** `continue;` (`conformance.ts:L1116`).
   5. Stores as `applied`: Calls `transition(oracle, found, current, line.event, line.by)`. *(callee intent: Validate an input once for both driver and recorded-trace conformance.)*
   6. **If** `typeof applied === "string"`:
      1. Returns result of: Calls `fail(applied)`.
   7. Mutates state: current = applied.after.
   8. **If** `Object.hasOwn(line, "out")`:
      1. **If** `!found.outputShape`:
         1. Returns result of: Calls `fail("this spec does not emit effects")`.
      2. **If** `canonical(line.out, found.outputShape) !== canonical(applied.out, found.outputS…`:
         1. Returns result of: Calls `fail("emitted effects differ from the spec")`.
   9. Sets `filed` to `Object.hasOwn(line, "receipts") && receiptProblem(oracle, found, applied.event, app…`.
   10. **If** `filed`:
      1. Returns result of: Calls `fail(filed)`.
   11. **If** `Object.hasOwn(line, "state")`:
      1. Mutates state: Increments `observed`.
      2. Stores as `problem`: Calls `compareObservation(oracle, found, current, line.state)`. *(callee intent: Compare what the real application exposed, keeping sets independent of their iteration order.)*
      3. **If** `problem`:
         1. Returns result of: Calls `fail(problem)`.
4. **If** `!observed`:
   1. Returns `{ line: Math.max(1, lines.length), why: "the trace contains no observed state" }`.

<details>
<summary>Details & Provenance (`conformance.ts:L1100-L1134`, status: explained)</summary>

- Raw return type: `{ line: number; why: string; } | undefined`
- Source span: `packages/vibestack/src/conformance.ts:1100-1134` (offsets `53237..55206`, hash `ada208111bb2`)

</details>
