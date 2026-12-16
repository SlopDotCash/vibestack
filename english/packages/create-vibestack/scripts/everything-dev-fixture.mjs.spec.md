# Module Specification: `everything-dev-fixture.mjs`

- **Source:** `packages/create-vibestack/scripts/everything-dev-fixture.mjs` (TypeScript, rev `2fde03b04d37`)
- **Coverage:** 9 explained · 0 partial · 3 opaque (12 declarations)

## Behaviors

### `here` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `here`: Calls `path.dirname(fileURLToPath(import.meta.url))`.

<details>
<summary>Details & Provenance (`everything-dev-fixture.mjs:L10`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/create-vibestack/scripts/everything-dev-fixture.mjs:10-10` (offsets `569..627`, hash `c8104fd6fdb6`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `delete process.env[BOS_ENV]` (`everything-dev-fixture.mjs:L24`).

<details>
<summary>Details & Provenance (`everything-dev-fixture.mjs:L24`, status: opaque)</summary>

- Source span: `packages/create-vibestack/scripts/everything-dev-fixture.mjs:24-24` (offsets `1044..1072`, hash `4325236df3cb`)

</details>

### `(TryStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `try { for (const rel of RECORDED) { const file = path.join(shell, rel); if (!fs.existsSync(file)) t…` (`everything-dev-fixture.mjs:L28-L36`).

<details>
<summary>Details & Provenance (`everything-dev-fixture.mjs:L28-L36`, status: opaque)</summary>

- Source span: `packages/create-vibestack/scripts/everything-dev-fixture.mjs:28-36` (offsets `1239..1475`, hash `1d0d7bd63d7d`)

</details>

### `out` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `out`: Calls `path.join(here, "../test/fixtures/everything-dev-shell.json")`.

<details>
<summary>Details & Provenance (`everything-dev-fixture.mjs:L37`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/create-vibestack/scripts/everything-dev-fixture.mjs:37-37` (offsets `1476..1550`, hash `92d77f19c900`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `fs.mkdirSync(path.dirname(out), { recursive: true })`.

<details>
<summary>Details & Provenance (`everything-dev-fixture.mjs:L38`, status: explained)</summary>

- Source span: `packages/create-vibestack/scripts/everything-dev-fixture.mjs:38-38` (offsets `1551..1604`, hash `b1a853ced403`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `fs.writeFileSync(out, `${JSON.stringify({ args: bosInitArgs("my-counter"), files }, nul…`.

<details>
<summary>Details & Provenance (`everything-dev-fixture.mjs:L39`, status: explained)</summary>

- Source span: `packages/create-vibestack/scripts/everything-dev-fixture.mjs:39-39` (offsets `1605..1703`, hash `37fc4f8c7120`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `process.stdout.write(`Recorded ${Object.keys(files).length} files in ${path.relative(pr…`.

<details>
<summary>Details & Provenance (`everything-dev-fixture.mjs:L40`, status: explained)</summary>

- Source span: `packages/create-vibestack/scripts/everything-dev-fixture.mjs:40-40` (offsets `1704..1814`, hash `88b10f6c9f2e`)

</details>
