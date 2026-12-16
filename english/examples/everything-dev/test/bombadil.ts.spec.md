# Module Specification: `bombadil.ts`

- **Source:** `examples/everything-dev/test/bombadil.ts` (TypeScript, rev `27760d27bdc0`)
- **Coverage:** 6 explained · 0 partial · 0 opaque (6 declarations)

## Behaviors

### `journeyBound` (value)

- **Author intent (comment):** spec/counter/index.md, "Story: Manage verified plugin counter"
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `journeyBound`: Calls `extract(({ document }) => { const root = document.getElementById("root"); if (!root || …`.

<details>
<summary>Details & Provenance (`bombadil.ts:L7-L12`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/everything-dev/test/bombadil.ts:7-12` (offsets `295..659`, hash `db4f82710085`)

</details>

### `journeyMatchesTheModel` (exported value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `journeyMatchesTheModel`: Calls `always(() => journeyBound.current)`.

<details>
<summary>Details & Provenance (`bombadil.ts:L14`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/everything-dev/test/bombadil.ts:14-14` (offsets `661..734`, hash `22d61a592a82`)

</details>

### `counterReading` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `counterReading`: Calls `extract(({ document }) => { const valueEl = document.querySelector<HTMLElement>('output…`.

<details>
<summary>Details & Provenance (`bombadil.ts:L16-L26`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/everything-dev/test/bombadil.ts:16-26` (offsets `736..1226`, hash `932299c03906`)

</details>

### `counterIsNeverNegative` (exported value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `counterIsNeverNegative`: Calls `always( () => !counterReading.current.mounted || (Number.isInteger(counterReading.curre…`.

<details>
<summary>Details & Provenance (`bombadil.ts:L28-L30`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/everything-dev/test/bombadil.ts:28-30` (offsets `1228..1406`, hash `093b0831e1d3`)

</details>

### `totalUpdatesIsNeverNegative` (exported value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `totalUpdatesIsNeverNegative`: Calls `always( () => !counterReading.current.mounted || (Number.isInteger(counterReading.curre…`.

<details>
<summary>Details & Provenance (`bombadil.ts:L32-L34`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/everything-dev/test/bombadil.ts:32-34` (offsets `1408..1605`, hash `bdb2cf5bf141`)

</details>
