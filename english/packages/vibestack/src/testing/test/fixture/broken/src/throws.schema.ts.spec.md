# throws.schema.ts

*Source: [packages/vibestack/src/testing/test/fixture/broken/src/throws.schema.ts](../../../../../../../../../packages/vibestack/src/testing/test/fixture/broken/src/throws.schema.ts) · TypeScript · rev `c66b5915ff09`*

## Behavior

### `(ThrowStatement)()`

A module that throws as it loads: reported with its reason, while every other test is still generated.

Reads `throw new Error("no schema here");`.

*Source: [throws.schema.ts:2](../../../../../../../../../packages/vibestack/src/testing/test/fixture/broken/src/throws.schema.ts#L2)*
