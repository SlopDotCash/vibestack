# Module Specification: `cli.ts`

- **Source:** `packages/vibestack/src/stories/cli.ts` (TypeScript, rev `375c100329a0`)
- **Coverage:** 5 explained · 0 partial · 3 opaque (8 declarations)

## Behaviors

### `(module top-level)` (entrypoint)

- **Author intent (comment):** Before the TypeScript compiler loads: most of a run that finds nothing changed is compiling it.
- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `enableCompileCache()`.

<details>
<summary>Details & Provenance (`cli.ts:L7`, status: explained)</summary>

- Source span: `packages/vibestack/src/stories/cli.ts:7-7` (offsets `308..329`, hash `4d897d350349`)

</details>

### `argv` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `argv`: Calls `process.argv.slice(2)`.

<details>
<summary>Details & Provenance (`cli.ts:L10`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/stories/cli.ts:10-10` (offsets `390..425`, hash `8a11947810b4`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (argv[0] !== "gen") { console.error("usage: stories gen [--watch] [--check]"); process.exit(2); }` (`cli.ts:L11-L14`).

<details>
<summary>Details & Provenance (`cli.ts:L11-L14`, status: opaque)</summary>

- Source span: `packages/vibestack/src/stories/cli.ts:11-14` (offsets `426..530`, hash `b2840cf386c3`)

</details>

### `root` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `root`: Calls `process.cwd()`.

<details>
<summary>Details & Provenance (`cli.ts:L16`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/stories/cli.ts:16-16` (offsets `532..559`, hash `ecf9a2d3757c`)

</details>

### `run` (value)

- **Contract (declared/inferred):** Returns `(observe?: (file: string) => void) => Result`

**Execution sequence:**
1. Stores as `run`: Calls `generator({ root })`.

<details>
<summary>Details & Provenance (`cli.ts:L17`, status: explained)</summary>

- Raw return type: `(observe?: (file: string) => void) => Result`
- Source span: `packages/vibestack/src/stories/cli.ts:17-17` (offsets `560..592`, hash `7c516e82413d`)

</details>

### `once` (function)

- **Author intent (jsdoc):** Brings the output up to date and says what changed, if anything did; false when a component could not be given stories.
- **Inputs:** `observe?: (file: string) => void`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `start`: Calls `performance.now()`.
2. Stores as `{ index, written, removed, analyzed, di…`: Calls `run(observe)`.
3. Stores as `stories`: Calls `index.components.reduce((sum, c) => sum + c.stories.length, 0)`.
4. **If** `analyzed || written.length || removed.length`:
   1. Calls `console.log(`${index.components.length} components, ${stories} stories: ${analyzed} fil…`.
5. **Loops (for-of)** over `const line of diagnostics`:
   1. Calls `console.error(`✗ ${line}`)`.
6. Returns `diagnostics.length === 0`.

<details>
<summary>Details & Provenance (`cli.ts:L19-L27`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/stories/cli.ts:19-27` (offsets `720..1328`, hash `c475b9d8e9d0`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (argv.includes("--watch")) { const changed = listener(root, undefined, once); const local = watc…` (`cli.ts:L29-L33`).

<details>
<summary>Details & Provenance (`cli.ts:L29-L33`, status: opaque)</summary>

- Source span: `packages/vibestack/src/stories/cli.ts:29-33` (offsets `1330..1613`, hash `dc36236ab756`)

</details>
