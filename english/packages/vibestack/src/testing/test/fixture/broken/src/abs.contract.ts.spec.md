# abs.contract.ts

*Source: [packages/vibestack/src/testing/test/fixture/broken/src/abs.contract.ts](../../../../../../../../../packages/vibestack/src/testing/test/fixture/broken/src/abs.contract.ts) · TypeScript · rev `33734f3e43f4`*

## Behavior

### `absolute`

*Returns `Contract<number, number>`.*

Calls `contract({ input: Schema.Int, run: (n) => n, invariant: (_, out) => out >= 0 })` (as `absolute`).

*Source: [abs.contract.ts:5](../../../../../../../../../packages/vibestack/src/testing/test/fixture/broken/src/abs.contract.ts#L5)*
