# Module Specification: `assets.ts`

- **Source:** `examples/fullstack/scripts/assets.ts` (TypeScript, rev `a2dbb22943fc`)
- **Coverage:** 5 explained · 0 partial · 1 opaque (6 declarations)

## Behaviors

### `fingerprint` (function)

- **Inputs:** `root: string`, `inputs: string[]`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `env`: Calls `Object.keys(process.env).filter((name) => /^(VITE_|NODE_|API_URL$|CI$)/.test(name)) .so…`.
2. Stores as `hash`: Calls `createHash("sha256").update(JSON.stringify([process.version, process.platform, process.…`.
3. **Loops (for-of)** over `const file of fs.globSync([ "package.json", "pnpm-lock.yaml", "…`:
   1. Stores as `target`: Calls `path.join(root, file)`.
   2. Sets `digest` to `fs.statSync(target).isDirectory() ? hashAssetDirectory(target).hash : createHash("s…`.
   3. Calls `hash.update(JSON.stringify([file, digest]))`.
4. Returns result of: Calls `hash.digest("hex")`.

<details>
<summary>Details & Provenance (`assets.ts:L11-L25`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/fullstack/scripts/assets.ts:11-25` (offsets `366..1195`, hash `9b2c85f9695e`)

</details>

### `build` (function)

- **Inputs:** `root: string`, `name: string`, `inputs: string[]`, `outputs: string[]`, `args: string[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `receipt`: Calls `path.join(root, ".cache", "build", name)`.
2. Stores as `before`: Calls `fingerprint(root, inputs)`.
3. Sets `result` to `() => JSON.stringify([before, ...outputs.map((dir) => hashAssetDirectory(path.join(…`.
4. **If** `fs.existsSync(receipt)`:
   1. **Runs protected scope** with failure handling:
      1. **If** `fs.readFileSync(receipt, "utf8") === result()`:
         1. Returns `void`.
      **On failure** (`any exception`):
         1. Calls `fs.rmSync(receipt, { force: true })`.
5. **If** `name === "server"`:
   1. Calls `fs.rmSync(path.join(root, ".cache/tsbuildinfo/tsconfig.tsbuildinfo"), { force: true })`.
6. Calls `execFileSync(pnpm, ["-s", ...args], { cwd: root, stdio: "inherit", shell: windows })`.
7. Stores as `evidence`: Calls `result()`.
8. **If** `before !== fingerprint(root, inputs)`:
   1. **Throws** `new Error(`Inputs changed during ${name} build. Retry the command.`)`.
9. Calls `fs.mkdirSync(path.dirname(receipt), { recursive: true })`.
10. Calls `fs.writeFileSync(receipt, evidence)`.

<details>
<summary>Details & Provenance (`assets.ts:L27-L44`, status: explained)</summary>

- Raw return type: `void`
- Source span: `examples/fullstack/scripts/assets.ts:27-44` (offsets `1197..2144`, hash `26088b136719`)

</details>

### `prepare` (exported function)

- **Inputs:** `root: string`, `mode: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `buildTokenProject(root)`.
2. Sets `source` to `["src", "gen/*.{ts,vibe,json}"]`.
3. **If** `mode === "test"`:
   1. Calls `build(root, "stories", ["src/web"], ["generated/stories"], ["run", "stories"])`.
4. **If** `mode === "dev" || mode === "start" || mode === "build"`:
   1. Calls `build(root, "server", [...source, "test"], ["dist/src", "dist/gen", "dist/test"], ["exe…`.
5. **If** `mode !== "dev"`:
   1. Sets `dir` to `mode === "test" ? "test-web" : "web"`.
   2. Calls `build(root, dir, [...source, "tokens.json", "generated/*.css", "vite.config.ts", ".env*…`.

<details>
<summary>Details & Provenance (`assets.ts:L46-L60`, status: explained)</summary>

- Raw return type: `void`
- Source span: `examples/fullstack/scripts/assets.ts:46-60` (offsets `2146..2869`, hash `71ecd2dc9b24`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (import.meta.main) { const mode = process.argv[2] ?? "build"; prepare(process.cwd(), mode); if (…` (`assets.ts:L62-L78`).

<details>
<summary>Details & Provenance (`assets.ts:L62-L78`, status: opaque)</summary>

- Source span: `examples/fullstack/scripts/assets.ts:62-78` (offsets `2871..3483`, hash `daa2ca4951bc`)

</details>
