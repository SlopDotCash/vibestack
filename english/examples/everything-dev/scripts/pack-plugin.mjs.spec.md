# Module Specification: `pack-plugin.mjs`

- **Source:** `examples/everything-dev/scripts/pack-plugin.mjs` (TypeScript, rev `aec6fb335d0d`)
- **Coverage:** 6 explained · 0 partial · 3 opaque (9 declarations)

## Behaviors

### `root` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `root`: Calls `path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")`.

<details>
<summary>Details & Provenance (`pack-plugin.mjs:L6`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/everything-dev/scripts/pack-plugin.mjs:6-6` (offsets `150..228`, hash `b2ed8f15fd80`)

</details>

### `uiIndex` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `uiIndex`: Calls `path.join(root, "apps", "app", "ui", "dist", "index.html")`.

<details>
<summary>Details & Provenance (`pack-plugin.mjs:L7`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/everything-dev/scripts/pack-plugin.mjs:7-7` (offsets `229..304`, hash `777d4b4768c6`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (!fs.existsSync(uiIndex)) { throw new Error(`Missing built UI bundle at ${uiIndex}. Run \`pnpm b…` (`pack-plugin.mjs:L8-L10`).

<details>
<summary>Details & Provenance (`pack-plugin.mjs:L8-L10`, status: opaque)</summary>

- Source span: `examples/everything-dev/scripts/pack-plugin.mjs:8-10` (offsets `305..424`, hash `0ba021d67ddf`)

</details>

### `manifestPath` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `manifestPath`: Calls `path.join(root, "apps", "app", "bos.app.ts")`.

<details>
<summary>Details & Provenance (`pack-plugin.mjs:L12`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/everything-dev/scripts/pack-plugin.mjs:12-12` (offsets `426..492`, hash `ad7de9ef9341`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (!fs.existsSync(manifestPath)) { throw new Error(`Missing plugin manifest at ${manifestPath}.`);…` (`pack-plugin.mjs:L13-L15`).

<details>
<summary>Details & Provenance (`pack-plugin.mjs:L13-L15`, status: opaque)</summary>

- Source span: `examples/everything-dev/scripts/pack-plugin.mjs:13-15` (offsets `493..596`, hash `0d3bd9b6e444`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if ( !manifest || typeof manifest.id !== "string" || manifest.id.length === 0 || !Array.isArray(man…` (`pack-plugin.mjs:L19-L28`).

<details>
<summary>Details & Provenance (`pack-plugin.mjs:L19-L28`, status: opaque)</summary>

- Source span: `examples/everything-dev/scripts/pack-plugin.mjs:19-28` (offsets `687..963`, hash `1f6bc3c0cd1d`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `process.stdout.write( `${JSON.stringify({ ok: true, id: manifest.id, mounts: manifest.m…`.

<details>
<summary>Details & Provenance (`pack-plugin.mjs:L30-L32`, status: explained)</summary>

- Source span: `examples/everything-dev/scripts/pack-plugin.mjs:30-32` (offsets `965..1117`, hash `2751ebb69807`)

</details>
