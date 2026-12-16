# Module Specification: `ts.ts`

- **Source:** `packages/vibestack/src/targets/ts.ts` (TypeScript, rev `c6dd4b72c16c`)
- **Coverage:** 15 explained · 0 partial · 0 opaque (15 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `TypecheckCache` | `read: [string, string][]`, `configured: [string, string][]`, `safeSkip: boolean`, `watched: [string, string, boolean?][]` | `ts.ts:L20-L25` |

## Behaviors

### `MACHINE_TEXT` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `MACHINE_TEXT`: Calls `fs.readFileSync(path.join(import.meta.dirname, "..", "machine.ts"), "utf8")`.

<details>
<summary>Details & Provenance (`ts.ts:L17`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/targets/ts.ts:17-17` (offsets `938..1035`, hash `0507b7928485`)

</details>

### `CONFORMANCE_TEXT` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `CONFORMANCE_TEXT`: Calls `fs.readFileSync(path.join(import.meta.dirname, "..", "conformance.ts"), "utf8")`.

<details>
<summary>Details & Provenance (`ts.ts:L18`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/targets/ts.ts:18-18` (offsets `1036..1141`, hash `baf6c4daadb0`)

</details>

### `packageHasReact` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `pkg`: Calls `manifest(ownerDir)`.
2. Returns result of: Calls `["dependencies", "devDependencies", "peerDependencies"].some((kind) => Boolean(pkg[kind…`.

<details>
<summary>Details & Provenance (`ts.ts:L32-L35`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/ts.ts:32-35` (offsets `1621..1818`, hash `6269ace4ab6a`)

</details>

### `conformanceStub` (function)

- **Inputs:** `name: string`, `source: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `[ `// Generated from ${source}; do not edit. What test/drivers/${name}.ts exports, as \…`.

<details>
<summary>Details & Provenance (`ts.ts:L37-L48`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/ts.ts:37-48` (offsets `1820..2404`, hash `7f7485f1a158`)

</details>

### `emitTsOwner` (function)

- **Inputs:** `ctx: EmitContext`
- **Contract (declared/inferred):** Returns `EmitResult`

**Execution sequence:**
1. Sets `files` to `[]`.
2. Sets `specsByName` to `new Map(ctx.specs.map((s) => [s.name, s]))`.
3. Stores as `modelsToEmit`: Calls `ctx.needed .map((name) => ({ name, spec: specsByName.get(name), model: ctx.models.get(n…`.
4. **If** `!modelsToEmit.length`:
   1. Returns `{ files }`.
5. Calls `files.push({ path: "package.json", content: `${JSON.stringify({ type: "module" })}\n` })`.
6. Calls `files.push({ path: "_machine.ts", content: MACHINE_TEXT })`.
7. Sets `wroteConformanceRuntime` to `false`.
8. Sets `hasReact` to `ctx.owner.faces.react === "auto" ? packageHasReact(ctx.ownerDir) : ctx.owner.faces.…`.
9. Sets `isVibe` to `ctx.owner.lang === "vibelang"`.
10. **Loops (for-of)** over `const { name, spec, model } of modelsToEmit`:
   1. Calls `files.push({ path: `${name}.ts`, content: model.ts })`.
   2. **If** `model.stateType && model.transitions.length`:
      1. **If** `!wroteConformanceRuntime`:
         1. Calls `files.push({ path: "_conformance.ts", content: CONFORMANCE_TEXT })`.
         2. Mutates state: wroteConformanceRuntime = true.
      2. Calls `files.push({ path: `${name}.conformance.ts`, content: conformanceStub(name, spec.file) …`.
   3. **If** `isVibe`:
      1. **If** `ctx.owner.faces.effect`:
         1. Calls `files.push({ path: `${name}.effect.vibe`, content: effectAdapterVibe(name, spec.file, m…`.
      **Otherwise:**
         1. **If** `ctx.owner.faces.effect`:
            1. Calls `files.push({ path: `${name}.effect.ts`, content: effectAdapterTs(name, spec.file, model…`.
         2. **If** `ctx.owner.faces.store`:
            1. Calls `files.push({ path: `${name}.store.ts`, content: plainStoreTs(name, spec.file, model.ts)…`.
   4. **If** `hasReact`:
      1. Stores as `hook`: Calls `reactHook(name, spec.file, model.ts, ctx.owner.runtime, isVibe ? "vibelang" : "ts")`.
      2. **If** `hook`:
         1. Calls `files.push({ path: `${name}.react.ts`, content: hook })`.
   5. Stores as `kindsFile`: Calls `everyKindsTs(name, spec.file, ctx.held?.get(name))`.
   6. **If** `kindsFile`:
      1. Calls `files.push({ path: `${name}.kinds.ts`, content: kindsFile })`.
11. Returns `{ files }`.

<details>
<summary>Details & Provenance (`ts.ts:L50-L97`, status: explained)</summary>

- Raw return type: `EmitResult`
- Source span: `packages/vibestack/src/targets/ts.ts:50-97` (offsets `2406..4595`, hash `67737f6532ec`)

</details>

### `typecheckTsOwner` (function)

- **Inputs:** `req: TypecheckRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. Sets `{ root, ownerDir, dirPrefix, owner, mem…` to `req`.
2. **If** `!fs.existsSync(path.join(ownerDir, "tsconfig.json"))`:
   1. Returns `undefined`.
3. Sets `compiler` to `owner.stages.types === "tsc" ? "tsc" : "vibelang"`.
4. Sets `contents` to `(files: string[]) => files.map((file): [string, string] => [path.relative(root, fil…`.
5. Sets `matches` to `(saved: [string, string][]) => saved.every(([rel, expected]) => fileDigestIfExists(…`.
6. Sets `stamps` to `(paths: readonly WatchedPath[]) => paths.map((entryItem): [string, string, boolean?…`.
7. Sets `absOf` to `(entries: readonly [string, string][]) => entries.map(([rel]) => path.resolve(root,…`.
8. Stores as `inputs`: Calls `testInputs(ownerDir, "normal", "types")`.
9. **If** `!memory.fresh && inputs !== undefined`:
   1. Stores as `receipt`: Calls `readValidTypecheckReceipt(ownerDir, compiler, inputs)`.
   2. **If** `receipt`:
      1. Returns `{ ok: true, summary: "application typechecks against the generated contract", cacheable: …`.
10. Sets `kept` to `inputs === undefined ? undefined : await entry(root, "types", dirPrefix, { format: …`.
11. Sets `passed` to `kept && recall<TypecheckCache>(memory, kept)`.
12. **If** `passed && matches(passed.read)`:
   1. **If** `passed.safeSkip && matches(passed.configured) && passed.watched.every(([rel, ex…`:
      1. Returns `{ ok: true, summary: "application typechecks against the generated contract", detail: "",…`.
   2. Stores as `snapshot`: Calls `configuredSnapshot(ownerDir)`.
   3. **If** `sameEntries(passed.configured, contents(snapshot.files))`:
      1. Returns `{ ok: true, summary: "application typechecks against the generated contract", detail: "",…`.
13. **If** `compiler === "vibelang"`:
   1. Calls `pruneSidecars(ownerDir)`.
14. Stores as `r`: Awaits `run(compiler, ["--noEmit", "--listFiles", "-p", "."], ownerDir)`.
15. Stores as `lines`: Calls `r.out.split("\n")`.
16. Sets `localCache` to `new Map<string, boolean>()`.
17. Sets `local` to `(line: string) => { let hit = localCache.get(line); if (hit === undefined) { hit = …`.
18. Sets `cacheable` to `false`.
19. Sets `extraFiles` to `[]`.
20. **If** `r.ok && kept`:
   1. Stores as `snapshot`: Calls `configuredSnapshot(ownerDir)`.
   2. Stores as `readFiles`: Calls `lines.filter((line) => local(line) && !line.split(/[\\/]/).includes("node_modules"))`.
   3. Calls `store(memory, kept, { read: contents(readFiles), configured: contents(snapshot.files), …`.
   4. **Runs protected scope** with failure handling:
      1. Calls `writeTypecheckReceipt(ownerDir, compiler, readFiles)`.
      **On failure** (`any exception`): handles via `undefined`.
   5. Mutates state: cacheable = snapshot.safeSkip.
   6. Mutates state: extraFiles = [...readFiles, ...snapshot.files].
21. Stores as `out`: Calls `lines.filter((line) => !line.startsWith("bundled:///") && !local(line)).join("\n").trim…`.
22. Returns `{ ok: r.ok, summary: r.ok ? "application typechecks against the generated contract" : "ap…`.

<details>
<summary>Details & Provenance (`ts.ts:L99-L180`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/ts.ts:99-180` (offsets `4597..8397`, hash `69ae6258fe3d`)

</details>

### `replayTsOwner` (function)

- **Inputs:** `req: ReplayRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome>`

**Execution sequence:**
1. Stores as `oracleFile`: Calls `path.join(cacheDirectory(req.root), "oracle", `${req.spec.name}.ts`)`.
2. Stores as `ownerGenFile`: Calls `path.join(req.ownerDir, "gen", `${req.spec.name}.ts`)`.
3. Sets `file` to `fs.existsSync(oracleFile) ? oracleFile : ownerGenFile`.
4. **If** `!fs.existsSync(file)`:
   1. Returns `{ ok: false, summary: `no generated TypeScript module found for ${req.spec.name}` }`.
5. **Runs protected scope** with failure handling:
   1. Stores as `domain`: Awaits `import(pathToFileURL(file).href)`.
   2. **Loops (for-of)** over `const trace of req.traces`:
      1. Calls `replay(domain, [...trace], req.model)`.
   3. Returns `{ ok: true, summary: `generated TypeScript agrees with Quint on ${req.traces.length} trac…`.
   **On failure** (`error (error)`):
      1. Returns `{ ok: false, summary: "this is a bug in the generator (vibestack/gen.ts, vibestack/gen/),…`.

<details>
<summary>Details & Provenance (`ts.ts:L182-L203`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome>`
- Source span: `packages/vibestack/src/targets/ts.ts:182-203` (offsets `8399..9341`, hash `5efb5a58241b`)

</details>

### `createTsTarget` (function)

- **Inputs:** `id: Extract<TargetLang, "vibelang" | "ts">`, `label: string`
- **Contract (declared/inferred):** Returns `TargetBackend`

**Execution sequence:**
1. **Implements service methods:**
   **Method** `fingerprint(_ownerDir)`:
      1. Sets `pkg` to `id === "vibelang" ? "vibelang" : "typescript"`.
      2. Sets `version` to `packageVersion(pkg) || "unknown"`.
      3. Returns result of: Calls `Promise.resolve({ id, version })`.
   **Method** `inputFingerprint(ownerDir, kind, mode)`:
      1. Returns result of: Calls `testInputs(ownerDir, mode, kind)`.
   **Method** `isTestFile(relPosixPath)`:
      1. Returns result of: Calls `/^test\/(?!drivers\/).*\.test\.[^/.]+$/.test(relPosixPath)`.

<details>
<summary>Details & Provenance (`ts.ts:L205-L229`, status: explained)</summary>

- Raw return type: `TargetBackend`
- Source span: `packages/vibestack/src/targets/ts.ts:205-229` (offsets `9343..10167`, hash `50dfac17c905`)

</details>

### `vibelangTarget` (exported value)

- **Contract (declared/inferred):** Returns `TargetBackend`

**Execution sequence:**
1. Stores as `vibelangTarget`: Calls `createTsTarget("vibelang", "VibeLang")`.

<details>
<summary>Details & Provenance (`ts.ts:L231`, status: explained)</summary>

- Raw return type: `TargetBackend`
- Source span: `packages/vibestack/src/targets/ts.ts:231-231` (offsets `10169..10253`, hash `985aa75f96ae`)

</details>

### `tsTarget` (exported value)

- **Contract (declared/inferred):** Returns `TargetBackend`

**Execution sequence:**
1. Stores as `tsTarget`: Calls `createTsTarget("ts", "TypeScript")`.

<details>
<summary>Details & Provenance (`ts.ts:L232`, status: explained)</summary>

- Raw return type: `TargetBackend`
- Source span: `packages/vibestack/src/targets/ts.ts:232-232` (offsets `10254..10328`, hash `22ad43960251`)

</details>
