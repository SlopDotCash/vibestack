# Module Specification: `agent.ts`

- **Source:** `packages/vibestack/src/remote/agent.ts` (TypeScript, rev `de0430b32f74`)
- **Coverage:** 5 explained · 0 partial · 0 opaque (5 declarations)

## Behaviors

### `AGENT_ENTRY` (exported value)

- **Author intent (jsdoc):** box.ts from source, box.js from the published dist.
- **Contract (declared/inferred):** Returns `"box.ts" | "box.js"`

**Execution sequence:**
1. Sets `AGENT_ENTRY` to `fs.existsSync(path.join(HERE, "box.ts")) ? "box.ts" : "box.js"`.

<details>
<summary>Details & Provenance (`agent.ts:L10`, status: explained)</summary>

- Raw return type: `"box.ts" | "box.js"`
- Source span: `packages/vibestack/src/remote/agent.ts:10-10` (offsets `405..495`, hash `f3fe342fd3e1`)

</details>

### `agentFiles` (exported function)

- **Author intent (jsdoc):** Absolute paths of the agent's files: this directory's modules and bootstrap.sh, without tests or declarations.
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `fs.readdirSync(HERE) .filter((name) => /\.(?:ts|js|sh)$/.test(name) && !name.endsWith("…`.

<details>
<summary>Details & Provenance (`agent.ts:L13-L18`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/remote/agent.ts:13-18` (offsets `615..843`, hash `6819068e7ff7`)

</details>

### `agentDigest` (exported function)

- **Inputs:** `files: readonly string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `hash`: Calls `createHash("sha256")`.
2. **Loops (for-of)** over `const file of files`:
   1. Calls `hash.update(path.basename(file)).update("\0").update(fs.readFileSync(file)).update("\0")`.
3. Returns result of: Calls `hash.digest("hex").slice(0, 16)`.

<details>
<summary>Details & Provenance (`agent.ts:L20-L24`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/agent.ts:20-24` (offsets `845..1107`, hash `d0860a2d7a95`)

</details>

### `bootstrapDigest` (exported function)

- **Inputs:** `files: readonly string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `bootstrap`: Calls `files.find((file) => path.basename(file) === "bootstrap.sh")`.
2. Returns `bootstrap ? createHash("sha256").update(fs.readFileSync(bootstrap)).digest("hex").slice(0…`.

<details>
<summary>Details & Provenance (`agent.ts:L26-L29`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/agent.ts:26-29` (offsets `1109..1370`, hash `1f8c733ee4f7`)

</details>
