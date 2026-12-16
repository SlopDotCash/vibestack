# plain-properties.ts

*Source: [packages/vibestack/src/testing/plain-properties.ts](../../../../../packages/vibestack/src/testing/plain-properties.ts) · TypeScript · rev `203332517a89`*

## Overview

```mermaid
flowchart LR
    generateMalformedPayloads["generateMalformedPayloads"]
    wireValue["wireValue"]
    collectParsedUnique["collectParsedUnique"]
    discoverCandidateEvents["discoverCandidateEvents"]
    discoverCandidateSenders["discoverCandidateSenders"]
    generateMalformedPayloads --> wireValue
    collectParsedUnique --> wireValue
    discoverCandidateEvents --> collectParsedUnique
    discoverCandidateSenders --> collectParsedUnique
```

## Data Shapes & Contracts

### `StandardSchemaLike` *(Data Shape)* · [plain-properties.ts:10–16](../../../../../packages/vibestack/src/testing/plain-properties.ts#L10-L16)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **"~standard"** | `{ readonly version: 1; readonly vendor: string; readonly validate: (val…` | required, read-only |

### `PlainStoreModule` *(Data Shape)* · [plain-properties.ts:18–35](../../../../../packages/vibestack/src/testing/plain-properties.ts#L18-L35)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **initial** | any value | required, read-only |
| **step** | function returning any value | required, read-only |
| **enabled** | function returning yes/no flag | required, read-only |
| **inv** | function returning yes/no flag | optional, read-only |
| **parseEvent** | function returning any value | required, read-only |
| **parseState** | function returning any value | required, read-only |
| **parseSender** | function returning any value | optional, read-only |
| **decodeEvent** | function returning `PlainResult<any>` | required, read-only |
| **decodeState** | function returning `PlainResult<any>` | required, read-only |
| **decodeSender** | function returning `PlainResult<any>` | optional, read-only |
| **StandardSchemas** | `{ readonly Event?: StandardSchemaLike; readonly State?: StandardSchemaL…` | optional, read-only |
| **admits** | map from text to list of any value | optional, read-only |

### `StorePropertyOptions` *(Data Shape)* · [plain-properties.ts:37–43](../../../../../packages/vibestack/src/testing/plain-properties.ts#L37-L43)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **runs** | number | optional, read-only |
| **seed** | number | optional, read-only |
| **sampleEvents** | list of any value | optional, read-only |
| **sampleSenders** | list of any value | optional, read-only |
| **maxTraceLength** | number | optional, read-only |

### `SeededRng` *(Class)* · [plain-properties.ts:45–67](../../../../../packages/vibestack/src/testing/plain-properties.ts#L45-L67)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **state** | number | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`PlainResult`** | type | `{ readonly ok: true; readonly value: A } \| { readonly ok: false; readonly error: E }` | [plain-properties.ts:6–8](../../../../../packages/vibestack/src/testing/plain-properties.ts#L6-L8) |

## Behavior

### `SeededRng.nextUint32()`

*Returns number.*

Sets `t` to `this.state += 0x6d2b79f5`, updates `t` to whether `Math.imul(t ^ (t >>> 15), t | 1)`, updates `t ^= t + Math.imul(t ^ (t >>> 7), t | 61)`, and returns whether `(t ^ (t >>> 14)) >>> 0`.

*Source: [plain-properties.ts:52–57](../../../../../packages/vibestack/src/testing/plain-properties.ts#L52-L57)*

### `SeededRng.int(min, max)`

*Takes `min` (number) and `max` (number); returns number.*

Returns the minimum when the maximum is at most the minimum, otherwise returns `min + (this.nextUint32() % (max - min + 1))`.

*Source: [plain-properties.ts:59–62](../../../../../packages/vibestack/src/testing/plain-properties.ts#L59-L62)*

### `SeededRng.pick(items)`

*Takes `items` (list of `T`); returns `T`.*

Returns `items[this.int(0, items.length - 1)]`.

*Source: [plain-properties.ts:64–66](../../../../../packages/vibestack/src/testing/plain-properties.ts#L64-L66)*

### `wireValue(value)`

*Takes `value`.*

```mermaid
flowchart TD
    s1(["wireValue"])
    s2{"the value is a bigint?"}
    s1 --> s2
    s3["value.toString()"]
    s2 -- "Yes" --> s3
    s4{"the value is not an object?"}
    s2 --> s4
    s5["Return value"]
    s4 -- "Yes" --> s5
    s6{"value instanceof Set?"}
    s4 --> s6
    s7["Maps each item of [...value] (wireValue)"]
    s6 -- "Yes" --> s7
    s8{"value instanceof Map?"}
    s6 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
    s10{"the value is an array?"}
    s8 --> s10
    s11["Maps each item of value (wireValue)"]
    s10 -- "Yes" --> s11
    s12["Set out"]
    s10 --> s12
    s13["For each [k, v] in Object.entries(value)"]
    s12 --> s13
    s14(["Return out"])
    s13 --> s14
```

- If the value is a bigint, delegates to `value.toString()`.
- Returns the value if the value is not an object.
- If `value instanceof Set`, transforms each item of `[...value]`.
- When `value instanceof Map`:
  - Sets the out to an empty object.
  - Walks through each entry (`k` and `v`) in `value.entries()`:
    - Updates `out[String(k)] = wireValue(v)`.
  - Returns the out.
- If the value is an array, transforms each item of the value.
- Sets the out to an empty object.
- Walks through each entry (`k` and `v`) in `Object.entries(value)`:
  - Updates `out[k] = wireValue(v)`.
- Returns the out.

*Source: [plain-properties.ts:69–82](../../../../../packages/vibestack/src/testing/plain-properties.ts#L69-L82)*

### `deepEqual(a, b)`

*Takes `a` and `b`; returns yes/no flag.*

```mermaid
flowchart TD
    s1(["deepEqual"])
    s2{"Object.is(a, b)?"}
    s1 --> s2
    s3["Return true"]
    s2 -- "Yes" --> s3
    s4{"typeof a is not typeof b or a is not set or…?"}
    s2 --> s4
    s5["Return false"]
    s4 -- "Yes" --> s5
    s6{"a is an array or b is an array?"}
    s4 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8{"a instanceof Set or b instanceof Set?"}
    s6 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
    s10{"a instanceof Map or b instanceof Map?"}
    s8 --> s10
    s11["Handle branch"]
    s10 -- "Yes" --> s11
    s12["Sorts Object.keys(a)"]
    s10 --> s12
    s13["Sorts Object.keys(b)"]
    s12 --> s13
    s14{"the keys a's length is not the keys b's len…?"}
    s13 --> s14
    s15["Return false"]
    s14 -- "Yes" --> s15
    s16["Checks whether every item in keysA matches ((…"]
    s14 --> s16
```

- Returns true if `Object.is(a, b)`.
- Returns false if `typeof a` is not `typeof b` or `a` is not set or `b` is not set or `a` is not an object or `b` is not an object.
- When `a` is an array or `b` is an array:
  - Returns false if `a` is not an array or `b` is not an array or the a's length is not the b's length.
  - Checks whether every item in `a` `(item, idx) => deepEqual(item, b[idx])`.
- When `a instanceof Set` or `b instanceof Set`:
  - Returns false if `!(a instanceof Set)` or `!(b instanceof Set)` or the a's size is not the b's size.
  - Sets the array a to `[...a]`.
  - Sets the array b to `[...b]`.
  - Checks whether every item in the array a satisfies `arrB.some((other) => deepEqual(item, other))`.
- When `a instanceof Map` or `b instanceof Map`:
  - Returns false if `!(a instanceof Map)` or `!(b instanceof Map)` or the a's size is not the b's size.
  - Walks through each entry (`k` and `v`) in `a.entries()`:
    - Returns false if `b` does not contain `k` or `!deepEqual(v, b.get(k))`.
  - Returns true.
- Sorts `Object.keys(a)`.
- Sorts `Object.keys(b)`.
- Returns false if the keys a's length is not the keys b's length.
- Checks whether every item in the keys a `(k, i) => k === keysB[i] && deepEqual((a as Record<string, …`.

*Source: [plain-properties.ts:84–108](../../../../../packages/vibestack/src/testing/plain-properties.ts#L84-L108)*

### `isStandardValid(schema, input)`

*Takes `schema` (`StandardSchemaLike`) and `input`; returns `{ ok: true; value: unknown; } | { ok: false; }`.*

Calls `schema["~standard"].validate(input)`, then returns `{ ok: false }` when `"issues" in res`, otherwise returns `{ ok: true, value: res.value }`.

*Source: [plain-properties.ts:110–114](../../../../../packages/vibestack/src/testing/plain-properties.ts#L110-L114)*

### `generateMalformedPayloads(rng, template, count)`

*Takes `rng` (`SeededRng`), `template`, and `count` (number); returns list of any value.*

```mermaid
flowchart TD
    s1(["generateMalformedPayloads"])
    s2["Set base"]
    s1 --> s2
    s3["Set out"]
    s2 --> s3
    s4["Set wrong values"]
    s3 --> s4
    s5["wireValue(template)"]
    s4 --> s5
    s6["For let i = 0; i count; i += 1"]
    s5 --> s6
    s7(["Return out"])
    s6 --> s7
```

- Sets the base to `[ undefined, null, true, false, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATI…`.
- Sets the out to `[...base]`.
- Sets the wrong values to `[null, undefined, true, "bad", -1, 3.14159, {}, [null, "bad"]]`.
- Calls `wireValue(template)`.
- For let i = 0; i < count; i += 1:
  - When the wired exists and the wired is an object and the wired is not an array:
    - Sets the object to the wired.
    - Lists the keys of `obj`.
    - When the keys is non-empty:
      - Calls `rng.int(0, 3)`.
      - Sets the copy to `{ ...obj }`.
      - When the mode pick is 0:
        - Reads `delete copy[rng.pick(keys)]`.
        - Appends the copy to the out.
      - Otherwise:
        - When the mode pick is 1:
          - Calls `rng.pick(keys)`.
          - Sets the original to the entry for the target key in copy.
          - Calls `rng.pick(wrongValues.filter((v) => typeof v !== typeof original))`.
          - Updates `copy[targetKey] = replacement`.
          - Appends the copy to the out.
        - Otherwise:
          - When the mode pick is 2 and `"type" in copy`:
            - Updates `copy.type = `__invalid_${rng.int(1, 9999)}``.
            - Appends the copy to the out.
          - Otherwise:
            - Appends `{ [`__unexpected_${rng.int(1, 999)}`]: rng.pick(wrongValues…` to the out.
      - Skips to the next iteration.
  - Appends `{ [`__malformed_${i}`]: rng.pick(wrongValues) }` to the out.
- Returns the out.

*Source: [plain-properties.ts:116–166](../../../../../packages/vibestack/src/testing/plain-properties.ts#L116-L166)*

### `collectParsedUnique(candidates, parse)`

*Takes `candidates` (list of any value) and `parse` (function returning any value); returns list of any value.*

```mermaid
flowchart TD
    s1(["collectParsedUnique"])
    s2["Set found"]
    s1 --> s2
    s3["Set seen"]
    s2 --> s3
    s4["For each candidate in candidates"]
    s3 --> s4
    s5(["Return found"])
    s4 --> s5
```

- Sets the found to an empty list.
- Sets the seen to `new Set<string>()`.
- Walks through each candidate in the candidates:
  - Calls `parse(candidate)`.
  - When the parsed is present:
    - Serializes `wireValue(parsed)` to JSON.
    - When `!(seen.has(key))`:
      - Adds the key to the seen.
      - Appends the parsed to the found.
- Returns the found.

*Source: [plain-properties.ts:168–180](../../../../../packages/vibestack/src/testing/plain-properties.ts#L168-L180)*

### `discoverCandidateEvents(store, sampleEvents?)`

*Takes `store` (`PlainStoreModule`) and optional `sampleEvents` (list of any value); returns list of any value.*

```mermaid
flowchart TD
    s1(["discoverCandidateEvents"])
    s2["Set candidates"]
    s1 --> s2
    s3{"store.admits?"}
    s2 --> s3
    s4["Handle branch"]
    s3 -- "Yes" --> s4
    s5["collectParsedUnique(candidates, (c) = store.p…"]
    s3 --> s5
```

- Sets the candidates to `[...(sampleEvents ?? [])]`.
- When `store.admits`:
  - Walks through each event type in `Object.keys(store.admits)`:
    - Appends `{ type: eventType }` to the candidates.
    - Walks through each `n` in `[0, 1, 2, 5]`:
      - Appends `{ type: eventType, amount: n }` to the candidates.
- Delegates to `collectParsedUnique(candidates, (c) => store.parseEvent(c))`.

*Source: [plain-properties.ts:182–193](../../../../../packages/vibestack/src/testing/plain-properties.ts#L182-L193)*

### `discoverCandidateSenders(store, sampleSenders?)`

*Takes `store` (`PlainStoreModule`) and optional `sampleSenders` (list of any value); returns list of any value.*

```mermaid
flowchart TD
    s1(["discoverCandidateSenders"])
    s2{"the store's parse sender is missing?"}
    s1 --> s2
    s3["Return []"]
    s2 -- "Yes" --> s3
    s4["Set candidates"]
    s2 --> s4
    s5{"store.admits?"}
    s4 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7["collectParsedUnique(candidates, (c) = store.p…"]
    s5 --> s7
```

- Returns an empty list if the store's parse sender is missing.
- Sets the candidates to `[...(sampleSenders ?? [])]`.
- When `store.admits`:
  - Walks through each roles in `Object.values(store.admits)`:
    - Walks through each role in the roles:
      - Appends the role to the candidates.
- Delegates to `collectParsedUnique(candidates, (c) => store.parseSender!(c))`.

*Source: [plain-properties.ts:195–204](../../../../../packages/vibestack/src/testing/plain-properties.ts#L195-L204)*

### `unwrapNextState(store, stepped)`

*Takes `store` (`PlainStoreModule`) and `stepped`.*

- When the stepped exists and the stepped is an object and `"state" in stepped` and `"out" in stepped`:
  - Sets the candidate to `(stepped as { state: unknown }).state`.
  - Returns the candidate if `store.parseState(wireValue(candidate))` is not undefined.
- Returns the stepped.

*Source: [plain-properties.ts:206–212](../../../../../packages/vibestack/src/testing/plain-properties.ts#L206-L212)*

### `describeStoreProperties(name, store, options?)`

Zero-Effect property-based test suite for generated plain TypeScript stores (`gen/*.store.ts`). Verifies `parseState`/`decodeState`, `parseEvent`/`decodeEvent`, `parseSender`/`decodeSender`, `StandardSchemas` roundtrips, invalid-input rejection, and `inv(step(s, e))` preservation.

*Takes `name` (text), `store` (`PlainStoreModule`), and optional `options` (`StorePropertyOptions`).*

- Calls `profile(mode)`.
- Sets the runs to the options' runs (falling back to `Math.min(fuzz.runs, 200)`).
- Sets the seed to the options' seed (falling back to the fuzz's seed).
- Sets the maximum trace length to the options' maximum trace length (falling back to 25).
- Calls `describe(name, () => { it("parseState / decodeState / StandardSchemas.State roundtrip i…`.

*Source: [plain-properties.ts:219–380](../../../../../packages/vibestack/src/testing/plain-properties.ts#L219-L380)*
