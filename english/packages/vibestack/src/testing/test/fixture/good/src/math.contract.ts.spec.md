# Module Specification: `math.contract.ts`

- **Source:** `packages/vibestack/src/testing/test/fixture/good/src/math.contract.ts` (TypeScript, rev `7a5270f266e6`)
- **Coverage:** 5 explained · 0 partial · 0 opaque (5 declarations)

## Behaviors

### `clamp` (exported function)

- **Inputs:** `n: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns result of: Calls `Math.min(10, Math.max(0, n))`.

<details>
<summary>Details & Provenance (`math.contract.ts:L5`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/testing/test/fixture/good/src/math.contract.ts:5-5` (offsets `189..254`, hash `934ae04b2922`)

</details>

### `clamped` (exported value)

- **Contract (declared/inferred):** Returns `Contract<number, number>`

**Execution sequence:**
1. Stores as `clamped`: Calls `contract({ input: Schema.Int, run: clamp, deterministic: true, idempotent: true, invari…`.

<details>
<summary>Details & Provenance (`math.contract.ts:L6`, status: explained)</summary>

- Raw return type: `Contract<number, number>`
- Source span: `packages/vibestack/src/testing/test/fixture/good/src/math.contract.ts:6-6` (offsets `255..407`, hash `ecd4f3b16f3a`)

</details>

### `even` (value)

- **Contract (declared/inferred):** Returns `Arbitrary.Arbitrary<number>`

**Execution sequence:**
1. Stores as `even`: Runs Arbitrary.schema(Schema.Int) then applies Arbitrary.map((n) => n * 2).

<details>
<summary>Details & Provenance (`math.contract.ts:L8`, status: explained)</summary>

- Raw return type: `Arbitrary.Arbitrary<number>`
- Source span: `packages/vibestack/src/testing/test/fixture/good/src/math.contract.ts:8-8` (offsets `409..485`, hash `8adb583eb50f`)

</details>

### `halved` (exported value)

- **Contract (declared/inferred):** Returns `Contract<number, number>`

**Execution sequence:**
1. Stores as `halved`: Calls `contract({ input: even, run: (n) => n / 2, inverse: (half) => half * 2 })`.

<details>
<summary>Details & Provenance (`math.contract.ts:L9`, status: explained)</summary>

- Raw return type: `Contract<number, number>`
- Source span: `packages/vibestack/src/testing/test/fixture/good/src/math.contract.ts:9-9` (offsets `486..582`, hash `1e69fbe165b5`)

</details>

### `undeclared` (exported value)

- **Contract (declared/inferred):** Returns `Contract<number, number>`

**Execution sequence:**
1. Stores as `undeclared`: Calls `contract({ input: Schema.Int, run: clamp })`.

<details>
<summary>Details & Provenance (`math.contract.ts:L11`, status: explained)</summary>

- Raw return type: `Contract<number, number>`
- Source span: `packages/vibestack/src/testing/test/fixture/good/src/math.contract.ts:11-11` (offsets `584..654`, hash `62c0405d3e6b`)

</details>
