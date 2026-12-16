# Module Specification: `properties.ts`

- **Source:** `packages/vibestack/src/testing/properties.ts` (TypeScript, rev `b38a5fb2739b`)
- **Coverage:** 17 explained · 0 partial · 0 opaque (17 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `Source` | Schema.Schema<A> \| Arbitrary.Arbitrary<A> | `properties.ts:L10` |
| export interface | `Contract` | `input: Source<A>`, `run: (input: A) => B`, `deterministic?: boolean`, `idempotent?: boolean`, `invariant?: (input: A, output: B) => boolean`, `inverse?: (output: B) => A` — *Intent: What a `*.contract.ts` module says of one function: its inputs and the properties that must hold of it.* | `properties.ts:L59-L67` |

## Behaviors

### `fuzz` (exported value)

- **Contract (declared/inferred):** Returns `Readonly<{ runs: 1000; seed: 1; explore: 60; }> | Readonly<{ runs: 20000; seed: 2; explore: 300; }>`

**Execution sequence:**
1. Stores as `fuzz`: Calls `profile(mode)`.

<details>
<summary>Details & Provenance (`properties.ts:L8`, status: explained)</summary>

- Raw return type: `Readonly<{ runs: 1000; seed: 1; explore: 60; }> | Readonly<{ runs: 20000; seed: 2; explore: 300; }>`
- Source span: `packages/vibestack/src/testing/properties.ts:8-8` (offsets `345..379`, hash `f70b46b54ab5`)

</details>

### `holds` (exported effect_function)

- **Inputs:** `source: Source<A>`, `property: (value: A) => boolean`, `options?: Arbitrary.CheckOptions`
- **Contract (declared/inferred):** Returns `void`; no typed Effect failures

**Execution sequence:**
1. Sets `used` to `{ ...fuzz, ...options }`.
2. Returns result of: Runs Arbitrary.checkEffect( Arbitrary.isArbitrary(sour… then applies Effect.flatMap((result) => { const failure = Arbitrary.formatCh….

<details>
<summary>Details & Provenance (`properties.ts:L12-L32`, status: explained)</summary>

- Raw Effect type: `Effect.Effect<void, never, never>`
- Source span: `packages/vibestack/src/testing/properties.ts:12-32` (offsets `449..1683`, hash `31717b30de98`)

</details>

### `roundTrips` (exported function)

- **Author intent (jsdoc):** Decoding what was encoded gives the value back.
- **Inputs:** `schema: Schema.Codec<A, I>`
- **Contract (declared/inferred):** Returns `(value: A) => boolean`

**Execution sequence:**
1. Stores as `same`: Calls `Schema.toEquivalence(schema)`.
2. Stores as `encode`: Calls `Schema.encodeSync(schema)`.
3. Stores as `decode`: Calls `Schema.decodeUnknownSync(schema)`.
4. Returns `(value: A) => same(decode(encode(value)), value)`.

<details>
<summary>Details & Provenance (`properties.ts:L35-L38`, status: explained)</summary>

- Raw return type: `(value: A) => boolean`
- Source span: `packages/vibestack/src/testing/properties.ts:35-38` (offsets `1740..1987`, hash `b87446768a2b`)

</details>

### `encodesStably` (exported function)

- **Author intent (jsdoc):** Encoding is stable: a value that went through its encoding and back encodes as it did before.
- **Inputs:** `schema: Schema.Codec<A, I>`
- **Contract (declared/inferred):** Returns `(value: A) => boolean`

**Execution sequence:**
1. Stores as `encode`: Calls `Schema.encodeSync(schema)`.
2. Stores as `decode`: Calls `Schema.decodeUnknownSync(schema)`.
3. Stores as `once`: Calls `encode(value)`.
4. Returns result of: Calls `Equal.equals(encode(decode(once)), once)`.

<details>
<summary>Details & Provenance (`properties.ts:L41-L44`, status: explained)</summary>

- Raw return type: `(value: A) => boolean`
- Source span: `packages/vibestack/src/testing/properties.ts:41-44` (offsets `2090..2349`, hash `21f848ca9d8e`)

</details>

### `idempotent` (exported function)

- **Author intent (jsdoc):** Applying `f` twice is applying it once.
- **Inputs:** `f: (input: A) => A`
- **Contract (declared/inferred):** Returns `(input: A) => boolean`

**Execution sequence:**
1. Stores as `once`: Calls `f(input)`.
2. Returns result of: Calls `Equal.equals(f(once), once)`.

<details>
<summary>Details & Provenance (`properties.ts:L47`, status: explained)</summary>

- Raw return type: `(input: A) => boolean`
- Source span: `packages/vibestack/src/testing/properties.ts:47-47` (offsets `2398..2528`, hash `e42d2b1acc1d`)

</details>

### `deterministic` (exported function)

- **Author intent (jsdoc):** `f` gives equal outputs for the same input.
- **Inputs:** `f: (input: A) => B`
- **Contract (declared/inferred):** Returns `(input: A) => boolean`

**Execution sequence:**
1. Returns `(input: A) => Equal.equals(f(input), f(input))`.

<details>
<summary>Details & Provenance (`properties.ts:L50`, status: explained)</summary>

- Raw return type: `(input: A) => boolean`
- Source span: `packages/vibestack/src/testing/properties.ts:50-50` (offsets `2581..2687`, hash `f0dfe3208247`)

</details>

### `invariant` (exported function)

- **Author intent (jsdoc):** `rule` holds of every input and what `f` makes of it.
- **Inputs:** `f: (input: A) => B`, `rule: (input: A, output: B) => boolean`
- **Contract (declared/inferred):** Returns `(input: A) => boolean`

**Execution sequence:**
1. Returns `(input: A) => rule(input, f(input))`.

<details>
<summary>Details & Provenance (`properties.ts:L53`, status: explained)</summary>

- Raw return type: `(input: A) => boolean`
- Source span: `packages/vibestack/src/testing/properties.ts:53-53` (offsets `2750..2881`, hash `cecb35a4b87c`)

</details>

### `inverse` (exported function)

- **Author intent (jsdoc):** `back` undoes `f`.
- **Inputs:** `f: (input: A) => B`, `back: (output: B) => A`
- **Contract (declared/inferred):** Returns `(input: A) => boolean`

**Execution sequence:**
1. Returns `(input: A) => Equal.equals(back(f(input)), input)`.

<details>
<summary>Details & Provenance (`properties.ts:L56`, status: explained)</summary>

- Raw return type: `(input: A) => boolean`
- Source span: `packages/vibestack/src/testing/properties.ts:56-56` (offsets `2909..3036`, hash `91990bd23618`)

</details>

### `contract` (exported function)

- **Inputs:** `declared: Contract<A, B>`
- **Contract (declared/inferred):** Returns `Contract<A, B>`

**Execution sequence:**
1. Returns `{ ...declared, [CONTRACT]: true }`.

<details>
<summary>Details & Provenance (`properties.ts:L70`, status: explained)</summary>

- Raw return type: `Contract<A, B>`
- Source span: `packages/vibestack/src/testing/properties.ts:70-70` (offsets `3456..3570`, hash `3939dce4b374`)

</details>

### `isContract` (exported function)

- **Inputs:** `u: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof u === "object" && u !== null && CONTRACT in u`.

<details>
<summary>Details & Provenance (`properties.ts:L71`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/testing/properties.ts:71-71` (offsets `3571..3691`, hash `c57534c37a9b`)

</details>

### `declared` (exported function)

- **Author intent (jsdoc):** The properties `c` declares, by name: generate.ts writes one `contractTest` for each.
- **Inputs:** `c: Contract<A, B>`
- **Contract (declared/inferred):** Returns `Record<string, ((input: A) => boolean) | undefined>`

**Execution sequence:**
1. Returns `{ deterministic: c.deterministic ? deterministic(c.run) : undefined, idempotent: c.idempo…`.

<details>
<summary>Details & Provenance (`properties.ts:L74-L79`, status: explained)</summary>

- Raw return type: `Record<string, ((input: A) => boolean) | undefined>`
- Source span: `packages/vibestack/src/testing/properties.ts:74-79` (offsets `3786..4167`, hash `a3c869c35c2e`)

</details>

### `contractTest` (exported function)

- **Inputs:** `name: string`, `c: Contract<A, B>`, `property: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `it.effect(`${name} is ${property}`, () => holds(c.input, declared(c)[property] ?? (() =…`.

<details>
<summary>Details & Provenance (`properties.ts:L81-L83`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/testing/properties.ts:81-83` (offsets `4169..4418`, hash `3843ab13fed2`)

</details>

### `schemaTests` (exported function)

- **Inputs:** `name: string`, `schema: Schema.Codec<A, I>`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `arbitrary`: Calls `Arbitrary.schema(schema)`.
2. Calls `it.effect(`${name}: decoding what was encoded gives the value back`, () => holds(arbitr…`.
3. Calls `it.effect(`${name}: encoding is stable`, () => holds(arbitrary, encodesStably(schema)))`.

<details>
<summary>Details & Provenance (`properties.ts:L85-L89`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/testing/properties.ts:85-89` (offsets `4420..4752`, hash `e0ee502ca19e`)

</details>
