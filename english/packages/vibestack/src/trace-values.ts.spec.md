# Module Specification: `trace-values.ts`

- **Source:** `packages/vibestack/src/trace-values.ts` (TypeScript, rev `1c96af3f06a4`)
- **Coverage:** 7 explained · 0 partial · 0 opaque (7 declarations)

## Behaviors

### `encodeCachedValue` (exported function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. **If** `typeof value === "bigint"`:
   1. Returns `{ [BIGINT_TAG]: value.toString() }`.
2. **If** `Array.isArray(value)`:
   1. Returns result of: Calls `value.map(encodeCachedValue)`.
3. **If** `value instanceof Map`:
   1. Returns `{ [MAP_TAG]: [...value.entries()].map(([k, v]) => [encodeCachedValue(k), encodeCachedValu…`.
4. **If** `value instanceof Set`:
   1. Returns `{ [SET_TAG]: [...value.values()].map(encodeCachedValue) }`.
5. **If** `value !== null && typeof value === "object"`:
   1. Stores as `entries`: Calls `Object.entries(value).filter(([, v]) => v !== undefined)`.
   2. Stores as `out`: Calls `Object.fromEntries(entries.map(([k, v]) => [k, encodeCachedValue(v)]))`.
   3. **If** `entries.length === 1 && (entries[0]![0] === BIGINT_TAG || entries[0]![0] === MA…`:
      1. Returns `{ [OBJ_TAG]: out }`.
   4. Returns `out`.
6. Returns `value`.

<details>
<summary>Details & Provenance (`trace-values.ts:L8-L26`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/vibestack/src/trace-values.ts:8-26` (offsets `148..1050`, hash `5b8ae13a345d`)

</details>

### `decodeCachedValue` (exported function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. **If** `Array.isArray(value)`:
   1. Returns result of: Calls `value.map(decodeCachedValue)`.
2. **If** `value !== null && typeof value === "object"`:
   1. Sets `rec` to `value`.
   2. Stores as `keys`: Calls `Object.keys(rec)`.
   3. **If** `keys.length === 1`:
      1. Sets `only` to `keys[0]`.
      2. **If** `only === BIGINT_TAG && typeof rec[only] === "string"`:
         1. Returns result of: Calls `BigInt(rec[only])`.
      3. **If** `only === MAP_TAG && Array.isArray(rec[only])`:
         1. Returns `new Map((rec[only] as [unknown, unknown][]).map(([k, v]) => [decodeCachedValue(k), decode…`.
      4. **If** `only === SET_TAG && Array.isArray(rec[only])`:
         1. Returns `new Set((rec[only] as unknown[]).map(decodeCachedValue))`.
      5. **If** `only === OBJ_TAG && rec[only] !== null && typeof rec[only] === "object"`:
         1. Returns result of: Calls `Object.fromEntries(Object.entries(rec[only]).map(([k, v]) => [k, decodeCachedValue(v)]))`.
   4. Returns result of: Calls `Object.fromEntries(Object.entries(rec).map(([k, v]) => [k, decodeCachedValue(v)]))`.
3. Returns `value`.

<details>
<summary>Details & Provenance (`trace-values.ts:L28-L49`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/vibestack/src/trace-values.ts:28-49` (offsets `1052..2112`, hash `f9f2382bfb0a`)

</details>

### `traceDigest` (exported function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `digest(JSON.stringify(encodeCachedValue(value)))`.

<details>
<summary>Details & Provenance (`trace-values.ts:L51`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/trace-values.ts:51-51` (offsets `2114..2210`, hash `d0c3155caf24`)

</details>
