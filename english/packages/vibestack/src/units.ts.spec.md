# units.ts

*Source: [packages/vibestack/src/units.ts](../../../../packages/vibestack/src/units.ts) · TypeScript · rev `eb7865b16b40`*

## Types & Contracts

- **`PackageFaceInfo`** *(interface)* — `pkg: ReturnType<typeof manifest>`, `ns: string`, `hasReact: boolean` · [units.ts:265](../../../../packages/vibestack/src/units.ts#L265)
- **`Typed`** *(interface)* — A spec as Quint typechecked it: its own module and the types of its expressions, and its `signatureOf` when known. (`ir: { modules: unknown[]; types: Record<string, unknown> }`, `signature?: string`) · [units.ts:614](../../../../packages/vibestack/src/units.ts#L614)

## Behavior

### `put(root, file, text, staged?)`

*Takes `root` (`string`), `file` (`string`), `text` (`string`), and optional `staged` (`Map<string, string>`); returns `boolean`.*

- **If** `staged`:
  - Saves `file` in `staged`.
  - Returns `false`.
- Calls `generations.get(root)?.add(file)`.
- Sets `was` to `undefined`.
- Tries to updates `was = fs.readFileSync(file, "utf8")`; if that fails, updates `was = undefined`.
- Returns `false` if `was` is `text`.
- Calls `writeWhole(file, text)`.
- Returns `true`.

*Source: [units.ts:36–47](../../../../packages/vibestack/src/units.ts#L36-L47)*

### `machineText`

Calls `fs.readFileSync(path.join(import.meta.dirname, "machine.ts"), "utf8")` (as `machineText`).

*Source: [units.ts:51](../../../../packages/vibestack/src/units.ts#L51)*

### `genDir(root, staged?)`

gen/ holds TypeScript that Node loads as ES modules, whatever the project's package.json says: a project whose package.json says `"type": "commonjs"` would otherwise fail to load every generated module. Beside its modules is its own copy of machine.ts (`MACHINE`), which its adapters import, and its code too, from its own gen/ alone: what a package publishes then carries the runtime its proofs and senders belong to, and imports no package for it.

*Takes `root` (`string`) and optional `staged` (`Map<string, string>`); returns `string`.*

- Calls `path.join(root, "gen")` (as `dir`).
- If `staged` is missing or false, calls `fs.mkdirSync(dir, { recursive: true })`.
- Calls `put(root, path.join(dir, "package.json"), `${JSON.stringify({ type: "module" })}\n`, st…`.
- Calls `put(root, path.join(dir, MACHINE), machineText, staged)`.
- Returns `dir`.

*Source: [units.ts:59–65](../../../../packages/vibestack/src/units.ts#L59-L65)*

### `isTsFamilyOwner(ownerCfg)`

*Takes `ownerCfg` (`ResolvedOwnerConfig`); returns `boolean`.*

Returns the result of `ownerCfg.targets.some((lang) => lang === "vibelang" || lang === "ts" || lang === "specs…`.

*Source: [units.ts:67–69](../../../../packages/vibestack/src/units.ts#L67-L69)*

### `isPureTsFamilyOwner(ownerCfg)`

*Takes `ownerCfg` (`ResolvedOwnerConfig`); returns `boolean`.*

Returns the result of `ownerCfg.targets.every((lang) => lang === "vibelang" || lang === "ts" || lang === "spec…`.

*Source: [units.ts:71–73](../../../../packages/vibestack/src/units.ts#L71-L73)*

### `isRootTsArtifact(genRoot, file)`

*Takes `genRoot` (`string`) and `file` (`string`); returns `boolean`.*

Returns `false` if `path.dirname(file)` is not `genRoot`, calls `path.basename(file)` (as `base`), and returns `base === "package.json" || base.endsWith(".ts") || base.endsWith(".vibe")`.

*Source: [units.ts:75–79](../../../../packages/vibestack/src/units.ts#L75-L79)*

### `writeOracleBundle(root, staged, oracleRoot?)`

*Takes `root` (`string`), `staged` (`ReadonlyMap<string, string>`), and optional `oracleRoot` (`string`); returns `boolean`.*

- Calls `path.join(root, "gen")` (as `genRoot`).
- Sets `modelFiles` to `new Map<string, string>()`.
- **For each `[file, text]` in `staged`:**
  - If `path.dirname(file)` is not `genRoot`, skips to the next iteration.
  - Calls `path.basename(file)` (as `base`).
  - If `base` is `MACHINE` or `base` is "_conformance.ts", skips to the next iteration.
  - If `/^[A-Za-z0-9_]+\.ts$/.test(base)`, saves `base` in `modelFiles`.
- Returns `false` if `modelFiles.size` is missing or false.
- Calls `path.join(cacheDirectory(oracleRoot), "oracle")` (as `oracleDir`).
- Calls `fs.mkdirSync(oracleDir, { recursive: true })`.
- Sets `desired` to `new Map<string, string>([ ["package.json", staged.get(path.join(genRoot, "package.j…`.
- Sets `oracleChanged` to `false`.
- **For each `[name, text]` in `desired`:**
  - Calls `path.join(oracleDir, name)` (as `target`).
  - Sets `was` to `undefined`.
  - Tries to updates `was = fs.readFileSync(target, "utf8")`; if that fails, updates `was = undefined`.
  - **If** `was` is not `text`:
    - Calls `writeWhole(target, text)`.
    - Updates `oracleChanged = true`.
- **For each `entry` in `fs.readdirSync(oracleDir)`:**
  - **If** `desired` does not contain `entry`:
    - Calls `fs.rmSync(path.join(oracleDir, entry), { recursive: true, force: true })`.
    - Updates `oracleChanged = true`.
- Returns `oracleChanged`.

*Source: [units.ts:81–115](../../../../packages/vibestack/src/units.ts#L81-L115)*

### `projectNeedsOracle(oracleRoot)`

Write what a generation staged, only the files whose text changed, and return them. gen/traces, the simulations' scratch (simulate.ts), is cleared only when a file changed: then a model may have, and what was simulated of it is stale.

*Takes `oracleRoot` (`string`); returns `boolean`.*

Calls `loadConfig(oracleRoot)` (as `cfg`), returns `true` if `!isPureTsFamilyOwner(cfg.rootOwner)`, and returns the result of `Object.values(cfg.spec.ownerConfigs).some((ownerCfg) => !isPureTsFamilyOwner(ownerCfg))`.

*Source: [units.ts:121–125](../../../../packages/vibestack/src/units.ts#L121-L125)*

### `publishGen(root, staged, clearTraces?, oracleRoot?)`

*Takes `root` (`string`), `staged` (`ReadonlyMap<string, string>`), optional `clearTraces` (`boolean`), and optional `oracleRoot` (`string`); returns `string[]`.*

- Sets `changed` to `new Map<string, string | undefined>()`.
- Calls `path.join(root, "gen")` (as `dir`).
- Calls `fs.existsSync(dir)` (as `existed`).
- Sets `skipRootTs` to `root === oracleRoot && !isTsFamilyOwner(ownerConfigFor(oracleRoot, ""))`.
- Sets `needsOracle` to `skipRootTs || projectNeedsOracle(oracleRoot)`.
- Sets `diskKeys` to `new Set<string>()`.
- Sets `undo` to `undefined`.
- **Tries the following:**
  - **For each `[file, text]` in `staged`:**
    - If `skipRootTs` and `isRootTsArtifact(dir, file)`, skips to the next iteration.
    - Calls `diskKeys.add(file)`.
    - Sets `previous` to `undefined`.
    - Tries to updates `previous = fs.readFileSync(file, "utf8")`; if that fails, throws `error` if `(error as NodeJS.ErrnoException).code` is not "ENOENT".
    - If `previous` is `text`, skips to the next iteration.
    - Sets `saved` to `undefined`.
    - **If** `previous` is present:
      - Updates `undo ??= fs.mkdtempSync(path.join(dir, ".undo-"))`.
      - Updates `saved = path.join(undo, path.basename(file))`.
      - Tries to call `fs.linkSync(file, saved)`; if that fails, calls `fs.renameSync(file, saved)`.
    - Saves `file` in `changed`.
    - Calls `writeWhole(file, text)`.
  - Sets `oracleChanged` to `false`.
  - **If** `needsOracle`:
    - Updates `oracleChanged = writeOracleBundle(root, staged, oracleRoot)`.
  - **Otherwise:**
    - Calls `path.join(cacheDirectory(oracleRoot), "oracle")` (as `staleOracleDir`).
    - **If** `fs.existsSync(staleOracleDir)`:
      - Calls `fs.rmSync(staleOracleDir, { recursive: true, force: true })`.
      - Updates `oracleChanged = true`.
  - If `clearTraces` and `changed.size` or `oracleChanged`, calls `fs.rmSync(path.join(root, SIMULATIONS), { recursive: true, force: true })`.
  **If `error (error)` occurs:**
    - **For each `[file, previous]` in `changed`:**
      - **If** `previous`:
        - Calls `fs.renameSync(previous, file)`.
      - **Otherwise:**
        - Calls `fs.rmSync(file, { force: true })`.
    - If `existed` is missing or false, calls `fs.rmSync(dir, { recursive: true, force: true })`.
    - If `undo`, calls `fs.rmSync(undo, { recursive: true, force: true })`.
    - Throws `error`.
- If `undo`, calls `fs.rmSync(undo, { recursive: true, force: true })`.
- Saves `root` in `generations`.
- Saves `root` in `stagedCopies`.
- Returns `[...changed.keys()]`.

*Source: [units.ts:127–177](../../../../packages/vibestack/src/units.ts#L127-L177)*

### `typeErrors(spec, ir, out, specs)`

Quint's errors, at their places in the Markdown: tangling keeps line numbers.

*Takes `spec` (`Spec`), `ir`, `out` (`string`), and `specs` (`Spec[]`); returns `Error`.*

Calls `(ir?.errors ?? []).map((e: any) => { const at = e.locs?.[0]; const owner = specs.find((…` (as `errors`), then returns `new Error(errors.join("\n") || out)`.

*Source: [units.ts:180–188](../../../../packages/vibestack/src/units.ts#L180-L188)*

### `generated(root, spec, ir, models, staged?, rootOwner?)`

The model of a spec, from Quint's typed IR: gen/<name>.ts and its simulation harness. `models` receives it.

*Takes `root` (`string`), `spec` (`Spec`), `ir`, `models` (`Map<string, Model>`), optional `staged` (`Map<string, string>`), and optional `rootOwner` (`ResolvedOwnerConfig`); returns `Model`.*

- Calls `genDir(root, staged)` — gen/ holds TypeScript that Node loads as ES modules, whatever the project's package.json says: a project whose package.json says `"type": "commonjs"` would otherwise fail to load every generated module. Beside its modules is its own copy of machine.ts (`MACHINE`), which its adapters import, and its code too, from its own gen/ alone: what a package publishes then carries the runtime its proofs and senders belong to, and imports no package for it. (as `dir`).
- Sets `top` to `new Set<string>((ir.modules?.find((m: any) => m.name === spec.name)?.declarations ?…`.
- Sets `assigned` to `new Set(spec.rules.flatMap(defines))`.
- Finds the matching item in `[...top]` ((name) => !assigned.has(name) && !spec.builtins.includes(na…) (as `untracked`).
- **If** `untracked`:
  - Finds the matching item in `spec.rules` ((r) => r.locals.includes(untracked)) (as `rule`).
  - Throws `Error`.
- **If** `isKind(spec)`:
  - Finds the matching item in `(ir.modules?.find((m: any) => m.name === spec.name)?.declarations ?? [])` ((d: any) => d.kind === "def" && d.name === "initial") (as `state`).
  - Throws `Error` if `state`.
  - Calls `kindModel(spec.name, spec.file, spec.imports, kindOf(spec, ir))` (as `kind`).
  - Saves `spec.name` in `models`.
  - Returns `kind`.
- Sets `origins` to `new Map<string, Origin>()`.
- **For each `r` in `spec.rules`:**
  - **For each `d` in `r.defs`:**
    - Saves `d` in `origins`.
- Calls `generate(ir, spec.name, spec.file, (d) => origins.get(d), models)` (as `model`).
- Sets `write` to `(name: string, text: string) => put(root, path.join(dir, name), text, staged)`.
- Calls `write(`${spec.name}.run.qnt`, model.harness)`.
- If `model.guardHarness`, calls `write(`${spec.name}.guard.run.qnt`, model.guardHarness)`.
- If `model.witness`, calls `write(witnessFile(spec.name), model.witness.harness)`.
- If `model.refusal`, calls `write(refusalFile(spec.name), model.refusal.harness)`.
- **If** `spec.instances.length` is missing or false:
  - Calls `write(`${spec.name}.ts`, model.ts)`.
  - Calls `writeFaces(root, root, dir, spec, model.ts, rootOwner, staged)` — Into `to`, the gen/ of the package in `dir`, what gen/<name>.ts (`text`) is for its shell: honors `ownerCfg` (Option B: `specs-only` -> no faces; `vibelang` -> `.effect.vibe` + optional `.react.ts`; `ts`+`effect` -> `.effect.ts` + optional `.react.ts`; `ts`+`plain` -> `.store.ts` + optional `.react.ts`)..
- If `model.opaques.length`, calls `write(`${spec.name}.sim.qnt`, simulated(spec.qnt, model.opaques))`.
- Calls `writeConformance(model, write)`.
- Saves `spec.name` in `models`.
- Returns `model`.

*Source: [units.ts:191–225](../../../../packages/vibestack/src/units.ts#L191-L225)*

### `instantiated(root, spec, model, held, staged?, rootOwner?)`

The module of a spec whose instances were checked (kinds.ts): gen/<name>.ts with each instance as a constant after the spec's own definitions, its faces, and gen/<name>.reflect.qnt, the Quint that was checked.

*Takes `root` (`string`), `spec` (`Spec`), `model` (`Model`), `held` (`Held`), optional `staged` (`Map<string, string>`), and optional `rootOwner` (`ResolvedOwnerConfig`); returns `Model`.*

- Calls `genDir(root, staged)` — gen/ holds TypeScript that Node loads as ES modules, whatever the project's package.json says: a project whose package.json says `"type": "commonjs"` would otherwise fail to load every generated module. Beside its modules is its own copy of machine.ts (`MACHINE`), which its adapters import, and its code too, from its own gen/ alone: what a package publishes then carries the runtime its proofs and senders belong to, and imports no package for it. (as `dir`).
- Updates `model.ts = [model.ts.trimEnd(), ...held.ts, ""].join("\n")`.
- Sets `render` to `model.render`.
- Updates `model.render = (prefix, docs) => (prefix ? render(prefix, docs) : [render(…`.
- Sets `nextModel` to `model`.
- **If** `model.ir`:
  - Calls `held.evaluated.map((entry) => { const origin = spec.rules.find((r) => r.defs.includes(e…` (as `evaluatedInstances`).
  - Updates `nextModel = { ...model, ir: { ...model.ir, evaluatedInstances } }`.
- Calls `put(root, path.join(dir, `${spec.name}.ts`), nextModel.ts, staged)`.
- Calls `put(root, path.join(dir, reflectFile(spec.name)), held.reflect, staged)`.
- Calls `everyKindsTs(spec.name, spec.file, held)` (as `kindsFile`).
- If `kindsFile`, calls `put(root, path.join(dir, `${spec.name}.kinds.ts`), kindsFile, staged)`.
- Calls `writeFaces(root, root, dir, spec, nextModel.ts, rootOwner, staged)` — Into `to`, the gen/ of the package in `dir`, what gen/<name>.ts (`text`) is for its shell: honors `ownerCfg` (Option B: `specs-only` -> no faces; `vibelang` -> `.effect.vibe` + optional `.react.ts`; `ts`+`effect` -> `.effect.ts` + optional `.react.ts`; `ts`+`plain` -> `.store.ts` + optional `.react.ts`)..
- Returns `nextModel`.

*Source: [units.ts:231–257](../../../../packages/vibestack/src/units.ts#L231-L257)*

### `unstaged(root, name, staged)`

Takes back what a generation staged for a spec that turned out not to be valid, so that its last modules stay.

*Takes `root` (`string`), `name` (`string`), and `staged` (`Map<string, string>`).*

Calls `path.join(root, "gen")` (as `dir`), then removes any entries from `staged` where `path.dirname(file)` is `dir` and `path.basename(file).startsWith(`${name}.`)`.

*Source: [units.ts:260–263](../../../../packages/vibestack/src/units.ts#L260-L263)*

### `packageFaceInfo(dir)`

*Takes `dir` (`string`); returns `PackageFaceInfo`.*

- Calls `path.join(dir, "package.json")` (as `pkgPath`).
- Calls `fs.statSync(pkgPath, { bigint: true, throwIfNoEntry: false })` (as `stat`).
- Sets `at` to ``${stat.dev}:${stat.ino}:${stat.size}:${stat.mtimeNs}:${stat.ctimeNs}`` when `stat`, otherwise `""`.
- Calls `faceInfoCache.get(dir)` (as `cached`).
- Returns `cached.info` if `cached` and `cached.stamp` is `at`.
- Calls `manifest(dir)` (as `pkg`).
- Calls `["dependencies", "devDependencies", "peerDependencies"].some((kind) => pkg[kind]?.react)` (as `hasReact`).
- Sets `info` to `{ pkg, ns: namespace(dir, pkg.name), hasReact }`.
- If `faceInfoCache` does not contain `dir` and `faceInfoCache.size` is at least `64`, calls `faceInfoCache.clear()`.
- Saves `dir` in `faceInfoCache`.
- Returns `info`.

*Source: [units.ts:267–279](../../../../packages/vibestack/src/units.ts#L267-L279)*

### `writeFaces(root, dir, to, spec, text, ownerCfg, staged?, info?)`

Into `to`, the gen/ of the package in `dir`, what gen/<name>.ts (`text`) is for its shell: honors `ownerCfg` (Option B: `specs-only` -> no faces; `vibelang` -> `.effect.vibe` + optional `.react.ts`; `ts`+`effect` -> `.effect.ts` + optional `.react.ts`; `ts`+`plain` -> `.store.ts` + optional `.react.ts`).

*Takes `root` (`string`), `dir` (`string`), `to` (`string`), `spec` (`Spec`), `text` (`string`), `ownerCfg` (`ResolvedOwnerConfig`), optional `staged` (`Map<string, string>`), and optional `info` (`PackageFaceInfo`); returns `string[]`.*

- Returns `[]` if `ownerCfg.lang` is not "vibelang" and `ownerCfg.lang` is not "ts".
- Sets `faces` to `new Map<string, string>()`.
- **If** `ownerCfg.lang` is "vibelang":
  - If `ownerCfg.faces.effect`, updates `Stores `path.join(to, `${spec.name}.effect.vibe`)` → `effectAdapterVibe(spec.name, spec.file, text, i…` in `faces``.
- **Otherwise:**
  - If `ownerCfg.faces.effect`, updates `Stores `path.join(to, `${spec.name}.effect.ts`)` → `effectAdapterTs(spec.name, spec.file, text, inf…` in `faces``.
  - If `ownerCfg.faces.store`, updates `Stores `path.join(to, `${spec.name}.store.ts`)` → `plainStoreTs(spec.name, spec.file, text)` in `faces``.
- Sets `emitReact` to `ownerCfg.faces.react === true || (ownerCfg.faces.react === "auto" && info.hasReact)`.
- **If** `emitReact`:
  - Calls `reactHook(spec.name, spec.file, text, ownerCfg.runtime, ownerCfg.lang)` (as `hook`).
  - If `hook`, updates `Stores `path.join(to, `${spec.name}.react.ts`)` → `hook` in `faces``.
- Returns the result of `[...faces].filter(([file, face]) => put(root, file, face, staged)).map(([file]) => file)`.

*Source: [units.ts:286–316](../../../../packages/vibestack/src/units.ts#L286-L316)*

### `namespace(dir, name)`

What tells the `Machine` services of one package from another's (gen/vibe.ts): the package's name, or else its path from the workspace or repository root, "." for that root, or its directory's name where there is neither. Never where a checkout happens to be, which would differ from one machine to the next in generated and built code.

*Takes `dir` (`string`) and `name`; returns `string`.*

- Returns `name` if `name` is a string and `name`.
- Calls `fs.realpathSync(dir)` (as `real`).
- **For let up = real; ; up = path.dirname(up):**
  - Returns `path.relative(up, real).split(path.sep).join("/") || "."` if `["pnpm-workspace.yaml", ".git"].some((f) => fs.existsSync(path.join(up, f)))`.
  - If `up` is `path.dirname(up)`, returns the result of `path.basename(real)`.

*Source: [units.ts:323–330](../../../../packages/vibestack/src/units.ts#L323-L330)*

### `safeEmittedPath(baseDir, relPosix, label?)`

Each owner's gen/, from the root's: the modules of its specs and of every spec they import, under the root's module names, with the types their drivers are written to, so that a package imports only from its own gen/. The Effect adapter and the React hook are written for the owner (`writeFaces`): that is the package the service runs in. A spec that is not valid keeps the modules its last generation wrote (`keepLast`). This ends a generation and returns the files it changed: what it did not write or keep, in the root's gen/ or an owner's, is removed, so that nothing stale survives a rename; but for gen/traces, where this check's simulations write what they run (simulate.ts), still running as this does, and which the next check begins by removing, and for gen/proof, which the proof stage keeps to the units it proves (pipeline.ts, `proofStage`), so that a check that proves nothing again writes nothing there.

*Takes `baseDir` (`string`), `relPosix` (`string`), and optional `label` (`string`); returns `string`.*

- Calls `relPosix.replaceAll("\\", "/").replace(/^(?:\.\/)+/, "")` (as `norm`).
- Calls `norm.split("/")` (as `parts`).
- Throws `Error` if `norm` is missing or false or `norm` starts with `"/"` or `norm.includes("\0")` or `parts.some((p) => p === "" || p === "." || p === "..")` or `parts[0]` is ".git".
- Calls `path.resolve(baseDir, norm)` (as `full`).
- Calls `path.resolve(baseDir)` (as `resolvedBase`).
- Throws `Error` if `full` is not `resolvedBase` and `full` does not start with ``${resolvedBase}${path.sep}``.
- Returns `full`.

*Source: [units.ts:342–354](../../../../packages/vibestack/src/units.ts#L342-L354)*

### `sweepTree(dir, written, wrote, preserveDirs?)`

*Takes `dir` (`string`), `written` (`ReadonlySet<string>`), `wrote` (`string[]`), and optional `preserveDirs` (`boolean`).*

- Returns if `!fs.existsSync(dir)`.
- Sets `keepAncestors` to `new Set<string>()`.
- **For each `w` in `written`:**
  - Calls `path.dirname(w)` (as `cur`).
  - **For cur !== dir && cur.startsWith(`${dir}${path.sep}`):**
    - Calls `keepAncestors.add(cur)`.
    - Updates `cur = path.dirname(cur)`.
- Sets `walk` to `(at: string) => { for (const entry of fs.readdirSync(at, { withFileTypes: true })) …`.
- Calls `walk(dir)`.
- If `preserveDirs` is missing or false and `!fs.readdirSync(dir).length`, calls `fs.rmSync(dir, { recursive: true, force: true })`.

*Source: [units.ts:356–381](../../../../packages/vibestack/src/units.ts#L356-L381)*

### `mirrorGen(root, specs, scope?, inMemory?, _models?)`

*Takes `root` (`string`), `specs` (`Spec[]`), optional `scope` (`{ scratch: string; ownerDir: string }`), optional `inMemory` (`ReadonlyMap<string, string>`), and optional `_models` (`ReadonlyMap<string, Model>`); returns `string[]`.*

- Sets `output` to `scope?.scratch ?? root`.
- Sets `cachedText` to `inMemory ?? stagedCopies.get(output)`.
- Sets `wrote` to `[]`.
- Sets `written` to `generations.get(output) ?? new Set<string>()`.
- Saves `output` in `generations`.
- Calls `written.add(path.join(output, SIMULATIONS))`.
- Calls `written.add(path.join(output, "gen", "proof"))`.
- Calls `path.join(output, "gen")` (as `from`).
- Calls `loadConfig(root)` (as `config`).
- Sets `rootOwnerCfg` to `undefined` when `scope`, otherwise `config.rootOwner`.
- **If** `rootOwnerCfg` and `!isPureTsFamilyOwner(rootOwnerCfg)`:
  - **If** `fs.existsSync(from)`:
    - Calls `isTsFamilyOwner(rootOwnerCfg)` (as `keepTs`).
    - **For each `entry` in `fs.readdirSync(from, { withFileTypes: true })`:**
      - If `!entry.isFile()`, skips to the next iteration.
      - Sets `isRootManaged` to `entry.name.endsWith(".qnt") || (!keepTs && (entry.name.endsWith(".ts") || entry.nam…`.
      - If `isRootManaged` is missing or false, skips to the next iteration.
      - Calls `path.join(from, entry.name)` (as `full`).
      - If `written` already contains `full`, skips to the next iteration.
      - Calls `fs.rmSync(full, { force: true })`.
      - Appends `full` to `wrote`.
- **Otherwise:**
  - Calls `sweepTree(from, written, wrote)`.
- Sets `byName` to `new Map(specs.map((s) => [s.name, s]))`.
- Calls `ownerConfigsFor(root, scope ? [scope.ownerDir] : codeDirs(root).filter(Boolean))` (as `owners`).
- Sets `rootsByOwner` to `new Map<string, string[]>()`.
- **For each `[dir, cfg]` in `owners`:**
  - If `isPureTsFamilyOwner(cfg)`, saves `dir` in `rootsByOwner`.
- **If** `rootsByOwner.size`:
  - **For each `spec` in `specs`:**
    - Updates `Appends `spec.name` to `rootsByOwner.get(`${ownerFrom(root, spec.file, config.spec)}/`)``.
- Sets `fromFileSet` to `new Set<string>(fs.existsSync(from) ? fs.readdirSync(from) : [])`.
- **If** `cachedText`:
  - **For each `file` in `cachedText.keys()`:**
    - If `path.dirname(file)` is `from`, calls `fromFileSet.add(path.basename(file))`.
- Calls `[...fromFileSet].sort()` (as `fromFiles`).
- **For each `[dir, roots]` in `rootsByOwner`:**
  - Calls `owners.get(dir)` (as `ownerCfg`).
  - Sets `needed` to `new Set<string>()`.
  - Sets `need` to `(name: string) => { if (!needed.has(name)) { needed.add(name); byName.get(name)?.im…`.
  - **For each `name` in `roots`:**
    - Calls `need(name)`.
  - Calls `path.join(root, dir, "gen")` (as `to`).
  - Calls `path.join(root, dir)` (as `ownerDir`).
  - Calls `fromFiles.filter((f) => needed.has(f.match(/^(\w+)\.(?:ts|conformance\.ts|kinds\.ts)$/)…` (as `files`).
  - Sets `ownerStaged` to `new Map<string, string>()`.
  - Sets `copied` to `new Map<string, string>()`.
  - **If** `files.length`:
    - **For each `f` in `[...files, "package.json", MACHINE, ...files.some((f) => f.…`:**
      - Calls `path.join(from, f)` (as `srcPath`).
      - Sets `text` to `cachedText?.get(srcPath) ?? fs.readFileSync(srcPath, "utf8")`.
      - Saves `f` in `copied`.
      - Saves `path.join(to, f)` in `ownerStaged`.
    - Calls `packageFaceInfo(ownerDir)` (as `info`).
    - **For each `spec` in `specs`:**
      - Calls `copied.get(`${spec.name}.ts`)` (as `tsText`).
      - If `tsText` is present, calls `writeFaces(output, ownerDir, to, spec, tsText, ownerCfg, ownerStaged, info)` — Into `to`, the gen/ of the package in `dir`, what gen/<name>.ts (`text`) is for its shell: honors `ownerCfg` (Option B: `specs-only` -> no faces; `vibelang` -> `.effect.vibe` + optional `.react.ts`; `ts`+`effect` -> `.effect.ts` + optional `.react.ts`; `ts`+`plain` -> `.store.ts` + optional `.react.ts`)..
    - **If** `ownerStaged.size`:
      - Calls `fs.mkdirSync(to, { recursive: true })`.
      - **For each `[file, text]` in `ownerStaged`:**
        - If `put(output, file, text)`, appends `file` to `wrote`.
  - Calls `sweepTree(to, written, wrote)`.
- Removes `output` from `generations`.
- Removes `output` from `stagedCopies`.
- Returns `wrote`.

*Source: [units.ts:383–463](../../../../packages/vibestack/src/units.ts#L383-L463)*

### `targetModules(root, specs, owners)`

*Takes `root` (`string`), `specs` (`readonly Spec[]`), and `owners` (`ReadonlyMap<string, ResolvedOwnerConfig>`); returns `Map<string, Set<string>>`.*

- Sets `result` to `new Map<string, Set<string>>()`.
- **For each `[dir, cfg]` in `owners`:**
  - If `!isPureTsFamilyOwner(cfg)`, saves `dir` in `result`.
- Returns `result` if `result.size` is missing or false.
- Calls `loadConfig(root)` (as `config`).
- Sets `byName` to `new Map(specs.map((s) => [s.name, s]))`.
- Sets `need` to `(names: Set<string>, name: string) => { if (names.has(name)) return; names.add(name…`.
- **For each `spec` in `specs`:**
  - Calls `ownerFrom(root, spec.file, config.spec)` (as `dir`).
  - Calls `result.get(dir ? `${dir}/` : "")` (as `names`).
  - If `names`, calls `need(names, spec.name)`.
- Returns `result`.

*Source: [units.ts:465–482](../../../../packages/vibestack/src/units.ts#L465-L482)*

### `emitTargetOwners(root, specs, models, scope?, held?)`

Emit any non-TS or multi-target owner (including root when `defaults.lang` is non-TS, or async TargetBackend.emitOwner implementations).

*Takes `root` (`string`), `specs` (`Spec[]`), `models` (`ReadonlyMap<string, Model>`), optional `scope` (`{ ownerDir: string }`), and optional `held` (`ReadonlyMap<string, Held>`); asynchronously returns `Promise<string[]>`.*

- Sets `wrote` to `[]`.
- Sets `dirs` to `[scope.ownerDir]` when `scope`, otherwise `codeDirs(root)`.
- Calls `ownerConfigsFor(root, dirs)` (as `owners`).
- **For each `[dir, needed]` in `targetModules(root, specs, owners)`:**
  - Calls `owners.get(dir)` (as `ownerCfg`).
  - If `needed.size` is missing or false, skips to the next iteration.
  - Calls `path.join(root, dir)` (as `ownerDir`).
  - Calls `path.join(ownerDir, "gen")` (as `to`).
  - Calls `namespace(ownerDir, manifest(ownerDir).name)` — What tells the `Machine` services of one package from another's (gen/vibe.ts): the package's name, or else its path from the workspace or repository root, "." for that root, or its directory's name where there is neither. Never where a checkout happens to be, which would differ from one machine to the next in generated and built code. (as `ownerNamespace`).
  - Sets `genWritten` to `new Set<string>()`.
  - Sets `ownerRootWritten` to `new Set<string>()`.
  - Sets `ownerRootGenDirs` to `new Set<string>()`.
  - **If** `ownerCfg.targets.includes("python")`:
    - Calls `path.join(to, "__pycache__")` (as `pycache`).
    - If `fs.existsSync(pycache)`, calls `genWritten.add(pycache)`.
  - **If** `dir` is "":
    - Calls `genWritten.add(path.join(root, SIMULATIONS))`.
    - Calls `genWritten.add(path.join(root, "gen", "proof"))`.
    - **If** `fs.existsSync(to)`:
      - Calls `isTsFamilyOwner(ownerCfg)` (as `keepTs`).
      - **For each `f` in `fs.readdirSync(to)`:**
        - If `f` ends with `".qnt"` or `keepTs` and `f` ends with `".ts"` or `f` ends with `".vibe"` or `f` is "package.json", calls `genWritten.add(path.join(to, f))`.
  - Sets `emittedAny` to `false`.
  - **For each `targetLang` in `ownerCfg.targets`:**
    - If `targetLang` is "specs-only", skips to the next iteration.
    - Awaits `loadTarget(targetLang)` (as `backend`).
    - If `backend` is missing or false, skips to the next iteration.
    - Updates `emittedAny = true`.
    - Sets `targetOwner` to `ownerCfg` when `targetLang` is `ownerCfg.lang`, otherwise `{ ...ownerCfg, lang: targetLang }`.
    - Sets `ctx` to `{ root, ownerDir, namespace: ownerNamespace, owner: targetOwner, specs, models, nee…`.
    - Awaits `backend.emitOwner(ctx)` (as `emitted`).
    - **For each `file` in `emitted.files`:**
      - Sets `dest` to `safeEmittedPath(ownerDir, file.path, "owner directory")` when `file.ownerRoot`, otherwise `safeEmit…`.
      - **If** `file.ownerRoot`:
        - Calls `ownerRootWritten.add(dest)`.
        - Calls `path.dirname(dest)` (as `parentDir`).
        - If `path.basename(parentDir)` is "gen", calls `ownerRootGenDirs.add(parentDir)`.
      - **Otherwise:**
        - Calls `genWritten.add(dest)`.
      - Sets `was` to `undefined`.
      - Tries to updates `was = fs.readFileSync(dest, "utf8")`; if that fails, updates `was = undefined`.
      - **If** `was` is not `file.content`:
        - Calls `writeWhole(dest, file.content)`.
        - Appends `dest` to `wrote`.
  - If `emittedAny` is missing or false, skips to the next iteration.
  - If `fs.existsSync(to)`, calls `sweepTree(to, genWritten, wrote)`.
  - **For each `genSubdir` in `ownerRootGenDirs`:**
    - If `fs.existsSync(genSubdir)`, calls `sweepTree(genSubdir, ownerRootWritten, wrote)`.
- Returns `wrote`.

*Source: [units.ts:485–566](../../../../packages/vibestack/src/units.ts#L485-L566)*

### `keepLast(output, name)`

The modules a spec's last generation wrote to gen/, kept by the generation running now, which could not generate them again: the spec is not valid. An application running from gen/ keeps its last good module while the spec is edited, and no stage reads it, since a check stops at the model.

*Takes `output` (`string`) and `name` (`string`).*

- Calls `path.join(output, "gen")` (as `dir`).
- Calls `generations.get(output)` (as `written`).
- **If** `written` and `fs.existsSync(dir)`:
  - **For each `f` in `fs.readdirSync(dir)`:**
    - If `f` starts with ``${name}.``, calls `written.add(path.join(dir, f))`.

*Source: [units.ts:573–577](../../../../packages/vibestack/src/units.ts#L573-L577)*

### `signatureOf(output, name)`

What a module that imports this one reads of it when Quint typechecks the two: each top-level declaration without the body of a definition or an assumption, with the type and the effect Quint inferred for it, the variables each scheme quantifies renamed in the order they appear, and no ids, which shift with any edit above them. Undefined when Quint's output lacks the effects, or when the module declares a `const`, which an instance overrides with its own value.

*Takes `output` and `name` (`string`); returns `string | undefined`.*

Finds the matching item in `output?.modules` ((m: any) => m?.name === name) (as `module`), returns `undefined` if `!Array.isArray(module?.declarations)` or `output.types` is missing or false or `output.effects` is missing or false or `module.declarations.some((d: any) => d?.kind === "const")`, sets `canonical` to `(value: unknown, bound: string[] = []) => { const renamed = new Map<string, string>…`, and returns the result of `sha(...module.declarations.map((d: any) => { const type = output.types[d.id]; const eff…`.

*Source: [units.ts:585–611](../../../../packages/vibestack/src/units.ts#L585-L611)*

### `projectionOf(output, name)`

What is remembered of Quint's typecheck of the module `name` (`typecheckAll`): the module, the type of each of its nodes, and its `signatureOf`. A type keeps no ids, and Quint's fresh type variables (`_t<n>`) are numbered again in the order they appear: both count what Quint read before, the bodies of the modules imported too, while a typecheck is remembered under only their signatures, so it must be what any typecheck under them gives. Undefined when the output has errors or no such module.

*Takes `output` and `name` (`string`); returns `Typed | undefined`.*

- Returns `undefined` if `!Array.isArray(output?.modules)` or `output.types` is missing or false or `output.types` is not an object or `output.errors?.length`.
- Finds the matching item in `output.modules` ((m: any) => m?.name === name) (as `module`).
- Returns `undefined` if `!Array.isArray(module?.declarations)`.
- Sets `ids` to `new Set<number>()`.
- Sets `nodes` to `[module]`.
- **For nodes.length:**
  - Calls `nodes.pop()` (as `node`).
  - If `node` is missing or false or `node` is not an object, skips to the next iteration.
  - If `"id" in node` and `node.id` is a number and `Object.hasOwn(output.types, node.id)`, calls `ids.add(node.id)`.
  - Appends `...Object.values(node)` to `nodes`.
- Sets `fresh` to `new Map<string, string>()`.
- Sets `renamed` to `(variable: string) => /^_t\d+$/.test(variable) ? fresh.get(variable) ?? fresh.set(v…`.
- Sets `canonical` to `(value: unknown): unknown => { if (Array.isArray(value)) return value.map(canonical…`.
- Calls `Object.fromEntries([...ids].sort((a, b) => a - b).map((id) => [id, canonical(output.typ…` (as `types`).
- Returns `{ ir: { modules: [module], types }, signature: signatureOf(output, name) }`.

*Source: [units.ts:623–647](../../../../packages/vibestack/src/units.ts#L623-L647)*

### `encodeIrBigInts(value)`

*Takes `value`.*

- Returns `{ "#vb_bigint": value.toString() }` if `value` is a bigint.
- If `Array.isArray(value)`, returns the result of `value.map(encodeIrBigInts)`.
- Returns `value` if `value` is missing or false or `value` is not an object.
- Sets `out` to `{}`.
- **For each `[k, v]` in `Object.entries(value)`:**
  - Updates `out[k] = encodeIrBigInts(v)`.
- Returns `out`.

*Source: [units.ts:649–656](../../../../packages/vibestack/src/units.ts#L649-L656)*

### `decodeIrBigInts(value)`

*Takes `value`.*

- If `Array.isArray(value)`, returns the result of `value.map(decodeIrBigInts)`.
- Returns `value` if `value` is missing or false or `value` is not an object.
- Sets `rec` to `value`.
- Calls `Object.keys(rec)` (as `keys`).
- If `keys.length` is `1` and `keys[0]` is "#vb_bigint" and `typeof rec["#vb_bigint"]` is "string", returns the result of `BigInt(rec["#vb_bigint"])`.
- Sets `out` to `{}`.
- **For each `[k, v]` in `Object.entries(rec)`:**
  - Updates `out[k] = decodeIrBigInts(v)`.
- Returns `out`.

*Source: [units.ts:658–669](../../../../packages/vibestack/src/units.ts#L658-L669)*

### `typecheckAll(memory, specs, output?, staged?)`

Quint's typed IR of every spec, typechecked without blocking, or remembered: it depends only on the Quint of the spec and on the signature of each module it imports (`signatureOf`), or that module's Quint when it has none (action.ts). A spec is typechecked once the modules it imports are, when `specs` has each after them as `readSpecs` does, so an edit inside a body that leaves a module's signature alone typechecks that module only; what is simulated and proved is still keyed by the Quint itself (`projectionOf` keeps what is remembered to what that key decides). Each promise rejects with the errors of its spec. This begins a generation of gen/ (`mirrorGen` ends it); gen/<name>.qnt is written for every spec, since the simulation harness imports it.

*Takes `memory` (`Memory`), `specs` (`Spec[]`), optional `output` (`string`), and optional `staged` (`Map<string, string>`); returns `Map<string, Promise<any>>`.*

- **If** `staged` is missing or false:
  - Saves `output` in `generations`.
  - Calls `fs.rmSync(path.join(output, SIMULATIONS), { recursive: true, force: true })`.
- Calls `genDir(output, staged)` — gen/ holds TypeScript that Node loads as ES modules, whatever the project's package.json says: a project whose package.json says `"type": "commonjs"` would otherwise fail to load every generated module. Beside its modules is its own copy of machine.ts (`MACHINE`), which its adapters import, and its code too, from its own gen/ alone: what a package publishes then carries the runtime its proofs and senders belong to, and imports no package for it. (as `dir`).
- **For each `spec` in `specs`:**
  - Calls `put(output, path.join(dir, `${spec.name}.qnt`), spec.qnt, staged)`.
- Sets `checked` to `new Map<string, Promise<Typed>>()`.
- **For each `spec` in `specs`:**
  - Sets `own` to ``${spec.name}.qnt``.
  - Calls `modules(spec, specs)` (as `inputs`).
  - Calls `Object.keys(inputs).filter((f) => f !== own).map((f) => [f, checked.get(f.slice(0, -".q…` (as `below`).
  - Calls `(async (): Promise<Typed> => { for (const [file, imported] of below) { const signature …` (as `typed`).
  - Calls `typed.catch(() => {})`.
  - Saves `spec.name` in `checked`.
- Returns `new Map([...checked].map(([name, typed]) => { const ir = typed.then((t) => t.ir); ir.catc…`.

*Source: [units.ts:683–729](../../../../packages/vibestack/src/units.ts#L683-L729)*

### `proofFileOf(m)`

*Takes `m` (`Model`); returns `string`.*

Returns the result of `m.source.replace(/\.md$/, ".proof.dfy")`.

*Source: [units.ts:731](../../../../packages/vibestack/src/units.ts#L731)*

### `definesAnything(m)`

*Takes `m` (`Model`); returns `boolean`.*

Returns `m.exports.types.length > 0 || m.exports.values.length > 0`.

*Source: [units.ts:732](../../../../packages/vibestack/src/units.ts#L732)*

### `proofUnits(root, models, srcFiles?)`

LemmaScript verifies one file at a time and does not carry definitions across imports, so every unit is proved as a bundle: what it imports, then itself. An imported module comes with its names prefixed by the module's name and without its own obligations, which are proved once, in its own unit; that keeps the cost of a proof proportional to the module, not to everything beneath it. What an imported module's own unit proved (each clause of its `_ensures` lemmas) is offered to the unit's proof file as a lemma; nothing else of it is. A unit may have a proof file: spec/<name>.proof.dfy for a spec, src/<path>.proof.dfy for src/<path>.ts. A spec that defines no type or value of its own, prose only or imports only, has no unit: it gives LemmaScript and Dafny nothing to check.

*Takes `root` (`string`), `models` (`Model[]`), and optional `srcFiles` (`SrcFile[]`); returns `Unit[]`.*

- Sets `byName` to `new Map(models.map((m) => [m.name, m]))`.
- Sets `withoutImports` to `(text: string, file: TS.SourceFile) => { const ts = tsApi(); const imports = file.s…`.
- Sets `withoutObligations` to `(text: string) => text.replace(/^\s*\/\/@ ensures .*\n/gm, "")`.
- Sets `docRegexCache` to `new Map<string, RegExp>()`.
- Sets `withoutDocsOf` to `(text: string, source: string) => { let re = docRegexCache.get(source); if (!re) do…`.
- Sets `renderings` to `new Map<string, string>()`.
- Sets `rendered` to `(name: string, prefix: string) => { const key = `${name}:${prefix}`; const known = …`.
- Sets `doclessRenderings` to `new Map<string, string>()`.
- Sets `renderedWithoutDocs` to `(name: string, prefix: string) => { const key = `${name}:${prefix}`; let known = do…`.
- Sets `depRenderings` to `new Map<string, string>()`.
- Sets `depDoclessRenderings` to `new Map<string, string>()`.
- Sets `asDependency` to `(name: string) => { let known = depRenderings.get(name); if (known === undefined) {…`.
- Sets `asDependencyWithoutDocs` to `(name: string) => { let known = depDoclessRenderings.get(name); if (known === undef…`.
- Sets `needsCache` to `new Map<string, string[]>()`.
- Sets `needs` to `(m: Model): string[] => { const cached = needsCache.get(m.name); if (cached) return…`.
- Sets `proving` to `(m: Model) => [...m.laws.map((l) => l.name), ...(m.stateType ? [...m.transitions.ma…`.
- Sets `imported` to `(beside: [string, string][]): Unit["imports"] => ({ get text() { return beside.map(…`.
- Sets `prefixed` to `(names: string[]) => names.map((n): [string, string] => [n, `${n}_`])`.
- Sets `assumptions` to `(m: Model | undefined) => ({ externs: m?.opaques.map((o) => o.name) ?? [], assumed:…`.
- Calls `models.filter(definesAnything).map((m) => { const deps = needs(m); const depModels = de…` (as `units`).
- **For each `{ file, code, python }` in `srcFiles`:**
  - If `python` is missing or false, skips to the next iteration.
  - Appends `{ unit: file.replaceAll("/", "-"), backend: "direct-dafny",…` to `units`.
- Finds the matching item in `srcFiles` ((u) => !u.ts && !u.python) (as `other`).
- Throws `Error` if `other`.
- Sets `modelsByPackage` to `new Map<string, Map<string, string>>()`.
- Sets `genLookupFor` to `(dir: string) => { let lookup = modelsByPackage.get(dir); if (!lookup) { lookup = n…`.
- **For each `{ file: f, code }` in `srcFiles.filter((u) => u.ts)`:**
  - Calls `[...code.matchAll(/\/\/@\s*([\w-]*)/g)].map((m) => m[1])` (as `used`).
  - Finds the matching item in `used` ((k) => !ANNOTATIONS.includes(k)) (as `refused`).
  - Throws `Error` if `refused` is present.
  - Calls `path.join(root, f)` (as `absFile`).
  - Calls `sha("verified-src-v1", f, code)` (as `cacheKey`).
  - Calls `lasting(`verified-src-v1 ${absFile}`, [absFile], cacheKey)` (as `{ value: cachedParsed, keep }`).
  - Sets `parsedSrc` to `undefined`.
  - **If** `cachedParsed` is present:
    - **Tries the following:**
      - Calls `JSON.parse(cachedParsed)` (as `obj`).
      - If `obj` and `obj` is an object and `"kept" in obj` and `obj.kept` is a string and `"from" in obj` and `Array.isArray(obj.from)` and `obj.from.eve…`, updates `parsedSrc = { kept: obj.kept, from: obj.from }`.
      **On failure:** handles it with ``.
  - **If** `parsedSrc` is missing or false:
    - Calls `checkVerifiedSource(f, code)` — Refuse in hand-written verified code what the proof would read one way and Node another: a renamed, default or namespace import, an export other than of a function, constant, type or interface declared in the file, any other top-level statement (LemmaScript does not model one, though Node runs it), and a `//@` that is not in a `//` comment (one in a block comment or a string is not an annotation, though it looks like one), and the names `Std` and `ProofLib`, which the proof gives to Dafny's libraries. And NUL, which no source needs. (as `sf`).
    - Updates `parsedSrc = withoutImports(code, sf)`.
    - Calls `keep(JSON.stringify(parsedSrc))`.
  - Sets `{ kept, from }` to `parsedSrc`.
  - Calls `genLookupFor(codeDirOf(f, root))` (as `ownGen`).
  - Calls `from.map((spec) => { // The gen/ of the file's own package: the root's, or the one an o…` (as `deps`).
  - Throws `Error` if `new Set(deps).size` exceeds `1`.
  - Sets `d` to `deps[0]`.
  - Sets `depModel` to `byName.get(d)!` when `d`, otherwise `undefined`.
  - Sets `depNeeds` to `needs(depModel)` when `depModel`, otherwise `[]`.
  - Calls `imported(d ? [...prefixed(depNeeds), [d, ""]] : [])` (as `imp`).
  - Appends `{ requires: used.filter((k) => k === "requires").length, un…` to `units`.
- Sets `seenUnits` to `new Set<string>()`.
- **For each `u` in `units`:**
  - Throws `Error` if `seenUnits` already contains `u.unit`.
  - Calls `seenUnits.add(u.unit)`.
- Returns `units`.

*Source: [units.ts:750–951](../../../../packages/vibestack/src/units.ts#L750-L951)*

### `checkVerifiedSource(file, code)`

Refuse in hand-written verified code what the proof would read one way and Node another: a renamed, default or namespace import, an export other than of a function, constant, type or interface declared in the file, any other top-level statement (LemmaScript does not model one, though Node runs it), and a `//@` that is not in a `//` comment (one in a block comment or a string is not an annotation, though it looks like one), and the names `Std` and `ProofLib`, which the proof gives to Dafny's libraries. And NUL, which no source needs.

*Takes `file` (`string`) and `code` (`string`); returns `TS.SourceFile`.*

- Calls `tsApi()` (as `ts`).
- Calls `parsedSourceFile(file, code)` (as `sf`).
- Sets `refuse` to `(at: number, why: string): never => { throw new Error(`${file}:${sf.getLineAndChara…`.
- Calls `plainText(file, code)`.
- **For each `s` in `sf.statements`:**
  - Finds the matching item in `(ts.canHaveModifiers(s) ? ts.getModifiers(s) ?? [] : [])` ((m) => m.kind !== ts.SyntaxKind.ExportKeyword) (as `modifier`).
  - If `modifier`, calls `refuse(modifier.getStart(), `\`${modifier.getText()}\` is not allowed in verified code`)`.
  - Sets `clause` to `s.importClause` when `ts.isImportDeclaration(s)`, otherwise `undefined`.
  - Sets `bindings` to `clause?.namedBindings`.
  - If `clause?.name` or `bindings` and `ts.isNamespaceImport(bindings)`, calls `refuse(s.getStart(), "verified code may import only by name (`import { a, type B } from…`.
  - Sets `renamed` to `bindings && ts.isNamedImports(bindings) && bindings.elements.find((e) => e.property…`.
  - If `renamed`, calls `refuse(renamed.getStart(), `\`${renamed.getText()}\`: verified code may not rename what…`.
  - Sets `allowed` to `ts.isImportDeclaration(s) || ts.isInterfaceDeclaration(s) || ts.isTypeAliasDeclarat…`.
  - If `allowed` is missing or false, calls `refuse(s.getStart(), "verified code may hold only imports, functions with a body, inter…`.
- Sets `lineComments` to `[]`.
- Sets `seenLead` to `new Set<number>()`.
- Sets `seenTrail` to `new Set<number>()`.
- Sets `recordComments` to `(pos: number, leading: boolean) => { const seen = leading ? seenLead : seenTrail; i…`.
- Sets `visit` to `(n: TS.Node) => { if (n.kind >= ts.SyntaxKind.FirstJSDocNode && n.kind <= ts.Syntax…`.
- Calls `visit(sf)`.
- Calls `recordComments(sf.endOfFileToken.pos, true)`.
- Sets `fallbackCollected` to `false`.
- Sets `collectFallback` to `() => { if (fallbackCollected) return; fallbackCollected = true; const walkTokens =…`.
- **For each `m` in `code.matchAll(/\/\/@/g)`:**
  - Sets `inside` to `() => lineComments.some(([from, to]) => from <= m.index && m.index < to)`.
  - **If** `!inside()`:
    - Calls `collectFallback()`.
    - If `!inside()`, calls `refuse(m.index, "`//@` here is not in a `//` comment (it is in a block comment or a str…`.
- Returns `sf`.

*Source: [units.ts:960–1028](../../../../packages/vibestack/src/units.ts#L960-L1028)*

### `proofFiles(root)`

Every proof file of the project.

*Takes `root` (`string`); returns `string[]`.*

Calls `loadConfig(root)` (as `{ spec: specConfig }`), then returns the result of `[specConfig.dir, ...codeDirs(root).map((dir) => `${dir}src`)] .flatMap((dir) => filesUn…`.

*Source: [units.ts:1031–1036](../../../../packages/vibestack/src/units.ts#L1031-L1036)*

### `strayProofFiles(root, units, models, scope?)`

Proof files that belong to no unit: a typo, a source file that is no longer proved, or the proof file of a spec that defines nothing, which is `emptySpec`.

*Takes `root` (`string`), `units` (`Unit[]`), `models` (`Model[]`), and optional `scope` (`"project" | "shard"`); returns `{ file: string; emptySpec: string | undefined; }[]`.*

- Sets `unitProofFiles` to `new Set(units.map((u) => u.proofFile))`.
- Sets `modelSourceByProof` to `new Map<string, string>()`.
- **For each `m` in `models`:**
  - Calls `proofFileOf(m)` (as `pf`).
  - If `modelSourceByProof` does not contain `pf`, saves `pf` in `modelSourceByProof`.
- Returns the result of `proofFiles(root) .filter((f) => !unitProofFiles.has(f) && (scope === "project" || model…`.

*Source: [units.ts:1042–1052](../../../../packages/vibestack/src/units.ts#L1042-L1052)*
