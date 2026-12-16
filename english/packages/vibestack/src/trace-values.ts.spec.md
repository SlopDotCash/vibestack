# trace-values.ts

*Source: [packages/vibestack/src/trace-values.ts](../../../../packages/vibestack/src/trace-values.ts) · TypeScript · rev `1c96af3f06a4`*

## Behavior

### `encodeCachedValue(value)`

*Takes `value`.*

- Returns `{ [BIGINT_TAG]: value.toString() }` if the value is a bigint.
- If `Array.isArray(value)`, delegates to `value.map(encodeCachedValue)`.
- Returns `{ [MAP_TAG]: [...value.entries()].map(([k, v]) => [encodeCachedValue(k), encodeCachedValu…` if `value instanceof Map`.
- Returns `{ [SET_TAG]: [...value.values()].map(encodeCachedValue) }` if `value instanceof Set`.
- When the value is set and the value is an object:
  - Calls `Object.entries(value).filter(([, v]) => v !== undefined)`.
  - Calls `Object.fromEntries(entries.map(([k, v]) => [k, encodeCachedValue(v)]))`.
  - Returns `{ [OBJ_TAG]: out }` when the entries' length is 1 and `(entries[0]![0] === BIGINT_TAG || entries[0]![0] === MAP_TAG || entries[0]![0] === SET_TAG || entries[0]![0] === OB…`, otherwise returns the out.
- Returns the value.

*Source: [trace-values.ts:8–26](../../../../packages/vibestack/src/trace-values.ts#L8-L26)*

### `decodeCachedValue(value)`

*Takes `value`.*

- If `Array.isArray(value)`, delegates to `value.map(decodeCachedValue)`.
- When the value is set and the value is an object:
  - Sets the rec to the value.
  - Calls `Object.keys(rec)`.
  - When the keys' length is 1:
    - Sets the only to the first item in the keys.
    - If the only is the bigint tag (`BIGINT_TAG`) and `typeof rec[only]` is "string", delegates to `BigInt(rec[only])`.
    - Returns `new Map((rec[only] as [unknown, unknown][]).map(([k, v]) => [decodeCachedValue(k), decode…` if the only is the map tag (`MAP_TAG`) and `Array.isArray(rec[only])`.
    - Returns `new Set((rec[only] as unknown[]).map(decodeCachedValue))` if the only is the set tag (`SET_TAG`) and `Array.isArray(rec[only])`.
    - If the only is the object tag (`OBJ_TAG`) and the entry for the only in rec is not null and `typeof rec[only]` is "object", delegates to `Object.fromEntries(Object.entries(rec[only]).map(([k, v]) => [k, decodeCachedValue(v)]))`.
  - Delegates to `Object.fromEntries(Object.entries(rec).map(([k, v]) => [k, decodeCachedValue(v)]))`.
- Returns the value.

*Source: [trace-values.ts:28–49](../../../../packages/vibestack/src/trace-values.ts#L28-L49)*

### `traceDigest(value)`

*Takes `value`.*

Delegates to `digest(JSON.stringify(encodeCachedValue(value)))`.

*Source: [trace-values.ts:51](../../../../packages/vibestack/src/trace-values.ts#L51)*
