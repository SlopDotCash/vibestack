# user.schema.ts

*Source: [packages/vibestack/src/testing/test/fixture/good/src/user.schema.ts](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/user.schema.ts) · TypeScript · rev `21abf6453a30`*

## Data Shapes & Contracts

### `Tree` *(Data Shape)* · [user.schema.ts:14](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/user.schema.ts#L14)

A recursive schema.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **label** | text | required, read-only |
| **children** | list of `Tree` | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Shape`** | schema | A tagged union. (`Schema.Union([ Schema.TaggedStruct("Circle", { radius: Schema.Finite }), Schema.TaggedStruct("Square", { side: Schema.F…`) | [user.schema.ts:8–11](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/user.schema.ts#L8-L11) |
| **`Tree`** | schema | `Schema.Struct({ label: Schema.String, children: Schema.Array(Schema.suspend(() => Tree)) })` | [user.schema.ts:15](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/user.schema.ts#L15) |
| **`User`** | schema | A schema whose encoding differs from its type. (`Schema.Struct({ id: UserId, age: Schema.FiniteFromString, shape: Shape })`) | [user.schema.ts:18](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/user.schema.ts#L18) |

## Behavior

### `UserId`

A branded value.

*Returns `Schema.brand<Schema.Int, "UserId">`.*

Runs `Schema.Int.check(Schema.isGreaterThan(0))` through `Schema.brand("UserId")`.

*Source: [user.schema.ts:5](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/user.schema.ts#L5)*

### `Opaque`

No value can be generated for a declaration that says nothing of its values: reported, never tested.

*Returns `Schema.declare<WeakKey, WeakKey>`.*

Calls `Schema.declare((u): u is WeakKey => typeof u === "object" && u !== null)`.

*Source: [user.schema.ts:21](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/user.schema.ts#L21)*

### `Refused`

*Returns `Schema.Int`.*

Calls `Schema.Int.check(Schema.makeFilter(() => false))`.

*Source: [user.schema.ts:23](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/user.schema.ts#L23)*

### `limit`

*Returns `3`.*

Sets the limit to 3.

*Source: [user.schema.ts:25](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/user.schema.ts#L25)*
