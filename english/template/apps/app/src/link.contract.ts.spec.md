# link.contract.ts

*Source: [template/apps/app/src/link.contract.ts](../../../../../template/apps/app/src/link.contract.ts) · TypeScript · rev `2b4f27336095`*

## Behavior

### `typable`

*Returns `Arbitrary.Arbitrary<string>`.*

Runs `Arbitrary.schema(Schema.String)` through `Arbitrary.map((s) => s.toWellFormed())` (as `typable`).

*Source: [link.contract.ts:7](../../../../../template/apps/app/src/link.contract.ts#L7)*

### `aLinkCarriesItsName`

Calls `contract({ input: typable, run: linkTo, inverse: nameIn, deterministic: true })` (as `aLinkCarriesItsName`).

*Source: [link.contract.ts:9](../../../../../template/apps/app/src/link.contract.ts#L9)*
