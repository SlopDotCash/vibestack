# plain-properties.ts

*Source: [packages/vibestack/src/testing/plain-properties.ts](../../../../../packages/vibestack/src/testing/plain-properties.ts) · TypeScript · rev `203332517a89`*

## Types & Contracts

- **`PlainResult`** *(type)* — | { readonly ok: true; readonly value: A } | { readonly ok: false; readonly error: E } · [plain-properties.ts:6–8](../../../../../packages/vibestack/src/testing/plain-properties.ts#L6-L8)
- **`StandardSchemaLike`** *(interface)* — readonly `"~standard": { readonly version: 1; readonly vendor: string; readonly validate: (val…` · [plain-properties.ts:10–16](../../../../../packages/vibestack/src/testing/plain-properties.ts#L10-L16)
- **`PlainStoreModule`** *(interface)* — readonly `initial: unknown`, readonly `step: (state: any, event: any, by?: any) => any`, readonly `enabled: (state: any, event: any, by?: any) => boolean`, readonly `inv?: (state: any) => boolean`, readonly `parseEvent: (input: unknown) => any`, readonly `parseState: (input: unknown) => any`, readonly `parseSender?: (input: unknown) => any`, readonly `decodeEvent: (input: unknown) => PlainResult<any>`, readonly `decodeState: (input: unknown) => PlainResult<any>`, readonly `decodeSender?: (input: unknown) => PlainResult<any>`, readonly `StandardSchemas?: { readonly Event?: StandardSchemaLike; readonly State?: StandardSchemaL…`, readonly `admits?: Record<string, readonly unknown[]>` · [plain-properties.ts:18–35](../../../../../packages/vibestack/src/testing/plain-properties.ts#L18-L35)
- **`StorePropertyOptions`** *(interface)* — readonly `runs?: number`, readonly `seed?: number`, readonly `sampleEvents?: readonly unknown[]`, readonly `sampleSenders?: readonly unknown[]`, readonly `maxTraceLength?: number` · [plain-properties.ts:37–43](../../../../../packages/vibestack/src/testing/plain-properties.ts#L37-L43)
- **`SeededRng`** *(class)* — `state: number` · [plain-properties.ts:45–67](../../../../../packages/vibestack/src/testing/plain-properties.ts#L45-L67)

## Behavior

### `SeededRng.nextUint32()`

*Returns `number`.*

Computes `t` as `this.state += 0x6d2b79f5`, updates `t = Math.imul(t ^ (t >>> 15), t | 1)`, updates `t ^= t + Math.imul(t ^ (t >>> 7), t | 61)`, and returns `(t ^ (t >>> 14)) >>> 0`.

*Source: [plain-properties.ts:52–57](../../../../../packages/vibestack/src/testing/plain-properties.ts#L52-L57)*

### `SeededRng.int(min, max)`

*Takes `min: number`, `max: number`; returns `number`.*

Returns `min` if `max` is at most `min`, then returns `min + (this.nextUint32() % (max - min + 1))`.

*Source: [plain-properties.ts:59–62](../../../../../packages/vibestack/src/testing/plain-properties.ts#L59-L62)*

### `SeededRng.pick(items)`

*Takes `items: readonly T[]`; returns `T`.*

Returns `items[this.int(0, items.length - 1)]`.

*Source: [plain-properties.ts:64–66](../../../../../packages/vibestack/src/testing/plain-properties.ts#L64-L66)*

### `wireValue(value)`

- If `value` is a bigint, returns the result of `value.toString()`.
- Returns `value` if `value` is null or `value` is not an object.
- If `value instanceof Set`, returns the result of `[...value].map(wireValue)`.
- **If** `value instanceof Map`:
  - Computes `out` as `{}`.
  - **For const [k, v] of value.entries():**
    - Updates `out[String(k)] = wireValue(v)`.
  - Returns `out`.
- If `Array.isArray(value)`, returns the result of `value.map(wireValue)`.
- Computes `out` as `{}`.
- **For const [k, v] of Object.entries(value):**
  - Updates `out[k] = wireValue(v)`.
- Returns `out`.

*Source: [plain-properties.ts:69–82](../../../../../packages/vibestack/src/testing/plain-properties.ts#L69-L82)*

### `deepEqual(a, b)`

*Returns `boolean`.*

- Returns `true` if `Object.is(a, b)`.
- Returns `false` if `typeof a` is not `typeof b` or `a` is null or `b` is null or `a` is not an object or `b` is not an object.
- **If** `Array.isArray(a)` or `Array.isArray(b)`:
  - Returns `false` if `!Array.isArray(a)` or `!Array.isArray(b)` or `a.length` is not `b.length`.
  - Returns the result of `a.every((item, idx) => deepEqual(item, b[idx]))`.
- **If** `a instanceof Set` or `b instanceof Set`:
  - Returns `false` if `!(a instanceof Set)` or `!(b instanceof Set)` or `a.size` is not `b.size`.
  - Computes `arrA` as `[...a]`.
  - Computes `arrB` as `[...b]`.
  - Returns the result of `arrA.every((item) => arrB.some((other) => deepEqual(item, other)))`.
- **If** `a instanceof Map` or `b instanceof Map`:
  - Returns `false` if `!(a instanceof Map)` or `!(b instanceof Map)` or `a.size` is not `b.size`.
  - **For const [k, v] of a.entries():**
    - Returns `false` if `b` does not contain `k` or `!deepEqual(v, b.get(k))`.
  - Returns `true`.
- Calls `Object.keys(a).sort()` (as `keysA`).
- Calls `Object.keys(b).sort()` (as `keysB`).
- Returns `false` if `keysA.length` is not `keysB.length`.
- Returns the result of `keysA.every((k, i) => k === keysB[i] && deepEqual((a as Record<string, unknown>)[k], (b…`.

*Source: [plain-properties.ts:84–108](../../../../../packages/vibestack/src/testing/plain-properties.ts#L84-L108)*

### `isStandardValid(schema, input)`

*Takes `schema: StandardSchemaLike`; returns `{ ok: true; value: unknown; } | { ok: false; }`.*

Calls `schema["~standard"].validate(input)` (as `res`), returns `{ ok: false }` if `"issues" in res`, and returns `{ ok: true, value: res.value }`.

*Source: [plain-properties.ts:110–114](../../../../../packages/vibestack/src/testing/plain-properties.ts#L110-L114)*

### `generateMalformedPayloads(rng, template, count)`

*Takes `rng: SeededRng`, `count: number`; returns `unknown[]`.*

- Computes `base` as `[ undefined, null, true, false, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATI…`.
- Computes `out` as `[...base]`.
- Computes `wrongValues` as `[null, undefined, true, "bad", -1, 3.14159, {}, [null, "bad"]]`.
- Calls `wireValue(template)` (as `wired`).
- **For let i = 0; i < count; i += 1:**
  - **If** `wired` and `wired` is an object and `!Array.isArray(wired)`:
    - Computes `obj` as `wired`.
    - Calls `Object.keys(obj)` (as `keys`).
    - **If** `keys` is non-empty:
      - Calls `rng.int(0, 3)` (as `modePick`).
      - Computes `copy` as `{ ...obj }`.
      - **If** `modePick` is `0`:
        - Reads `delete copy[rng.pick(keys)]`.
        - Calls `out.push(copy)`.
      - **Otherwise:**
        - **If** `modePick` is `1`:
          - Calls `rng.pick(keys)` (as `targetKey`).
          - Computes `original` as `copy[targetKey]`.
          - Calls `rng.pick(wrongValues.filter((v) => typeof v !== typeof original))` (as `replacement`).
          - Updates `copy[targetKey] = replacement`.
          - Calls `out.push(copy)`.
        - **Otherwise:**
          - **If** `modePick` is `2` and `"type" in copy`:
            - Updates `copy.type = `__invalid_${rng.int(1, 9999)}``.
            - Calls `out.push(copy)`.
          - **Otherwise:**
            - Calls `out.push({ [`__unexpected_${rng.int(1, 999)}`]: rng.pick(wrongValues) })`.
      - Reads `continue;`.
  - Calls `out.push({ [`__malformed_${i}`]: rng.pick(wrongValues) })`.
- Returns `out`.

*Source: [plain-properties.ts:116–166](../../../../../packages/vibestack/src/testing/plain-properties.ts#L116-L166)*

### `collectParsedUnique(candidates, parse)`

*Takes `candidates: readonly unknown[]`, `parse: (input: unknown) => unknown`; returns `unknown[]`.*

- Computes `found` as `[]`.
- Computes `seen` as `new Set<string>()`.
- **For const candidate of candidates:**
  - Calls `parse(candidate)` (as `parsed`).
  - If `parsed` is missing, reads `continue;`.
  - Calls `JSON.stringify(wireValue(parsed))` (as `key`).
  - If `seen` already contains `key`, reads `continue;`.
  - Calls `seen.add(key)`.
  - Calls `found.push(parsed)`.
- Returns `found`.

*Source: [plain-properties.ts:168–180](../../../../../packages/vibestack/src/testing/plain-properties.ts#L168-L180)*

### `discoverCandidateEvents(store, sampleEvents?)`

*Takes `store: PlainStoreModule`, `sampleEvents: readonly unknown[]`; returns `unknown[]`.*

- Computes `candidates` as `[...(sampleEvents ?? [])]`.
- **If** `store.admits`:
  - **For const eventType of Object.keys(store.admits):**
    - Calls `candidates.push({ type: eventType })`.
    - **For const n of [0, 1, 2, 5]:**
      - Calls `candidates.push({ type: eventType, amount: n }, { type: eventType, value: n }, { type: …`.
- Returns the result of `collectParsedUnique(candidates, (c) => store.parseEvent(c))`.

*Source: [plain-properties.ts:182–193](../../../../../packages/vibestack/src/testing/plain-properties.ts#L182-L193)*

### `discoverCandidateSenders(store, sampleSenders?)`

*Takes `store: PlainStoreModule`, `sampleSenders: readonly unknown[]`; returns `unknown[]`.*

- Returns `[]` if `store.parseSender` is missing or false.
- Computes `candidates` as `[...(sampleSenders ?? [])]`.
- **If** `store.admits`:
  - **For const roles of Object.values(store.admits):**
    - **For const role of roles:**
      - Calls `candidates.push(role, { tag: role }, { type: role })`.
- Returns the result of `collectParsedUnique(candidates, (c) => store.parseSender!(c))`.

*Source: [plain-properties.ts:195–204](../../../../../packages/vibestack/src/testing/plain-properties.ts#L195-L204)*

### `unwrapNextState(store, stepped)`

*Takes `store: PlainStoreModule`.*

- **If** `stepped` and `stepped` is an object and `"state" in stepped` and `"out" in stepped`:
  - Computes `candidate` as `(stepped as { state: unknown }).state`.
  - Returns `candidate` if `store.parseState(wireValue(candidate))` is not `undefined`.
- Returns `stepped`.

*Source: [plain-properties.ts:206–212](../../../../../packages/vibestack/src/testing/plain-properties.ts#L206-L212)*

### `describeStoreProperties(name, store, options)`

Zero-Effect property-based test suite for generated plain TypeScript stores (`gen/*.store.ts`). Verifies `parseState`/`decodeState`, `parseEvent`/`decodeEvent`, `parseSender`/`decodeSender`, `StandardSchemas` roundtrips, invalid-input rejection, and `inv(step(s, e))` preservation.

*Takes `name: string`, `store: PlainStoreModule`, `options: StorePropertyOptions`.*

- Calls `profile(mode)` (as `fuzz`).
- Computes `runs` as `options.runs ?? Math.min(fuzz.runs, 200)`.
- Computes `seed` as `options.seed ?? fuzz.seed`.
- Computes `maxTraceLength` as `options.maxTraceLength ?? 25`.
- Calls `describe(name, () => { it("parseState / decodeState / StandardSchemas.State roundtrip i…`.

*Source: [plain-properties.ts:219–380](../../../../../packages/vibestack/src/testing/plain-properties.ts#L219-L380)*
