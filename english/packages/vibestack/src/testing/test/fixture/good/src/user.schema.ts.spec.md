# Module Specification: `user.schema.ts`

- **Source:** `packages/vibestack/src/testing/test/fixture/good/src/user.schema.ts` (TypeScript, rev `21abf6453a30`)
- **Coverage:** 8 explained · 0 partial · 0 opaque (8 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export schema | `Shape` | Schema.Union([ Schema.TaggedStruct("Circle", { radius: Schema.Finite }), Schema.TaggedStruct("Square", { side: Schema.F… — *Intent: A tagged union.* | `user.schema.ts:L8-L11` |
| export interface | `Tree` | readonly `label: string`, readonly `children: ReadonlyArray<Tree>` — *Intent: A recursive schema.* | `user.schema.ts:L14` |
| export schema | `Tree` | Schema.Struct({ label: Schema.String, children: Schema.Array(Schema.suspend(() => Tree)) }) | `user.schema.ts:L15` |
| export schema | `User` | Schema.Struct({ id: UserId, age: Schema.FiniteFromString, shape: Shape }) — *Intent: A schema whose encoding differs from its type.* | `user.schema.ts:L18` |

## Behaviors

### `UserId` (exported value)

- **Author intent (jsdoc):** A branded value.
- **Contract (declared/inferred):** Returns `Schema.brand<Schema.Int, "UserId">`

**Execution sequence:**
1. Stores as `UserId`: Runs Schema.Int.check(Schema.isGreaterThan(0)) then applies Schema.brand("UserId").

<details>
<summary>Details & Provenance (`user.schema.ts:L5`, status: explained)</summary>

- Raw return type: `Schema.brand<Schema.Int, "UserId">`
- Source span: `packages/vibestack/src/testing/test/fixture/good/src/user.schema.ts:5-5` (offsets `155..248`, hash `9680ab0a6f00`)

</details>

### `Opaque` (exported value)

- **Author intent (jsdoc):** No value can be generated for a declaration that says nothing of its values: reported, never tested.
- **Contract (declared/inferred):** Returns `Schema.declare<WeakKey, WeakKey>`

**Execution sequence:**
1. Stores as `Opaque`: Calls `Schema.declare((u): u is WeakKey => typeof u === "object" && u !== null)`.

<details>
<summary>Details & Provenance (`user.schema.ts:L21`, status: explained)</summary>

- Raw return type: `Schema.declare<WeakKey, WeakKey>`
- Source span: `packages/vibestack/src/testing/test/fixture/good/src/user.schema.ts:21-21` (offsets `940..1035`, hash `622e99caa1d8`)

</details>

### `Refused` (exported value)

- **Contract (declared/inferred):** Returns `Schema.Int`

**Execution sequence:**
1. Stores as `Refused`: Calls `Schema.Int.check(Schema.makeFilter(() => false))`.

<details>
<summary>Details & Provenance (`user.schema.ts:L23`, status: explained)</summary>

- Raw return type: `Schema.Int`
- Source span: `packages/vibestack/src/testing/test/fixture/good/src/user.schema.ts:23-23` (offsets `1037..1109`, hash `c15ef24f1cd3`)

</details>

### `limit` (exported value)

- **Contract (declared/inferred):** Returns `3`

**Execution sequence:**
1. Sets `limit` to `3`.

<details>
<summary>Details & Provenance (`user.schema.ts:L25`, status: explained)</summary>

- Raw return type: `3`
- Source span: `packages/vibestack/src/testing/test/fixture/good/src/user.schema.ts:25-25` (offsets `1111..1134`, hash `c521b51cfb5f`)

</details>
