# plain-properties.ts

*Source: [packages/vibestack/src/testing/plain-properties.ts](../../../../../packages/vibestack/src/testing/plain-properties.ts) · TypeScript · rev `203332517a89`*

## Types & Contracts

- **`PlainResult`** *(type)* — { readonly ok: true; readonly value: A } | { readonly ok: false; readonly error: E } · [plain-properties.ts:6–8](../../../../../packages/vibestack/src/testing/plain-properties.ts#L6-L8)
- **`StandardSchemaLike`** *(interface)* — readonly `"~standard": { readonly version: 1; readonly vendor: string; readonly validate: (val…` · [plain-properties.ts:10–16](../../../../../packages/vibestack/src/testing/plain-properties.ts#L10-L16)
- **`PlainStoreModule`** *(interface)* — readonly `initial: unknown`, readonly `step: (state: any, event: any, by?: any) => any`, readonly `enabled: (state: any, event: any, by?: any) => boolean`, readonly `inv?: (state: any) => boolean`, readonly `parseEvent: (input: unknown) => any`, readonly `parseState: (input: unknown) => any`, readonly `parseSender?: (input: unknown) => any`, readonly `decodeEvent: (input: unknown) => PlainResult<any>`, readonly `decodeState: (input: unknown) => PlainResult<any>`, readonly `decodeSender?: (input: unknown) => PlainResult<any>`, readonly `StandardSchemas?: { readonly Event?: StandardSchemaLike; readonly State?: StandardSchemaL…`, readonly `admits?: Record<string, readonly unknown[]>` · [plain-properties.ts:18–35](../../../../../packages/vibestack/src/testing/plain-properties.ts#L18-L35)
- **`StorePropertyOptions`** *(interface)* — readonly `runs?: number`, readonly `seed?: number`, readonly `sampleEvents?: readonly unknown[]`, readonly `sampleSenders?: readonly unknown[]`, readonly `maxTraceLength?: number` · [plain-properties.ts:37–43](../../../../../packages/vibestack/src/testing/plain-properties.ts#L37-L43)
- **`SeededRng`** *(class)* — `state: number` · [plain-properties.ts:45–67](../../../../../packages/vibestack/src/testing/plain-properties.ts#L45-L67)

## Behavior

### `SeededRng.nextUint32()`

*Returns `number`.*

Sets the t to `this.state += 0x6d2b79f5`, updates the t to whether `Math.imul(t ^ (t >>> 15), t | 1)`, updates `t ^= t + Math.imul(t ^ (t >>> 7), t | 61)`, and returns whether `(t ^ (t >>> 14)) >>> 0`.

*Source: [plain-properties.ts:52–57](../../../../../packages/vibestack/src/testing/plain-properties.ts#L52-L57)*

### `SeededRng.int(min, max)`

*Takes `min` (`number`) and `max` (`number`); returns `number`.*

Returns the minimum when the maximum is at most the minimum, otherwise returns `min + (this.nextUint32() % (max - min + 1))`.

*Source: [plain-properties.ts:59–62](../../../../../packages/vibestack/src/testing/plain-properties.ts#L59-L62)*

### `SeededRng.pick(items)`

*Takes `items` (`readonly T[]`); returns `T`.*

Returns `items[this.int(0, items.length - 1)]`.

*Source: [plain-properties.ts:64–66](../../../../../packages/vibestack/src/testing/plain-properties.ts#L64-L66)*

### `wireValue(value)`

*Takes `value`.*

- If the value is a bigint, delegates to `value.toString()`.
- Returns the value if the value is not an object.
- If `value instanceof Set`, delegates to `[...value].map(wireValue)`.
- When `value instanceof Map`:
  - Sets the out to an empty object.
  - For each `[k, v]` in `value.entries()`:
    - Updates `out[String(k)] = wireValue(v)`.
  - Returns the out.
- If `Array.isArray(value)`, delegates to `value.map(wireValue)`.
- Sets the out to an empty object.
- For each `[k, v]` in `Object.entries(value)`:
  - Updates `out[k] = wireValue(v)`.
- Returns the out.

*Source: [plain-properties.ts:69–82](../../../../../packages/vibestack/src/testing/plain-properties.ts#L69-L82)*

### `deepEqual(a, b)`

*Takes `a` and `b`; returns `boolean`.*

- Returns true if `Object.is(a, b)`.
- Returns false if `typeof a` is not `typeof b` or the a is not set or the b is not set or the a is not an object or the b is not an object.
- When `Array.isArray(a)` or `Array.isArray(b)`:
  - Returns false if `!Array.isArray(a)` or `!Array.isArray(b)` or the a's length is not the b's length.
  - Delegates to `a.every((item, idx) => deepEqual(item, b[idx]))`.
- When `a instanceof Set` or `b instanceof Set`:
  - Returns false if `!(a instanceof Set)` or `!(b instanceof Set)` or the a's size is not the b's size.
  - Sets the array a to `[...a]`.
  - Sets the array b to `[...b]`.
  - Delegates to `arrA.every((item) => arrB.some((other) => deepEqual(item, other)))`.
- When `a instanceof Map` or `b instanceof Map`:
  - Returns false if `!(a instanceof Map)` or `!(b instanceof Map)` or the a's size is not the b's size.
  - For each `[k, v]` in `a.entries()`:
    - Returns false if the b does not contain the k or `!deepEqual(v, b.get(k))`.
  - Returns true.
- Calls `Object.keys(a).sort()`.
- Calls `Object.keys(b).sort()`.
- Returns false if the keys a's length is not the keys b's length.
- Delegates to `keysA.every((k, i) => k === keysB[i] && deepEqual((a as Record<string, unknown>)[k], (b…`.

*Source: [plain-properties.ts:84–108](../../../../../packages/vibestack/src/testing/plain-properties.ts#L84-L108)*

### `isStandardValid(schema, input)`

*Takes `schema` (`StandardSchemaLike`) and `input`; returns `{ ok: true; value: unknown; } | { ok: false; }`.*

Calls `schema["~standard"].validate(input)`, then returns `{ ok: false }` when `"issues" in res`, otherwise returns `{ ok: true, value: res.value }`.

*Source: [plain-properties.ts:110–114](../../../../../packages/vibestack/src/testing/plain-properties.ts#L110-L114)*

### `generateMalformedPayloads(rng, template, count)`

*Takes `rng` (`SeededRng`), `template`, and `count` (`number`); returns `unknown[]`.*

- Sets the base to `[ undefined, null, true, false, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATI…`.
- Sets the out to `[...base]`.
- Sets the wrong values to `[null, undefined, true, "bad", -1, 3.14159, {}, [null, "bad"]]`.
- Calls `wireValue(template)`.
- For let i = 0; i < count; i += 1:
  - When the wired exists and the wired is an object and `!Array.isArray(wired)`:
    - Sets the object to the wired.
    - Calls `Object.keys(obj)`.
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

*Takes `candidates` (`readonly unknown[]`) and `parse` (`(input: unknown) => unknown`); returns `unknown[]`.*

- Sets the found to an empty list.
- Sets the seen to whether `new Set<string>()`.
- Walks through each candidate in the candidates:
  - Calls `parse(candidate)`.
  - When the parsed is present:
    - Calls `JSON.stringify(wireValue(parsed))`.
    - When `!(seen.has(key))`:
      - Adds the key to the seen.
      - Appends the parsed to the found.
- Returns the found.

*Source: [plain-properties.ts:168–180](../../../../../packages/vibestack/src/testing/plain-properties.ts#L168-L180)*

### `discoverCandidateEvents(store, sampleEvents?)`

*Takes `store` (`PlainStoreModule`) and optional `sampleEvents` (`readonly unknown[]`); returns `unknown[]`.*

- Sets the candidates to `[...(sampleEvents ?? [])]`.
- When `store.admits`:
  - Walks through each event type in `Object.keys(store.admits)`:
    - Appends `{ type: eventType }` to the candidates.
    - Walks through each n in `[0, 1, 2, 5]`:
      - Appends `{ type: eventType, amount: n }` to the candidates.
- Delegates to `collectParsedUnique(candidates, (c) => store.parseEvent(c))`.

*Source: [plain-properties.ts:182–193](../../../../../packages/vibestack/src/testing/plain-properties.ts#L182-L193)*

### `discoverCandidateSenders(store, sampleSenders?)`

*Takes `store` (`PlainStoreModule`) and optional `sampleSenders` (`readonly unknown[]`); returns `unknown[]`.*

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

*Takes `name` (`string`), `store` (`PlainStoreModule`), and optional `options` (`StorePropertyOptions`).*

- Calls `profile(mode)`.
- Sets the runs to `options.runs ?? Math.min(fuzz.runs, 200)`.
- Sets the seed to `options.seed ?? fuzz.seed`.
- Sets the maximum trace length to `options.maxTraceLength ?? 25`.
- Calls `describe(name, () => { it("parseState / decodeState / StandardSchemas.State roundtrip i…`.

*Source: [plain-properties.ts:219–380](../../../../../packages/vibestack/src/testing/plain-properties.ts#L219-L380)*
