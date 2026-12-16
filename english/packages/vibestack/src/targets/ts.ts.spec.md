# ts.ts

*Source: [packages/vibestack/src/targets/ts.ts](../../../../../packages/vibestack/src/targets/ts.ts) · TypeScript · rev `c6dd4b72c16c`*

## Types & Contracts

- **`TypecheckCache`** *(interface)* — `read: [string, string][]`, `configured: [string, string][]`, `safeSkip: boolean`, `watched: [string, string, boolean?][]` · [ts.ts:20–25](../../../../../packages/vibestack/src/targets/ts.ts#L20-L25)

## Behavior

### `MACHINE_TEXT`

Calls `fs.readFileSync(path.join(import.meta.dirname, "..", "machine.ts"), "utf8")` (as `MACHINE_TEXT`).

*Source: [ts.ts:17](../../../../../packages/vibestack/src/targets/ts.ts#L17)*

### `CONFORMANCE_TEXT`

Calls `fs.readFileSync(path.join(import.meta.dirname, "..", "conformance.ts"), "utf8")` (as `CONFORMANCE_TEXT`).

*Source: [ts.ts:18](../../../../../packages/vibestack/src/targets/ts.ts#L18)*

### `packageHasReact(ownerDir)`

*Takes `ownerDir` (`string`); returns `boolean`.*

Calls `manifest(ownerDir)` (as `pkg`), then returns the result of `["dependencies", "devDependencies", "peerDependencies"].some((kind) => Boolean(pkg[kind…`.

*Source: [ts.ts:32–35](../../../../../packages/vibestack/src/targets/ts.ts#L32-L35)*

### `conformanceStub(name, source)`

*Takes `name` (`string`) and `source` (`string`); returns `string`.*

Returns the result of `[ `// Generated from ${source}; do not edit. What test/drivers/${name}.ts exports, as \…`.

*Source: [ts.ts:37–48](../../../../../packages/vibestack/src/targets/ts.ts#L37-L48)*

### `emitTsOwner(ctx)`

*Takes `ctx` (`EmitContext`); returns `EmitResult`.*

- Sets `files` to `[]`.
- Sets `specsByName` to `new Map(ctx.specs.map((s) => [s.name, s]))`.
- Calls `ctx.needed .map((name) => ({ name, spec: specsByName.get(name), model: ctx.models.get(n…` (as `modelsToEmit`).
- Returns `{ files }` if `modelsToEmit.length` is missing or false.
- Appends `{ path: "package.json", content: `${JSON.stringify({ type: …` to `files`.
- Appends `{ path: "_machine.ts", content: MACHINE_TEXT }` to `files`.
- Sets `wroteConformanceRuntime` to `false`.
- Sets `hasReact` to `packageHasReact(ctx.ownerDir)` when `ctx.owner.faces.react` is "auto", otherwise `ctx.owner.faces.…`.
- Sets `isVibe` to `ctx.owner.lang === "vibelang"`.
- **For each `{ name, spec, model }` in `modelsToEmit`:**
  - Appends `{ path: `${name}.ts`, content: model.ts }` to `files`.
  - **If** `model.stateType` and `model.transitions.length`:
    - **If** `wroteConformanceRuntime` is missing or false:
      - Appends `{ path: "_conformance.ts", content: CONFORMANCE_TEXT }` to `files`.
      - Updates `wroteConformanceRuntime = true`.
    - Appends `{ path: `${name}.conformance.ts`, content: conformanceStub(…` to `files`.
  - **If** `isVibe`:
    - If `ctx.owner.faces.effect`, appends `{ path: `${name}.effect.vibe`, content: effectAdapterVibe(n…` to `files`.
  - **Otherwise:**
    - If `ctx.owner.faces.effect`, appends `{ path: `${name}.effect.ts`, content: effectAdapterTs(name,…` to `files`.
    - If `ctx.owner.faces.store`, appends `{ path: `${name}.store.ts`, content: plainStoreTs(name, spe…` to `files`.
  - **If** `hasReact`:
    - Calls `reactHook(name, spec.file, model.ts, ctx.owner.runtime, isVibe ? "vibelang" : "ts")` (as `hook`).
    - If `hook`, appends `{ path: `${name}.react.ts`, content: hook }` to `files`.
  - Calls `everyKindsTs(name, spec.file, ctx.held?.get(name))` (as `kindsFile`).
  - If `kindsFile`, appends `{ path: `${name}.kinds.ts`, content: kindsFile }` to `files`.
- Returns `{ files }`.

*Source: [ts.ts:50–97](../../../../../packages/vibestack/src/targets/ts.ts#L50-L97)*

### `typecheckTsOwner(req)`

*Takes `req` (`TypecheckRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Sets `{ root, ownerDir, dirPrefix, owner, mem…` to `req`.
- Returns `undefined` if `!fs.existsSync(path.join(ownerDir, "tsconfig.json"))`.
- Sets `compiler` to `"tsc"` when `owner.stages.types` is "tsc", otherwise `"vibelang"`.
- Sets `contents` to `(files: string[]) => files.map((file): [string, string] => [path.relative(root, fil…`.
- Sets `matches` to `(saved: [string, string][]) => saved.every(([rel, expected]) => fileDigestIfExists(…`.
- Sets `stamps` to `(paths: readonly WatchedPath[]) => paths.map((entryItem): [string, string, boolean?…`.
- Sets `absOf` to `(entries: readonly [string, string][]) => entries.map(([rel]) => path.resolve(root,…`.
- Calls `testInputs(ownerDir, "normal", "types")` (as `inputs`).
- **If** `memory.fresh` is missing or false and `inputs` is present:
  - Calls `readValidTypecheckReceipt(ownerDir, compiler, inputs)` (as `receipt`).
  - Returns `{ ok: true, summary: "application typechecks against the generated contract", cacheable: …` if `receipt`.
- Sets `kept` to `undefined` when `inputs` is missing, otherwise `await entry(root, "types", dirPrefix, { format: …`.
- Sets `passed` to `kept && recall<TypecheckCache>(memory, kept)`.
- **If** `passed` and `matches(passed.read)`:
  - Returns `{ ok: true, summary: "application typechecks against the generated contract", detail: "",…` if `passed.safeSkip` and `matches(passed.configured)` and `passed.watched.every(([rel, expected, shallow]) => watchStamp(path.join(root, rel), shallo…`.
  - Calls `configuredSnapshot(ownerDir)` (as `snapshot`).
  - Returns `{ ok: true, summary: "application typechecks against the generated contract", detail: "",…` if `sameEntries(passed.configured, contents(snapshot.files))`.
- If `compiler` is "vibelang", calls `pruneSidecars(ownerDir)`.
- Awaits `run(compiler, ["--noEmit", "--listFiles", "-p", "."], ownerDir)` (as `r`).
- Calls `r.out.split("\n")` (as `lines`).
- Sets `localCache` to `new Map<string, boolean>()`.
- Sets `local` to `(line: string) => { let hit = localCache.get(line); if (hit === undefined) { hit = …`.
- Sets `cacheable` to `false`.
- Sets `extraFiles` to `[]`.
- **If** `r.ok` and `kept`:
  - Calls `configuredSnapshot(ownerDir)` (as `snapshot`).
  - Calls `lines.filter((line) => local(line) && !line.split(/[\\/]/).includes("node_modules"))` (as `readFiles`).
  - Calls `store(memory, kept, { read: contents(readFiles), configured: contents(snapshot.files), …`.
  - Tries to call `writeTypecheckReceipt(ownerDir, compiler, readFiles)`; if that fails, handles it with ``.
  - Updates `cacheable = snapshot.safeSkip`.
  - Updates `extraFiles = [...readFiles, ...snapshot.files]`.
- Calls `lines.filter((line) => !line.startsWith("bundled:///") && !local(line)).join("\n").trim…` (as `out`).
- Returns `{ ok: r.ok, summary: r.ok ? "application typechecks against the generated contract" : "ap…`.

*Source: [ts.ts:99–180](../../../../../packages/vibestack/src/targets/ts.ts#L99-L180)*

### `replayTsOwner(req)`

*Takes `req` (`ReplayRequest`); asynchronously returns `Promise<StageOutcome>`.*

- Calls `path.join(cacheDirectory(req.root), "oracle", `${req.spec.name}.ts`)` (as `oracleFile`).
- Calls `path.join(req.ownerDir, "gen", `${req.spec.name}.ts`)` (as `ownerGenFile`).
- Sets `file` to `oracleFile` when `fs.existsSync(oracleFile)`, otherwise `ownerGenFile`.
- Returns `{ ok: false, summary: `no generated TypeScript module found for ${req.spec.name}` }` if `!fs.existsSync(file)`.
- **Tries the following:**
  - Awaits `import(pathToFileURL(file).href)` (as `domain`).
  - **For each `trace` in `req.traces`:**
    - Calls `replay(domain, [...trace], req.model)`.
  - Returns `{ ok: true, summary: `generated TypeScript agrees with Quint on ${req.traces.length} trac…`.
  **If `error (error)` occurs:**
    - Returns `{ ok: false, summary: "this is a bug in the generator (vibestack/gen.ts, vibestack/gen/),…`.

*Source: [ts.ts:182–203](../../../../../packages/vibestack/src/targets/ts.ts#L182-L203)*

### `createTsTarget(id, label)`

*Takes `id` (`Extract<TargetLang, "vibelang" | "ts">`) and `label` (`string`); returns `TargetBackend`.*

- **`fingerprint(_ownerDir)`:**
  - Sets `pkg` to `"vibelang"` when `id` is "vibelang", otherwise `"typescript"`.
  - Sets `version` to `packageVersion(pkg) || "unknown"`.
  - Returns the result of `Promise.resolve({ id, version })`.
- **`inputFingerprint(ownerDir, kind, mode)`** — Returns the result of `testInputs(ownerDir, mode, kind)`.
- **`isTestFile(relPosixPath)`** — Returns the result of `/^test\/(?!drivers\/).*\.test\.[^/.]+$/.test(relPosixPath)`.

*Source: [ts.ts:205–229](../../../../../packages/vibestack/src/targets/ts.ts#L205-L229)*

### `vibelangTarget`

*Returns `TargetBackend`.*

Calls `createTsTarget("vibelang", "VibeLang")` (as `vibelangTarget`).

*Source: [ts.ts:231](../../../../../packages/vibestack/src/targets/ts.ts#L231)*

### `tsTarget`

*Returns `TargetBackend`.*

Calls `createTsTarget("ts", "TypeScript")` (as `tsTarget`).

*Source: [ts.ts:232](../../../../../packages/vibestack/src/targets/ts.ts#L232)*
