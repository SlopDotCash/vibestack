# Module Specification: `spec.js`

- **Source:** `packages/vibestack/bin/spec.js` (TypeScript, rev `7e7122f65dcb`)
- **Coverage:** 3 explained · 0 partial · 1 opaque (4 declarations)

## Behaviors

### `compiled` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `compiled`: Calls `module.enableCompileCache?.()`.

<details>
<summary>Details & Provenance (`spec.js:L7`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/bin/spec.js:7-7` (offsets `147..194`, hash `347cd5277269`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (compiled?.directory) process.env.NODE_COMPILE_CACHE ??= compiled.directory;` (`spec.js:L8`).

<details>
<summary>Details & Provenance (`spec.js:L8`, status: opaque)</summary>

- Source span: `packages/vibestack/bin/spec.js:8-8` (offsets `195..274`, hash `dd8b7e153598`)

</details>

### `dist` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `dist`: Calls `path.resolve(import.meta.dirname, "../dist/spec.js")`.

<details>
<summary>Details & Provenance (`spec.js:L9`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/bin/spec.js:9-9` (offsets `275..341`, hash `de9f321b93f4`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Awaits `import(process.env.VIBESTACK_DEV !== "1" && fs.existsSync(dist) ? "../dist/spec.js" : "…`.

<details>
<summary>Details & Provenance (`spec.js:L10`, status: explained)</summary>

- Source span: `packages/vibestack/bin/spec.js:10-10` (offsets `342..452`, hash `fc215627b440`)

</details>
