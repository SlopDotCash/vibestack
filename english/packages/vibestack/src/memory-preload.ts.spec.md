# Module Specification: `memory-preload.ts`

- **Source:** `packages/vibestack/src/memory-preload.ts` (TypeScript, rev `01a8b2f80704`)
- **Coverage:** 2 explained · 0 partial · 3 opaque (5 declarations)

## Behaviors

### `dir` (value)

- **Contract (declared/inferred):** Returns `string | null`

**Execution sequence:**
1. Stores as `dir`: Calls `new URL(import.meta.url).searchParams.get("dir")`.

<details>
<summary>Details & Provenance (`memory-preload.ts:L7`, status: explained)</summary>

- Raw return type: `string | null`
- Source span: `packages/vibestack/src/memory-preload.ts:7-7` (offsets `549..610`, hash `3b15b2bccc4b`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (dir) process.env[MEMORY_DIR] = dir;` (`memory-preload.ts:L8`).

<details>
<summary>Details & Provenance (`memory-preload.ts:L8`, status: opaque)</summary>

- Source span: `packages/vibestack/src/memory-preload.ts:8-8` (offsets `611..650`, hash `9717a7371925`)

</details>

### `options` (value)

- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `options`: Calls `withoutPreload(process.env.NODE_OPTIONS, import.meta.url)`.

<details>
<summary>Details & Provenance (`memory-preload.ts:L9`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/memory-preload.ts:9-9` (offsets `651..725`, hash `4652e84b44ae`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (options === undefined) delete process.env.NODE_OPTIONS; else process.env.NODE_OPTIONS = options;` (`memory-preload.ts:L10-L11`).

<details>
<summary>Details & Provenance (`memory-preload.ts:L10-L11`, status: opaque)</summary>

- Source span: `packages/vibestack/src/memory-preload.ts:10-11` (offsets `726..826`, hash `a8dc790a8eaa`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (process.env.TURBO_HASH && !process.env.VIBESTACK_TASK) { process.env.VIBESTACK_TASK = "1"; try …` (`memory-preload.ts:L13-L20`).

<details>
<summary>Details & Provenance (`memory-preload.ts:L13-L20`, status: opaque)</summary>

- Source span: `packages/vibestack/src/memory-preload.ts:13-20` (offsets `828..1144`, hash `aee5ce352718`)

</details>
