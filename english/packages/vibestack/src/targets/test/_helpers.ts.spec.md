# Module Specification: `_helpers.ts`

- **Source:** `packages/vibestack/src/targets/test/_helpers.ts` (TypeScript, rev `d217575f039e`)
- **Coverage:** 12 explained · 0 partial · 0 opaque (12 declarations)

## Behaviors

### `fixtureCitation` (exported function)

- **Inputs:** `spec: string`, `heading: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${spec}, ${JSON.stringify(heading)}``.

<details>
<summary>Details & Provenance (`_helpers.ts:L14-L16`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/test/_helpers.ts:14-16` (offsets `643..765`, hash `7287a6e67fb6`)

</details>

### `writeTestFiles` (exported function)

- **Inputs:** `root: string`, `files: Record<string, string>`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for-of)** over `const [rel, content] of Object.entries(files)`:
   1. Stores as `dest`: Calls `path.join(root, rel)`.
   2. Calls `fs.mkdirSync(path.dirname(dest), { recursive: true })`.
   3. Calls `fs.writeFileSync(dest, content, "utf8")`.

<details>
<summary>Details & Provenance (`_helpers.ts:L18-L24`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/targets/test/_helpers.ts:18-24` (offsets `767..1055`, hash `ee464b5af9bb`)

</details>

### `createTempTracker` (exported function)

- **Contract (declared/inferred):** Returns `{ makeTempDir(prefix: string): string; cleanup(): void; }`

**Execution sequence:**
1. Sets `dirs` to `[]`.
2. **Implements service methods:**
   **Method** `makeTempDir(prefix)`:
      1. Stores as `dir`: Calls `fs.mkdtempSync(path.join(os.tmpdir(), prefix))`.
      2. Calls `dirs.push(dir)`.
      3. Returns `dir`.
   **Method** `cleanup()`:
      1. **Loops (while)** over `dirs.length > 0`:
         1. Calls `fs.rmSync(dirs.pop()!, { recursive: true, force: true })`.

<details>
<summary>Details & Provenance (`_helpers.ts:L26-L40`, status: explained)</summary>

- Raw return type: `{ makeTempDir(prefix: string): string; cleanup(): void; }`
- Source span: `packages/vibestack/src/targets/test/_helpers.ts:26-40` (offsets `1057..1431`, hash `e3517788c695`)

</details>

### `makeTestMemory` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `Memory`

**Execution sequence:**
1. Returns `{ root, fresh: false, used: new Set<string>() }`.

<details>
<summary>Details & Provenance (`_helpers.ts:L42-L44`, status: explained)</summary>

- Raw return type: `Memory`
- Source span: `packages/vibestack/src/targets/test/_helpers.ts:42-44` (offsets `1433..1547`, hash `7283253360e9`)

</details>

### `makeTestOwnerConfig` (exported function)

- **Inputs:** `lang: TargetLang`, `types: Exclude<TypesStageMode, "auto">`, `tests: Exclude<TestsStageMode, "auto">`, `overrides: Partial<ResolvedOwnerConfig>`
- **Contract (declared/inferred):** Returns `ResolvedOwnerConfig`

**Execution sequence:**
1. Returns `{ area: "", dir: "", lang, targets: [lang], runtime: "plain", faces: { effect: false, sto…`.

<details>
<summary>Details & Provenance (`_helpers.ts:L46-L63`, status: explained)</summary>

- Raw return type: `ResolvedOwnerConfig`
- Source span: `packages/vibestack/src/targets/test/_helpers.ts:46-63` (offsets `1549..2050`, hash `e2f004bf1dd2`)

</details>

### `canonicalWireJson` (exported function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `typeof value === "bigint"`:
   1. Returns result of: Calls `JSON.stringify(value.toString())`.
2. **If** `value === null || typeof value !== "object"`:
   1. Returns result of: Calls `JSON.stringify(Object.is(value, -0) ? 0 : value)`.
3. **If** `Array.isArray(value)`:
   1. Returns ``[${value.map((x) => canonicalWireJson(x)).join(",")}]``.
4. Sets `rec` to `value`.
5. Stores as `keys`: Calls `Object.keys(rec).sort()`.
6. Returns ``{${keys.map((k) => `${JSON.stringify(k)}:${canonicalWireJson(rec[k])}`).join(",")}}``.

<details>
<summary>Details & Provenance (`_helpers.ts:L65-L74`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/test/_helpers.ts:65-74` (offsets `2052..2581`, hash `c518fbbdd3c6`)

</details>

### `typecheckSpecsWithQuint` (exported function)

- **Inputs:** `specs: Spec[]`, `dir: string`, `options?: { mainModule?: string; passMain?: boolean }`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ irs: Map<string, any>; mainTyped: any; }>`

**Execution sequence:**
1. **Loops (for-of)** over `const s of specs`:
   1. Calls `fs.writeFileSync(path.join(dir, `${s.name}.qnt`), s.qnt, "utf8")`.
2. Sets `irs` to `new Map<string, any>()`.
3. Sets `mainTyped` to `undefined`.
4. **Loops (for-of)** over `const s of specs`:
   1. Stores as `input`: Calls `path.join(dir, `${s.name}.qnt`)`.
   2. Stores as `loaded`: Awaits `quintCli.load({ input, verbosity: 0, main: options?.passMain ? s.name : undefined })`.
   3. Stores as `parsed`: Awaits `loaded.asyncChain(quintCli.parse)`.
   4. Stores as `typed`: Awaits `parsed.asyncChain(quintCli.typecheck)`.
   5. Stores as `ir`: Calls `quintReporting.outputJson(typed.isRight() ? typed.value : typed.value.stage)`.
   6. **If** `!typed.isRight()`:
      1. **Throws** `new Error(`Quint typecheck failed for ${s.name}: ${ir}`)`.
   7. **If** `options?.mainModule && s.name === options.mainModule`:
      1. Mutates state: mainTyped = typed.value.
   8. Mutates state: Stores `s.name` → `parseIrJson(ir)` in `irs`.
5. Returns `{ irs, mainTyped }`.

<details>
<summary>Details & Provenance (`_helpers.ts:L76-L97`, status: explained)</summary>

- Raw return type: `Promise<{ irs: Map<string, any>; mainTyped: any; }>`
- Source span: `packages/vibestack/src/targets/test/_helpers.ts:76-97` (offsets `2583..3594`, hash `1c4b0015f607`)

</details>

### `compileSpecsWithQuint` (exported function)

- **Inputs:** `specs: Spec[]`, `dir: string`, `options?: { mainModule?: string; passMain?: boolean }`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ models: Map<string, Model>; mainTyped: any; }>`

**Execution sequence:**
1. Stores as `{ irs, mainTyped }`: Awaits `typecheckSpecsWithQuint(specs, dir, options)`.
2. Sets `models` to `new Map<string, Model>()`.
3. **Loops (for-of)** over `const s of specs`:
   1. Sets `origins` to `new Map<string, { rule: string; line: number }>()`.
   2. **Loops (for-of)** over `const r of s.rules`:
      1. **Loops (for-of)** over `const d of r.defs`:
         1. Mutates state: Stores `d` → `{ rule: r.key, line: r.line }` in `origins`.
   3. Mutates state: Stores `s.name` → `generate(irs.get(s.name), s.name, s.file, (d) =…` in `models`.
4. Returns `{ models, mainTyped }`.

<details>
<summary>Details & Provenance (`_helpers.ts:L99-L112`, status: explained)</summary>

- Raw return type: `Promise<{ models: Map<string, Model>; mainTyped: any; }>`
- Source span: `packages/vibestack/src/targets/test/_helpers.ts:99-112` (offsets `3596..4248`, hash `03bdf6f16bc2`)

</details>

### `compileSpecMarkdown` (exported function)

- **Inputs:** `makeTempDir: (prefix: string) => string`, `specName: string`, `specMd: string`, `prefix: string`, `relFile: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ specs: Spec[]; models: Map<string, Model>; model: Model; }>`

**Execution sequence:**
1. Stores as `root`: Calls `makeTempDir(`${prefix}-root-`)`.
2. Stores as `specs`: Calls `readSpecs(root, { [relFile]: specMd })`.
3. Stores as `qntDir`: Calls `makeTempDir(`${prefix}-qnt-`)`.
4. Stores as `{ models }`: Awaits `compileSpecsWithQuint(specs, qntDir)`.
5. Stores as `target`: Calls `specs.find((s) => s.file === relFile)`.
6. Sets `model` to `target ? models.get(target.name) : models.get(specName)`.
7. **If** `!model`:
   1. **Throws** `new Error(`missing compiled model ${specName}`)`.
8. Returns `{ specs, models, model }`.

<details>
<summary>Details & Provenance (`_helpers.ts:L114-L129`, status: explained)</summary>

- Raw return type: `Promise<{ specs: Spec[]; models: Map<string, Model>; model: Model; }>`
- Source span: `packages/vibestack/src/targets/test/_helpers.ts:114-129` (offsets `4250..4951`, hash `44bcc83733e5`)

</details>

### `writeEmittedFiles` (exported function)

- **Inputs:** `genDir: string`, `files: readonly { path: string; content: string }[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for-of)** over `const f of files`:
   1. Stores as `target`: Calls `path.join(genDir, f.path)`.
   2. Calls `fs.mkdirSync(path.dirname(target), { recursive: true })`.
   3. Calls `fs.writeFileSync(target, f.content, "utf8")`.

<details>
<summary>Details & Provenance (`_helpers.ts:L131-L137`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/targets/test/_helpers.ts:131-137` (offsets `4953..5252`, hash `f52c7e1d8e0a`)

</details>

### `loadGeneratedTsModule` (exported function)

- **Inputs:** `dir: string`, `models: Map<string, Model>`, `mainModule: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Record<string, unknown>>`

**Execution sequence:**
1. Calls `fs.writeFileSync(path.join(dir, "package.json"), `${JSON.stringify({ type: "module" })}…`.
2. Calls `fs.writeFileSync( path.join(dir, "_machine.ts"), fs.readFileSync(path.join(import.meta.…`.
3. **Loops (for-of)** over `const [name, model] of models`:
   1. Calls `fs.writeFileSync(path.join(dir, `${name}.ts`), model.ts, "utf8")`.
4. Returns result of: Awaits `import(`${pathToFileURL(path.join(dir, `${mainModule}.ts`)).href}?t=${Date.now()}`)`.

<details>
<summary>Details & Provenance (`_helpers.ts:L139-L154`, status: explained)</summary>

- Raw return type: `Promise<Record<string, unknown>>`
- Source span: `packages/vibestack/src/targets/test/_helpers.ts:139-154` (offsets `5254..5902`, hash `b5bc62a85ec3`)

</details>

### `runCargoTestWithFallback` (exported function)

- **Inputs:** `root: string`, `manifest: string`, `testName: string`, `targetDir: string`, `errorLabel: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `env` to `{ ...process.env, CARGO_TARGET_DIR: targetDir }`.
2. Sets `args` to `["test", "--manifest-path", manifest, "--test", testName, "--quiet"]`.
3. **Runs protected scope** with failure handling:
   1. Calls `execFileSync("cargo", args, { cwd: root, env, encoding: "utf8", stdio: ["ignore", "pipe…`.
   **On failure** (`error (err)`):
      1. Sets `output` to ``${err?.stdout ?? ""}\n${err?.stderr ?? ""}``.
      2. **If** `/download|network|connect|query/i.test(output)`:
         1. Calls `execFileSync("cargo", [args[0], "--offline", ...args.slice(1)], { cwd: root, env, encod…`.
         **Otherwise:**
            1. **Throws** `new Error(`${errorLabel}:\n${output}`, { cause: err })`.

<details>
<summary>Details & Provenance (`_helpers.ts:L156-L175`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/targets/test/_helpers.ts:156-175` (offsets `5904..6699`, hash `75460d3fa62b`)

</details>
