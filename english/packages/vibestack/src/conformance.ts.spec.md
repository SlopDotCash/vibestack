# conformance.ts

What the application did with an event. Anything else (a crash, a 500, a timeout) must throw.

*Source: [packages/vibestack/src/conformance.ts](../../../../packages/vibestack/src/conformance.ts) · TypeScript · rev `5fb8207ae826`*

## Types & Contracts

- **`Outcome`** *(type)* — What the application did with an event. Anything else (a crash, a 500, a timeout) must throw. ("accepted" | "refused") · [conformance.ts:6](../../../../packages/vibestack/src/conformance.ts#L6)
- **`Driver`** *(interface)* — The only hand-written part: how to reach the real application. It may import the spec's types, never its code. (`reset: void | Promise<void>`, `dispatch: Outcome | Promise<Outcome>`, `observe: V | Promise<V>`, `observeOutput?: unknown | Promise<unknown>`, `observeReceipts?: readonly Filed[] | Promise<readonly Filed[]>`, `receive?: Outcome | Promise<Outcome>`) · [conformance.ts:9–32](../../../../packages/vibestack/src/conformance.ts#L9-L32)
- **`PathStrategy`** *(type)* — "shortest" | "transitions" | "simple" · [conformance.ts:34](../../../../packages/vibestack/src/conformance.ts#L34)
- **`ModelStep`** *(interface)* — readonly `before: S`, readonly `event: Sent<E>`, readonly `allowed: boolean`, readonly `after: S`, readonly `out?: unknown` · [conformance.ts:36–42](../../../../packages/vibestack/src/conformance.ts#L36-L42)
- **`ModelPath`** *(interface)* — readonly `description: string`, readonly `targetState: string`, readonly `steps: readonly ModelStep<S, E>[]`, readonly `events: readonly Sent<E>[]` · [conformance.ts:44–49](../../../../packages/vibestack/src/conformance.ts#L44-L49)
- **`PlanOptions`** *(interface)* — readonly `strategy?: PathStrategy`, readonly `stateKey?: (state: S) => string`, readonly `includeRefusals?: boolean`, readonly `maxStates?: number`, readonly `maxDepth?: number`, readonly `maxPaths?: number`, readonly `transitions?: readonly string[]`, readonly `predicates?: Readonly<Record<string, (state: S) => boolean>>`, readonly `seedTraces?: readonly (readonly Sent<E>[])[]`, readonly `hasOutput?: boolean` · [conformance.ts:51–62](../../../../packages/vibestack/src/conformance.ts#L51-L62)
- **`TransitionCoverage`** *(interface)* — readonly `total: number`, readonly `accepted: readonly string[]`, readonly `refused: readonly string[]`, readonly `uncovered: readonly string[]` · [conformance.ts:64–69](../../../../packages/vibestack/src/conformance.ts#L64-L69)
- **`ModelPlan`** *(interface)* — readonly `strategy: PathStrategy`, readonly `paths: readonly ModelPath<S, E>[]`, readonly `prefixForTransition: ReadonlyMap<string, { readonly prefix: readonly Sent<E>[]; readonly eve…`, readonly `coverage: { readonly states: number; readonly paths: number; readonly truncated: …` · [conformance.ts:71–81](../../../../packages/vibestack/src/conformance.ts#L71-L81)
- **`Filed`** *(interface)* — A receipt as the application filed it: for the accepted event of the transition `step`, or a debt, with `step` null. (readonly `spec: string`, readonly `effect: string`, readonly `step: string | null`, readonly `event: unknown`) · [conformance.ts:84](../../../../packages/vibestack/src/conformance.ts#L84)
- **`StepOf`** *(type)* — E extends { readonly type: infer T extends string } ? T : string · [conformance.ts:86](../../../../packages/vibestack/src/conformance.ts#L86)
- **`Options`** *(interface)* — `view?: (state: S) => V`, `keys?: string[]`, `walks?: number`, `steps?: number`, `seed?: number`, `paths?: PathStrategy | false`, `stateKey?: (state: S) => string`, `receipts?: { readonly [Step in StepOf<E>]?: readonly string[] }` · [conformance.ts:88–106](../../../../packages/vibestack/src/conformance.ts#L88-L106)
- **`Oracle`** *(interface)* — What the generated `gen/<name>.ts` gives the check. (`initial: S`, `enabled: boolean`, `step: S | { state: S; out: unknown }`, `parseState: S | undefined`, `parseEvent: E | undefined`, `parseSender?: unknown`) · [conformance.ts:109–116](../../../../packages/vibestack/src/conformance.ts#L109-L116)
- **`Found`** *(interface)* — What `pnpm check` found for one spec: the events the simulator took or tried a guard with, a shortest journey to each `sometimes` rule, and where the state holds sets. An event that came from someone carries them as `by`. (`spec: string`, `source: string`, `sender: boolean`, `events: Sent<E>[]`, `journeys: { story: string; rule: string; events: Sent<E>[] }[]`, `shape: ComparisonShape`, `outputShape?: ComparisonShape`, `traces?: Sent<E>[][]`, `transitions?: string[]`) · [conformance.ts:122–132](../../../../packages/vibestack/src/conformance.ts#L122-L132)
- **`Sent`** *(type)* — E & { by?: unknown } · [conformance.ts:133](../../../../packages/vibestack/src/conformance.ts#L133)
- **`Trace`** *(type)* — Events sent to the application, each for one entity: what a failure carries and `replay` takes. ([key: string, sent: Sent<E>][]) · [conformance.ts:136](../../../../packages/vibestack/src/conformance.ts#L136)
- **`ConformanceError`** *(class)* — A disagreement between the application and its spec, with the fewest events that show it, as data to save and replay. (extends Error) · [conformance.ts:139–151](../../../../packages/vibestack/src/conformance.ts#L139-L151)
- **`PreparedEvent`** *(interface)* — readonly `sent: Sent<E>`, readonly `raw: E`, readonly `by: unknown`, readonly `type: string`, readonly `key: string` · [conformance.ts:156–162](../../../../packages/vibestack/src/conformance.ts#L156-L162)
- **`PrecomputedStep`** *(interface)* — `event: E`, `allowed: boolean`, `after: S`, `out?: unknown` · [conformance.ts:677–682](../../../../packages/vibestack/src/conformance.ts#L677-L682)
- **`ComparisonShape`** *(type)* — "scalar" | { set: ComparisonShape } | { list: ComparisonShape } | { map: ComparisonShape } | { fields: Record<string, ComparisonShape> } | { variants: Record<string, ComparisonShape> } · [conformance.ts:961](../../../../packages/vibestack/src/conformance.ts#L961)
- **`Line`** *(interface)* — A recorded line either starts from a state or applies an event; state observations may be sparse. (`event?: unknown`, `by?: unknown`, `state?: unknown`, `out?: unknown`, `receipts?: unknown`) · [conformance.ts:1049](../../../../packages/vibestack/src/conformance.ts#L1049)

## Behavior

### `compareText(a, b)`

*Takes `a` (`string`) and `b` (`string`); returns `1 | 0 | -1`.*

Returns `a < b ? -1 : a > b ? 1 : 0`.

*Source: [conformance.ts:153](../../../../packages/vibestack/src/conformance.ts#L153)*

### `eventTypeOf(sent)`

*Takes `sent`; returns `string`.*

Returns the result of `String((sent as { type?: unknown })?.type ?? "")`.

*Source: [conformance.ts:154](../../../../packages/vibestack/src/conformance.ts#L154)*

### `prepareEvent(sent)`

*Takes `sent` (`Sent<E>`); returns `PreparedEvent<E>`.*

Sets `{ by, ...raw }` to `sent`, then returns `{ sent, raw: raw as E, by, type: eventTypeOf(sent), key: canonical(sent, "scalar") }`.

*Source: [conformance.ts:164–167](../../../../packages/vibestack/src/conformance.ts#L164-L167)*

### `isOutputEnvelope(oracle, value)`

*Takes `oracle` (`Oracle<S, E>`) and `value`; returns `boolean`.*

Returns `false` if `value` is missing or false or `value` is not an object or `Array.isArray(value)`, sets `record` to `value`, calls `Object.keys(record)` (as `keys`), and returns `keys.length === 2 && Object.hasOwn(record, "state") && Object.hasOwn(record, "out") && Ar…`.

*Source: [conformance.ts:169–175](../../../../packages/vibestack/src/conformance.ts#L169-L175)*

### `applyPrepared(oracle, before, item, outputFlag)`

*Takes `oracle` (`Oracle<S, E>`), `before` (`S`), `item` (`PreparedEvent<E>`), and `outputFlag` (`{ value: boolean | undefined }`); returns `ModelStep<S, E>`.*

- Calls `oracle.step(before, item.raw, item.by)` (as `result`).
- If `outputFlag.value` is missing, updates `outputFlag.value = isOutputEnvelope(oracle, result)`.
- Sets `emits` to `outputFlag.value`.
- Sets `after` to `(result as { state: S; out: unknown }).state` when `emits`, otherwise `result as S`.
- Sets `out` to `(result as { state: S; out: unknown }).out` when `emits`, otherwise `undefined`.
- Returns `{ before, event: item.sent, allowed: true, after, ...(out !== undefined ? { out } : {}) }`.

*Source: [conformance.ts:177–189](../../../../packages/vibestack/src/conformance.ts#L177-L189)*

### `stepPrepared(oracle, before, item, outputFlag)`

*Takes `oracle` (`Oracle<S, E>`), `before` (`S`), `item` (`PreparedEvent<E>`), and `outputFlag` (`{ value: boolean | undefined }`); returns `ModelStep<S, E>`.*

Returns `{ before, event: item.sent, allowed: false, after: before }` if `!oracle.enabled(before, item.raw, item.by)`, then returns the result of `applyPrepared(oracle, before, item, outputFlag)`.

*Source: [conformance.ts:191–199](../../../../packages/vibestack/src/conformance.ts#L191-L199)*

### `orderEventsDiverse(events)`

*Takes `events` (`readonly Sent<E>[]`); returns `PreparedEvent<E>[]`.*

- Sets `unique` to `new Map<string, PreparedEvent<E>>()`.
- **For each `event` in `events`:**
  - Calls `prepareEvent(event)` (as `prepared`).
  - If `unique` does not contain `prepared.key`, saves `prepared.key` in `unique`.
- Calls `[...unique.entries()].sort(([a], [b]) => compareText(a, b)).map(([, item]) => item)` (as `sorted`).
- Sets `buckets` to `new Map<string, PreparedEvent<E>[]>()`.
- **For each `item` in `sorted`:**
  - Sets `byKey` to `""` when `item.by` is missing, otherwise `canonical(item.by, "scalar")`.
  - Sets `key` to ``${item.type}\0${byKey}``.
  - Calls `buckets.get(key)` (as `list`).
  - **If** `list`:
    - Appends `item` to `list`.
  - **Otherwise:**
    - Saves `key` in `buckets`.
- Sets `ordered` to `[]`.
- Sets `groups` to `[...buckets.values()]`.
- **For let round = 0; ordered.length < sorted.length; round++:**
  - **For each `group` in `groups`:**
    - If `round` is below `group.length`, appends `group[round]!` to `ordered`.
- Returns `ordered`.

*Source: [conformance.ts:201–222](../../../../packages/vibestack/src/conformance.ts#L201-L222)*

### `describeSteps(steps)`

*Takes `steps` (`readonly ModelStep<S, E>[]`); returns `string`.*

Returns `"initial"` if `steps.length` is missing or false, then returns the result of `steps.map((step) => `${eventTypeOf(step.event)}${step.allowed ? "" : " (refused)"}`).jo…`.

*Source: [conformance.ts:224–227](../../../../packages/vibestack/src/conformance.ts#L224-L227)*

### `deduplicateSpines(spines)`

*Takes `spines` (`readonly { targetState: string; steps: readonly ModelStep<S…`); returns `{ targetState: string; steps: readonly ModelStep<S, E>[]; }[]`.*

- Sets `eventKeyCache` to `new WeakMap<object, string>()`.
- Sets `keyOf` to `(event: Sent<E>): string => { if (event !== null && typeof event === "object") { le…`.
- Calls `spines.map((spine) => { const keys = spine.steps.map((step) => keyOf(step.event)); retu…` (as `keyed`).
- Calls `keyed.sort((a, b) => b.keys.length - a.keys.length || compareText(a.joined, b.joined))`.
- Sets `prefixes` to `new Set<string>()`.
- Sets `kept` to `[]`.
- **For each `candidate` in `keyed`:**
  - If `prefixes` already contains `candidate.joined`, skips to the next iteration.
  - Appends `candidate` to `kept`.
  - Sets `prefix` to `undefined`.
  - **For each `key` in `candidate.keys`:**
    - Updates `prefix = prefix === undefined ? key : `${prefix}\0${key}``.
    - Calls `prefixes.add(prefix)`.
  - If `candidate.keys` is empty, calls `prefixes.add("")`.
- Returns the result of `kept.map((entry) => entry.spine).reverse()`.

*Source: [conformance.ts:229–257](../../../../packages/vibestack/src/conformance.ts#L229-L257)*

### `collectSimpleSpines(oracle, ordered, isEnabledAt, abstractKeyOf, initialAbstract, maxDepth, maxPaths, outputFlag)`

*Takes `oracle` (`Oracle<S, E>`), `ordered` (`readonly PreparedEvent<E>[]`), `isEnabledAt` (`(state: S, index: number) => boolean`), `abstractKeyOf` (`(state: S) => string`), `initialAbstract` (`string`), `maxDepth` (`number`), `maxPaths` (`number`), and `outputFlag` (`{ value: boolean | undefined }`); returns `{ spines: { targetState: string; steps: readonly ModelStep<S, E>[]; }[]; truncated: boolean; }`.*

- Sets `simpleSpines` to `[]`.
- Sets `truncated` to `false`.
- Sets `visit` to `(state: S, abstractKey: string, visited: Set<string>, steps: ModelStep<S, E>[]) => …`.
- Calls `visit(oracle.initial, initialAbstract, new Set([initialAbstract]), [])`.
- Returns `{ spines: deduplicateSpines(simpleSpines), truncated }`.

*Source: [conformance.ts:262–301](../../../../packages/vibestack/src/conformance.ts#L262-L301)*

### `attachInlineRefusals(initial, ordered, rawSpines, isEnabledAt, modeKeyOf, includeRefusals)`

*Takes `initial` (`S`), `ordered` (`readonly PreparedEvent<E>[]`), `rawSpines` (`readonly { targetState: string; steps: readonly ModelStep<S…`), `isEnabledAt` (`(state: S, index: number) => boolean`), `modeKeyOf` (`(state: S) => string`), and `includeRefusals` (`boolean`); returns `ModelPath<S, E>[]`.*

- Sets `emittedRefusedTypes` to `new Set<string>()`.
- Sets `emittedModeRefusals` to `new Set<string>()`.
- Sets `totalRefusals` to `0`.
- Sets `refusalsAt` to `(state: S): ModelStep<S, E>[] => { if (!includeRefusals || totalRefusals >= MAX_INL…`.
- Returns the result of `rawSpines.map((spine) => { const steps: ModelStep<S, E>[] = []; steps.push(...refusalsA…`.

*Source: [conformance.ts:303–356](../../../../packages/vibestack/src/conformance.ts#L303-L356)*

### `prioritizeSpines(spines, maxPaths, priorityTargets)`

*Takes `spines` (`readonly { targetState: string; steps: readonly ModelStep<S…`), `maxPaths` (`number`), and `priorityTargets` (`ReadonlySet<string>`); returns `{ targetState: string; steps: readonly ModelStep<S, E>[]; }[]`.*

- Sets `selected` to `[]`.
- Sets `chosen` to `new Set<number>()`.
- Sets `coveredTypes` to `new Set<string>()`.
- Sets `coveredTargets` to `new Set<string>()`.
- **For each `[index, spine]` in `spines.entries()`:**
  - Returns `selected` if `selected.length` is at least `maxPaths`.
  - Calls `spine.steps.some((step) => step.allowed && !coveredTypes.has(eventTypeOf(step.event)))` (as `addsType`).
  - If `addsType` is missing or false, skips to the next iteration.
  - Calls `chosen.add(index)`.
  - Appends `spine` to `selected`.
  - **For each `step` in `spine.steps`:**
    - If `step.allowed`, calls `coveredTypes.add(eventTypeOf(step.event))`.
  - Calls `coveredTargets.add(spine.targetState)`.
- **For each `[index, spine]` in `spines.entries()`:**
  - Returns `selected` if `selected.length` is at least `maxPaths`.
  - If `chosen` already contains `index` or `priorityTargets` does not contain `spine.targetState` or `coveredTargets` already contains `spine.targetState`, skips to the next iteration.
  - Calls `chosen.add(index)`.
  - Appends `spine` to `selected`.
  - Calls `coveredTargets.add(spine.targetState)`.
- **For each `[index, spine]` in `spines.entries()`:**
  - If `selected.length` is at least `maxPaths`, exits the loop.
  - If `chosen` already contains `index`, skips to the next iteration.
  - Appends `spine` to `selected`.
- Returns `selected`.

*Source: [conformance.ts:358–390](../../../../packages/vibestack/src/conformance.ts#L358-L390)*

### `createPlanStateCache(oracle, ordered, options)`

*Takes `oracle` (`Oracle<S, E>`), `ordered` (`readonly PreparedEvent<E>[]`), and `options` (`PlanOptions<S, E>`); returns `{ maskFor: (state: S) => Uint8Array; isEnabledAt: (state: S, index: number, mask?: Uint8Array<ArrayBufferLike>) => boolean; modeKeyOf: (state: S) => string; abstractKeyOf: (state:…`.*

- Calls `Math.min(48, ordered.length)` (as `probeCount`).
- Calls `Object.entries(options.predicates ?? {}).sort(([a], [b]) => compareText(a, b))` (as `predicateEntries`).
- Sets `indicesByType` to `new Map<string, number[]>()`.
- **For each `[idx, { type }]` in `ordered.entries()`:**
  - Calls `indicesByType.get(type)` (as `list`).
  - **If** `list`:
    - Appends `idx` to `list`.
  - **Otherwise:**
    - Saves `type` in `indicesByType`.
- Calls `[...indicesByType.keys()].sort(compareText).map((name) => indicesByType.get(name)!)` (as `typeIndexGroups`).
- Sets `objMasks` to `new WeakMap<object, Uint8Array>()`.
- Sets `primMasks` to `new Map<unknown, Uint8Array>()`.
- Sets `maskFor` to `(state: S): Uint8Array => { if (state !== null && typeof state === "object") { let …`.
- Sets `isEnabledAt` to `(state: S, index: number, mask = maskFor(state)): boolean => { const cached = mask[…`.
- Sets `objModeKey` to `new WeakMap<object, string>()`.
- Sets `primModeKey` to `new Map<unknown, string>()`.
- Sets `modeKeyOf` to `(state: S): string => { const isObj = state !== null && typeof state === "object"; …`.
- Sets `objAbstractKey` to `new WeakMap<object, string>()`.
- Sets `primAbstractKey` to `new Map<unknown, string>()`.
- Sets `abstractKeyOf` to `(state: S): string => { const isObj = state !== null && typeof state === "object"; …`.
- Returns `{ maskFor, isEnabledAt, modeKeyOf, abstractKeyOf }`.

*Source: [conformance.ts:392–469](../../../../packages/vibestack/src/conformance.ts#L392-L469)*

### `planModel(oracle, events, shape?, options?)`

*Takes `oracle` (`Oracle<S, E>`), `events` (`readonly Sent<E>[]`), optional `shape` (`ComparisonShape`), and optional `options` (`PlanOptions<S, E>`); returns `ModelPlan<S, E>`.*

- Sets `strategy` to `options.strategy ?? "transitions"`.
- Sets `includeRefusals` to `options.includeRefusals ?? strategy === "transitions"`.
- Sets `maxStates` to `options.maxStates ?? 256`.
- Sets `maxDepth` to `options.maxDepth ?? 12`.
- Sets `maxPaths` to `options.maxPaths ?? 64`.
- **For each `[name, count]` in `Object.entries({ maxStates, maxDepth, maxPaths })`:**
  - Throws `Error` if `!Number.isSafeInteger(count)` or `count` is below `0`.
- Calls `orderEventsDiverse(events)` (as `ordered`).
- Calls `[...new Set([...(options.transitions ?? []), ...ordered.map((item) => item.type)])].sor…` (as `allTransitions`).
- Returns `{ strategy, paths: [], prefixForTransition: new Map(), coverage: { states: 1, paths: 0, t…` if `ordered.length` is missing or false or `maxStates` is `0` or `maxPaths` is `0`.
- Sets `outputFlag` to `{ value: options.hasOutput }`.
- Calls `createPlanStateCache(oracle, ordered, options)` (as `{ maskFor, isEnabledAt, modeKeyOf, abst…`).
- Reads `interface Node { concreteKey: string; abstractKey: string; state: S; steps: ModelStep<S…`.
- Calls `abstractKeyOf(oracle.initial)` (as `initialAbstract`).
- Sets `nodes` to `[{ concreteKey: canonical(oracle.initial, shape), abstractKey: initialAbstract, sta…`.
- Sets `nodeByPath` to `new Map<string, number>([["", 0]])`.
- Sets `seenConcrete` to `new Set<string>(nodes.map((node) => node.concreteKey))`.
- Sets `abstractCount` to `new Map<string, number>([[initialAbstract, 1]])`.
- Sets `abstractFirst` to `new Map<string, number>([[initialAbstract, 0]])`.
- Sets `acceptedByType` to `new Map<string, { nodeIndex: number; step: ModelStep<S, E> }>()`.
- Sets `refusedByType` to `new Map<string, { nodeIndex: number; step: ModelStep<S, E> }>()`.
- Sets `truncated` to `false`.
- Sets `inspectRefusals` to `(nodeIndex: number) => { const node = nodes[nodeIndex]!; const mask = maskFor(node.…`.
- **For let i = 0; i < nodes.length; i++:**
  - Sets `node` to `nodes[i]`.
  - Calls `maskFor(node.state)` (as `mask`).
  - Sets `expanded` to `new Set<string>()`.
  - **For each `[idx, item]` in `ordered.entries()`:**
    - **If** `!isEnabledAt(node.state, idx, mask)`:
      - If `refusedByType` does not contain `item.type`, saves `item.type` in `refusedByType`.
      - Skips to the next iteration.
    - Calls `applyPrepared(oracle, node.state, item, outputFlag)` (as `stepped`).
    - If `acceptedByType` does not contain `item.type`, saves `item.type` in `acceptedByType`.
    - If `node.steps.length` is at least `maxDepth`, skips to the next iteration.
    - Calls `canonical(stepped.after, shape)` (as `nextConcrete`).
    - If `seenConcrete` already contains `nextConcrete`, skips to the next iteration.
    - Calls `abstractKeyOf(stepped.after)` (as `nextAbstract`).
    - Sets `edgeKey` to ``${item.type}\0${nextAbstract}``.
    - If `expanded` already contains `edgeKey`, skips to the next iteration.
    - Calls `expanded.add(edgeKey)`.
    - Sets `count` to `abstractCount.get(nextAbstract) ?? 0`.
    - If `count` is at least `MAX_CONCRETE_PER_ABSTRACT`, skips to the next iteration.
    - **If** `nodes.length` is at least `maxStates`:
      - Updates `truncated = true`.
      - Skips to the next iteration.
    - Calls `seenConcrete.add(nextConcrete)`.
    - Saves `nextAbstract` in `abstractCount`.
    - Sets `nextIndex` to `nodes.length`.
    - Sets `pathKey` to ``${node.pathKey}\0${item.key}`` when `node.pathKey`, otherwise `item.key`.
    - Appends `{ concreteKey: nextConcrete, abstractKey: nextAbstract, sta…` to `nodes`.
    - If `nodeByPath` does not contain `pathKey`, saves `pathKey` in `nodeByPath`.
    - If `abstractFirst` does not contain `nextAbstract`, saves `nextAbstract` in `abstractFirst`.
- **For each `seedTrace` in `options.seedTraces ?? []`:**
  - Sets `state` to `oracle.initial`.
  - Sets `prefix` to `[]`.
  - Sets `prefixKey` to `""`.
  - **For each `sent` in `seedTrace`:**
    - Calls `prepareEvent(sent)` (as `item`).
    - Calls `stepPrepared(oracle, state, item, outputFlag)` (as `stepped`).
    - If `stepped.allowed` is missing or false, exits the loop.
    - Calls `acceptedByType.get(item.type)` (as `existingAccepted`).
    - **If** `existingAccepted` is missing or false or `prefix.length < nodes[existingAccepted.nodeIndex]!.steps.length`:
      - Calls `nodeByPath.get(prefixKey)` (as `hostIndex`).
      - **If** `hostIndex` is missing:
        - Updates `hostIndex = nodes.length`.
        - Appends `{ concreteKey: canonical(state, shape), abstractKey: abstra…` to `nodes`.
        - Saves `prefixKey` in `nodeByPath`.
      - Saves `item.type` in `acceptedByType`.
    - Appends `stepped` to `prefix`.
    - Updates `prefixKey = prefixKey ? `${prefixKey}\0${item.key}` : item.key`.
    - Updates `state = stepped.after`.
    - Calls `abstractKeyOf(state)` (as `nextAbstract`).
    - **If** `abstractFirst` does not contain `nextAbstract`:
      - Sets `idx` to `nodes.length`.
      - Appends `{ concreteKey: canonical(state, shape), abstractKey: nextAb…` to `nodes`.
      - If `nodeByPath` does not contain `prefixKey`, saves `prefixKey` in `nodeByPath`.
      - Saves `nextAbstract` in `abstractFirst`.
      - Calls `inspectRefusals(idx)`.
- Sets `rawSpines` to `undefined`.
- **If** `strategy` is "simple":
  - Calls `collectSimpleSpines(oracle, ordered, isEnabledAt, abstractKeyOf, initialAbstract, maxDe…` (as `simple`).
  - Updates `rawSpines = simple.spines`.
  - Updates `truncated ||= simple.truncated`.
- **Otherwise:**
  - Sets `candidates` to `[]`.
  - **For each `nodeIndex` in `abstractFirst.values()`:**
    - Sets `node` to `nodes[nodeIndex]`.
    - If `node.steps` is non-empty, appends `{ targetState: node.abstractKey, steps: node.steps }` to `candidates`.
  - **If** `strategy` is "transitions":
    - **For each `{ nodeIndex, step }` in `acceptedByType.values()`:**
      - Sets `host` to `nodes[nodeIndex]`.
      - Appends `{ targetState: abstractKeyOf(step.after), steps: [...host.s…` to `candidates`.
    - **For each `{ nodeIndex }` in `refusedByType.values()`:**
      - Sets `host` to `nodes[nodeIndex]`.
      - If `host.steps` is non-empty, appends `{ targetState: host.abstractKey, steps: host.steps }` to `candidates`.
  - Updates `rawSpines = deduplicateSpines(candidates)`.
  - If `rawSpines.length` is missing or false and `includeRefusals` and `refusedByType.size` exceeds `0`, updates `rawSpines = [{ targetState: initialAbstract, steps: [] }]`.
- **If** `rawSpines.length` exceeds `maxPaths`:
  - Sets `refusalTargets` to `new Set([...refusedByType.values()].map(({ nodeIndex }) => nodes[nodeIndex]!.abstra…`.
  - Updates `rawSpines = strategy === "transitions" ? prioritizeSpines(rawSpines, ma…`.
  - Updates `truncated = true`.
- Calls `attachInlineRefusals(oracle.initial, ordered, rawSpines, isEnabledAt, modeKeyOf, includ…` (as `paths`).
- Sets `prefixForTransition` to `new Map<string, { readonly prefix: readonly Sent<E>[]; readonly event: Sent<E> }>()`.
- **For each `[type, { nodeIndex, step }]` in `acceptedByType`:**
  - Saves `type` in `prefixForTransition`.
- Calls `[...new Set(paths.flatMap((p) => p.steps.filter((s) => s.allowed).map((s) => eventTypeO…` (as `accepted`).
- Calls `[...new Set(paths.flatMap((p) => p.steps.filter((s) => !s.allowed).map((s) => eventType…` (as `refused`).
- Calls `allTransitions.filter((t) => !accepted.includes(t))` (as `uncovered`).
- Returns `{ strategy, paths, prefixForTransition, coverage: { states: abstractFirst.size, paths: pa…`.

*Source: [conformance.ts:471–675](../../../../packages/vibestack/src/conformance.ts#L471-L675)*

### `validateSent(oracle, found, sent)`

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), and `sent` (`Sent<E>`); returns `string | { event: E; by: unknown; }`.*

- Sets `{ by, ...raw }` to `sent`.
- Calls `oracle.parseEvent(raw)` (as `event`).
- Returns ``${show(raw)} is not an event of the spec`` if `event` is missing.
- Returns `found.sender ? "the event needs a valid sender" : "the spec's events have no sender"` if `found.sender ? by` is `undefined` or `oracle.parseSender` is missing or false or `oracle.parseSender(by) === undefined : by !== undefined`.
- Returns `{ event, by }`.

*Source: [conformance.ts:684–691](../../../../packages/vibestack/src/conformance.ts#L684-L691)*

### `check(oracle, found, driver, options?)`

Run the journeys, deterministic model-based paths, probes of a driver that can `receive`, then seeded random walks; throw a ConformanceError at the first disagreement, shrunk to the fewest events that show it, or an Error at the first probe that fails.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `driver` (`Driver<E, V>`), and optional `options` (`Options<S, V, E>`); asynchronously returns `Promise<{ plans: number; journeys: number; probes: number; walks: number; observed: number; outcomes: Outcome[]; coverage: TransitionCoverage; effects: string; receipts: number | …`.*

- Calls `runner(oracle, found, driver, options)` — What `check` and `replay` share: running a trace through the driver beside the oracle, and shrinking one that disagrees. (as `{ differ, run, fail, seen, outcomes, ac…`).
- Sets `firstKey` to `keys[0]`.
- Sets `ranTraces` to `new Set<string>()`.
- Sets `validatedCache` to `new Map<Sent<E>, { event: E; by: unknown } | string>()`.
- Sets `validatedOf` to `(sent: Sent<E>) => { let cached = validatedCache.get(sent); if (cached === undefine…`.
- **For each `j` in `found.journeys`:**
  - Calls `j.events.map((e) => [firstKey, e])` (as `trace`).
  - Calls `ranTraces.add(canonical(j.events, "scalar"))`.
  - Awaits `differ(trace)` (as `why`).
  - If `why`, awaits `fail(`journey "${j.story}" / "${j.rule}"`, trace, why)`.
- Sets `plan` to `undefined` when `options.paths` is `false`, otherwise `planModel(oracle, found.events, found.shape, …`.
- Calls `Boolean(found.outputShape && driver.observeOutput)` (as `checkOutputs`).
- Sets `executedPlans` to `0`.
- **For each `modelPath` in `plan?.paths ?? []`:**
  - Calls `canonical(modelPath.events, "scalar")` (as `key`).
  - If `ranTraces` already contains `key`, skips to the next iteration.
  - Calls `ranTraces.add(key)`.
  - Increments `executedPlans`.
  - Calls `modelPath.events.map((e) => [firstKey, e])` (as `trace`).
  - Calls `modelPath.steps.map((step) => { if (!step.allowed && checkOutputs && step.out === undef…` (as `precomputed`).
  - Awaits `differ(trace, precomputed)` (as `why`).
  - If `why`, awaits `fail(`model path "${modelPath.description}"`, trace, why)`.
- Sets `probes` to `driver.receive ? await probe(oracle, found, driver, firstKey, run, options.view, pl…`.
- Calls `found.events.map((sent) => { const { by, ...event } = sent as Sent<E> & Record<string, …` (as `preparedWalkEvents`).
- Reads `type WalkItem = (typeof preparedWalkEvents)[number];`.
- Sets `objAllowed` to `new WeakMap<object, { list: WalkItem[]; set: Set<WalkItem> }>()`.
- Sets `primAllowed` to `new Map<unknown, { list: WalkItem[]; set: Set<WalkItem> }>()`.
- Sets `allowedForState` to `(state: S) => { const isObj = state !== null && typeof state === "object"; let entr…`.
- Calls `rng(seed)` — A small seeded generator, so that a walk repeats exactly. (as `random`).
- **For let w = 0; w < walks; w++:**
  - Sets `model` to `new Map<string, S>()`.
  - Sets `trace` to `[]`.
  - Sets `precomputed` to `[]`.
  - **For let i = 0; i < steps; i++:**
    - Sets `key` to `keys[Math.floor(random() * keys.length)]`.
    - Sets `state` to `model.get(key) ?? oracle.initial`.
    - Calls `allowedForState(state)` (as `{ list: allowedList, set: allowedSet }`).
    - Sets `fromAllowed` to `allowedList.length > 0 && random() < 0.75`.
    - Sets `pool` to `allowedList` when `fromAllowed`, otherwise `preparedWalkEvents`.
    - Sets `picked` to `pool[Math.floor(random() * pool.length)]`.
    - Appends `[key, picked.sent]` to `trace`.
    - Throws `Error` (`picked.parsed`) if `picked.parsed` is a string.
    - Sets `allowed` to `fromAllowed || allowedSet.has(picked)`.
    - Calls `oracle.step(state, picked.parsed.event, picked.parsed.by)` (as `result`).
    - Sets `{ state: after, out }` to `result as { state: S; out: unknown }` when `found.outputShape`, otherwise `{ state: result as S, ou…`.
    - Saves `key` in `model`.
    - Appends `{ event: picked.parsed.event, allowed, after, out }` to `precomputed`.
  - Awaits `differ(trace, precomputed)` (as `why`).
  - If `why`, awaits `fail(`walk ${w + 1} of seed ${seed}`, trace, why)`.
- Calls `[...new Set([...(found.transitions ?? []), ...found.events.map(eventTypeOf)])].sort(com…` (as `knownTransitions`).
- Calls `[...acceptedTransitions].sort(compareText)` (as `accepted`).
- Calls `[...refusedTransitions].sort(compareText)` (as `refused`).
- Sets `coverage` to `{ total: knownTransitions.length, accepted, refused, uncovered: knownTransitions.fi…`.
- Returns `{ plans: executedPlans, journeys: found.journeys.length, probes, walks, observed: seen.si…`.

*Source: [conformance.ts:698–802](../../../../packages/vibestack/src/conformance.ts#L698-L802)*

### `replay(oracle, found, driver, trace, options?, from?)`

Run exactly `trace`, saved as `from`, through the application; throw a ConformanceError if it still disagrees, and an Error if it holds an event the spec no longer has, which only a person can bring up to date or delete.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `driver` (`Driver<E, V>`), `trace` (`Trace<E>`), optional `options` (`Options<S, V, E>`), and optional `from` (`string`).*

Finds the matching item in `trace` (([, { by, ...event }]) => oracle.parseEvent(event) === unde…) (as `gone`), throws `Error` if `gone`, awaits `runner(oracle, found, driver, options).differ(trace)` (as `why`), and throws `ConformanceError` if `why`.

*Source: [conformance.ts:808–813](../../../../packages/vibestack/src/conformance.ts#L808-L813)*

### `probe(oracle, found, driver, key, run, view, prefixForTransition, filesOf, filed)`

Each kind of event, after the shortest journey prefix that allows it: malformed, it must be refused and change nothing; with an extra field and fields that change on a second read, it must do what the clean event does, as the application copies what it decodes (SPEC.md, "Using the generated code"). Returns how many were sent.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `driver` (`Driver<E, V>`), `key` (`string`), `run` (`(trace: Trace<E>) => Promise<Map<string, S> | string>`), `view` (`((state: S) => V) | undefined`), `prefixForTransition` (`ReadonlyMap<string, { readonly prefix: readonly Sent<E>[]; …`), `filesOf` (`(step: string) => readonly string[] | undefined`), and `filed` (`{ count: number }`); asynchronously returns `Promise<number>`.*

- Sets `prefixes` to `[[], ...found.journeys.flatMap((j) => j.events.map((_, i) => j.events.slice(0, i + …`.
- Sets `after` to `(prefix: Sent<E>[]) => prefix.reduce<S>((s, { by, ...e }) => { const t = transition…`.
- Sets `sent` to `0`.
- Sets `typeOf` to `(e: unknown) => (e as { type: string }).type`.
- **For each `type` in `new Set(found.events.map(typeOf))`:**
  - Calls `prefixForTransition?.get(type)` (as `planned`).
  - Calls `found.events.filter((e) => typeOf(e) === type)` (as `samples`).
  - Sets `[prefix, sample]` to `[[...planned.prefix], planned.event] as const` when `planned`, otherwise `prefixes.flatMap((p) => s…`.
  - Sets `{ by, ...event }` to `sample`.
  - Awaits `run(prefix.map((e) => [key, e]))` (as `model`).
  - Throws `Error` if `model` is a string.
  - Calls `model.get(key)` (as `state`).
  - Calls `Object.keys(event).filter((f) => f !== "type")` (as `fields`).
  - Sets `malformed` to `[{ ...event, type: `${type}?` }, ...fields.flatMap((f) => [{ ...event, [f]: 1.5 }, …`.
  - Sets `read` to `new Set<string>()`.
  - Calls `Object.defineProperties({ ...event, unexpected: "ignored" }, Object.fromEntries(fields.…` (as `sly`).
  - **For each `raw` in `[...malformed.filter((raw) => oracle.parseEvent(raw) === un…`:**
    - Sets `at` to ``conformance to ${found.source}: probe ${raw === sly ? `${show(event)} with an extr…`.
    - Sets `expected` to `transition(oracle, found, state, event, by)` when `raw` is `sly`, otherwise `{ event: event as E, al…`.
    - Throws `Error` (``${at}: ${expected}``) if `expected` is a string.
    - Sets `did` to `undefined`.
    - Tries to updates `did = await driver.receive!(key, raw, by)`; if that fails, throws `Error`.
    - Increments `sent`.
    - Throws `Error` if `did` is not `(expected.allowed ? "accepted" : "refused")`.
    - **If** `driver.observeReceipts`:
      - Awaits `driver.observeReceipts(key)` (as `receipts`).
      - Calls `receiptProblem(oracle, found, expected.event, expected.allowed, receipts, filesOf(type))` — What is wrong with the receipts the application filed for `event`, which the spec `allowed` or refused: each is a debt, or of this machine and for `event` where the spec accepted it; and, where `files` names the effects an accepted event of its transition files, exactly those, once each. (as `problem`).
      - Throws `Error` (``${at}: ${problem}``) if `problem`.
      - Updates `filed.count += (receipts as unknown[]).length`.
    - Calls `compareObservation(oracle, found, expected.after, await driver.observe(key), view)` — Compare what the real application exposed, keeping sets independent of their iteration order. (as `problem`).
    - Throws `Error` (``${at}: ${key} ${problem}``) if `problem`.
    - Updates `state = expected.after`.
- Returns `sent`.

*Source: [conformance.ts:820–863](../../../../packages/vibestack/src/conformance.ts#L820-L863)*

### `changed(x)`

A value that is not `x`, as a field read a second time gives it.

*Takes `x`; returns `string | number | boolean | undefined`.*

Returns `typeof x === "number" ? x + 1_000_000 : typeof x === "string" ? `${x}?` : typeof x === "b…`.

*Source: [conformance.ts:866](../../../../packages/vibestack/src/conformance.ts#L866)*

### `lines(trace)`

*Takes `trace` (`Trace<E>`); returns `string`.*

Returns the result of `trace.map(([k, e]) => ` ${k} ${show(e)}`).join("\n")`.

*Source: [conformance.ts:868](../../../../packages/vibestack/src/conformance.ts#L868)*

### `runner(oracle, found, driver, options)`

What `check` and `replay` share: running a trace through the driver beside the oracle, and shrinking one that disagrees.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `driver` (`Driver<E, V>`), and `options` (`Options<S, V, E>`); returns `{ differ: (trace: Trace<E>, precomputed?: readonly (PrecomputedStep<S, E> | undefined)[]) => Promise<string | undefined>; run: (trace: Trace<E>, precomputed?: readonly (Precompute…`.*

- Sets `{ view, keys = ["a", "b"], walks = 1, s…` to `options`.
- Throws `Error` if `found.events.length` is missing or false.
- Throws `Error` if `keys.length` is missing or false or `keys.some((key) => typeof key !== "string" || !key)` or `new Set(keys).size` is not `keys.length`.
- **For each `[name, count]` in `Object.entries({ walks, steps, seed })`:**
  - Throws `Error` if `!Number.isSafeInteger(count)` or `count` is below `0`.
- Sets `wanted` to `options.receipts`.
- Throws `Error` if `wanted` and `driver.observeReceipts` is missing or false.
- **For each `[step, effects]` in `Object.entries(wanted ?? {})`:**
  - Throws `Error` if `found.transitions` and `!found.transitions.includes(step)`.
  - Throws `Error` if `effects` is present and `!Array.isArray(effects)` or `effects.some((effect) => typeof effect !== "string")`.
- Sets `filesOf` to `wanted[step]` when `(step: string) => wanted` and `Object.hasOwn(wanted, step)`, otherwise `undefined`.
- Sets `seen` to `new Set<string>()`.
- Sets `filed` to `{ count: 0 }`.
- Sets `outcomes` to `new Set<Outcome>()`.
- Sets `acceptedTransitions` to `new Set<string>()`.
- Sets `refusedTransitions` to `new Set<string>()`.
- Sets `run` to `async (trace: Trace<E>, precomputed?: readonly (PrecomputedStep<S, E> | undefined)[…`.
- Sets `differ` to `async (trace: Trace<E>, precomputed?: readonly (PrecomputedStep<S, E> | undefined)[…`.
- Sets `fail` to `async (what: string, trace: Trace<E>, initialWhy?: string) => { let why = initialWh…`.
- Returns `{ differ, run, fail, seen, outcomes, acceptedTransitions, refusedTransitions, filed, file…`.

*Source: [conformance.ts:871–959](../../../../packages/vibestack/src/conformance.ts#L871-L959)*

### `serializeCanonical(raw, shape, seen?)`

*Takes `raw`, `shape` (`ComparisonShape`), and optional `seen` (`Set<object>`); returns `string | undefined`.*

- Sets `value` to `raw`.
- If `value` is not null and `value` is an object and `value.toJSON` is a function, updates `value = value.toJSON()`.
- Returns `"null"` if `value` is null.
- Sets `t` to `typeof value`.
- If `t` is "string", returns the result of `JSON.stringify(value)`.
- Returns `Number.isFinite(value) ? String(value) : "null"` if `t` is "number".
- Returns `value ? "true" : "false"` if `t` is "boolean".
- Returns `undefined` if `t` is "undefined" or `t` is "function" or `t` is "symbol".
- If `t` is "bigint", returns the result of `JSON.stringify(value.toString())`.
- Throws `TypeError` ("Cannot canonically serialize a circular structure") if `seen` already contains `value as object`.
- Calls `seen.add(value as object)`.
- **Runs with guaranteed cleanup:**
  - **If** `value instanceof Map`:
    - Sets `mapShape` to `shape.map` when `shape` is not "scalar" and `"map" in shape`, otherwise `"scalar"`.
    - Sets `entries` to `[]`.
    - **For each `[k, v]` in `value.entries()`:**
      - Sets `ks` to `serializeCanonical(k, "scalar", seen) ?? "null"`.
      - Sets `vs` to `serializeCanonical(v, mapShape, seen) ?? "null"`.
      - Appends ``[${ks},${vs}]`` to `entries`.
    - If `entries.length` exceeds `1`, calls `entries.sort(compareText)`.
    - Returns ``Map:[${entries.join(",")}]``.
  - **If** `value instanceof Set`:
    - Sets `setElement` to `shape.set` when `shape` is not "scalar" and `"set" in shape`, otherwise `"scalar"`.
    - Sets `items` to `[]`.
    - **For each `entry` in `value.values()`:**
      - Appends `serializeCanonical(entry, setElement, seen) ?? "null"` to `items`.
    - If `items.length` exceeds `1`, calls `items.sort(compareText)`.
    - Returns ``Set:[${items.join(",")}]``.
  - Sets `current` to `shape !== "scalar" && "variants" in shape ? (typeof value.tag === "string" && Objec…`.
  - **If** `Array.isArray(value)`:
    - Sets `setElement` to `current.set` when `current` is not "scalar" and `"set" in current`, otherwise `undefined`.
    - Sets `element` to `setElement ?? (current !== "scalar" && "list" in current ? current.list : "scalar")`.
    - Sets `len` to `value.length`.
    - Returns `"[]"` if `len` is `0`.
    - Sets `items` to `new Array<string>(len)`.
    - **For let i = 0; i < len; i++:**
      - Updates `items[i] = serializeCanonical(value[i], element, seen) ?? "null"`.
    - If `setElement` is present and `len` exceeds `1`, calls `items.sort(compareText)`.
    - Returns ``[${items.join(",")}]``.
  - Calls `Object.keys(value)` (as `keys`).
  - Returns `"{}"` if `keys` is empty.
  - If `keys.length` exceeds `1`, calls `keys.sort()`.
  - Sets `fields` to `current.fields` when `current` is not "scalar" and `"fields" in current`, otherwise `undefined`.
  - Sets `mapShape` to `current.map` when `fields` is missing and `current` is not "scalar" and `"map" in current`, otherwise `un…`.
  - Sets `out` to `"{"`.
  - Sets `first` to `true`.
  - **For each `key` in `keys`:**
    - Sets `childShape` to `(Object.hasOwn(fields, key) ? fields[key] ?? "scalar" : "scalar")` when `fields`, otherwise `(mapSh…`.
    - Calls `serializeCanonical(value[key], childShape, seen)` (as `serialized`).
    - If `serialized` is missing, skips to the next iteration.
    - **If** `first` is missing or false:
      - Updates `out += ","`.
    - **Otherwise:**
      - Updates `first = false`.
    - Updates `out += `${JSON.stringify(key)}:${serialized}``.
  - Returns ``${out}}``.
  **Always afterwards:** removes `value as object` from `seen`.

*Source: [conformance.ts:963–1032](../../../../packages/vibestack/src/conformance.ts#L963-L1032)*

### `canonical(value, shape)`

*Takes `value` and `shape` (`ComparisonShape`); returns `string`.*

Calls `serializeCanonical(value, shape)` (as `result`), throws `Error` (`"an observation must be a JSON value"`) if `result` is missing, and returns `result`.

*Source: [conformance.ts:1034–1038](../../../../packages/vibestack/src/conformance.ts#L1034-L1038)*

### `show(x)`

*Takes `x`; returns `string`.*

Returns `JSON.stringify(x, (_k, v) => (typeof v === "bigint" ? v.toString() : v)) ?? String(x)`.

*Source: [conformance.ts:1040](../../../../packages/vibestack/src/conformance.ts#L1040)*

### `rng(seed)`

A small seeded generator, so that a walk repeats exactly.

*Takes `seed` (`number`); returns `() => number`.*

Sets `s` to `seed >>> 0 || 1`, then returns `() => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32)`.

*Source: [conformance.ts:1043–1046](../../../../packages/vibestack/src/conformance.ts#L1043-L1046)*

### `transition(oracle, found, before, raw, by)`

Validate an input once for both driver and recorded-trace conformance.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `before` (`S`), `raw`, and `by`; returns `string | { event: E; allowed: boolean; after: S; out?: unknown; }`.*

- Calls `oracle.parseEvent(raw)` (as `event`).
- Returns ``${show(raw)} is not an event of the spec`` if `event` is missing.
- Returns `found.sender ? "the event needs a valid sender" : "the spec's events have no sender"` if `found.sender ? by` is `undefined` or `oracle.parseSender` is missing or false or `oracle.parseSender(by) === undefined : by !== undefined`.
- Calls `oracle.step(before, event, by)` (as `result`).
- Sets `{ state: after, out }` to `result as { state: S; out: unknown }` when `found.outputShape`, otherwise `{ state: result as S, ou…`.
- Returns `{ event, allowed: oracle.enabled(before, event, by), after, out }`.

*Source: [conformance.ts:1052–1060](../../../../packages/vibestack/src/conformance.ts#L1052-L1060)*

### `receiptProblem(oracle, found, event, allowed, receipts, files?)`

What is wrong with the receipts the application filed for `event`, which the spec `allowed` or refused: each is a debt, or of this machine and for `event` where the spec accepted it; and, where `files` names the effects an accepted event of its transition files, exactly those, once each.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `event` (`E`), `allowed` (`boolean`), `receipts`, and optional `files` (`readonly string[]`); returns `string | undefined`.*

- Returns ``the application's receipts are ${show(receipts)}, not a list`` if `!Array.isArray(receipts)`.
- **For each `r` in `receipts as Filed[]`:**
  - Sets `debt` to `r?.step === null`.
  - Returns ``${show(r)} is not a receipt that fileReceipt or fileDebt made`` if `r` is missing or false or `r` is not an object or `r.spec` is not a string or `r.effect` is not a string or `!(debt ? r.event === null : typeof r.step === …`.
  - Returns ``the application filed a receipt of ${r.effect} for ${r.spec}, not for ${found.spec}`` if `r.spec` is not `found.spec`.
  - If `debt`, skips to the next iteration.
  - Returns ``the application filed a receipt of ${r.effect} for an event the spec refuses`` if `allowed` is missing or false.
  - Calls `oracle.parseEvent(r.event)` (as `parsed`).
  - Returns ``the application filed a receipt of ${r.effect} for ${show(r.event)}, not for the event t…` if `r.step` is not `eventTypeOf(event)` or `parsed` is missing or `canonical(parsed, "scalar")` is not `canonical(event, "scalar")`.
- Calls `(receipts as Filed[]).filter((r) => r.step !== null).map((r) => r.effect).sort(compareT…` (as `got`).
- Returns ``the application filed receipts of ${show(got)}, where each ${eventTypeOf(event)} the spe…` if `allowed` and `files` and `show(got)` is not `show([...files].sort(compareText))`.

*Source: [conformance.ts:1067–1083](../../../../packages/vibestack/src/conformance.ts#L1067-L1083)*

### `compareObservationWithCanonical(oracle, found, expected, raw, view?, knownWant?)`

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `expected` (`S`), `raw`, optional `view` (`(state: S) => V`), and optional `knownWant` (`string`); returns `{ problem?: string; have?: string; }`.*

- Sets `actual` to `raw` when `view`, otherwise `oracle.parseState(raw)`.
- Returns `{ problem: `reads back as ${show(raw)}, which is not a state the spec allows` }` if `actual` is missing.
- Sets `shape` to `"scalar"` when `view`, otherwise `found.shape`.
- Sets `want` to `knownWant ?? canonical(view ? view(expected) : expected, shape)`.
- Calls `canonical(actual, shape)` (as `have`).
- Returns `want === have ? { have } : { problem: `should be ${want}, but the application has ${have}…`.

*Source: [conformance.ts:1085–1092](../../../../packages/vibestack/src/conformance.ts#L1085-L1092)*

### `compareObservation(oracle, found, expected, raw, view?)`

Compare what the real application exposed, keeping sets independent of their iteration order.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `expected` (`S`), `raw`, and optional `view` (`(state: S) => V`); returns `string | undefined`.*

Returns `compareObservationWithCanonical(oracle, found, expected, raw, view).problem`.

*Source: [conformance.ts:1095–1097](../../../../packages/vibestack/src/conformance.ts#L1095-L1097)*

### `departure(oracle, found, lines)`

The first disagreement in a recorded trace. At least one real state must have been observed.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), and `lines` (`unknown[]`); returns `{ line: number; why: string; } | undefined`.*

- Sets `current` to `oracle.initial`.
- Sets `observed` to `0`.
- **For each `[i, raw]` in `lines.entries()`:**
  - Sets `fail` to `(why: string) => ({ line: i + 1, why })`.
  - If `raw` is missing or false or `raw` is not an object or `Array.isArray(raw)` or `Object.keys(raw).some((key) => !["event", "by", "state", "out", "receipts"].includ…`, returns the result of `fail(`${show(raw)} is not {event?, by?, state?, out?, receipts?}`)`.
  - Sets `line` to `raw`.
  - **If** `line.event` is missing:
    - If `line.by` is present or `Object.hasOwn(line, "out")` or `Object.hasOwn(line, "receipts")`, returns the result of `fail("a start line has no sender, emitted effects or receipts")`.
    - **If** `Object.hasOwn(line, "state")`:
      - Calls `oracle.parseState(line.state)` (as `state`).
      - If `state` is missing, returns the result of `fail(`the program starts from an invalid state ${show(line.state)}`)`.
      - Updates `current = state`.
      - Increments `observed`.
    - **Otherwise:**
      - Updates `current = oracle.initial`.
    - Skips to the next iteration.
  - Calls `transition(oracle, found, current, line.event, line.by)` — Validate an input once for both driver and recorded-trace conformance. (as `applied`).
  - If `applied` is a string, returns the result of `fail(applied)`.
  - Updates `current = applied.after`.
  - **If** `Object.hasOwn(line, "out")`:
    - If `found.outputShape` is missing or false, returns the result of `fail("this spec does not emit effects")`.
    - If `canonical(line.out, found.outputShape)` is not `canonical(applied.out, found.outputShape)`, returns the result of `fail("emitted effects differ from the spec")`.
  - Sets `filed` to `Object.hasOwn(line, "receipts") && receiptProblem(oracle, found, applied.event, app…`.
  - If `filed`, returns the result of `fail(filed)`.
  - **If** `Object.hasOwn(line, "state")`:
    - Increments `observed`.
    - Calls `compareObservation(oracle, found, current, line.state)` — Compare what the real application exposed, keeping sets independent of their iteration order. (as `problem`).
    - If `problem`, returns the result of `fail(problem)`.
- Returns `{ line: Math.max(1, lines.length), why: "the trace contains no observed state" }` if `observed` is missing or false.

*Source: [conformance.ts:1100–1134](../../../../packages/vibestack/src/conformance.ts#L1100-L1134)*
