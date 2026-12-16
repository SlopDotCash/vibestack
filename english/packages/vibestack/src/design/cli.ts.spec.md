# Module Specification: `cli.ts`

- **Source:** `packages/vibestack/src/design/cli.ts` (TypeScript, rev `b307da9b5a6e`)
- **Coverage:** 3 explained · 0 partial · 2 opaque (5 declarations)

## Behaviors

### `read` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `readFileSync(file, "utf8")`.

<details>
<summary>Details & Provenance (`cli.ts:L8`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/design/cli.ts:8-8` (offsets `327..384`, hash `283b2b794bf0`)

</details>

### `directory` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `directory`: Calls `process.cwd()`.

<details>
<summary>Details & Provenance (`cli.ts:L9`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/design/cli.ts:9-9` (offsets `385..416`, hash `3a0cac4a0f8d`)

</details>

### `file` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `file`: Calls `rest.find((word) => !word.startsWith("--"))`.

<details>
<summary>Details & Provenance (`cli.ts:L11`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/design/cli.ts:11-11` (offsets `466..522`, hash `3e0c5965652c`)

</details>

### `(TryStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `try { if (command === "build") buildTokenProject(directory) else if (command === "check") { const i…` (`cli.ts:L12-L28`).

<details>
<summary>Details & Provenance (`cli.ts:L12-L28`, status: opaque)</summary>

- Source span: `packages/vibestack/src/design/cli.ts:12-28` (offsets `523..1288`, hash `8789d96c30fb`)

</details>
