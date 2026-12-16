# properties.ts

*Source: [packages/vibestack/src/testing/properties.ts](../../../../../packages/vibestack/src/testing/properties.ts) · TypeScript · rev `b38a5fb2739b`*

## Types & Contracts

- **`Source`** *(type)* — Schema.Schema<A> | Arbitrary.Arbitrary<A> · [properties.ts:10](../../../../../packages/vibestack/src/testing/properties.ts#L10)
- **`Contract`** *(interface)* — What a `*.contract.ts` module says of one function: its inputs and the properties that must hold of it. (`input: Source<A>`, `run: (input: A) => B`, `deterministic?: boolean`, `idempotent?: boolean`, `invariant?: (input: A, output: B) => boolean`, `inverse?: (output: B) => A`) · [properties.ts:59–67](../../../../../packages/vibestack/src/testing/properties.ts#L59-L67)

## Behavior

### `fuzz`

*Returns `Readonly<{ runs: 1000; seed: 1; explore: 60; }> | Readonly<{ runs: 20000; seed: 2; explore: 300; }>`.*

Calls `profile(mode)` (as `fuzz`).

*Source: [properties.ts:8](../../../../../packages/vibestack/src/testing/properties.ts#L8)*

### `holds(source, property, options?)`

*Takes `source` (`Source<A>`), `property` (`(value: A) => boolean`), and optional `options` (`Arbitrary.CheckOptions`).*

Sets `used` to `{ ...fuzz, ...options }`, then runs `Arbitrary.checkEffect( Arbitrary.isArbitrary(sour…` through `Effect.flatMap((result) => { const failure = Arbitrary.formatCh…`.

*Source: [properties.ts:12–32](../../../../../packages/vibestack/src/testing/properties.ts#L12-L32)*

### `roundTrips(schema)`

Decoding what was encoded gives the value back.

*Takes `schema` (`Schema.Codec<A, I>`); returns `(value: A) => boolean`.*

Calls `Schema.toEquivalence(schema)` (as `same`), calls `Schema.encodeSync(schema)` (as `encode`), calls `Schema.decodeUnknownSync(schema)` (as `decode`), and returns `(value: A) => same(decode(encode(value)), value)`.

*Source: [properties.ts:35–38](../../../../../packages/vibestack/src/testing/properties.ts#L35-L38)*

### `encodesStably(schema)`

Encoding is stable: a value that went through its encoding and back encodes as it did before.

*Takes `schema` (`Schema.Codec<A, I>`); returns `(value: A) => boolean`.*

Calls `Schema.encodeSync(schema)` (as `encode`), calls `Schema.decodeUnknownSync(schema)` (as `decode`), calls `encode(value)` (as `once`), and returns the result of `Equal.equals(encode(decode(once)), once)`.

*Source: [properties.ts:41–44](../../../../../packages/vibestack/src/testing/properties.ts#L41-L44)*

### `idempotent(f)`

Applying `f` twice is applying it once.

*Takes `f` (`(input: A) => A`); returns `(input: A) => boolean`.*

Calls `f(input)` (as `once`), then returns the result of `Equal.equals(f(once), once)`.

*Source: [properties.ts:47](../../../../../packages/vibestack/src/testing/properties.ts#L47)*

### `deterministic(f)`

`f` gives equal outputs for the same input.

*Takes `f` (`(input: A) => B`); returns `(input: A) => boolean`.*

Returns `(input: A) => Equal.equals(f(input), f(input))`.

*Source: [properties.ts:50](../../../../../packages/vibestack/src/testing/properties.ts#L50)*

### `invariant(f, rule)`

`rule` holds of every input and what `f` makes of it.

*Takes `f` (`(input: A) => B`) and `rule` (`(input: A, output: B) => boolean`); returns `(input: A) => boolean`.*

Returns `(input: A) => rule(input, f(input))`.

*Source: [properties.ts:53](../../../../../packages/vibestack/src/testing/properties.ts#L53)*

### `inverse(f, back)`

`back` undoes `f`.

*Takes `f` (`(input: A) => B`) and `back` (`(output: B) => A`); returns `(input: A) => boolean`.*

Returns `(input: A) => Equal.equals(back(f(input)), input)`.

*Source: [properties.ts:56](../../../../../packages/vibestack/src/testing/properties.ts#L56)*

### `contract(declared)`

*Takes `declared` (`Contract<A, B>`); returns `Contract<A, B>`.*

Returns `{ ...declared, [CONTRACT]: true }`.

*Source: [properties.ts:70](../../../../../packages/vibestack/src/testing/properties.ts#L70)*

### `isContract(u)`

*Takes `u`; returns `boolean`.*

Returns `typeof u === "object" && u !== null && CONTRACT in u`.

*Source: [properties.ts:71](../../../../../packages/vibestack/src/testing/properties.ts#L71)*

### `declared(c)`

The properties `c` declares, by name: generate.ts writes one `contractTest` for each.

*Takes `c` (`Contract<A, B>`); returns `Record<string, ((input: A) => boolean) | undefined>`.*

Returns `{ deterministic: c.deterministic ? deterministic(c.run) : undefined, idempotent: c.idempo…`.

*Source: [properties.ts:74–79](../../../../../packages/vibestack/src/testing/properties.ts#L74-L79)*

### `contractTest(name, c, property)`

*Takes `name` (`string`), `c` (`Contract<A, B>`), and `property` (`string`).*

Calls `it.effect(`${name} is ${property}`, () => holds(c.input, declared(c)[property] ?? (() =…`.

*Source: [properties.ts:81–83](../../../../../packages/vibestack/src/testing/properties.ts#L81-L83)*

### `schemaTests(name, schema)`

*Takes `name` (`string`) and `schema` (`Schema.Codec<A, I>`).*

Calls `Arbitrary.schema(schema)` (as `arbitrary`), calls `it.effect(`${name}: decoding what was encoded gives the value back`, () => holds(arbitr…`, and calls `it.effect(`${name}: encoding is stable`, () => holds(arbitrary, encodesStably(schema)))`.

*Source: [properties.ts:85–89](../../../../../packages/vibestack/src/testing/properties.ts#L85-L89)*
