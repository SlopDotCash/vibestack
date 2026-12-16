# Module Specification: `setup.ts`

- **Source:** `examples/fullstack/deploy/setup.ts` (TypeScript, rev `936eca9375ac`)
- **Coverage:** 1 explained · 0 partial · 0 opaque (1 declarations)

## Behaviors

### `prepareAssets` (exported function)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `windows` to `process.platform === "win32"`.
2. Calls `execFileSync(windows ? "pnpm.cmd" : "pnpm", ["run", "build:web"], { cwd: path.resolve(i…`.

<details>
<summary>Details & Provenance (`setup.ts:L4-L12`, status: explained)</summary>

- Raw return type: `void`
- Source span: `examples/fullstack/deploy/setup.ts:4-12` (offsets `82..394`, hash `39047e489436`)

</details>
