# Module Specification: `files.ts`

- **Source:** `packages/vibestack/src/remote/test/files.ts` (TypeScript, rev `6f4f7cfd548b`)
- **Coverage:** 1 explained · 0 partial · 0 opaque (1 declarations)

## Behaviors

### `writeFiles` (exported function)

- **Author intent (jsdoc):** Writes `files` (relative path -> contents) under `dir`, creating directories; returns `dir`.
- **Inputs:** `dir: string`, `files: Record<string, string>`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Calls `fs.mkdirSync(dir, { recursive: true })`.
2. **Loops (for-of)** over `const [file, body] of Object.entries(files)`:
   1. Calls `fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true })`.
   2. Calls `fs.writeFileSync(path.join(dir, file), body)`.
3. Returns `dir`.

<details>
<summary>Details & Provenance (`files.ts:L5-L12`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/test/files.ts:5-12` (offsets `157..478`, hash `054de7181c85`)

</details>
