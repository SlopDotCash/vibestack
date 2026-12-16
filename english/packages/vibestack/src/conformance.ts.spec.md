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

Returns whether `a < b ? -1 : a > b ? 1 : 0`.

*Source: [conformance.ts:153](../../../../packages/vibestack/src/conformance.ts#L153)*

### `eventTypeOf(sent)`

*Takes `sent`; returns `string`.*

Delegates to `String((sent as { type?: unknown })?.type ?? "")`.

*Source: [conformance.ts:154](../../../../packages/vibestack/src/conformance.ts#L154)*

### `prepareEvent(sent)`

*Takes `sent` (`Sent<E>`); returns `PreparedEvent<E>`.*

Sets `{ by, ...raw }` to the sent, then returns `{ sent, raw: raw as E, by, type: eventTypeOf(sent), key: canonical(sent, "scalar") }`.

*Source: [conformance.ts:164–167](../../../../packages/vibestack/src/conformance.ts#L164-L167)*

### `isOutputEnvelope(oracle, value)`

*Takes `oracle` (`Oracle<S, E>`) and `value`; returns `boolean`.*

Returns false if the value is missing or the value is not an object or `Array.isArray(value)`, sets the record to the value, calls `Object.keys(record)`, and returns whether the keys' length is 2 and `Object.hasOwn(record, "state")` and `Object.hasOwn(record, "out")` and `Ar…`.

*Source: [conformance.ts:169–175](../../../../packages/vibestack/src/conformance.ts#L169-L175)*

### `applyPrepared(oracle, before, item, outputFlag)`

*Takes `oracle` (`Oracle<S, E>`), `before` (`S`), `item` (`PreparedEvent<E>`), and `outputFlag` (`{ value: boolean | undefined }`); returns `ModelStep<S, E>`.*

- Calls `oracle.step(before, item.raw, item.by)`.
- If the output flag's value is missing, updates `outputFlag.value = isOutputEnvelope(oracle, result)`.
- Sets the emits to the output flag's value.
- Sets the after to `(result as { state: S; out: unknown }).state` when the emits exists, otherwise `result as S`.
- Sets the out to `(result as { state: S; out: unknown }).out` when the emits exists, otherwise nothing (`undefined`).
- Returns whether `{ before, event: item.sent, allowed: true, after, ...(out` is not `undefined ? { out } : {}) }`.

*Source: [conformance.ts:177–189](../../../../packages/vibestack/src/conformance.ts#L177-L189)*

### `stepPrepared(oracle, before, item, outputFlag)`

*Takes `oracle` (`Oracle<S, E>`), `before` (`S`), `item` (`PreparedEvent<E>`), and `outputFlag` (`{ value: boolean | undefined }`); returns `ModelStep<S, E>`.*

Returns `{ before, event: item.sent, allowed: false, after: before }` if `!oracle.enabled(before, item.raw, item.by)`, then delegates to `applyPrepared(oracle, before, item, outputFlag)`.

*Source: [conformance.ts:191–199](../../../../packages/vibestack/src/conformance.ts#L191-L199)*

### `orderEventsDiverse(events)`

*Takes `events` (`readonly Sent<E>[]`); returns `PreparedEvent<E>[]`.*

- Sets the unique to whether `new Map<string, PreparedEvent<E>>()`.
- Walks through each event in the events:
  - Calls `prepareEvent(event)`.
  - If the unique does not contain the prepared's key, saves the prepared's key in the unique.
- Calls `[...unique.entries()].sort(([a], [b]) => compareText(a, b)).map(([, item]) => item)`.
- Sets the buckets to whether `new Map<string, PreparedEvent<E>[]>()`.
- Walks through each item in the sorted:
  - Sets the by key to "" when its by is missing, otherwise `canonical(item.by, "scalar")`.
  - Sets the key to ``${item.type}\0${byKey}``.
  - Looks up the key in the buckets.
  - When the list exists:
    - Appends the item to the list.
  - Otherwise:
    - Saves the key in the buckets.
- Sets the ordered to an empty list.
- Sets the groups to `[...buckets.values()]`.
- For let round = 0; ordered.length < sorted.length; round++:
  - Walks through each group in the groups:
    - If the round is below its length, appends `group[round]!` to the ordered.
- Returns the ordered.

*Source: [conformance.ts:201–222](../../../../packages/vibestack/src/conformance.ts#L201-L222)*

### `describeSteps(steps)`

*Takes `steps` (`readonly ModelStep<S, E>[]`); returns `string`.*

Returns "initial" if the steps' length is missing, then delegates to `steps.map((step) => `${eventTypeOf(step.event)}${step.allowed ? "" : " (refused)"}`).jo…`.

*Source: [conformance.ts:224–227](../../../../packages/vibestack/src/conformance.ts#L224-L227)*

### `deduplicateSpines(spines)`

*Takes `spines` (`readonly { targetState: string; steps: readonly ModelStep<S…`); returns `{ targetState: string; steps: readonly ModelStep<S, E>[]; }[]`.*

- Sets the event key cache to whether `new WeakMap<object, string>()`.
- Sets the key of to `(event: Sent<E>): string => { if (event !== null && typeof event === "object") { le…`.
- Calls `spines.map((spine) => { const keys = spine.steps.map((step) => keyOf(step.event)); retu…`.
- Calls `keyed.sort((a, b) => b.keys.length - a.keys.length || compareText(a.joined, b.joined))`.
- Sets the prefixes to whether `new Set<string>()`.
- Sets the kept to an empty list.
- Walks through each candidate in the keyed:
  - When `!(prefixes.has(candidate.joined))`:
    - Appends the candidate to the kept.
    - Sets the prefix to nothing (`undefined`).
    - Walks through each key in its keys:
      - Updates the prefix to whether the prefix is `undefined ? key : `${prefix}\0${key}``.
      - Adds the prefix to the prefixes.
    - If its keys is empty, adds "" to the prefixes.
- Delegates to `kept.map((entry) => entry.spine).reverse()`.

*Source: [conformance.ts:229–257](../../../../packages/vibestack/src/conformance.ts#L229-L257)*

### `collectSimpleSpines(oracle, ordered, isEnabledAt, abstractKeyOf, initialAbstract, maxDepth, maxPaths, outputFlag)`

*Takes `oracle` (`Oracle<S, E>`), `ordered` (`readonly PreparedEvent<E>[]`), `isEnabledAt` (`(state: S, index: number) => boolean`), `abstractKeyOf` (`(state: S) => string`), `initialAbstract` (`string`), `maxDepth` (`number`), `maxPaths` (`number`), and `outputFlag` (`{ value: boolean | undefined }`); returns `{ spines: { targetState: string; steps: readonly ModelStep<S, E>[]; }[]; truncated: boolean; }`.*

- Sets the simple spines to an empty list.
- Sets the truncated to false.
- Sets the visit to `(state: S, abstractKey: string, visited: Set<string>, steps: ModelStep<S, E>[]) => …`.
- Calls `visit(oracle.initial, initialAbstract, new Set([initialAbstract]), [])`.
- Returns `{ spines: deduplicateSpines(simpleSpines), truncated }`.

*Source: [conformance.ts:262–301](../../../../packages/vibestack/src/conformance.ts#L262-L301)*

### `attachInlineRefusals(initial, ordered, rawSpines, isEnabledAt, modeKeyOf, includeRefusals)`

*Takes `initial` (`S`), `ordered` (`readonly PreparedEvent<E>[]`), `rawSpines` (`readonly { targetState: string; steps: readonly ModelStep<S…`), `isEnabledAt` (`(state: S, index: number) => boolean`), `modeKeyOf` (`(state: S) => string`), and `includeRefusals` (`boolean`); returns `ModelPath<S, E>[]`.*

- Sets the emitted refused types to whether `new Set<string>()`.
- Sets the emitted mode refusals to whether `new Set<string>()`.
- Sets the total refusals to 0.
- Sets the refusals at to `(state: S): ModelStep<S, E>[] => { if (!includeRefusals || totalRefusals >= MAX_INL…`.
- Delegates to `rawSpines.map((spine) => { const steps: ModelStep<S, E>[] = []; steps.push(...refusalsA…`.

*Source: [conformance.ts:303–356](../../../../packages/vibestack/src/conformance.ts#L303-L356)*

### `prioritizeSpines(spines, maxPaths, priorityTargets)`

*Takes `spines` (`readonly { targetState: string; steps: readonly ModelStep<S…`), `maxPaths` (`number`), and `priorityTargets` (`ReadonlySet<string>`); returns `{ targetState: string; steps: readonly ModelStep<S, E>[]; }[]`.*

- Sets the selected to an empty list.
- Sets the chosen to whether `new Set<number>()`.
- Sets the covered types to whether `new Set<string>()`.
- Sets the covered targets to whether `new Set<string>()`.
- For each `[index, spine]` in `spines.entries()`:
  - Returns the selected if the selected's length is at least the maximum paths.
  - Calls `spine.steps.some((step) => step.allowed && !coveredTypes.has(eventTypeOf(step.event)))`.
  - When the adds type exists:
    - Adds the index to the chosen.
    - Appends the spine to the selected.
    - Walks through each step in the spine's steps:
      - If `step.allowed`, calls `coveredTypes.add(eventTypeOf(step.event))`.
    - Adds the spine's target state to the covered targets.
- For each `[index, spine]` in `spines.entries()`:
  - Returns the selected if the selected's length is at least the maximum paths.
  - When `!(chosen.has(index) || !priorityTargets.has(spine.targetState) || coveredTargets.has(spine.targetState))`:
    - Adds the index to the chosen.
    - Appends the spine to the selected.
    - Adds the spine's target state to the covered targets.
- For each `[index, spine]` in `spines.entries()`:
  - If the selected's length is at least the maximum paths, exits the loop.
  - If `!(chosen.has(index))`, appends the spine to the selected.
- Returns the selected.

*Source: [conformance.ts:358–390](../../../../packages/vibestack/src/conformance.ts#L358-L390)*

### `createPlanStateCache(oracle, ordered, options)`

*Takes `oracle` (`Oracle<S, E>`), `ordered` (`readonly PreparedEvent<E>[]`), and `options` (`PlanOptions<S, E>`); returns `{ maskFor: (state: S) => Uint8Array; isEnabledAt: (state: S, index: number, mask?: Uint8Array<ArrayBufferLike>) => boolean; modeKeyOf: (state: S) => string; abstractKeyOf: (state:…`.*

- Calls `Math.min(48, ordered.length)`.
- Calls `Object.entries(options.predicates ?? {}).sort(([a], [b]) => compareText(a, b))`.
- Sets the indices by type to whether `new Map<string, number[]>()`.
- For each `[idx, { type }]` in `ordered.entries()`:
  - Looks up the type in the indices by type.
  - When the list exists:
    - Appends the index to the list.
  - Otherwise:
    - Saves the type in the indices by type.
- Calls `[...indicesByType.keys()].sort(compareText).map((name) => indicesByType.get(name)!)`.
- Sets the object masks to whether `new WeakMap<object, Uint8Array>()`.
- Sets the prim masks to whether `new Map<unknown, Uint8Array>()`.
- Sets the mask for to `(state: S): Uint8Array => { if (state !== null && typeof state === "object") { let …`.
- Sets the is enabled at to `(state: S, index: number, mask = maskFor(state)): boolean => { const cached = mask[…`.
- Sets the object mode key to whether `new WeakMap<object, string>()`.
- Sets the prim mode key to whether `new Map<unknown, string>()`.
- Sets the mode key of to `(state: S): string => { const isObj = state !== null && typeof state === "object"; …`.
- Sets the object abstract key to whether `new WeakMap<object, string>()`.
- Sets the prim abstract key to whether `new Map<unknown, string>()`.
- Sets the abstract key of to `(state: S): string => { const isObj = state !== null && typeof state === "object"; …`.
- Returns `maskFor`, `isEnabledAt`, `modeKeyOf`, and `abstractKeyOf`.

*Source: [conformance.ts:392–469](../../../../packages/vibestack/src/conformance.ts#L392-L469)*

### `planModel(oracle, events, shape?, options?)`

*Takes `oracle` (`Oracle<S, E>`), `events` (`readonly Sent<E>[]`), optional `shape` (`ComparisonShape`), and optional `options` (`PlanOptions<S, E>`); returns `ModelPlan<S, E>`.*

- Sets the strategy to options.strategy ?? "transitions.
- Sets the include refusals to options.includeRefusals ?? strategy === "transitions.
- Sets the maximum states to `options.maxStates ?? 256`.
- Sets the maximum depth to `options.maxDepth ?? 12`.
- Sets the maximum paths to `options.maxPaths ?? 64`.
- For each `[name, count]` in `Object.entries({ maxStates, maxDepth, maxPaths })`:
  - Throws an error (`model plan ${name} must be a nonnegative safe integer`) if `!Number.isSafeInteger(count)` or the count is below 0.
- Calls `orderEventsDiverse(events)`.
- Calls `[...new Set([...(options.transitions ?? []), ...ordered.map((item) => item.type)])].sor…`.
- Returns `{ strategy, paths: [], prefixForTransition: new Map(), coverage: { states: 1, paths: 0, t…` if the ordered's length is missing or the maximum states is 0 or the maximum paths is 0.
- Sets the output flag to `{ value: options.hasOutput }`.
- Calls `createPlanStateCache(oracle, ordered, options)`.
- Reads `interface Node { concreteKey: string; abstractKey: string; state: S; steps: ModelStep<S…`.
- Calls `abstractKeyOf(oracle.initial)`.
- Sets the nodes to `[{ concreteKey: canonical(oracle.initial, shape), abstractKey: initialAbstract, sta…`.
- Sets the node by path to whether `new Map<string, number>([["", 0]])`.
- Sets the seen concrete to `new Set<string>(nodes.map((node) => node.concreteKey))`.
- Sets the abstract count to whether `new Map<string, number>([[initialAbstract, 1]])`.
- Sets the abstract first to whether `new Map<string, number>([[initialAbstract, 0]])`.
- Sets the accepted by type to whether `new Map<string, { nodeIndex: number; step: ModelStep<S, E> }>()`.
- Sets the refused by type to whether `new Map<string, { nodeIndex: number; step: ModelStep<S, E> }>()`.
- Sets the truncated to false.
- Sets the inspect refusals to `(nodeIndex: number) => { const node = nodes[nodeIndex]!; const mask = maskFor(node.…`.
- For let i = 0; i < nodes.length; i++:
  - Sets the node to the entry for the i in nodes.
  - Calls `maskFor(node.state)`.
  - Sets the expanded to whether `new Set<string>()`.
  - For each `[idx, item]` in `ordered.entries()`:
    - When `!isEnabledAt(node.state, idx, mask)`:
      - If the refused by type does not contain the item's type, saves the item's type in the refused by type.
      - Skips to the next iteration.
    - Calls `applyPrepared(oracle, node.state, item, outputFlag)`.
    - If the accepted by type does not contain the item's type, saves the item's type in the accepted by type.
    - When `!(node.steps.length >= maxDepth)`:
      - Calls `canonical(stepped.after, shape)`.
      - When `!(seenConcrete.has(nextConcrete))`:
        - Calls `abstractKeyOf(stepped.after)`.
        - Sets the edge key to ``${item.type}\0${nextAbstract}``.
        - When `!(expanded.has(edgeKey))`:
          - Adds the edge key to the expanded.
          - Sets the count to `abstractCount.get(nextAbstract) ?? 0`.
          - When `!(count >= MAX_CONCRETE_PER_ABSTRACT)`:
            - When the nodes' length is at least the maximum states:
              - Updates the truncated to true.
              - Skips to the next iteration.
            - Adds the next concrete to the seen concrete.
            - Saves the next abstract in the abstract count.
            - Sets the next index to the nodes' length.
            - Sets the path key to ``${node.pathKey}\0${item.key}`` when `node.pathKey`, otherwise the item's key.
            - Appends `{ concreteKey: nextConcrete, abstractKey: nextAbstract, sta…` to the nodes.
            - If the node by path does not contain the path key, saves the path key in the node by path.
            - If the abstract first does not contain the next abstract, saves the next abstract in the abstract first.
- Walks through each seed trace in `options.seedTraces ?? []`:
  - Sets the state to the oracle's initial.
  - Sets the prefix to an empty list.
  - Sets the prefix key to "".
  - Walks through each sent in the seed trace:
    - Calls `prepareEvent(sent)`.
    - Calls `stepPrepared(oracle, state, item, outputFlag)`.
    - If the stepped's allowed is missing, exits the loop.
    - Looks up the item's type in the accepted by type.
    - When the existing accepted is missing or `prefix.length < nodes[existingAccepted.nodeIndex]!.steps.length`:
      - Looks up the prefix key in the node by path.
      - When the host index is missing:
        - Updates the host index to the nodes' length.
        - Appends `{ concreteKey: canonical(state, shape), abstractKey: abstra…` to the nodes.
        - Saves the prefix key in the node by path.
      - Saves the item's type in the accepted by type.
    - Appends the stepped to the prefix.
    - Updates the prefix key to `prefixKey ? `${prefixKey}\0${item.key}` : item.key`.
    - Updates the state to the stepped's after.
    - Calls `abstractKeyOf(state)`.
    - When the abstract first does not contain the next abstract:
      - Sets the index to the nodes' length.
      - Appends `{ concreteKey: canonical(state, shape), abstractKey: nextAb…` to the nodes.
      - If the node by path does not contain the prefix key, saves the prefix key in the node by path.
      - Saves the next abstract in the abstract first.
      - Calls `inspectRefusals(idx)`.
- Sets the raw spines to nothing (`undefined`).
- When the strategy is "simple":
  - Calls `collectSimpleSpines(oracle, ordered, isEnabledAt, abstractKeyOf, initialAbstract, maxDe…`.
  - Updates the raw spines to the simple's spines.
  - Updates `truncated ||= simple.truncated`.
- Otherwise:
  - Sets the candidates to an empty list.
  - Walks through each node index in `abstractFirst.values()`:
    - Sets the node to the entry for the node index in nodes.
    - If the node's steps is non-empty, appends `{ targetState: node.abstractKey, steps: node.steps }` to the candidates.
  - When the strategy is "transitions":
    - For each `{ nodeIndex, step }` in `acceptedByType.values()`:
      - Sets the host to the entry for the node index in nodes.
      - Appends `{ targetState: abstractKeyOf(step.after), steps: [...host.s…` to the candidates.
    - For each `{ nodeIndex }` in `refusedByType.values()`:
      - Sets the host to the entry for the node index in nodes.
      - If the host's steps is non-empty, appends `{ targetState: host.abstractKey, steps: host.steps }` to the candidates.
  - Updates the raw spines to `deduplicateSpines(candidates)`.
  - If the raw spines' length is missing and the include refusals exists and the refused by type's size exceeds 0, updates the raw spines to `[{ targetState: initialAbstract, steps: [] }]`.
- When the raw spines' length exceeds the maximum paths:
  - Sets the refusal targets to `new Set([...refusedByType.values()].map(({ nodeIndex }) => nodes[nodeIndex]!.abstra…`.
  - Updates the raw spines to whether the strategy is `"transitions" ? prioritizeSpines(rawSpines, ma…`.
  - Updates the truncated to true.
- Calls `attachInlineRefusals(oracle.initial, ordered, rawSpines, isEnabledAt, modeKeyOf, includ…`.
- Sets the prefix for transition to whether `new Map<string, { readonly prefix: readonly Sent<E>[]; readonly event: Sent<E> }>()`.
- For each `[type, { nodeIndex, step }]` in `acceptedByType`:
  - Saves the type in the prefix for transition.
- Calls `[...new Set(paths.flatMap((p) => p.steps.filter((s) => s.allowed).map((s) => eventTypeO…`.
- Calls `[...new Set(paths.flatMap((p) => p.steps.filter((s) => !s.allowed).map((s) => eventType…`.
- Calls `allTransitions.filter((t) => !accepted.includes(t))`.
- Returns `{ strategy, paths, prefixForTransition, coverage: { states: abstractFirst.size, paths: pa…`.

*Source: [conformance.ts:471–675](../../../../packages/vibestack/src/conformance.ts#L471-L675)*

### `validateSent(oracle, found, sent)`

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), and `sent` (`Sent<E>`); returns `string | { event: E; by: unknown; }`.*

Sets `{ by, ...raw }` to the sent, calls `oracle.parseEvent(raw)`, returns ``${show(raw)} is not an event of the spec`` if the event is missing, and returns found.sender ? "the event needs a valid sender" : "the spec's events have no sender when `found.sender ? by` is undefined or the oracle's parse sender is missing or `oracle.parseSender(by) === undefined : by !== undefined`, otherwise returns `event` and `by`.

*Source: [conformance.ts:684–691](../../../../packages/vibestack/src/conformance.ts#L684-L691)*

### `check(oracle, found, driver, options?)`

Run the journeys, deterministic model-based paths, probes of a driver that can `receive`, then seeded random walks; throw a ConformanceError at the first disagreement, shrunk to the fewest events that show it, or an Error at the first probe that fails.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `driver` (`Driver<E, V>`), and optional `options` (`Options<S, V, E>`); asynchronously returns `Promise<{ plans: number; journeys: number; probes: number; walks: number; observed: number; outcomes: Outcome[]; coverage: TransitionCoverage; effects: string; receipts: number | …`.*

- Calls `runner(oracle, found, driver, options)` (What `check` and `replay` share: running a trace through the driver beside the oracle, and shrinking one that disagrees.).
- Sets the first key to the first item in the keys.
- Sets the ran traces to whether `new Set<string>()`.
- Sets the validated cache to whether `new Map<Sent<E>, { event: E; by: unknown } | string>()`.
- Sets the validated of to `(sent: Sent<E>) => { let cached = validatedCache.get(sent); if (cached === undefine…`.
- Walks through each j in the found's journeys:
  - Calls `j.events.map((e) => [firstKey, e])`.
  - Calls `ranTraces.add(canonical(j.events, "scalar"))`.
  - Awaits `differ(trace)`.
  - If the why exists, awaits `fail(`journey "${j.story}" / "${j.rule}"`, trace, why)`.
- Sets the plan to nothing (`undefined`) when the options' paths is false, otherwise `planModel(oracle, found.events, found.shape, …`.
- Calls `Boolean(found.outputShape && driver.observeOutput)`.
- Sets the executed plans to 0.
- Walks through each model path in `plan?.paths ?? []`:
  - Calls `canonical(modelPath.events, "scalar")`.
  - When `!(ranTraces.has(key))`:
    - Adds the key to the ran traces.
    - Increments the executed plans.
    - Calls `modelPath.events.map((e) => [firstKey, e])`.
    - Calls `modelPath.steps.map((step) => { if (!step.allowed && checkOutputs && step.out === undef…`.
    - Awaits `differ(trace, precomputed)`.
    - If the why exists, awaits `fail(`model path "${modelPath.description}"`, trace, why)`.
- Sets the probes to `driver.receive ? await probe(oracle, found, driver, firstKey, run, options.view, pl…`.
- Calls `found.events.map((sent) => { const { by, ...event } = sent as Sent<E> & Record<string, …`.
- Reads `type WalkItem = (typeof preparedWalkEvents)[number];`.
- Sets the object allowed to whether `new WeakMap<object, { list: WalkItem[]; set: Set<WalkItem> }>()`.
- Sets the prim allowed to whether `new Map<unknown, { list: WalkItem[]; set: Set<WalkItem> }>()`.
- Sets the allowed for state to `(state: S) => { const isObj = state !== null && typeof state === "object"; let entr…`.
- Calls `rng(seed)` (A small seeded generator, so that a walk repeats exactly.).
- For let w = 0; w < walks; w++:
  - Sets the model to whether `new Map<string, S>()`.
  - Sets the trace to an empty list.
  - Sets the precomputed to an empty list.
  - For let i = 0; i < steps; i++:
    - Sets the key to `keys[Math.floor(random() * keys.length)]`.
    - Sets the state to `model.get(key) ?? oracle.initial`.
    - Calls `allowedForState(state)`.
    - Sets the from allowed to whether the allowed list is non-empty and `random()` is below 0.75.
    - Sets the pool to the allowed list when the from allowed exists, otherwise the prepared walk events.
    - Sets the picked to `pool[Math.floor(random() * pool.length)]`.
    - Appends `[key, picked.sent]` to the trace.
    - Throws an error if the picked's parsed is a string.
    - Sets the allowed to whether the from allowed exists or the allowed set already contains the picked.
    - Calls `oracle.step(state, picked.parsed.event, picked.parsed.by)`.
    - Sets `{ state: after, out }` to `result as { state: S; out: unknown }` when `found.outputShape`, otherwise `{ state: result as S, ou…`.
    - Saves the key in the model.
    - Appends `{ event: picked.parsed.event, allowed, after, out }` to the precomputed.
  - Awaits `differ(trace, precomputed)`.
  - If the why exists, awaits `fail(`walk ${w + 1} of seed ${seed}`, trace, why)`.
- Calls `[...new Set([...(found.transitions ?? []), ...found.events.map(eventTypeOf)])].sort(com…`.
- Calls `[...acceptedTransitions].sort(compareText)`.
- Calls `[...refusedTransitions].sort(compareText)`.
- Sets the coverage to `{ total: knownTransitions.length, accepted, refused, uncovered: knownTransitions.fi…`.
- Returns `{ plans: executedPlans, journeys: found.journeys.length, probes, walks, observed: seen.si…`.

*Source: [conformance.ts:698–802](../../../../packages/vibestack/src/conformance.ts#L698-L802)*

### `replay(oracle, found, driver, trace, options?, from?)`

Run exactly `trace`, saved as `from`, through the application; throw a ConformanceError if it still disagrees, and an Error if it holds an event the spec no longer has, which only a person can bring up to date or delete.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `driver` (`Driver<E, V>`), `trace` (`Trace<E>`), optional `options` (`Options<S, V, E>`), and optional `from` (`string`).*

Finds the entry in the trace `([, { by, ...event }]) => oracle.parseEvent(event) === unde…`, throws an error if the gone exists, awaits `runner(oracle, found, driver, options).differ(trace)`, and throws `ConformanceError` if the why exists.

*Source: [conformance.ts:808–813](../../../../packages/vibestack/src/conformance.ts#L808-L813)*

### `probe(oracle, found, driver, key, run, view, prefixForTransition, filesOf, filed)`

Each kind of event, after the shortest journey prefix that allows it: malformed, it must be refused and change nothing; with an extra field and fields that change on a second read, it must do what the clean event does, as the application copies what it decodes (SPEC.md, "Using the generated code"). Returns how many were sent.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `driver` (`Driver<E, V>`), `key` (`string`), `run` (`(trace: Trace<E>) => Promise<Map<string, S> | string>`), `view` (`((state: S) => V) | undefined`), `prefixForTransition` (`ReadonlyMap<string, { readonly prefix: readonly Sent<E>[]; …`), `filesOf` (`(step: string) => readonly string[] | undefined`), and `filed` (`{ count: number }`); asynchronously returns `Promise<number>`.*

- Sets the prefixes to `[[], ...found.journeys.flatMap((j) => j.events.map((_, i) => j.events.slice(0, i + …`.
- Sets the after to `(prefix: Sent<E>[]) => prefix.reduce<S>((s, { by, ...e }) => { const t = transition…`.
- Sets the sent to 0.
- Sets the type of to `(e: unknown) => (e as { type: string }).type`.
- Walks through each type in `new Set(found.events.map(typeOf))`:
  - Calls `prefixForTransition?.get(type)`.
  - Calls `found.events.filter((e) => typeOf(e) === type)`.
  - Sets `[prefix, sample]` to `[[...planned.prefix], planned.event] as const` when the planned exists, otherwise `prefixes.flatMap((p) => s…`.
  - Sets `{ by, ...event }` to the sample.
  - Awaits `run(prefix.map((e) => [key, e]))`.
  - Throws an error (`conformance to ${found.source}: before probing ${type}: ${model}`) if the model is a string.
  - Looks up the key in the model.
  - Calls `Object.keys(event).filter((f) => f !== "type")`.
  - Sets the malformed to `[{ ...event, type: `${type}?` }, ...fields.flatMap((f) => [{ ...event, [f]: 1.5 }, …`.
  - Sets the read to whether `new Set<string>()`.
  - Calls `Object.defineProperties({ ...event, unexpected: "ignored" }, Object.fromEntries(fields.…`.
  - Walks through each raw in `[...malformed.filter((raw) => oracle.parseEvent(raw) === un…`:
    - Sets the at to whether ``conformance to ${found.source}: probe ${raw` is `sly ? `${show(event)} with an extr…`.
    - Sets the expected to `transition(oracle, found, state, event, by)` when the raw is the sly, otherwise `{ event: event as E, al…`.
    - Throws an error (`${at}: ${expected}`) if the expected is a string.
    - Sets the did to nothing (`undefined`).
    - Tries to updates the did to `await driver.receive!(key, raw, by)`; if that fails, throws an error.
    - Increments the sent.
    - Throws an error if the did is not `(expected.allowed ? "accepted" : "refused")`.
    - When `driver.observeReceipts`:
      - Awaits `driver.observeReceipts(key)`.
      - Calls `receiptProblem(oracle, found, expected.event, expected.allowed, receipts, filesOf(type))` (What is wrong with the receipts the application filed for `event`, which the spec `allowed` or refused: each is a debt, or of this machine and for `event` where the spec accepted it; and, where `files` names the effects an accepted event of its transition files, exactly those, once each.).
      - Throws an error (`${at}: ${problem}`) if the problem exists.
      - Updates `filed.count += (receipts as unknown[]).length`.
    - Calls `compareObservation(oracle, found, expected.after, await driver.observe(key), view)` (Compare what the real application exposed, keeping sets independent of their iteration order.).
    - Throws an error (`${at}: ${key} ${problem}`) if the problem exists.
    - Updates the state to the expected's after.
- Returns the sent.

*Source: [conformance.ts:820–863](../../../../packages/vibestack/src/conformance.ts#L820-L863)*

### `changed(x)`

A value that is not `x`, as a field read a second time gives it.

*Takes `x`; returns `string | number | boolean | undefined`.*

Returns whether `typeof x === "number" ? x + 1_000_000 : typeof x === "string" ? `${x}?` : typeof x === "b…`.

*Source: [conformance.ts:866](../../../../packages/vibestack/src/conformance.ts#L866)*

### `lines(trace)`

*Takes `trace` (`Trace<E>`); returns `string`.*

Delegates to `trace.map(([k, e]) => ` ${k} ${show(e)}`).join("\n")`.

*Source: [conformance.ts:868](../../../../packages/vibestack/src/conformance.ts#L868)*

### `runner(oracle, found, driver, options)`

What `check` and `replay` share: running a trace through the driver beside the oracle, and shrinking one that disagrees.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `driver` (`Driver<E, V>`), and `options` (`Options<S, V, E>`); returns `{ differ: (trace: Trace<E>, precomputed?: readonly (PrecomputedStep<S, E> | undefined)[]) => Promise<string | undefined>; run: (trace: Trace<E>, precomputed?: readonly (Precompute…`.*

- Sets `{ view, keys = ["a", "b"], walks = 1, s…` to the options.
- Throws an error (`the simulator found no events of ${found.source}`) if the found's events length is missing.
- Throws an error ("conformance keys must be distinct nonempty strings") if the keys' length is missing or `keys.some((key) => typeof key !== "string" || !key)` or `new Set(keys).size` is not the keys' length.
- For each `[name, count]` in `Object.entries({ walks, steps, seed })`:
  - Throws an error (`conformance ${name} must be a nonnegative safe integer`) if `!Number.isSafeInteger(count)` or the count is below 0.
- Sets the wanted to the options' receipts.
- Throws an error ("conformance receipts needs a driver with observeReceipts") if the wanted exists and the driver's observe receipts is missing.
- For each `[step, effects]` in `Object.entries(wanted ?? {})`:
  - Throws an error if `found.transitions` and `!found.transitions.includes(step)`.
  - Throws an error (`conformance receipts of ${step} must be a list of effect names`) if the effects is set and `!Array.isArray(effects)` or `effects.some((effect) => typeof effect !== "string")`.
- Sets the files of to the entry for the step in wanted when `(step: string) => wanted` and `Object.hasOwn(wanted, step)`, otherwise nothing (`undefined`).
- Sets the seen to whether `new Set<string>()`.
- Sets the filed to `{ count: 0 }`.
- Sets the outcomes to whether `new Set<Outcome>()`.
- Sets the accepted transitions to whether `new Set<string>()`.
- Sets the refused transitions to whether `new Set<string>()`.
- Sets the run to whether `async (trace: Trace<E>, precomputed?: readonly (PrecomputedStep<S, E> | undefined)[…`.
- Sets the differ to whether `async (trace: Trace<E>, precomputed?: readonly (PrecomputedStep<S, E> | undefined)[…`.
- Sets the fail to `async (what: string, trace: Trace<E>, initialWhy?: string) => { let why = initialWh…`.
- Returns `{ differ, run, fail, seen, outcomes, acceptedTransitions, refusedTransitions, filed, file…`.

*Source: [conformance.ts:871–959](../../../../packages/vibestack/src/conformance.ts#L871-L959)*

### `serializeCanonical(raw, shape, seen?)`

*Takes `raw`, `shape` (`ComparisonShape`), and optional `seen` (`Set<object>`); returns `string | undefined`.*

- Sets the value to the raw.
- If the value is set and the value is an object and the value's to JSON is a function, updates the value to `value.toJSON()`.
- Returns "null" if the value is not set.
- Sets the t to `typeof value`.
- If the t is "string", delegates to `JSON.stringify(value)`.
- Returns Number.isFinite(value) ? String(value) : "null if the t is "number".
- Returns value ? "true" : "false if the t is "boolean".
- Returns nothing (`undefined`) if the t is "undefined" or the t is "function" or the t is "symbol".
- If the t is "bigint", delegates to `JSON.stringify(value.toString())`.
- Throws an error ("Cannot canonically serialize a circular structure") if the seen already contains `value as object`.
- Adds `value as object` to the seen.
- Runs with guaranteed cleanup:
  - When `value instanceof Map`:
    - Sets the map shape to the shape's map when the shape is not "scalar" and `"map" in shape`, otherwise "scalar".
    - Sets the entries to an empty list.
    - For each `[k, v]` in `value.entries()`:
      - Sets the ks to serializeCanonical(k, "scalar", seen) ?? "null.
      - Sets the vs to serializeCanonical(v, mapShape, seen) ?? "null.
      - Appends ``[${ks},${vs}]`` to the entries.
    - If the entries' length exceeds 1, calls `entries.sort(compareText)`.
    - Returns ``Map:[${entries.join(",")}]``.
  - When `value instanceof Set`:
    - Sets the set element to the shape's set when the shape is not "scalar" and `"set" in shape`, otherwise "scalar".
    - Sets the items to an empty list.
    - Walks through each entry in `value.values()`:
      - Appends serializeCanonical(entry, setElement, seen) ?? "null to the items.
    - If the items' length exceeds 1, calls `items.sort(compareText)`.
    - Returns ``Set:[${items.join(",")}]``.
  - Sets the current to whether the shape is not "scalar" and `"variants" in shape ? (typeof value.tag` is `"string" && Objec…`.
  - When `Array.isArray(value)`:
    - Sets the set element to the current's set when the current is not "scalar" and `"set" in current`, otherwise nothing (`undefined`).
    - Sets the element to whether `setElement ?? (current` is not `"scalar" && "list" in current ? current.list : "scalar")`.
    - Sets the length to the value's length.
    - Returns "[]" if the length is 0.
    - Sets the items to whether `new Array<string>(len)`.
    - For let i = 0; i < len; i++:
      - Updates `items[i] = serializeCanonical(value[i], element, seen) ?? "null"`.
    - If the set element is present and the length exceeds 1, calls `items.sort(compareText)`.
    - Returns ``[${items.join(",")}]``.
  - Calls `Object.keys(value)`.
  - Returns "{}" if the keys is empty.
  - If the keys' length exceeds 1, calls `keys.sort()`.
  - Sets the fields to the current's fields when the current is not "scalar" and `"fields" in current`, otherwise nothing (`undefined`).
  - Sets the map shape to the current's map when the fields is missing and the current is not "scalar" and `"map" in current`, otherwise `un…`.
  - Sets the out to "{".
  - Sets the first to true.
  - Walks through each key in the keys:
    - Sets the child shape to `(Object.hasOwn(fields, key) ? fields[key] ?? "scalar" : "scalar")` when the fields exists, otherwise `(mapSh…`.
    - Calls `serializeCanonical(value[key], childShape, seen)`.
    - When the serialized is present:
      - When the first is missing:
        - Updates `out += ","`.
      - Otherwise:
        - Updates the first to false.
      - Updates `out += `${JSON.stringify(key)}:${serialized}``.
  - Returns ``${out}}``.
  Always afterwards: removes `value as object` from the seen.

*Source: [conformance.ts:963–1032](../../../../packages/vibestack/src/conformance.ts#L963-L1032)*

### `canonical(value, shape)`

*Takes `value` and `shape` (`ComparisonShape`); returns `string`.*

Calls `serializeCanonical(value, shape)`, throws an error ("an observation must be a JSON value") if the result is missing, and returns the result.

*Source: [conformance.ts:1034–1038](../../../../packages/vibestack/src/conformance.ts#L1034-L1038)*

### `show(x)`

*Takes `x`; returns `string`.*

Returns `JSON.stringify(x, (_k, v) => (typeof v === "bigint" ? v.toString() : v)) ?? String(x)`.

*Source: [conformance.ts:1040](../../../../packages/vibestack/src/conformance.ts#L1040)*

### `rng(seed)`

A small seeded generator, so that a walk repeats exactly.

*Takes `seed` (`number`); returns `() => number`.*

Sets the s to whether `seed >>> 0` or `1`, then returns `() => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32)`.

*Source: [conformance.ts:1043–1046](../../../../packages/vibestack/src/conformance.ts#L1043-L1046)*

### `transition(oracle, found, before, raw, by)`

Validate an input once for both driver and recorded-trace conformance.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `before` (`S`), `raw`, and `by`; returns `string | { event: E; allowed: boolean; after: S; out?: unknown; }`.*

- Calls `oracle.parseEvent(raw)`.
- Returns ``${show(raw)} is not an event of the spec`` if the event is missing.
- Returns found.sender ? "the event needs a valid sender" : "the spec's events have no sender if `found.sender ? by` is undefined or the oracle's parse sender is missing or `oracle.parseSender(by) === undefined : by !== undefined`.
- Calls `oracle.step(before, event, by)`.
- Sets `{ state: after, out }` to `result as { state: S; out: unknown }` when `found.outputShape`, otherwise `{ state: result as S, ou…`.
- Returns `{ event, allowed: oracle.enabled(before, event, by), after, out }`.

*Source: [conformance.ts:1052–1060](../../../../packages/vibestack/src/conformance.ts#L1052-L1060)*

### `receiptProblem(oracle, found, event, allowed, receipts, files?)`

What is wrong with the receipts the application filed for `event`, which the spec `allowed` or refused: each is a debt, or of this machine and for `event` where the spec accepted it; and, where `files` names the effects an accepted event of its transition files, exactly those, once each.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `event` (`E`), `allowed` (`boolean`), `receipts`, and optional `files` (`readonly string[]`); returns `string | undefined`.*

- Returns ``the application's receipts are ${show(receipts)}, not a list`` if `!Array.isArray(receipts)`.
- Walks through each r in `receipts as Filed[]`:
  - Sets the debt to whether its step is null.
  - Returns ``${show(r)} is not a receipt that fileReceipt or fileDebt made`` if the r is missing or the r is not an object or its spec is not a string or its effect is not a string or `!(debt ? r.event === null : typeof r.step === …`.
  - Returns ``the application filed a receipt of ${r.effect} for ${r.spec}, not for ${found.spec}`` if its spec is not the found's spec.
  - When `!(debt)`:
    - Returns ``the application filed a receipt of ${r.effect} for an event the spec refuses`` if the allowed is missing.
    - Calls `oracle.parseEvent(r.event)`.
    - Returns ``the application filed a receipt of ${r.effect} for ${show(r.event)}, not for the event t…` if its step is not `eventTypeOf(event)` or the parsed is missing or `canonical(parsed, "scalar")` is not `canonical(event, "scalar")`.
- Calls `(receipts as Filed[]).filter((r) => r.step !== null).map((r) => r.effect).sort(compareT…`.
- Returns ``the application filed receipts of ${show(got)}, where each ${eventTypeOf(event)} the spe…` if the allowed exists and the files exists and `show(got)` is not `show([...files].sort(compareText))`.

*Source: [conformance.ts:1067–1083](../../../../packages/vibestack/src/conformance.ts#L1067-L1083)*

### `compareObservationWithCanonical(oracle, found, expected, raw, view?, knownWant?)`

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `expected` (`S`), `raw`, optional `view` (`(state: S) => V`), and optional `knownWant` (`string`); returns `{ problem?: string; have?: string; }`.*

- Sets the actual to the raw when the view exists, otherwise `oracle.parseState(raw)`.
- Returns `{ problem: `reads back as ${show(raw)}, which is not a state the spec allows` }` if the actual is missing.
- Sets the shape to "scalar" when the view exists, otherwise the found's shape.
- Sets the want to `knownWant ?? canonical(view ? view(expected) : expected, shape)`.
- Calls `canonical(actual, shape)`.
- Returns whether the want is `have ? { have } : { problem: `should be ${want}, but the application has ${have}…`.

*Source: [conformance.ts:1085–1092](../../../../packages/vibestack/src/conformance.ts#L1085-L1092)*

### `compareObservation(oracle, found, expected, raw, view?)`

Compare what the real application exposed, keeping sets independent of their iteration order.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `expected` (`S`), `raw`, and optional `view` (`(state: S) => V`); returns `string | undefined`.*

Returns `compareObservationWithCanonical(oracle, found, expected, raw, view).problem`.

*Source: [conformance.ts:1095–1097](../../../../packages/vibestack/src/conformance.ts#L1095-L1097)*

### `departure(oracle, found, lines)`

The first disagreement in a recorded trace. At least one real state must have been observed.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), and `lines` (`unknown[]`); returns `{ line: number; why: string; } | undefined`.*

- Sets the current to the oracle's initial.
- Sets the observed to 0.
- For each `[i, raw]` in `lines.entries()`:
  - Sets the fail to `(why: string) => ({ line: i + 1, why })`.
  - If the raw is missing or the raw is not an object or `Array.isArray(raw)` or `Object.keys(raw).some((key) => !["event", "by", "state", "out", "receipts"].includ…`, delegates to `fail(`${show(raw)} is not {event?, by?, state?, out?, receipts?}`)`.
  - Sets the line to the raw.
  - When the line's event is missing:
    - If the line's by is present or `Object.hasOwn(line, "out")` or `Object.hasOwn(line, "receipts")`, delegates to `fail("a start line has no sender, emitted effects or receipts")`.
    - When `Object.hasOwn(line, "state")`:
      - Calls `oracle.parseState(line.state)`.
      - If the state is missing, delegates to `fail(`the program starts from an invalid state ${show(line.state)}`)`.
      - Updates the current to the state.
      - Increments the observed.
    - Otherwise:
      - Updates the current to the oracle's initial.
    - Skips to the next iteration.
  - Calls `transition(oracle, found, current, line.event, line.by)` (Validate an input once for both driver and recorded-trace conformance.).
  - If the applied is a string, delegates to `fail(applied)`.
  - Updates the current to the applied's after.
  - When `Object.hasOwn(line, "out")`:
    - If the found's output shape is missing, delegates to `fail("this spec does not emit effects")`.
    - If `canonical(line.out, found.outputShape)` is not `canonical(applied.out, found.outputShape)`, delegates to `fail("emitted effects differ from the spec")`.
  - Sets the filed to whether `Object.hasOwn(line, "receipts")` and `receiptProblem(oracle, found, applied.event, app…`.
  - If the filed exists, delegates to `fail(filed)`.
  - When `Object.hasOwn(line, "state")`:
    - Increments the observed.
    - Calls `compareObservation(oracle, found, current, line.state)` (Compare what the real application exposed, keeping sets independent of their iteration order.).
    - If the problem exists, delegates to `fail(problem)`.
- Returns `{ line: Math.max(1, lines.length), why: "the trace contains no observed state" }` if the observed is missing.

*Source: [conformance.ts:1100–1134](../../../../packages/vibestack/src/conformance.ts#L1100-L1134)*
