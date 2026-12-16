# properties.ts

*Source: [packages/vibestack/src/testing/properties.ts](../../../../../packages/vibestack/src/testing/properties.ts) · TypeScript · rev `b38a5fb2739b`*

## Overview

```mermaid
flowchart LR
    contractTest["contractTest"]
    holds["holds"]
    declared["declared"]
    schemaTests["schemaTests"]
    encodesStably["encodesStably"]
    contractTest --> holds
    contractTest --> declared
    schemaTests --> holds
    schemaTests --> encodesStably
```

## Data Shapes & Contracts

### `Contract` *(Data Shape)* · [properties.ts:59–67](../../../../../packages/vibestack/src/testing/properties.ts#L59-L67)

What a `*.contract.ts` module says of one function: its inputs and the properties that must hold of it.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **input** | `Source<A>` | required |
| **run** | function returning `B` | required |
| **deterministic** | yes/no flag | optional |
| **idempotent** | yes/no flag | optional |
| **invariant** | function returning yes/no flag | optional |
| **inverse** | function returning `A` | optional |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Source`** | type | `Schema.Schema<A>` or `Arbitrary.Arbitrary<A>` | [properties.ts:10](../../../../../packages/vibestack/src/testing/properties.ts#L10) |

## Behavior

### `fuzz`

*Returns `Readonly<{ runs: 1000; seed: 1; explore: 60; }> | Readonly<{ runs: 20000; seed: 2; explore: 300; }>`.*

Calls `profile(mode)`.

*Source: [properties.ts:8](../../../../../packages/vibestack/src/testing/properties.ts#L8)*

### `holds(source, property, options?)`

*Takes `source` (`Source<A>`), `property` (function returning yes/no flag), and optional `options` (`Arbitrary.CheckOptions`).*

Sets the used to `{ ...fuzz, ...options }`, then runs `Arbitrary.checkEffect( Arbitrary.isArbitrary(sour…` through `Effect.flatMap((result) => { const failure = Arbitrary.formatCh…`.

*Source: [properties.ts:12–32](../../../../../packages/vibestack/src/testing/properties.ts#L12-L32)*

### `roundTrips(schema)`

Decoding what was encoded gives the value back.

*Takes `schema` (`Schema.Codec<A, I>`); returns function returning yes/no flag.*

Calls `Schema.toEquivalence(schema)`, calls `Schema.encodeSync(schema)`, calls `Schema.decodeUnknownSync(schema)`, and returns `(value: A) => same(decode(encode(value)), value)`.

*Source: [properties.ts:35–38](../../../../../packages/vibestack/src/testing/properties.ts#L35-L38)*

### `encodesStably(schema)`

Encoding is stable: a value that went through its encoding and back encodes as it did before.

*Takes `schema` (`Schema.Codec<A, I>`); returns function returning yes/no flag.*

Calls `Schema.encodeSync(schema)`, calls `Schema.decodeUnknownSync(schema)`, calls `encode(value)`, and delegates to `Equal.equals(encode(decode(once)), once)`.

*Source: [properties.ts:41–44](../../../../../packages/vibestack/src/testing/properties.ts#L41-L44)*

### `idempotent(f)`

Applying `f` twice is applying it once.

*Takes `f` (function returning `A`); returns function returning yes/no flag.*

Calls `f(input)`, then delegates to `Equal.equals(f(once), once)`.

*Source: [properties.ts:47](../../../../../packages/vibestack/src/testing/properties.ts#L47)*

### `deterministic(f)`

`f` gives equal outputs for the same input.

*Takes `f` (function returning `B`); returns function returning yes/no flag.*

Returns `(input: A) => Equal.equals(f(input), f(input))`.

*Source: [properties.ts:50](../../../../../packages/vibestack/src/testing/properties.ts#L50)*

### `invariant(f, rule)`

`rule` holds of every input and what `f` makes of it.

*Takes `f` (function returning `B`) and `rule` (function returning yes/no flag); returns function returning yes/no flag.*

Returns `(input: A) => rule(input, f(input))`.

*Source: [properties.ts:53](../../../../../packages/vibestack/src/testing/properties.ts#L53)*

### `inverse(f, back)`

`back` undoes `f`.

*Takes `f` (function returning `B`) and `back` (function returning `A`); returns function returning yes/no flag.*

Returns `(input: A) => Equal.equals(back(f(input)), input)`.

*Source: [properties.ts:56](../../../../../packages/vibestack/src/testing/properties.ts#L56)*

### `contract(declared)`

*Takes `declared` (`Contract<A, B>`); returns `Contract<A, B>`.*

Returns `{ ...declared, [CONTRACT]: true }`.

*Source: [properties.ts:70](../../../../../packages/vibestack/src/testing/properties.ts#L70)*

### `isContract(u)`

*Takes `u`; returns yes/no flag.*

Returns whether `u` is an object and `u` is set and `CONTRACT in u`.

*Source: [properties.ts:71](../../../../../packages/vibestack/src/testing/properties.ts#L71)*

### `declared(c)`

The properties `c` declares, by name: generate.ts writes one `contractTest` for each.

*Takes `c` (`Contract<A, B>`); returns map from text to optional function returning `boolean)`.*

Returns an object containing `deterministic` and `idempotent`.

*Source: [properties.ts:74–79](../../../../../packages/vibestack/src/testing/properties.ts#L74-L79)*

### `contractTest(name, c, property)`

*Takes `name` (text), `c` (`Contract<A, B>`), and `property` (text).*

Calls `it.effect(`${name} is ${property}`, () => holds(c.input, declared(c)[property] ?? (() =…`.

*Source: [properties.ts:81–83](../../../../../packages/vibestack/src/testing/properties.ts#L81-L83)*

### `schemaTests(name, schema)`

*Takes `name` (text) and `schema` (`Schema.Codec<A, I>`).*

Calls `Arbitrary.schema(schema)`, calls `it.effect(`${name}: decoding what was encoded gives the value back`, () => holds(arbitr…`, and calls `it.effect(`${name}: encoding is stable`, () => holds(arbitrary, encodesStably(schema)))`.

*Source: [properties.ts:85–89](../../../../../packages/vibestack/src/testing/properties.ts#L85-L89)*
