# trace-values.ts

*Source: [packages/vibestack/src/trace-values.ts](../../../../packages/vibestack/src/trace-values.ts) · TypeScript · rev `1c96af3f06a4`*

## Behavior

### `encodeCachedValue(value)`

*Takes `value`.*

```mermaid
flowchart TD
    s1(["encodeCachedValue"])
    s2{"the value is a bigint?"}
    s1 --> s2
    s3["Return { [BIGINT_TAG]: value.toString() }"]
    s2 -- "Yes" --> s3
    s4{"the value is an array?"}
    s2 --> s4
    s5["Maps each item of value (encodeCachedValue)"]
    s4 -- "Yes" --> s5
    s6{"value instanceof Map?"}
    s4 --> s6
    s7["Return { [MAP_TAG]: [...value.entries()].ma…"]
    s6 -- "Yes" --> s7
    s8{"value instanceof Set?"}
    s6 --> s8
    s9["Return { [SET_TAG]: [...value.values()].map…"]
    s8 -- "Yes" --> s9
    s10{"the value is set and the value is an object?"}
    s8 --> s10
    s11["Filters Object.entries(value) (([, v]) = v …"]
    s10 -- "Yes" --> s11
    s12(["Return value"])
    s10 --> s12
```

- Returns `{ [BIGINT_TAG]: value.toString() }` if the value is a bigint.
- If the value is an array, transforms each item of the value.
- Returns `{ [MAP_TAG]: [...value.entries()].map(([k, v]) => [encodeCachedValue(k), encodeCachedValu…` if `value instanceof Map`.
- Returns `{ [SET_TAG]: [...value.values()].map(encodeCachedValue) }` if `value instanceof Set`.
- When the value is set and the value is an object:
  - Filters `Object.entries(value)` to items `([, v]) => v !== undefined`.
  - Calls `Object.fromEntries(entries.map(([k, v]) => [k, encodeCachedValue(v)]))`.
  - Returns `{ [OBJ_TAG]: out }` when the entries' length is 1 and `(entries[0]![0] === BIGINT_TAG || entries[0]![0] === MAP_TAG || entries[0]![0] === SET_TAG || entries[0]![0] === OB…`, otherwise returns the out.
- Returns the value.

*Source: [trace-values.ts:8–26](../../../../packages/vibestack/src/trace-values.ts#L8-L26)*

### `decodeCachedValue(value)`

*Takes `value`.*

```mermaid
flowchart TD
    s1(["decodeCachedValue"])
    s2{"the value is an array?"}
    s1 --> s2
    s3["Maps each item of value (decodeCachedValue)"]
    s2 -- "Yes" --> s3
    s4{"the value is set and the value is an object?"}
    s2 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6(["Return value"])
    s4 --> s6
```

- If the value is an array, transforms each item of the value.
- When the value is set and the value is an object:
  - Sets the rec to the value.
  - Lists the keys of `rec`.
  - When the keys' length is 1:
    - Sets the only to the first item in the keys.
    - If the only is the bigint tag (`BIGINT_TAG`) and `typeof rec[only]` is "string", delegates to `BigInt(rec[only])`.
    - Returns `new Map((rec[only] as [unknown, unknown][]).map(([k, v]) => [decodeCachedValue(k), decode…` if the only is the map tag (`MAP_TAG`) and the entry for the only in rec is an array.
    - Returns `new Set((rec[only] as unknown[]).map(decodeCachedValue))` if the only is the set tag (`SET_TAG`) and the entry for the only in rec is an array.
    - If the only is the object tag (`OBJ_TAG`) and the entry for the only in rec is not null and `typeof rec[only]` is "object", delegates to `Object.fromEntries(Object.entries(rec[only]).map(([k, v]) => [k, decodeCachedValue(v)]))`.
  - Delegates to `Object.fromEntries(Object.entries(rec).map(([k, v]) => [k, decodeCachedValue(v)]))`.
- Returns the value.

*Source: [trace-values.ts:28–49](../../../../packages/vibestack/src/trace-values.ts#L28-L49)*

### `traceDigest(value)`

*Takes `value`.*

Delegates to `digest(JSON.stringify(encodeCachedValue(value)))`.

*Source: [trace-values.ts:51](../../../../packages/vibestack/src/trace-values.ts#L51)*
