# trace-values.ts

*Source: [packages/vibestack/src/trace-values.ts](../../../../packages/vibestack/src/trace-values.ts) · TypeScript · rev `1c96af3f06a4`*

## Behavior

### `encodeCachedValue(value)`

*Takes `value`.*

- Returns `{ [BIGINT_TAG]: value.toString() }` if `value` is a bigint.
- If `Array.isArray(value)`, returns the result of `value.map(encodeCachedValue)`.
- Returns `{ [MAP_TAG]: [...value.entries()].map(([k, v]) => [encodeCachedValue(k), encodeCachedValu…` if `value instanceof Map`.
- Returns `{ [SET_TAG]: [...value.values()].map(encodeCachedValue) }` if `value instanceof Set`.
- **If** `value` is not null and `value` is an object:
  - Calls `Object.entries(value).filter(([, v]) => v !== undefined)` (as `entries`).
  - Calls `Object.fromEntries(entries.map(([k, v]) => [k, encodeCachedValue(v)]))` (as `out`).
  - Returns `{ [OBJ_TAG]: out }` if `entries.length` is `1` and `(entries[0]![0] === BIGINT_TAG || entries[0]![0] === MAP_TAG || entries[0]![0] === SET_TAG || entries[0]![0] === OB…`.
  - Returns `out`.
- Returns `value`.

*Source: [trace-values.ts:8–26](../../../../packages/vibestack/src/trace-values.ts#L8-L26)*

### `decodeCachedValue(value)`

*Takes `value`.*

- If `Array.isArray(value)`, returns the result of `value.map(decodeCachedValue)`.
- **If** `value` is not null and `value` is an object:
  - Sets `rec` to `value`.
  - Calls `Object.keys(rec)` (as `keys`).
  - **If** `keys.length` is `1`:
    - Sets `only` to `keys[0]`.
    - If `only` is `BIGINT_TAG` and `typeof rec[only]` is "string", returns the result of `BigInt(rec[only])`.
    - Returns `new Map((rec[only] as [unknown, unknown][]).map(([k, v]) => [decodeCachedValue(k), decode…` if `only` is `MAP_TAG` and `Array.isArray(rec[only])`.
    - Returns `new Set((rec[only] as unknown[]).map(decodeCachedValue))` if `only` is `SET_TAG` and `Array.isArray(rec[only])`.
    - If `only` is `OBJ_TAG` and `rec[only]` is not `null` and `typeof rec[only]` is "object", returns the result of `Object.fromEntries(Object.entries(rec[only]).map(([k, v]) => [k, decodeCachedValue(v)]))`.
  - Returns the result of `Object.fromEntries(Object.entries(rec).map(([k, v]) => [k, decodeCachedValue(v)]))`.
- Returns `value`.

*Source: [trace-values.ts:28–49](../../../../packages/vibestack/src/trace-values.ts#L28-L49)*

### `traceDigest(value)`

*Takes `value`.*

Returns the result of `digest(JSON.stringify(encodeCachedValue(value)))`.

*Source: [trace-values.ts:51](../../../../packages/vibestack/src/trace-values.ts#L51)*
