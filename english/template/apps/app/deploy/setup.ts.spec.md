# Module Specification: `setup.ts`

- **Source:** `template/apps/app/deploy/setup.ts` (TypeScript, rev `89ed6e8a11ab`)
- **Coverage:** 1 explained · 0 partial · 0 opaque (1 declarations)

## Behaviors

### `prepareAssets` (exported function)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `process.env.TURBO_HASH && existsSync(path.resolve(import.meta.dirname, "../dist…`:
   1. Returns `void`.
2. Sets `windows` to `process.platform === "win32"`.
3. Calls `execFileSync(windows ? "pnpm.cmd" : "pnpm", ["--filter", "{.}...", "run", "build"], { c…`.

<details>
<summary>Details & Provenance (`setup.ts:L5-L14`, status: explained)</summary>

- Raw return type: `void`
- Source span: `template/apps/app/deploy/setup.ts:5-14` (offsets `120..559`, hash `899974672e70`)

</details>
