# ts.ts

*Source: [packages/vibestack/src/targets/ts.ts](../../../../../packages/vibestack/src/targets/ts.ts) · TypeScript · rev `c6dd4b72c16c`*

## Types & Contracts

- **`TypecheckCache`** *(interface)* — `read: [string, string][]`, `configured: [string, string][]`, `safeSkip: boolean`, `watched: [string, string, boolean?][]` · [ts.ts:20–25](../../../../../packages/vibestack/src/targets/ts.ts#L20-L25)

## Behavior

### `MACHINE_TEXT`

Calls `fs.readFileSync(path.join(import.meta.dirname, "..", "machine.ts"), "utf8")`.

*Source: [ts.ts:17](../../../../../packages/vibestack/src/targets/ts.ts#L17)*

### `CONFORMANCE_TEXT`

Calls `fs.readFileSync(path.join(import.meta.dirname, "..", "conformance.ts"), "utf8")`.

*Source: [ts.ts:18](../../../../../packages/vibestack/src/targets/ts.ts#L18)*

### `packageHasReact(ownerDir)`

*Takes `ownerDir` (`string`); returns `boolean`.*

Calls `manifest(ownerDir)`, then delegates to `["dependencies", "devDependencies", "peerDependencies"].some((kind) => Boolean(pkg[kind…`.

*Source: [ts.ts:32–35](../../../../../packages/vibestack/src/targets/ts.ts#L32-L35)*

### `conformanceStub(name, source)`

*Takes `name` (`string`) and `source` (`string`); returns `string`.*

Delegates to `[ `// Generated from ${source}; do not edit. What test/drivers/${name}.ts exports, as \…`.

*Source: [ts.ts:37–48](../../../../../packages/vibestack/src/targets/ts.ts#L37-L48)*

### `emitTsOwner(ctx)`

*Takes `ctx` (`EmitContext`); returns `EmitResult`.*

- Sets the files to an empty list.
- Sets the specs by name to `new Map(ctx.specs.map((s) => [s.name, s]))`.
- Calls `ctx.needed .map((name) => ({ name, spec: specsByName.get(name), model: ctx.models.get(n…`.
- Returns `{ files }` if the models to emit's length is missing.
- Appends `{ path: "package.json", content: `${JSON.stringify({ type: …` to the files.
- Appends `{ path: "_machine.ts", content: MACHINE_TEXT }` to the files.
- Sets the wrote conformance runtime to false.
- Sets the has react to `packageHasReact(ctx.ownerDir)` when the ctx's owner faces react is "auto", otherwise `ctx.owner.faces.…`.
- Sets the is vibe to ctx.owner.lang === "vibelang.
- For each `{ name, spec, model }` in `modelsToEmit`:
  - Appends `{ path: `${name}.ts`, content: model.ts }` to the files.
  - When `model.stateType` and `model.transitions.length`:
    - When the wrote conformance runtime is missing:
      - Appends `{ path: "_conformance.ts", content: CONFORMANCE_TEXT }` to the files.
      - Updates the wrote conformance runtime to true.
    - Appends `{ path: `${name}.conformance.ts`, content: conformanceStub(…` to the files.
  - When the is vibe exists:
    - If `ctx.owner.faces.effect`, appends `{ path: `${name}.effect.vibe`, content: effectAdapterVibe(n…` to the files.
  - Otherwise:
    - If `ctx.owner.faces.effect`, appends `{ path: `${name}.effect.ts`, content: effectAdapterTs(name,…` to the files.
    - If `ctx.owner.faces.store`, appends `{ path: `${name}.store.ts`, content: plainStoreTs(name, spe…` to the files.
  - When the has react exists:
    - Calls `reactHook(name, spec.file, model.ts, ctx.owner.runtime, isVibe ? "vibelang" : "ts")`.
    - If the hook exists, appends `{ path: `${name}.react.ts`, content: hook }` to the files.
  - Calls `everyKindsTs(name, spec.file, ctx.held?.get(name))`.
  - If the kinds file exists, appends `{ path: `${name}.kinds.ts`, content: kindsFile }` to the files.
- Returns `{ files }`.

*Source: [ts.ts:50–97](../../../../../packages/vibestack/src/targets/ts.ts#L50-L97)*

### `typecheckTsOwner(req)`

*Takes `req` (`TypecheckRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Sets `{ root, ownerDir, dirPrefix, owner, mem…` to the request.
- Returns nothing (`undefined`) if `!fs.existsSync(path.join(ownerDir, "tsconfig.json"))`.
- Sets the compiler to "tsc" when the owner's stages types is "tsc", otherwise "vibelang".
- Sets the contents to `(files: string[]) => files.map((file): [string, string] => [path.relative(root, fil…`.
- Sets the matches to `(saved: [string, string][]) => saved.every(([rel, expected]) => fileDigestIfExists(…`.
- Sets the stamps to `(paths: readonly WatchedPath[]) => paths.map((entryItem): [string, string, boolean?…`.
- Sets the abs of to `(entries: readonly [string, string][]) => entries.map(([rel]) => path.resolve(root,…`.
- Calls `testInputs(ownerDir, "normal", "types")`.
- When the memory's fresh is missing and the inputs is present:
  - Calls `readValidTypecheckReceipt(ownerDir, compiler, inputs)`.
  - Returns `{ ok: true, summary: "application typechecks against the generated contract", cacheable: …` if the receipt exists.
- Sets the kept to nothing (`undefined`) when the inputs is missing, otherwise `await entry(root, "types", dirPrefix, { format: …`.
- Sets the passed to whether the kept exists and `recall<TypecheckCache>(memory, kept)`.
- When the passed exists and `matches(passed.read)`:
  - Returns `{ ok: true, summary: "application typechecks against the generated contract", detail: "",…` if `passed.safeSkip` and `matches(passed.configured)` and `passed.watched.every(([rel, expected, shallow]) => watchStamp(path.join(root, rel), shallo…`.
  - Calls `configuredSnapshot(ownerDir)`.
  - Returns `{ ok: true, summary: "application typechecks against the generated contract", detail: "",…` if `sameEntries(passed.configured, contents(snapshot.files))`.
- If the compiler is "vibelang", calls `pruneSidecars(ownerDir)`.
- Awaits `run(compiler, ["--noEmit", "--listFiles", "-p", "."], ownerDir)`.
- Calls `r.out.split("\n")`.
- Sets the local cache to whether `new Map<string, boolean>()`.
- Sets the local to `(line: string) => { let hit = localCache.get(line); if (hit === undefined) { hit = …`.
- Sets the cacheable to false.
- Sets the extra files to an empty list.
- When `r.ok` and the kept exists:
  - Calls `configuredSnapshot(ownerDir)`.
  - Calls `lines.filter((line) => local(line) && !line.split(/[\\/]/).includes("node_modules"))`.
  - Calls `store(memory, kept, { read: contents(readFiles), configured: contents(snapshot.files), …`.
  - Tries to call `writeTypecheckReceipt(ownerDir, compiler, readFiles)`; if that fails, handles it with ``.
  - Updates the cacheable to the snapshot's safe skip.
  - Updates the extra files to `[...readFiles, ...snapshot.files]`.
- Calls `lines.filter((line) => !line.startsWith("bundled:///") && !local(line)).join("\n").trim…`.
- Returns `{ ok: r.ok, summary: r.ok ? "application typechecks against the generated contract" : "ap…`.

*Source: [ts.ts:99–180](../../../../../packages/vibestack/src/targets/ts.ts#L99-L180)*

### `replayTsOwner(req)`

*Takes `req` (`ReplayRequest`); asynchronously returns `Promise<StageOutcome>`.*

- Calls `path.join(cacheDirectory(req.root), "oracle", `${req.spec.name}.ts`)`.
- Calls `path.join(req.ownerDir, "gen", `${req.spec.name}.ts`)`.
- Sets the file to the oracle file when `fs.existsSync(oracleFile)`, otherwise the owner gen file.
- Returns `{ ok: false, summary: `no generated TypeScript module found for ${req.spec.name}` }` if `!fs.existsSync(file)`.
- Tries the following:
  - Awaits `import(pathToFileURL(file).href)`.
  - Walks through each trace in the request's traces:
    - Calls `replay(domain, [...trace], req.model)`.
  - Returns `{ ok: true, summary: `generated TypeScript agrees with Quint on ${req.traces.length} trac…`.
  If `error (error)` occurs:
    - Returns `{ ok: false, summary: "this is a bug in the generator (vibestack/gen.ts, vibestack/gen/),…`.

*Source: [ts.ts:182–203](../../../../../packages/vibestack/src/targets/ts.ts#L182-L203)*

### `createTsTarget(id, label)`

*Takes `id` (`Extract<TargetLang, "vibelang" | "ts">`) and `label` (`string`); returns `TargetBackend`.*

- **`fingerprint(_ownerDir)`:**
  - Sets the package to "vibelang" when the ID is "vibelang", otherwise "typescript".
  - Sets the version to packageVersion(pkg) || "unknown.
  - Delegates to `Promise.resolve({ id, version })`.
- **`inputFingerprint(ownerDir, kind, mode)`** — Delegates to `testInputs(ownerDir, mode, kind)`.
- **`isTestFile(relPosixPath)`** — Delegates to `/^test\/(?!drivers\/).*\.test\.[^/.]+$/.test(relPosixPath)`.

*Source: [ts.ts:205–229](../../../../../packages/vibestack/src/targets/ts.ts#L205-L229)*

### `vibelangTarget`

*Returns `TargetBackend`.*

Calls `createTsTarget("vibelang", "VibeLang")`.

*Source: [ts.ts:231](../../../../../packages/vibestack/src/targets/ts.ts#L231)*

### `tsTarget`

*Returns `TargetBackend`.*

Calls `createTsTarget("ts", "TypeScript")`.

*Source: [ts.ts:232](../../../../../packages/vibestack/src/targets/ts.ts#L232)*
