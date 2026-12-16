# Module Specification: `plain-properties.ts`

- **Source:** `packages/vibestack/src/testing/plain-properties.ts` (TypeScript, rev `203332517a89`)
- **Coverage:** 15 explained · 0 partial · 0 opaque (15 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `PlainResult` | \| { readonly ok: true; readonly value: A } \| { readonly ok: false; readonly error: E } | `plain-properties.ts:L6-L8` |
| export interface | `StandardSchemaLike` | readonly `"~standard": { readonly version: 1; readonly vendor: string; readonly validate: (val…` | `plain-properties.ts:L10-L16` |
| export interface | `PlainStoreModule` | readonly `initial: unknown`, readonly `step: (state: any, event: any, by?: any) => any`, readonly `enabled: (state: any, event: any, by?: any) => boolean`, readonly `inv?: (state: any) => boolean`, readonly `parseEvent: (input: unknown) => any`, readonly `parseState: (input: unknown) => any`, readonly `parseSender?: (input: unknown) => any`, readonly `decodeEvent: (input: unknown) => PlainResult<any>`, readonly `decodeState: (input: unknown) => PlainResult<any>`, readonly `decodeSender?: (input: unknown) => PlainResult<any>`, readonly `StandardSchemas?: { readonly Event?: StandardSchemaLike; readonly State?: StandardSchemaL…`, readonly `admits?: Record<string, readonly unknown[]>` | `plain-properties.ts:L18-L35` |
| export interface | `StorePropertyOptions` | readonly `runs?: number`, readonly `seed?: number`, readonly `sampleEvents?: readonly unknown[]`, readonly `sampleSenders?: readonly unknown[]`, readonly `maxTraceLength?: number` | `plain-properties.ts:L37-L43` |
| class | `SeededRng` | `state: number` | `plain-properties.ts:L45-L67` |

## Behaviors

### `SeededRng.nextUint32` (method)

- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `t` to `this.state += 0x6d2b79f5`.
2. Mutates state: t = Math.imul(t ^ (t >>> 15), t | 1).
3. Mutates state: t ^= t + Math.imul(t ^ (t >>> 7), t | 61).
4. Returns `(t ^ (t >>> 14)) >>> 0`.

<details>
<summary>Details & Provenance (`plain-properties.ts:L52-L57`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/testing/plain-properties.ts:52-57` (offsets `1782..1974`, hash `31337e3afdc5`)

</details>

### `SeededRng.int` (method)

- **Inputs:** `min: number`, `max: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. **If** `max <= min`:
   1. Returns `min`.
2. Returns `min + (this.nextUint32() % (max - min + 1))`.

<details>
<summary>Details & Provenance (`plain-properties.ts:L59-L62`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/testing/plain-properties.ts:59-62` (offsets `1978..2109`, hash `c073f880e179`)

</details>

### `SeededRng.pick` (method)

- **Inputs:** `items: readonly T[]`
- **Contract (declared/inferred):** Returns `T`

**Execution sequence:**
1. Returns `items[this.int(0, items.length - 1)]`.

<details>
<summary>Details & Provenance (`plain-properties.ts:L64-L66`, status: explained)</summary>

- Raw return type: `T`
- Source span: `packages/vibestack/src/testing/plain-properties.ts:64-66` (offsets `2113..2200`, hash `91f62d25ee7a`)

</details>

### `wireValue` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. **If** `typeof value === "bigint"`:
   1. Returns result of: Calls `value.toString()`.
2. **If** `value === null || typeof value !== "object"`:
   1. Returns `value`.
3. **If** `value instanceof Set`:
   1. Returns result of: Calls `[...value].map(wireValue)`.
4. **If** `value instanceof Map`:
   1. Sets `out` to `{}`.
   2. **Loops (for-of)** over `const [k, v] of value.entries()`:
      1. Mutates state: out[String(k)] = wireValue(v).
   3. Returns `out`.
5. **If** `Array.isArray(value)`:
   1. Returns result of: Calls `value.map(wireValue)`.
6. Sets `out` to `{}`.
7. **Loops (for-of)** over `const [k, v] of Object.entries(value)`:
   1. Mutates state: out[k] = wireValue(v).
8. Returns `out`.

<details>
<summary>Details & Provenance (`plain-properties.ts:L69-L82`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/vibestack/src/testing/plain-properties.ts:69-82` (offsets `2204..2787`, hash `b09b26d514fa`)

</details>

### `deepEqual` (function)

- **Inputs:** `a: unknown`, `b: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `Object.is(a, b)`:
   1. Returns `true`.
2. **If** `typeof a !== typeof b || a === null || b === null || typeof a !== "object" || t…`:
   1. Returns `false`.
3. **If** `Array.isArray(a) || Array.isArray(b)`:
   1. **If** `!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length`:
      1. Returns `false`.
   2. Returns result of: Calls `a.every((item, idx) => deepEqual(item, b[idx]))`.
4. **If** `a instanceof Set || b instanceof Set`:
   1. **If** `!(a instanceof Set) || !(b instanceof Set) || a.size !== b.size`:
      1. Returns `false`.
   2. Sets `arrA` to `[...a]`.
   3. Sets `arrB` to `[...b]`.
   4. Returns result of: Calls `arrA.every((item) => arrB.some((other) => deepEqual(item, other)))`.
5. **If** `a instanceof Map || b instanceof Map`:
   1. **If** `!(a instanceof Map) || !(b instanceof Map) || a.size !== b.size`:
      1. Returns `false`.
   2. **Loops (for-of)** over `const [k, v] of a.entries()`:
      1. **If** `!b.has(k) || !deepEqual(v, b.get(k))`:
         1. Returns `false`.
   3. Returns `true`.
6. Stores as `keysA`: Calls `Object.keys(a).sort()`.
7. Stores as `keysB`: Calls `Object.keys(b).sort()`.
8. **If** `keysA.length !== keysB.length`:
   1. Returns `false`.
9. Returns result of: Calls `keysA.every((k, i) => k === keysB[i] && deepEqual((a as Record<string, unknown>)[k], (b…`.

<details>
<summary>Details & Provenance (`plain-properties.ts:L84-L108`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/testing/plain-properties.ts:84-108` (offsets `2789..3986`, hash `fd91ab4dfb7c`)

</details>

### `isStandardValid` (function)

- **Inputs:** `schema: StandardSchemaLike`, `input: unknown`
- **Contract (declared/inferred):** Returns `{ ok: true; value: unknown; } | { ok: false; }`

**Execution sequence:**
1. Stores as `res`: Calls `schema["~standard"].validate(input)`.
2. **If** `"issues" in res`:
   1. Returns `{ ok: false }`.
3. Returns `{ ok: true, value: res.value }`.

<details>
<summary>Details & Provenance (`plain-properties.ts:L110-L114`, status: explained)</summary>

- Raw return type: `{ ok: true; value: unknown; } | { ok: false; }`
- Source span: `packages/vibestack/src/testing/plain-properties.ts:110-114` (offsets `3988..4243`, hash `c688b0f0d227`)

</details>

### `generateMalformedPayloads` (function)

- **Inputs:** `rng: SeededRng`, `template: unknown`, `count: number`
- **Contract (declared/inferred):** Returns `unknown[]`

**Execution sequence:**
1. Sets `base` to `[ undefined, null, true, false, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATI…`.
2. Sets `out` to `[...base]`.
3. Sets `wrongValues` to `[null, undefined, true, "bad", -1, 3.14159, {}, [null, "bad"]]`.
4. Stores as `wired`: Calls `wireValue(template)`.
5. **Loops (for)** over `let i = 0; i < count; i += 1`:
   1. **If** `wired && typeof wired === "object" && !Array.isArray(wired)`:
      1. Sets `obj` to `wired`.
      2. Stores as `keys`: Calls `Object.keys(obj)`.
      3. **If** `keys.length > 0`:
         1. Stores as `modePick`: Calls `rng.int(0, 3)`.
         2. Sets `copy` to `{ ...obj }`.
         3. **If** `modePick === 0`:
            1. **[Opaque expression]** `delete copy[rng.pick(keys)]` (`plain-properties.ts:L146`).
            2. Calls `out.push(copy)`.
            **Otherwise:**
               1. **If** `modePick === 1`:
                  1. Stores as `targetKey`: Calls `rng.pick(keys)`.
                  2. Sets `original` to `copy[targetKey]`.
                  3. Stores as `replacement`: Calls `rng.pick(wrongValues.filter((v) => typeof v !== typeof original))`.
                  4. Mutates state: copy[targetKey] = replacement.
                  5. Calls `out.push(copy)`.
                  **Otherwise:**
                     1. **If** `modePick === 2 && "type" in copy`:
                        1. Mutates state: copy.type = `__invalid_${rng.int(1, 9999)}`.
                        2. Calls `out.push(copy)`.
                        **Otherwise:**
                           1. Calls `out.push({ [`__unexpected_${rng.int(1, 999)}`]: rng.pick(wrongValues) })`.
         4. **[Opaque expression]** `continue;` (`plain-properties.ts:L160`).
   2. Calls `out.push({ [`__malformed_${i}`]: rng.pick(wrongValues) })`.
6. Returns `out`.

<details>
<summary>Details & Provenance (`plain-properties.ts:L116-L166`, status: explained)</summary>

- Raw return type: `unknown[]`
- Source span: `packages/vibestack/src/testing/plain-properties.ts:116-166` (offsets `4245..5898`, hash `27ce87d9c5e6`)

</details>

### `collectParsedUnique` (function)

- **Inputs:** `candidates: readonly unknown[]`, `parse: (input: unknown) => unknown`
- **Contract (declared/inferred):** Returns `unknown[]`

**Execution sequence:**
1. Sets `found` to `[]`.
2. Sets `seen` to `new Set<string>()`.
3. **Loops (for-of)** over `const candidate of candidates`:
   1. Stores as `parsed`: Calls `parse(candidate)`.
   2. **If** `parsed === undefined`:
      1. **[Opaque expression]** `continue;` (`plain-properties.ts:L173`).
   3. Stores as `key`: Calls `JSON.stringify(wireValue(parsed))`.
   4. **If** `seen.has(key)`:
      1. **[Opaque expression]** `continue;` (`plain-properties.ts:L175`).
   5. Calls `seen.add(key)`.
   6. Calls `found.push(parsed)`.
4. Returns `found`.

<details>
<summary>Details & Provenance (`plain-properties.ts:L168-L180`, status: explained)</summary>

- Raw return type: `unknown[]`
- Source span: `packages/vibestack/src/testing/plain-properties.ts:168-180` (offsets `5900..6340`, hash `6f4565211422`)

</details>

### `discoverCandidateEvents` (function)

- **Inputs:** `store: PlainStoreModule`, `sampleEvents?: readonly unknown[]`
- **Contract (declared/inferred):** Returns `unknown[]`

**Execution sequence:**
1. Sets `candidates` to `[...(sampleEvents ?? [])]`.
2. **If** `store.admits`:
   1. **Loops (for-of)** over `const eventType of Object.keys(store.admits)`:
      1. Calls `candidates.push({ type: eventType })`.
      2. **Loops (for-of)** over `const n of [0, 1, 2, 5]`:
         1. Calls `candidates.push({ type: eventType, amount: n }, { type: eventType, value: n }, { type: …`.
3. Returns result of: Calls `collectParsedUnique(candidates, (c) => store.parseEvent(c))`.

<details>
<summary>Details & Provenance (`plain-properties.ts:L182-L193`, status: explained)</summary>

- Raw return type: `unknown[]`
- Source span: `packages/vibestack/src/testing/plain-properties.ts:182-193` (offsets `6342..6876`, hash `0107e0455b9d`)

</details>

### `discoverCandidateSenders` (function)

- **Inputs:** `store: PlainStoreModule`, `sampleSenders?: readonly unknown[]`
- **Contract (declared/inferred):** Returns `unknown[]`

**Execution sequence:**
1. **If** `!store.parseSender`:
   1. Returns `[]`.
2. Sets `candidates` to `[...(sampleSenders ?? [])]`.
3. **If** `store.admits`:
   1. **Loops (for-of)** over `const roles of Object.values(store.admits)`:
      1. **Loops (for-of)** over `const role of roles`:
         1. Calls `candidates.push(role, { tag: role }, { type: role })`.
4. Returns result of: Calls `collectParsedUnique(candidates, (c) => store.parseSender!(c))`.

<details>
<summary>Details & Provenance (`plain-properties.ts:L195-L204`, status: explained)</summary>

- Raw return type: `unknown[]`
- Source span: `packages/vibestack/src/testing/plain-properties.ts:195-204` (offsets `6878..7329`, hash `6ebf30772231`)

</details>

### `unwrapNextState` (function)

- **Inputs:** `store: PlainStoreModule`, `stepped: unknown`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. **If** `stepped && typeof stepped === "object" && "state" in stepped && "out" in stepped`:
   1. Sets `candidate` to `(stepped as { state: unknown }).state`.
   2. **If** `store.parseState(wireValue(candidate)) !== undefined`:
      1. Returns `candidate`.
2. Returns `stepped`.

<details>
<summary>Details & Provenance (`plain-properties.ts:L206-L212`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/vibestack/src/testing/plain-properties.ts:206-212` (offsets `7331..7664`, hash `37878cede44f`)

</details>

### `describeStoreProperties` (exported function)

- **Author intent (jsdoc):** Zero-Effect property-based test suite for generated plain TypeScript stores (`gen/*.store.ts`). Verifies `parseState`/`decodeState`, `parseEvent`/`decodeEvent`, `parseSender`/`decodeSender`, `StandardSchemas` roundtrips, invalid-input rejection, and `inv(step(s, e))` preservation.
- **Inputs:** `name: string`, `store: PlainStoreModule`, `options: StorePropertyOptions`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `fuzz`: Calls `profile(mode)`.
2. Sets `runs` to `options.runs ?? Math.min(fuzz.runs, 200)`.
3. Sets `seed` to `options.seed ?? fuzz.seed`.
4. Sets `maxTraceLength` to `options.maxTraceLength ?? 25`.
5. Calls `describe(name, () => { it("parseState / decodeState / StandardSchemas.State roundtrip i…`.

<details>
<summary>Details & Provenance (`plain-properties.ts:L219-L380`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/testing/plain-properties.ts:219-380` (offsets `7965..14506`, hash `7b52743e5cb4`)

</details>
