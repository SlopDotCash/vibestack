# conformance.ts

What the application did with an event. Anything else (a crash, a 500, a timeout) must throw.

*Source: [packages/vibestack/src/conformance.ts](../../../../packages/vibestack/src/conformance.ts) · TypeScript · rev `5fb8207ae826`*

## Data Shapes & Contracts

### `Driver` *(Data Shape)* · [conformance.ts:9–32](../../../../packages/vibestack/src/conformance.ts#L9-L32)

The only hand-written part: how to reach the real application. It may import the spec's types, never its code.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **reset** | nothing or async completion | required |
| **dispatch** | `Outcome` or async `Outcome` | required |
| **observe** | `V` or async `V` | required |
| **observeOutput** | any value or async any value | optional |
| **observeReceipts** | list of `Filed` or async list of `Filed` | optional |
| **receive** | `Outcome` or async `Outcome` | optional |

### `ModelStep` *(Data Shape)* · [conformance.ts:36–42](../../../../packages/vibestack/src/conformance.ts#L36-L42)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **before** | `S` | required, read-only |
| **event** | `Sent<E>` | required, read-only |
| **allowed** | yes/no flag | required, read-only |
| **after** | `S` | required, read-only |
| **out** | any value | optional, read-only |

### `ModelPath` *(Data Shape)* · [conformance.ts:44–49](../../../../packages/vibestack/src/conformance.ts#L44-L49)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **description** | text | required, read-only |
| **targetState** | text | required, read-only |
| **steps** | list of `ModelStep<S, E>` | required, read-only |
| **events** | list of `Sent<E>` | required, read-only |

### `PlanOptions` *(Data Shape)* · [conformance.ts:51–62](../../../../packages/vibestack/src/conformance.ts#L51-L62)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **strategy** | `PathStrategy` | optional, read-only |
| **stateKey** | function returning text | optional, read-only |
| **includeRefusals** | yes/no flag | optional, read-only |
| **maxStates** | number | optional, read-only |
| **maxDepth** | number | optional, read-only |
| **maxPaths** | number | optional, read-only |
| **transitions** | list of text | optional, read-only |
| **predicates** | `Readonly<Record<string, (state: S) => boolean>>` | optional, read-only |
| **seedTraces** | list of `(readonly Sent<E>[])` | optional, read-only |
| **hasOutput** | yes/no flag | optional, read-only |

### `TransitionCoverage` *(Data Shape)* · [conformance.ts:64–69](../../../../packages/vibestack/src/conformance.ts#L64-L69)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **total** | number | required, read-only |
| **accepted** | list of text | required, read-only |
| **refused** | list of text | required, read-only |
| **uncovered** | list of text | required, read-only |

### `ModelPlan` *(Data Shape)* · [conformance.ts:71–81](../../../../packages/vibestack/src/conformance.ts#L71-L81)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **strategy** | `PathStrategy` | required, read-only |
| **paths** | list of `ModelPath<S, E>` | required, read-only |
| **prefixForTransition** | `ReadonlyMap<string, { readonly prefix: readonly Sent<E>[]; readonly eve…` | required, read-only |
| **coverage** | `{ readonly states: number; readonly paths: number; readonly truncated: …` | required, read-only |

### `Filed` *(Data Shape)* · [conformance.ts:84](../../../../packages/vibestack/src/conformance.ts#L84)

A receipt as the application filed it: for the accepted event of the transition `step`, or a debt, with `step` null.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **spec** | text | required, read-only |
| **effect** | text | required, read-only |
| **step** | text or none | required, read-only |
| **event** | any value | required, read-only |

### `Options` *(Data Shape)* · [conformance.ts:88–106](../../../../packages/vibestack/src/conformance.ts#L88-L106)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **view** | function returning `V` | optional |
| **keys** | list of text | optional |
| **walks** | number | optional |
| **steps** | number | optional |
| **seed** | number | optional |
| **paths** | `PathStrategy` or `false` | optional |
| **stateKey** | function returning text | optional |
| **receipts** | `{ readonly [Step in StepOf<E>]?: readonly string[] }` | optional |

### `Oracle` *(Data Shape)* · [conformance.ts:109–116](../../../../packages/vibestack/src/conformance.ts#L109-L116)

What the generated `gen/<name>.ts` gives the check.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **initial** | `S` | required |
| **enabled** | yes/no flag | required |
| **step** | `S \| { state: S; out: unknown }` | required |
| **parseState** | optional `S` | required |
| **parseEvent** | optional `E` | required |
| **parseSender** | any value | optional |

### `Found` *(Data Shape)* · [conformance.ts:122–132](../../../../packages/vibestack/src/conformance.ts#L122-L132)

What `pnpm check` found for one spec: the events the simulator took or tried a guard with, a shortest journey to each `sometimes` rule, and where the state holds sets. An event that came from someone carries them as `by`.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **spec** | text | required |
| **source** | text | required |
| **sender** | yes/no flag | required |
| **events** | list of `Sent<E>` | required |
| **journeys** | list of `{ story: string; rule: string; events: Sent<E>[] }` | required |
| **shape** | `ComparisonShape` | required |
| **outputShape** | `ComparisonShape` | optional |
| **traces** | list of list of `Sent<E>` | optional |
| **transitions** | list of text | optional |

### `ConformanceError` *(Class)* · [conformance.ts:139–151](../../../../packages/vibestack/src/conformance.ts#L139-L151)

A disagreement between the application and its spec, with the fewest events that show it, as data to save and replay.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **trace** | `Trace<E>` | required, read-only |
| **seed** | number | required, read-only |
| **origin** | text | required, read-only |

### `PreparedEvent` *(Data Shape)* · [conformance.ts:156–162](../../../../packages/vibestack/src/conformance.ts#L156-L162)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **sent** | `Sent<E>` | required, read-only |
| **raw** | `E` | required, read-only |
| **by** | any value | required, read-only |
| **type** | text | required, read-only |
| **key** | text | required, read-only |

### `PrecomputedStep` *(Data Shape)* · [conformance.ts:677–682](../../../../packages/vibestack/src/conformance.ts#L677-L682)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **event** | `E` | required |
| **allowed** | yes/no flag | required |
| **after** | `S` | required |
| **out** | any value | optional |

### `Line` *(Data Shape)* · [conformance.ts:1049](../../../../packages/vibestack/src/conformance.ts#L1049)

A recorded line either starts from a state or applies an event; state observations may be sparse.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **event** | any value | optional |
| **by** | any value | optional |
| **state** | any value | optional |
| **out** | any value | optional |
| **receipts** | any value | optional |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Outcome`** | type | What the application did with an event. Anything else (a crash, a 500, a timeout) must throw. ("accepted" or "refused") | [conformance.ts:6](../../../../packages/vibestack/src/conformance.ts#L6) |
| **`PathStrategy`** | type | "shortest", "transitions", or "simple" | [conformance.ts:34](../../../../packages/vibestack/src/conformance.ts#L34) |
| **`StepOf`** | type | `E extends { readonly type: infer T extends string } ? T : string` | [conformance.ts:86](../../../../packages/vibestack/src/conformance.ts#L86) |
| **`Sent`** | type | `E & { by?: unknown }` | [conformance.ts:133](../../../../packages/vibestack/src/conformance.ts#L133) |
| **`Trace`** | type | Events sent to the application, each for one entity: what a failure carries and `replay` takes. (list of `[key: string, sent: Sent<E>]`) | [conformance.ts:136](../../../../packages/vibestack/src/conformance.ts#L136) |
| **`ComparisonShape`** | type | `"scalar" \| { set: ComparisonShape } \| { list: ComparisonShape } \| { map: ComparisonShape } \| { fields: Record<string, ComparisonShape> } \| { variants: Record<string, ComparisonShape> }` | [conformance.ts:961](../../../../packages/vibestack/src/conformance.ts#L961) |

## Behavior

### `compareText(a, b)`

*Takes `a` (text) and `b` (text); returns `1` or `0` or `-1`.*

Returns whether `a < b ? -1 : a > b ? 1 : 0`.

*Source: [conformance.ts:153](../../../../packages/vibestack/src/conformance.ts#L153)*

### `eventTypeOf(sent)`

*Takes `sent`; returns text.*

Delegates to `String((sent as { type?: unknown })?.type ?? "")`.

*Source: [conformance.ts:154](../../../../packages/vibestack/src/conformance.ts#L154)*

### `prepareEvent(sent)`

*Takes `sent` (`Sent<E>`); returns `PreparedEvent<E>`.*

Sets `{ by, ...raw }` to the sent, then returns an object containing `sent`, `by`, and `key`.

*Source: [conformance.ts:164–167](../../../../packages/vibestack/src/conformance.ts#L164-L167)*

### `isOutputEnvelope(oracle, value)`

*Takes `oracle` (`Oracle<S, E>`) and `value`; returns yes/no flag.*

Returns false if the value is missing or the value is not an object or the value is an array, sets the record to the value, lists the keys of `record`, and returns whether the keys' length is 2 and `Object.hasOwn(record, "state")` and `Object.hasOwn(record, "out")` and `Ar…`.

*Source: [conformance.ts:169–175](../../../../packages/vibestack/src/conformance.ts#L169-L175)*

### `applyPrepared(oracle, before, item, outputFlag)`

*Takes `oracle` (`Oracle<S, E>`), `before` (`S`), `item` (`PreparedEvent<E>`), and `outputFlag` (`{ value: boolean | undefined }`); returns `ModelStep<S, E>`.*

- Calls `oracle.step(before, item.raw, item.by)`.
- If the output flag's value is missing, updates `outputFlag.value = isOutputEnvelope(oracle, result)`.
- Sets the emits to the output flag's value.
- Sets the after to `(result as { state: S; out: unknown }).state` when the emits exists, otherwise `result as S`.
- Sets the out to `(result as { state: S; out: unknown }).out` when the emits exists, otherwise nothing (`undefined`).
- Returns an object containing `before`, `allowed`, `after`, and `out`.

*Source: [conformance.ts:177–189](../../../../packages/vibestack/src/conformance.ts#L177-L189)*

### `stepPrepared(oracle, before, item, outputFlag)`

*Takes `oracle` (`Oracle<S, E>`), `before` (`S`), `item` (`PreparedEvent<E>`), and `outputFlag` (`{ value: boolean | undefined }`); returns `ModelStep<S, E>`.*

Returns an object containing `before`, `allowed`, and `after` if `!oracle.enabled(before, item.raw, item.by)`, then delegates to `applyPrepared(oracle, before, item, outputFlag)`.

*Source: [conformance.ts:191–199](../../../../packages/vibestack/src/conformance.ts#L191-L199)*

### `orderEventsDiverse(events)`

*Takes `events` (list of `Sent<E>`); returns list of `PreparedEvent<E>`.*

```mermaid
flowchart TD
    s1(["orderEventsDiverse"])
    s2["Set unique"]
    s1 --> s2
    s3["For each event in events"]
    s2 --> s3
    s4["Maps each item of [...unique.entries()].sort(…"]
    s3 --> s4
    s5["Set buckets"]
    s4 --> s5
    s6["For each item in sorted"]
    s5 --> s6
    s7["Set ordered"]
    s6 --> s7
    s8["Set groups"]
    s7 --> s8
    s9["For let round = 0; ordered.length sorted.leng…"]
    s8 --> s9
    s10(["Return ordered"])
    s9 --> s10
```

- Sets the unique to `new Map<string, PreparedEvent<E>>()`.
- Walks through each event in the events:
  - Calls `prepareEvent(event)`.
  - If the unique does not contain the prepared's key, saves the prepared's key in the unique.
- Transforms each item of `[...unique.entries()].sort(([a], [b]) => compareText(a, b))`.
- Sets the buckets to `new Map<string, PreparedEvent<E>[]>()`.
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

*Takes `steps` (list of `ModelStep<S, E>`); returns text.*

Returns "initial" if the steps' length is missing, then joins `steps.map((step) => `${eventTypeOf(step.event)}${step.allowed ? "" : " (refused)"}`)` with " -> ".

*Source: [conformance.ts:224–227](../../../../packages/vibestack/src/conformance.ts#L224-L227)*

### `deduplicateSpines(spines)`

*Takes `spines` (`{ targetState: string; steps: readonly ModelStep<S…`); returns list of `{ targetState: string; steps: readonly ModelStep<S, E>[]; }`.*

```mermaid
flowchart TD
    s1(["deduplicateSpines"])
    s2["Set event key cache"]
    s1 --> s2
    s3["Set keyOf(event)"]
    s2 --> s3
    s4["Maps each item of spines ((spine) = { const k…"]
    s3 --> s4
    s5["Sorts keyed"]
    s4 --> s5
    s6["Set prefixes"]
    s5 --> s6
    s7["Set kept"]
    s6 --> s7
    s8["For each candidate in keyed"]
    s7 --> s8
    s9["kept.map((entry) = entry.spine).reverse()"]
    s8 --> s9
```

- Sets the event key cache to `new WeakMap<object, string>()`.
- Helper **`keyOf(event)`:**
  - When the event is set and the event is an object:
    - Looks up `event as object` in the event key cache.
    - If the cached is missing, saves `event as object` in the event key cache.
    - Returns the cached.
  - Delegates to `canonical(event, "scalar")`.
- Transforms each item of the spines.
- Sorts `keyed`.
- Sets the prefixes to `new Set<string>()`.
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

*Takes `oracle` (`Oracle<S, E>`), `ordered` (list of `PreparedEvent<E>`), `isEnabledAt` (function returning yes/no flag), `abstractKeyOf` (function returning text), `initialAbstract` (text), `maxDepth` (number), `maxPaths` (number), and `outputFlag` (`{ value: boolean | undefined }`); returns `{ spines: { targetState: string; steps: readonly ModelStep<S, E>[]; }[]; truncated: boolean; }`.*

```mermaid
flowchart TD
    s1(["collectSimpleSpines"])
    s2["Set simple spines"]
    s1 --> s2
    s3["Set truncated"]
    s2 --> s3
    s4["Set visit(state, abstractKey, visited, steps)"]
    s3 --> s4
    s5["visit(oracle.initial, initialAbstract, new Se…"]
    s4 --> s5
    s6(["Return { spines: deduplicateSpines(simpleS…"])
    s5 --> s6
```

- Sets the simple spines to an empty list.
- Sets the truncated to false.
- Helper **`visit(state, abstractKey, visited, steps)`:**
  - When the simple spines' length is at least the maximum paths:
    - Updates the truncated to true.
    - Returns.
  - Sets the extended to false.
  - When the steps' length is below the maximum depth:
    - Sets the seen next to `new Set<string>()`.
    - For let idx = 0; idx < ordered.length; idx++:
      - When `isEnabledAt(state, idx)`:
        - Sets the item to the entry for the index in ordered.
        - Calls `applyPrepared(oracle, state, item, outputFlag)`.
        - Calls `abstractKeyOf(stepped.after)`.
        - When `!(visited.has(nextAbstract))`:
          - Sets the dedup to ``${item.type}\0${nextAbstract}``.
          - When `!(seenNext.has(dedup))`:
            - Adds the dedup to the seen next.
            - Updates the extended to true.
            - Adds the next abstract to the visited.
            - Appends the stepped to the steps.
            - Calls `visit(stepped.after, nextAbstract, visited, steps)`.
            - Calls `steps.pop()`.
            - Removes the next abstract from the visited.
            - When the simple spines' length is at least the maximum paths:
              - Updates the truncated to true.
              - Returns.
  - If the extended is missing and the steps is non-empty, appends `{ targetState: abstractKey, steps: [...steps] }` to the simple spines.
- Calls `visit(oracle.initial, initialAbstract, new Set([initialAbstract]), [])`.
- Returns an object containing `spines` and `truncated`.

*Source: [conformance.ts:262–301](../../../../packages/vibestack/src/conformance.ts#L262-L301)*

### `attachInlineRefusals(initial, ordered, rawSpines, isEnabledAt, modeKeyOf, includeRefusals)`

*Takes `initial` (`S`), `ordered` (list of `PreparedEvent<E>`), `rawSpines` (`{ targetState: string; steps: readonly ModelStep<S…`), `isEnabledAt` (function returning yes/no flag), `modeKeyOf` (function returning text), and `includeRefusals` (yes/no flag); returns list of `ModelPath<S, E>`.*

```mermaid
flowchart TD
    s1(["attachInlineRefusals"])
    s2["Set emitted refused types"]
    s1 --> s2
    s3["Set emitted mode refusals"]
    s2 --> s3
    s4["Set total refusals"]
    s3 --> s4
    s5["Set refusalsAt(state)"]
    s4 --> s5
    s6["Maps each item of rawSpines ((spine) = { cons…"]
    s5 --> s6
```

- Sets the emitted refused types to `new Set<string>()`.
- Sets the emitted mode refusals to `new Set<string>()`.
- Sets the total refusals to 0.
- Helper **`refusalsAt(state)`:**
  - Returns an empty list if the include refusals is missing or the total refusals is at least the maximum inline refusals (`MAX_INLINE_REFUSALS`).
  - Calls `modeKeyOf(state)`.
  - Sets the chosen to an empty list.
  - Sets the seen types here to `new Set<string>()`.
  - Sets the candidates to an empty list.
  - For let idx = 0; idx < ordered.length; idx++:
    - When `!(isEnabledAt(state, idx))`:
      - Sets the item to the entry for the index in ordered.
      - When `!(seenTypesHere.has(item.type))`:
        - Sets the mode pair to ``${mode}\0${item.type}``.
        - When `!(emittedRefusedTypes.has(item.type) && emittedModeRefusals.has(modePair))`:
          - Adds the item's type to the seen types here.
          - Appends an object containing `before`, `event`, `allowed`, and `after` to the candidates.
  - Sorts `candidates`.
  - Walks through each stepped in the candidates:
    - If the total refusals is at least the maximum inline refusals (`MAX_INLINE_REFUSALS`), exits the loop.
    - Calls `eventTypeOf(stepped.event)`.
    - Adds the type to the emitted refused types.
    - Adds ``${mode}\0${type}`` to the emitted mode refusals.
    - Appends the stepped to the chosen.
    - Increments the total refusals.
  - Returns the chosen.
- Transforms each item of the raw spines.

*Source: [conformance.ts:303–356](../../../../packages/vibestack/src/conformance.ts#L303-L356)*

### `prioritizeSpines(spines, maxPaths, priorityTargets)`

*Takes `spines` (`{ targetState: string; steps: readonly ModelStep<S…`), `maxPaths` (number), and `priorityTargets` (set of text); returns list of `{ targetState: string; steps: readonly ModelStep<S, E>[]; }`.*

```mermaid
flowchart TD
    s1(["prioritizeSpines"])
    s2["Set selected"]
    s1 --> s2
    s3["Set chosen"]
    s2 --> s3
    s4["Set covered types"]
    s3 --> s4
    s5["Set covered targets"]
    s4 --> s5
    s6["For each [index, spine] in spines.entries()"]
    s5 --> s6
    s7["For each [index, spine] in spines.entries()"]
    s6 --> s7
    s8["For each [index, spine] in spines.entries()"]
    s7 --> s8
    s9(["Return selected"])
    s8 --> s9
```

- Sets the selected to an empty list.
- Sets the chosen to `new Set<number>()`.
- Sets the covered types to `new Set<string>()`.
- Sets the covered targets to `new Set<string>()`.
- Walks through each entry (`index` and `spine`) in `spines.entries()`:
  - Returns the selected if the selected's length is at least the maximum paths.
  - Checks whether any item in the spine's steps satisfies `step.allowed` and `!coveredTypes.has(eventTypeOf(ste…`.
  - When the adds type exists:
    - Adds the index to the chosen.
    - Appends the spine to the selected.
    - Walks through each step in the spine's steps:
      - If `step.allowed`, calls `coveredTypes.add(eventTypeOf(step.event))`.
    - Adds the spine's target state to the covered targets.
- Walks through each entry (`index` and `spine`) in `spines.entries()`:
  - Returns the selected if the selected's length is at least the maximum paths.
  - When `!(chosen.has(index) || !priorityTargets.has(spine.targetState) || coveredTargets.has(spine.targetState))`:
    - Adds the index to the chosen.
    - Appends the spine to the selected.
    - Adds the spine's target state to the covered targets.
- Walks through each entry (`index` and `spine`) in `spines.entries()`:
  - If the selected's length is at least the maximum paths, exits the loop.
  - If `!(chosen.has(index))`, appends the spine to the selected.
- Returns the selected.

*Source: [conformance.ts:358–390](../../../../packages/vibestack/src/conformance.ts#L358-L390)*

### `createPlanStateCache(oracle, ordered, options)`

*Takes `oracle` (`Oracle<S, E>`), `ordered` (list of `PreparedEvent<E>`), and `options` (`PlanOptions<S, E>`); returns `{ maskFor: (state: S) => Uint8Array; isEnabledAt: (state: S, index: number, mask?: Uint8Array<ArrayBufferLike>) => boolean; modeKeyOf: (state: S) => string; abstractKeyOf: (state:…`.*

- Takes the smaller of `48` and `ordered.length`.
- Sorts `Object.entries(options.predicates ?? {})`.
- Sets the indices by type to `new Map<string, number[]>()`.
- Walks through each entry (`idx` and `{ type }`) in `ordered.entries()`:
  - Looks up the type in the indices by type.
  - When the list exists:
    - Appends the index to the list.
  - Otherwise:
    - Saves the type in the indices by type.
- Transforms each item of `[...indicesByType.keys()].sort(compareText)`.
- Sets the object masks to `new WeakMap<object, Uint8Array>()`.
- Sets the prim masks to `new Map<unknown, Uint8Array>()`.
- Helper **`maskFor(state)`:**
  - When the state is set and the state is an object:
    - Looks up `state as object` in the object masks.
    - If the mask is missing, saves `state as object` in the object masks.
    - Returns the mask.
  - Looks up the state in the prim masks.
  - If the mask is missing, saves the state in the prim masks.
  - Returns the mask.
- Helper **`isEnabledAt(state, index, mask)`:**
  - Sets the cached to the entry for the index in mask.
  - Returns whether the cached is 2 if the cached is not 0.
  - Sets the item to the entry for the index in ordered.
  - Calls `oracle.enabled(state, item.raw, item.by)`.
  - Updates `mask[index] = ok ? 2 : 1`.
  - Returns the ok.
- Sets the object mode key to `new WeakMap<object, string>()`.
- Sets the prim mode key to `new Map<unknown, string>()`.
- Helper **`modeKeyOf(state)`:**
  - Sets the is object to state !== null && typeof state === "object.
  - Sets the cached to `objModeKey.get(state as object)` when the is object exists, otherwise `primModeKey.get(state)`.
  - Returns the cached if the cached is present.
  - Calls `maskFor(state)`.
  - Sets the key to "".
  - Walks through each group in the type index groups:
    - Sets the any to false.
    - Walks through each index in the group:
      - When `isEnabledAt(state, idx, mask)`:
        - Updates the any to true.
        - Exits the loop.
    - Updates `key += any ? "1" : "0"`.
  - When the is object exists:
    - Saves `state as object` in the object mode key.
  - Otherwise:
    - Saves the state in the prim mode key.
  - Returns the key.
- Sets the object abstract key to `new WeakMap<object, string>()`.
- Sets the prim abstract key to `new Map<unknown, string>()`.
- Helper **`abstractKeyOf(state)`:**
  - Sets the is object to state !== null && typeof state === "object.
  - Sets the cached to `objAbstractKey.get(state as object)` when the is object exists, otherwise `primAbstractKey.get(state)`.
  - Returns the cached if the cached is present.
  - Sets the key to nothing (`undefined`).
  - When `options.stateKey`:
    - Updates the key to `options.stateKey(state)`.
  - Otherwise:
    - Calls `maskFor(state)`.
    - Sets the enabled bits to "".
    - For let idx = 0; idx < probeCount; idx++:
      - Updates `enabledBits += isEnabledAt(state, idx, mask) ? "1" : "0"`.
    - When the predicate entries' length is missing:
      - Updates the key to the enabled bits.
    - Otherwise:
      - Joins `predicateEntries.map(([, fn]) => (fn(state) ? "1" : "0"))` with "".
      - Updates the key to ``${enabledBits}|${predBits}``.
  - When the is object exists:
    - Saves `state as object` in the object abstract key.
  - Otherwise:
    - Saves the state in the prim abstract key.
  - Returns the key.
- Returns `maskFor`, `isEnabledAt`, `modeKeyOf`, and `abstractKeyOf`.

*Source: [conformance.ts:392–469](../../../../packages/vibestack/src/conformance.ts#L392-L469)*

### `planModel(oracle, events, shape?, options?)`

*Takes `oracle` (`Oracle<S, E>`), `events` (list of `Sent<E>`), optional `shape` (`ComparisonShape`), and optional `options` (`PlanOptions<S, E>`); returns `ModelPlan<S, E>`.*

- Sets the strategy to options.strategy ?? "transitions.
- Sets the include refusals to options.includeRefusals ?? strategy === "transitions.
- Sets the maximum states to the options' maximum states (falling back to 256).
- Sets the maximum depth to the options' maximum depth (falling back to 12).
- Sets the maximum paths to the options' maximum paths (falling back to 64).
- Walks through each entry (`name` and `count`) in `Object.entries({ maxStates, maxDepth, maxPaths })`:
  - Throws an error (`model plan ${name} must be a nonnegative safe integer`) if the count is not safe integer or the count is below 0.
- Calls `orderEventsDiverse(events)`.
- Sorts `[...new Set([...(options.transitions ?? []), ...ordered.map((item) => item.type)])]`.
- Returns an object containing `strategy`, `prefixForTransition`, `coverage`, `states`, and `paths` if the ordered's length is missing or the maximum states is 0 or the maximum paths is 0.
- Sets the output flag to `{ value: options.hasOutput }`.
- Calls `createPlanStateCache(oracle, ordered, options)`.
- Calls `abstractKeyOf(oracle.initial)`.
- Sets the nodes to `[{ concreteKey: canonical(oracle.initial, shape), abstractKey: initialAbstract, sta…`.
- Sets the node by path to `new Map<string, number>([["", 0]])`.
- Sets the seen concrete to `new Set<string>(nodes.map((node) => node.concreteKey))`.
- Sets the abstract count to `new Map<string, number>([[initialAbstract, 1]])`.
- Sets the abstract first to `new Map<string, number>([[initialAbstract, 0]])`.
- Sets the accepted by type to `new Map<string, { nodeIndex: number; step: ModelStep<S, E> }>()`.
- Sets the refused by type to `new Map<string, { nodeIndex: number; step: ModelStep<S, E> }>()`.
- Sets the truncated to false.
- Helper **`inspectRefusals(nodeIndex)`:**
  - Sets the node to the entry for the node index in nodes.
  - Calls `maskFor(node.state)`.
  - Walks through each entry (`idx` and `item`) in `ordered.entries()`:
    - If `!(refusedByType.has(item.type))`, if `!(isEnabledAt(node.state, idx, mask))`, saves the item's type in the refused by type.
- For let i = 0; i < nodes.length; i++:
  - Sets the node to the entry for `i` in nodes.
  - Calls `maskFor(node.state)`.
  - Sets the expanded to `new Set<string>()`.
  - Walks through each entry (`idx` and `item`) in `ordered.entries()`:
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
          - Sets the count to `abstractCount.get(nextAbstract)` (falling back to 0).
          - When `!(count >= MAX_CONCRETE_PER_ABSTRACT)`:
            - When the nodes' length is at least the maximum states:
              - Updates the truncated to true.
              - Skips to the next iteration.
            - Adds the next concrete to the seen concrete.
            - Saves the next abstract in the abstract count.
            - Sets the next index to the nodes' length.
            - Sets the path key to ``${node.pathKey}\0${item.key}`` when `node.pathKey`, otherwise the item's key.
            - Appends an object containing `concreteKey` and `abstractKey` to the nodes.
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
        - Appends an object containing `concreteKey` and `abstractKey` to the nodes.
        - Saves the prefix key in the node by path.
      - Saves the item's type in the accepted by type.
    - Appends the stepped to the prefix.
    - Updates the prefix key to `prefixKey ? `${prefixKey}\0${item.key}` : item.key`.
    - Updates the state to the stepped's after.
    - Calls `abstractKeyOf(state)`.
    - When the abstract first does not contain the next abstract:
      - Sets the index to the nodes' length.
      - Appends an object containing `concreteKey` and `abstractKey` to the nodes.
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
    - If the node's steps is non-empty, appends an object containing `targetState` and `steps` to the candidates.
  - When the strategy is "transitions":
    - Walks through each item in `acceptedByType.values()`:
      - Sets the host to the entry for the node index in nodes.
      - Appends an object containing `targetState` and `steps` to the candidates.
    - Walks through each item in `refusedByType.values()`:
      - Sets the host to the entry for the node index in nodes.
      - If the host's steps is non-empty, appends an object containing `targetState` and `steps` to the candidates.
  - Updates the raw spines to `deduplicateSpines(candidates)`.
  - If the raw spines' length is missing and the include refusals exists and the refused by type's size exceeds 0, updates the raw spines to `[{ targetState: initialAbstract, steps: [] }]`.
- When the raw spines' length exceeds the maximum paths:
  - Sets the refusal targets to `new Set([...refusedByType.values()].map(({ nodeIndex }) => nodes[nodeIndex]!.abstra…`.
  - Updates the raw spines to whether the strategy is `"transitions" ? prioritizeSpines(rawSpines, ma…`.
  - Updates the truncated to true.
- Calls `attachInlineRefusals(oracle.initial, ordered, rawSpines, isEnabledAt, modeKeyOf, includ…`.
- Sets the prefix for transition to `new Map<string, { readonly prefix: readonly Sent<E>[]; readonly event: Sent<E> }>()`.
- Walks through each entry (`type`, `{ nodeIndex`, and `step }`) in the accepted by type:
  - Saves the type in the prefix for transition.
- Sorts `[...new Set(paths.flatMap((p) => p.steps.filter((s) => s.allowed).map((s) => eventTypeOf(s.event))))]`.
- Sorts `[...new Set(paths.flatMap((p) => p.steps.filter((s) => !s.allowed).map((s) => eventTypeOf(s.event))))]`.
- Filters the all transitions to items where `!accepted.includes(t)`.
- Returns an object containing `strategy`, `prefixForTransition`, `states`, and `paths`.

*Source: [conformance.ts:471–675](../../../../packages/vibestack/src/conformance.ts#L471-L675)*

### `validateSent(oracle, found, sent)`

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), and `sent` (`Sent<E>`); returns `string | { event: E; by: unknown; }`.*

Sets `{ by, ...raw }` to the sent, calls `oracle.parseEvent(raw)`, returns ``${show(raw)} is not an event of the spec`` if the event is missing, and returns found.sender ? "the event needs a valid sender" : "the spec's events have no sender when `found.sender ? by` is undefined or the oracle's parse sender is missing or `oracle.parseSender(by) === undefined : by !== undefined`, otherwise returns `event` and `by`.

*Source: [conformance.ts:684–691](../../../../packages/vibestack/src/conformance.ts#L684-L691)*

### `check(oracle, found, driver, options?)`

Run the journeys, deterministic model-based paths, probes of a driver that can `receive`, then seeded random walks; throw a ConformanceError at the first disagreement, shrunk to the fewest events that show it, or an Error at the first probe that fails.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `driver` (`Driver<E, V>`), and optional `options` (`Options<S, V, E>`); asynchronously returns `Promise<{ plans: number; journeys: number; probes: number; walks: number; observed: number; outcomes: Outcome[]; coverage: TransitionCoverage; effects: string; receipts: number | …`.*

```mermaid
flowchart TD
    s1(["check"])
    s2["runner(oracle, found, driver, options)"]
    s1 --> s2
    s3["Set first key"]
    s2 --> s3
    s4["Set ran traces"]
    s3 --> s4
    s5["Set validated cache"]
    s4 --> s5
    s6["Set validatedOf(sent)"]
    s5 --> s6
    s7["For each j in found.journeys"]
    s6 --> s7
    s8["Set plan"]
    s7 --> s8
    s9["Boolean(found.outputShape && driver.observeOu…"]
    s8 --> s9
    s10["Set executed plans"]
    s9 --> s10
    s11["For each modelPath in plan?.paths ?? []"]
    s10 --> s11
    s12["Set probes"]
    s11 --> s12
    s13["Maps each item of found.events ((sent) = { co…"]
    s12 --> s13
    s14["Set object allowed"]
    s13 --> s14
    s15["Set prim allowed"]
    s14 --> s15
    s16["Set allowedForState(state)"]
    s15 --> s16
    s17["rng(seed)"]
    s16 --> s17
    s18["For let w = 0; w walks; w++"]
    s17 --> s18
    s19["Sorts [...new Set([...(found.transitions ?? […"]
    s18 --> s19
    s20["Sorts [...acceptedTransitions]"]
    s19 --> s20
    s21["Sorts [...refusedTransitions]"]
    s20 --> s21
    s22["Set coverage"]
    s21 --> s22
    s23(["Return { plans: executedPlans, journeys: f…"])
    s22 --> s23
```

- Calls `runner(oracle, found, driver, options)` (What `check` and `replay` share: running a trace through the driver beside the oracle, and shrinking one that disagrees.).
- Sets the first key to the first item in the keys.
- Sets the ran traces to `new Set<string>()`.
- Sets the validated cache to `new Map<Sent<E>, { event: E; by: unknown } | string>()`.
- Helper **`validatedOf(sent)`:**
  - Looks up the sent in the validated cache.
  - If the cached is missing, saves the sent in the validated cache.
  - Returns the cached.
- Walks through each `j` in the found's journeys:
  - Transforms each item of its events.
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
    - Transforms each item of its events.
    - Transforms each item of its steps.
    - Awaits `differ(trace, precomputed)`.
    - If the why exists, awaits `fail(`model path "${modelPath.description}"`, trace, why)`.
- Sets the probes to `driver.receive ? await probe(oracle, found, driver, firstKey, run, options.view, pl…`.
- Transforms each item of the found's events.
- Sets the object allowed to `new WeakMap<object, { list: WalkItem[]; set: Set<WalkItem> }>()`.
- Sets the prim allowed to `new Map<unknown, { list: WalkItem[]; set: Set<WalkItem> }>()`.
- Helper **`allowedForState(state)`:**
  - Sets the is object to state !== null && typeof state === "object.
  - Sets the entry to `objAllowed.get(state as object)` when the is object exists, otherwise `primAllowed.get(state)`.
  - When the entry is missing:
    - Filters the prepared walk events to items `({ event, by }) => oracle.enabled(state, event, by)`.
    - Updates the entry to `{ list, set: new Set(list) }`.
    - When the is object exists:
      - Saves `state as object` in the object allowed.
    - Otherwise:
      - Saves the state in the prim allowed.
  - Returns the entry.
- Calls `rng(seed)` (A small seeded generator, so that a walk repeats exactly.).
- For let w = 0; w < walks; w++:
  - Sets the model to `new Map<string, S>()`.
  - Sets the trace to an empty list.
  - Sets the precomputed to an empty list.
  - For let i = 0; i < steps; i++:
    - Sets the key to `keys[Math.floor(random() * keys.length)]`.
    - Sets the state to `model.get(key)` (falling back to the oracle's initial).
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
    - Appends an object containing `event`, `allowed`, and `out` to the precomputed.
  - Awaits `differ(trace, precomputed)`.
  - If the why exists, awaits `fail(`walk ${w + 1} of seed ${seed}`, trace, why)`.
- Sorts `[...new Set([...(found.transitions ?? []), ...found.events.map(eventTypeOf)])]`.
- Sorts `[...acceptedTransitions]`.
- Sorts `[...refusedTransitions]`.
- Sets the coverage to an object containing `total`, `accepted`, and `uncovered`.
- Returns an object containing `plans`, `journeys`, `probes`, and `observed`.

*Source: [conformance.ts:698–802](../../../../packages/vibestack/src/conformance.ts#L698-L802)*

### `replay(oracle, found, driver, trace, options?, from?)`

Run exactly `trace`, saved as `from`, through the application; throw a ConformanceError if it still disagrees, and an Error if it holds an event the spec no longer has, which only a person can bring up to date or delete.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `driver` (`Driver<E, V>`), `trace` (`Trace<E>`), optional `options` (`Options<S, V, E>`), and optional `from` (text).*

Finds the entry in the trace `([, { by, ...event }]) => oracle.parseEvent(event) === unde…`, throws an error if the gone exists, awaits `runner(oracle, found, driver, options).differ(trace)`, and throws `ConformanceError` if the why exists.

*Source: [conformance.ts:808–813](../../../../packages/vibestack/src/conformance.ts#L808-L813)*

### `probe(oracle, found, driver, key, run, view, prefixForTransition, filesOf, filed)`

Each kind of event, after the shortest journey prefix that allows it: malformed, it must be refused and change nothing; with an extra field and fields that change on a second read, it must do what the clean event does, as the application copies what it decodes (SPEC.md, "Using the generated code"). Returns how many were sent.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `driver` (`Driver<E, V>`), `key` (text), `run` (function returning async `Map<string, S` or `string>`), `view` (optional function returning `V)`), `prefixForTransition` (`ReadonlyMap<string, { readonly prefix: readonly Sent<E>[]; …`), `filesOf` (optional function returning list of text), and `filed` (`{ count: number }`); asynchronously returns number.*

```mermaid
flowchart TD
    s1(["probe"])
    s2["Set prefixes"]
    s1 --> s2
    s3["Set after(prefix)"]
    s2 --> s3
    s4["Set sent"]
    s3 --> s4
    s5["Set typeOf(e)"]
    s4 --> s5
    s6["For each type in new Set(found.events.map(typ…"]
    s5 --> s6
    s7(["Return sent"])
    s6 --> s7
```

- Sets the prefixes to `[[], ...found.journeys.flatMap((j) => j.events.map((_, i) => j.events.slice(0, i + …`.
- Helper **`after(prefix)`** — Delegates to `prefix.reduce<S>((s, { by, ...e }) => { const t = transition(oracle, found, s, e, by); …`.
- Sets the sent to 0.
- Helper **`typeOf(e)`** — Returns `(e as { type: string }).type`.
- Walks through each type in `new Set(found.events.map(typeOf))`:
  - Calls `prefixForTransition?.get(type)`.
  - Filters the found's events to items where `typeOf(e)` is the type.
  - Sets `[prefix, sample]` to `[[...planned.prefix], planned.event] as const` when the planned exists, otherwise `prefixes.flatMap((p) => s…`.
  - Sets `{ by, ...event }` to the sample.
  - Awaits `run(prefix.map((e) => [key, e]))`.
  - Throws an error (`conformance to ${found.source}: before probing ${type}: ${model}`) if the model is a string.
  - Looks up the key in the model.
  - Filters `Object.keys(event)` to items where `f` is not "type".
  - Sets the malformed to `[{ ...event, type: `${type}?` }, ...fields.flatMap((f) => [{ ...event, [f]: 1.5 }, …`.
  - Sets the read to `new Set<string>()`.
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

*Takes `x`; returns text or number or yes/no flag.*

Returns whether `typeof x === "number" ? x + 1_000_000 : typeof x === "string" ? `${x}?` : typeof x === "b…`.

*Source: [conformance.ts:866](../../../../packages/vibestack/src/conformance.ts#L866)*

### `lines(trace)`

*Takes `trace` (`Trace<E>`); returns text.*

Joins `trace.map(([k, e]) => `  ${k} ${show(e)}`)` with "\n".

*Source: [conformance.ts:868](../../../../packages/vibestack/src/conformance.ts#L868)*

### `runner(oracle, found, driver, options)`

What `check` and `replay` share: running a trace through the driver beside the oracle, and shrinking one that disagrees.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `driver` (`Driver<E, V>`), and `options` (`Options<S, V, E>`); returns `{ differ: (trace: Trace<E>, precomputed?: readonly (PrecomputedStep<S, E> | undefined)[]) => Promise<string | undefined>; run: (trace: Trace<E>, precomputed?: readonly (Precompute…`.*

- Sets `{ view, keys = ["a", "b"], walks = 1, s…` to the options.
- Throws an error (`the simulator found no events of ${found.source}`) if the found's events length is missing.
- Throws an error ("conformance keys must be distinct nonempty strings") if the keys' length is missing or `keys.some((key) => typeof key !== "string" || !key)` or `new Set(keys).size` is not the keys' length.
- Walks through each entry (`name` and `count`) in `Object.entries({ walks, steps, seed })`:
  - Throws an error (`conformance ${name} must be a nonnegative safe integer`) if the count is not safe integer or the count is below 0.
- Sets the wanted to the options' receipts.
- Throws an error ("conformance receipts needs a driver with observeReceipts") if the wanted exists and the driver's observe receipts is missing.
- Walks through each entry (`step` and `effects`) in `Object.entries(wanted ?? {})`:
  - Throws an error if `found.transitions` and `!found.transitions.includes(step)`.
  - Throws an error (`conformance receipts of ${step} must be a list of effect names`) if the effects is set and the effects is not an array or `effects.some((effect) => typeof effect !== "string")`.
- Helper **`filesOf(step)`** — Returns whether the wanted exists and `Object.hasOwn(wanted, step) ? wanted[step] : undefined`.
- Sets the seen to `new Set<string>()`.
- Sets the filed to `{ count: 0 }`.
- Sets the outcomes to `new Set<Outcome>()`.
- Sets the accepted transitions to `new Set<string>()`.
- Sets the refused transitions to `new Set<string>()`.
- Helper **`run(trace, precomputed)`:**
  - Awaits `driver.reset()`.
  - Sets the model to `new Map<string, S>()`.
  - Sets the expected canonical to `new Map<string, string>()`.
  - Sets the obs shape to "scalar" when the view exists, otherwise the found's shape.
  - Calls `canonical(view ? view(oracle.initial) : oracle.initial, obsShape)`.
  - Walks through each key in the keys:
    - Awaits `driver.observe(key)`.
    - Calls `compareObservationWithCanonical(oracle, found, oracle.initial, raw, view, initialWant)`.
    - Returns ``initial ${key}: ${problem}`` if the problem exists.
    - Saves the key in the model.
    - Saves the key in the expected canonical.
  - Walks through each entry (`i`, `[key`, and `sent]`) in `trace.entries()`:
    - Sets the at to ``event ${i + 1}, ${key} ${show(sent)}``.
    - Returns ``${at}: unknown entity key ${show(key)} (driver keys: ${show(keys)})`` if the model does not contain the key.
    - Sets `{ by, ...rawEvent }` to the sent.
    - Looks up the key in the model.
    - Sets the cached to `precomputed?.[i]`.
    - Sets the applied to the cached (falling back to `transition(oracle, found, before, rawEvent, by)`).
    - Returns ``${at}: ${applied}`` if the applied is a string.
    - Sets `{ event, allowed, after, out }` to the applied.
    - Awaits `driver.dispatch(key, event, by)`.
    - Returns ``${at}: dispatch returned ${show(did)}; it returns "accepted" or "refused" and throws oth…` if the did is neither "accepted" nor "refused".
    - Adds the did to the outcomes.
    - Returns ``${at}: the spec ${allowed ? "allows" : "refuses"} it, the application ${did} it`` if `allowed !== (did === "accepted")`.
    - When the allowed exists:
      - Calls `acceptedTransitions.add(eventTypeOf(event))`.
    - Otherwise:
      - Calls `refusedTransitions.add(eventTypeOf(event))`.
    - When `found.outputShape` and `driver.observeOutput`:
      - Awaits `driver.observeOutput(key)`.
      - Returns ``${at}: emitted effects differ from the spec`` if `canonical(actual, found.outputShape)` is not `canonical(out, found.outputShape)`.
    - When `driver.observeReceipts`:
      - Awaits `driver.observeReceipts(key)`.
      - Calls `receiptProblem(oracle, found, event, allowed, receipts, filesOf(eventTypeOf(event)))` (What is wrong with the receipts the application filed for `event`, which the spec `allowed` or refused: each is a debt, or of this machine and for `event` where the spec accepted it; and, where `files` names the effects an accepted event of its transition files, exactly those, once each.).
      - Returns ``${at}: ${problem}`` if the problem exists.
      - Updates `filed.count += (receipts as unknown[]).length`.
    - When the after is not the before:
      - Saves the key in the model.
      - Removes the key from the expected canonical.
    - Walks through each entry (`k` and `state`) in the model:
      - Awaits `driver.observe(k)`.
      - Looks up the want for `k` in the expected canonical, creating one with `canonical(view ? view(state) : state, obsShape)` if absent.
      - Calls `compareObservationWithCanonical(oracle, found, state, raw, view, want)`.
      - Returns ``${at}: ${k} ${problem}`` if the problem exists.
      - Adds `have!` to the seen.
  - Returns the model.
- Helper **`differ(trace, precomputed)`** — Awaits `run(trace, precomputed)`, then returns whether `typeof r` is `"string" ? r : undefined`.
- Helper **`fail(what, trace, initialWhy)`:**
  - Sets the why to the initial why.
  - For let i = trace.length - 1; i >= 0; i--:
    - Calls `trace.toSpliced(i, 1)`.
    - Awaits `differ(shorter)`.
    - When the next why exists:
      - Updates the trace to the shorter.
      - Updates the why to the next why.
  - Throws `ConformanceError`.
- Returns an object containing `differ`, `fail`, `outcomes`, and `refusedTransitions`.

*Source: [conformance.ts:871–959](../../../../packages/vibestack/src/conformance.ts#L871-L959)*

### `serializeCanonical(raw, shape, seen?)`

*Takes `raw`, `shape` (`ComparisonShape`), and optional `seen` (set of `object`); returns optional text.*

- Sets the value to the raw.
- If the value is set and the value is an object and the value's to JSON is a function, updates the value to `value.toJSON()`.
- Returns "null" if the value is not set.
- Sets `t` to `typeof value`.
- If `t` is "string", serializes `value` to JSON.
- Returns Number.isFinite(value) ? String(value) : "null if `t` is "number".
- Returns value ? "true" : "false if `t` is "boolean".
- Returns nothing (`undefined`) if `t` is "undefined" or `t` is "function" or `t` is "symbol".
- If `t` is "bigint", serializes `value.toString()` to JSON.
- Throws an error ("Cannot canonically serialize a circular structure") if the seen already contains `value as object`.
- Adds `value as object` to the seen.
- Runs with guaranteed cleanup:
  - When `value instanceof Map`:
    - Sets the map shape to the shape's map when the shape is not "scalar" and `"map" in shape`, otherwise "scalar".
    - Sets the entries to an empty list.
    - Walks through each entry (`k` and `v`) in `value.entries()`:
      - Sets the ks to serializeCanonical(k, "scalar", seen) ?? "null.
      - Sets the vs to serializeCanonical(v, mapShape, seen) ?? "null.
      - Appends ``[${ks},${vs}]`` to the entries.
    - If the entries' length exceeds 1, sorts `entries`.
    - Returns ``Map:[${entries.join(",")}]``.
  - When `value instanceof Set`:
    - Sets the set element to the shape's set when the shape is not "scalar" and `"set" in shape`, otherwise "scalar".
    - Sets the items to an empty list.
    - Walks through each entry in `value.values()`:
      - Appends serializeCanonical(entry, setElement, seen) ?? "null to the items.
    - If the items' length exceeds 1, sorts `items`.
    - Returns ``Set:[${items.join(",")}]``.
  - Sets the current to whether the shape is not "scalar" and `"variants" in shape ? (typeof value.tag` is `"string" && Objec…`.
  - When the value is an array:
    - Sets the set element to the current's set when the current is not "scalar" and `"set" in current`, otherwise nothing (`undefined`).
    - Sets the element to the set element (falling back to whether the current is not "scalar" and `"list" in current ? current.list : "scalar"`).
    - Sets the length to the value's length.
    - Returns "[]" if the length is 0.
    - Sets the items to `new Array<string>(len)`.
    - For let i = 0; i < len; i++:
      - Updates `items[i] = serializeCanonical(value[i], element, seen) ?? "null"`.
    - If the set element is present and the length exceeds 1, sorts `items`.
    - Returns ``[${items.join(",")}]``.
  - Lists the keys of `value`.
  - Returns "{}" if the keys is empty.
  - If the keys' length exceeds 1, sorts `keys`.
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

*Takes `value` and `shape` (`ComparisonShape`); returns text.*

Calls `serializeCanonical(value, shape)`, throws an error ("an observation must be a JSON value") if the result is missing, and returns the result.

*Source: [conformance.ts:1034–1038](../../../../packages/vibestack/src/conformance.ts#L1034-L1038)*

### `show(x)`

*Takes `x`; returns text.*

Returns `JSON.stringify(x, (_k, v) => (typeof v === "bigint" ? v.toString() : v))` (falling back to `String(x)`).

*Source: [conformance.ts:1040](../../../../packages/vibestack/src/conformance.ts#L1040)*

### `rng(seed)`

A small seeded generator, so that a walk repeats exactly.

*Takes `seed` (number); returns function returning number.*

Sets `s` to whether `seed >>> 0` or `1`, then returns `() => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32)`.

*Source: [conformance.ts:1043–1046](../../../../packages/vibestack/src/conformance.ts#L1043-L1046)*

### `transition(oracle, found, before, raw, by)`

Validate an input once for both driver and recorded-trace conformance.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `before` (`S`), `raw`, and `by`; returns `string | { event: E; allowed: boolean; after: S; out?: unknown; }`.*

- Calls `oracle.parseEvent(raw)`.
- Returns ``${show(raw)} is not an event of the spec`` if the event is missing.
- Returns found.sender ? "the event needs a valid sender" : "the spec's events have no sender if `found.sender ? by` is undefined or the oracle's parse sender is missing or `oracle.parseSender(by) === undefined : by !== undefined`.
- Calls `oracle.step(before, event, by)`.
- Sets `{ state: after, out }` to `result as { state: S; out: unknown }` when `found.outputShape`, otherwise `{ state: result as S, ou…`.
- Returns an object containing `event`, `event`, and `after`.

*Source: [conformance.ts:1052–1060](../../../../packages/vibestack/src/conformance.ts#L1052-L1060)*

### `receiptProblem(oracle, found, event, allowed, receipts, files?)`

What is wrong with the receipts the application filed for `event`, which the spec `allowed` or refused: each is a debt, or of this machine and for `event` where the spec accepted it; and, where `files` names the effects an accepted event of its transition files, exactly those, once each.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `event` (`E`), `allowed` (yes/no flag), `receipts`, and optional `files` (list of text); returns optional text.*

```mermaid
flowchart TD
    s1(["receiptProblem"])
    s2{"the receipts is not an array?"}
    s1 --> s2
    s3["Return the application's receipts are ${sho…"]
    s2 -- "Yes" --> s3
    s4["For each r in receipts as Filed[]"]
    s2 --> s4
    s5["Sorts (receipts as Filed[]).filter((r) = r.st…"]
    s4 --> s5
    s6{"the allowed exists and the files exists and…?"}
    s5 --> s6
    s7["Return the application filed receipts of ${…"]
    s6 -- "Yes" --> s7
```

- Returns ``the application's receipts are ${show(receipts)}, not a list`` if the receipts is not an array.
- Walks through each `r` in `receipts as Filed[]`:
  - Sets the debt to whether its step is null.
  - Returns ``${show(r)} is not a receipt that fileReceipt or fileDebt made`` if `r` is missing or `r` is not an object or its spec is not a string or its effect is not a string or `!(debt ? r.event === null : typeof r.step === …`.
  - Returns ``the application filed a receipt of ${r.effect} for ${r.spec}, not for ${found.spec}`` if its spec is not the found's spec.
  - When `!(debt)`:
    - Returns ``the application filed a receipt of ${r.effect} for an event the spec refuses`` if the allowed is missing.
    - Calls `oracle.parseEvent(r.event)`.
    - Returns ``the application filed a receipt of ${r.effect} for ${show(r.event)}, not for the event t…` if its step is not `eventTypeOf(event)` or the parsed is missing or `canonical(parsed, "scalar")` is not `canonical(event, "scalar")`.
- Sorts `(receipts as Filed[]).filter((r) => r.step !== null).map((r) => r.effect)`.
- Returns ``the application filed receipts of ${show(got)}, where each ${eventTypeOf(event)} the spe…` if the allowed exists and the files exists and `show(got)` is not `show([...files].sort(compareText))`.

*Source: [conformance.ts:1067–1083](../../../../packages/vibestack/src/conformance.ts#L1067-L1083)*

### `compareObservationWithCanonical(oracle, found, expected, raw, view?, knownWant?)`

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `expected` (`S`), `raw`, optional `view` (function returning `V`), and optional `knownWant` (text); returns `{ problem?: string; have?: string; }`.*

- Sets the actual to the raw when the view exists, otherwise `oracle.parseState(raw)`.
- Returns `{ problem: `reads back as ${show(raw)}, which is not a state the spec allows` }` if the actual is missing.
- Sets the shape to "scalar" when the view exists, otherwise the found's shape.
- Sets the want to the known want (falling back to `canonical(view ? view(expected) : expected, shape)`).
- Calls `canonical(actual, shape)`.
- Returns whether the want is `have ? { have } : { problem: `should be ${want}, but the application has ${have}…`.

*Source: [conformance.ts:1085–1092](../../../../packages/vibestack/src/conformance.ts#L1085-L1092)*

### `compareObservation(oracle, found, expected, raw, view?)`

Compare what the real application exposed, keeping sets independent of their iteration order.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), `expected` (`S`), `raw`, and optional `view` (function returning `V`); returns optional text.*

Returns `compareObservationWithCanonical(oracle, found, expected, raw, view).problem`.

*Source: [conformance.ts:1095–1097](../../../../packages/vibestack/src/conformance.ts#L1095-L1097)*

### `departure(oracle, found, lines)`

The first disagreement in a recorded trace. At least one real state must have been observed.

*Takes `oracle` (`Oracle<S, E>`), `found` (`Found<E>`), and `lines` (list of any value); returns optional `{ line: number; why: string; }`.*

```mermaid
flowchart TD
    s1(["departure"])
    s2["Set current"]
    s1 --> s2
    s3["Set observed"]
    s2 --> s3
    s4["For each [i, raw] in lines.entries()"]
    s3 --> s4
    s5{"the observed is missing?"}
    s4 --> s5
    s6["Return { line: Math.max(1, lines.length), w…"]
    s5 -- "Yes" --> s6
```

- Sets the current to the oracle's initial.
- Sets the observed to 0.
- Walks through each entry (`i` and `raw`) in `lines.entries()`:
  - Helper **`fail(why)`** — Returns `{ line: i + 1, why }`.
  - If the raw is missing or the raw is not an object or the raw is an array or `Object.keys(raw).some((key) => !["event", "by", "state", "out", "receipts"].includ…`, delegates to `fail(`${show(raw)} is not {event?, by?, state?, out?, receipts?}`)`.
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
- Returns an object containing `line` and `why` if the observed is missing.

*Source: [conformance.ts:1100–1134](../../../../packages/vibestack/src/conformance.ts#L1100-L1134)*
