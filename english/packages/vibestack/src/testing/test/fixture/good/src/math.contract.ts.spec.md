# math.contract.ts

*Source: [packages/vibestack/src/testing/test/fixture/good/src/math.contract.ts](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/math.contract.ts) · TypeScript · rev `7a5270f266e6`*

## Overview

```mermaid
flowchart LR
    clamped["clamped"]
    clamp["clamp"]
    halved["halved"]
    even["even"]
    undeclared["undeclared"]
    clamped --> clamp
    halved --> even
    undeclared --> clamp
```

## Behavior

### `clamp(n)`

*Takes `n` (number); returns number.*

Takes the smaller of `10` and `Math.max(0, n)`.

*Source: [math.contract.ts:5](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/math.contract.ts#L5)*

### `clamped`

*Returns `Contract<number, number>`.*

Calls `contract({ input: Schema.Int, run: clamp, deterministic: true, idempotent: true, invari…`.

*Source: [math.contract.ts:6](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/math.contract.ts#L6)*

### `even`

*Returns `Arbitrary.Arbitrary<number>`.*

Runs `Arbitrary.schema(Schema.Int)` through `Arbitrary.map((n) => n * 2)`.

*Source: [math.contract.ts:8](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/math.contract.ts#L8)*

### `halved`

*Returns `Contract<number, number>`.*

Calls `contract({ input: even, run: (n) => n / 2, inverse: (half) => half * 2 })`.

*Source: [math.contract.ts:9](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/math.contract.ts#L9)*

### `undeclared`

*Returns `Contract<number, number>`.*

Calls `contract({ input: Schema.Int, run: clamp })`.

*Source: [math.contract.ts:11](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/math.contract.ts#L11)*
