# Module Specification: `bos-init-stub.mjs`

- **Source:** `packages/create-vibestack/test/fixtures/bos-init-stub.mjs` (TypeScript, rev `2b7f813c2c85`)
- **Coverage:** 5 explained · 0 partial · 8 opaque (13 declarations)

## Behaviors

### `fixture` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `fixture`: Calls `JSON.parse(fs.readFileSync(new URL("everything-dev-shell.json", import.meta.url), "utf8…`.

<details>
<summary>Details & Provenance (`bos-init-stub.mjs:L17`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/create-vibestack/test/fixtures/bos-init-stub.mjs:17-17` (offsets `1093..1200`, hash `c6602f51645d`)

</details>

### `args` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `args`: Calls `process.argv.slice(2)`.

<details>
<summary>Details & Provenance (`bos-init-stub.mjs:L18`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/create-vibestack/test/fixtures/bos-init-stub.mjs:18-18` (offsets `1201..1236`, hash `977792ccb25b`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (process.env.BOS_STUB_LOG) fs.appendFileSync(process.env.BOS_STUB_LOG, `${JSON.stringify(args)}\…` (`bos-init-stub.mjs:L19`).

<details>
<summary>Details & Provenance (`bos-init-stub.mjs:L19`, status: opaque)</summary>

- Source span: `packages/create-vibestack/test/fixtures/bos-init-stub.mjs:19-19` (offsets `1237..1340`, hash `cc98009fd754`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (process.env.BOS_NO_BANNER !== "1") { process.stderr.write("bos stub: BOS_NO_BANNER is not 1\n")…` (`bos-init-stub.mjs:L20-L23`).

<details>
<summary>Details & Provenance (`bos-init-stub.mjs:L20-L23`, status: opaque)</summary>

- Source span: `packages/create-vibestack/test/fixtures/bos-init-stub.mjs:20-23` (offsets `1341..1464`, hash `6bf2d1c11f01`)

</details>

### `expected` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `expected`: Calls `fixture.args.map((arg) => (arg === "my-counter" ? domain : arg))`.

<details>
<summary>Details & Provenance (`bos-init-stub.mjs:L25`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/create-vibestack/test/fixtures/bos-init-stub.mjs:25-25` (offsets `1516..1598`, hash `911c62e4c0e5`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (JSON.stringify(args) !== JSON.stringify(expected)) { process.stderr.write(`bos stub: unexpected…` (`bos-init-stub.mjs:L26-L29`).

<details>
<summary>Details & Provenance (`bos-init-stub.mjs:L26-L29`, status: opaque)</summary>

- Source span: `packages/create-vibestack/test/fixtures/bos-init-stub.mjs:26-29` (offsets `1599..1760`, hash `5c5fd1ab654e`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (mode === "fail") { process.stdout.write("Resolving template from FastKV…\n"); process.stderr.wr…` (`bos-init-stub.mjs:L32-L36`).

<details>
<summary>Details & Provenance (`bos-init-stub.mjs:L32-L36`, status: opaque)</summary>

- Source span: `packages/create-vibestack/test/fixtures/bos-init-stub.mjs:32-36` (offsets `1808..2019`, hash `9c3bfaf8aac4`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (mode === "empty") process.exit(0);` (`bos-init-stub.mjs:L37`).

<details>
<summary>Details & Provenance (`bos-init-stub.mjs:L37`, status: opaque)</summary>

- Source span: `packages/create-vibestack/test/fixtures/bos-init-stub.mjs:37-37` (offsets `2020..2058`, hash `0111cfd715ab`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (mode === "leave") { const child = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"]…` (`bos-init-stub.mjs:L38-L43`).

<details>
<summary>Details & Provenance (`bos-init-stub.mjs:L38-L43`, status: opaque)</summary>

- Source span: `packages/create-vibestack/test/fixtures/bos-init-stub.mjs:38-43` (offsets `2059..2303`, hash `d4b1e7033a9e`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (mode === "orphan") { const child = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"…` (`bos-init-stub.mjs:L44-L47`).

<details>
<summary>Details & Provenance (`bos-init-stub.mjs:L44-L47`, status: opaque)</summary>

- Source span: `packages/create-vibestack/test/fixtures/bos-init-stub.mjs:44-47` (offsets `2304..2512`, hash `ead2e3d8be46`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (mode === "hang" || mode === "orphan") setInterval(() => {}, 1000); else { const shell = path.jo…` (`bos-init-stub.mjs:L48-L63`).

<details>
<summary>Details & Provenance (`bos-init-stub.mjs:L48-L63`, status: opaque)</summary>

- Source span: `packages/create-vibestack/test/fixtures/bos-init-stub.mjs:48-63` (offsets `2513..3490`, hash `1c30d6ba17f7`)

</details>
