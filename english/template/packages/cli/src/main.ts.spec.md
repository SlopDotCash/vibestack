# Module Specification: `main.ts`

- **Source:** `template/packages/cli/src/main.ts` (TypeScript, rev `6fc11bf78864`)
- **Coverage:** 1 explained · 0 partial · 1 opaque (2 declarations)

## Behaviors

### `rootDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `rootDir`: Calls `path.resolve(import.meta.dirname, "../../..")`.

<details>
<summary>Details & Provenance (`main.ts:L4`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/cli/src/main.ts:4-4` (offsets `78..140`, hash `d9446970c508`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `process.exitCode = await runCli({ argv: process.argv.slice(2), commands, rootDir, c…` (`main.ts:L6-L19`).

<details>
<summary>Details & Provenance (`main.ts:L6-L19`, status: opaque)</summary>

- Source span: `template/packages/cli/src/main.ts:6-19` (offsets `142..402`, hash `1a5486faa0e8`)

</details>
