# units.ts

*Source: [packages/vibestack/src/units.ts](../../../../packages/vibestack/src/units.ts) · TypeScript · rev `eb7865b16b40`*

## Types & Contracts

- **`PackageFaceInfo`** *(interface)* — `pkg: ReturnType<typeof manifest>`, `ns: string`, `hasReact: boolean` · [units.ts:265](../../../../packages/vibestack/src/units.ts#L265)
- **`Typed`** *(interface)* — A spec as Quint typechecked it: its own module and the types of its expressions, and its `signatureOf` when known. (`ir: { modules: unknown[]; types: Record<string, unknown> }`, `signature?: string`) · [units.ts:614](../../../../packages/vibestack/src/units.ts#L614)

## Behavior

### `put(root, file, text, staged?)`

*Takes `root` (`string`), `file` (`string`), `text` (`string`), and optional `staged` (`Map<string, string>`); returns `boolean`.*

- When the staged exists:
  - Saves the file in the staged.
  - Returns false.
- Calls `generations.get(root)?.add(file)`.
- Sets the was to nothing (`undefined`).
- Tries to updates the was to `fs.readFileSync(file, "utf8")`; if that fails, updates the was to nothing (`undefined`).
- Returns false if the was is the text.
- Calls `writeWhole(file, text)`.
- Returns true.

*Source: [units.ts:36–47](../../../../packages/vibestack/src/units.ts#L36-L47)*

### `machineText`

Calls `fs.readFileSync(path.join(import.meta.dirname, "machine.ts"), "utf8")`.

*Source: [units.ts:51](../../../../packages/vibestack/src/units.ts#L51)*

### `genDir(root, staged?)`

gen/ holds TypeScript that Node loads as ES modules, whatever the project's package.json says: a project whose package.json says `"type": "commonjs"` would otherwise fail to load every generated module. Beside its modules is its own copy of machine.ts (`MACHINE`), which its adapters import, and its code too, from its own gen/ alone: what a package publishes then carries the runtime its proofs and senders belong to, and imports no package for it.

*Takes `root` (`string`) and optional `staged` (`Map<string, string>`); returns `string`.*

- Calls `path.join(root, "gen")`.
- If the staged is missing, calls `fs.mkdirSync(dir, { recursive: true })`.
- Calls `put(root, path.join(dir, "package.json"), `${JSON.stringify({ type: "module" })}\n`, st…`.
- Calls `put(root, path.join(dir, MACHINE), machineText, staged)`.
- Returns the directory.

*Source: [units.ts:59–65](../../../../packages/vibestack/src/units.ts#L59-L65)*

### `isTsFamilyOwner(ownerCfg)`

*Takes `ownerCfg` (`ResolvedOwnerConfig`); returns `boolean`.*

Delegates to `ownerCfg.targets.some((lang) => lang === "vibelang" || lang === "ts" || lang === "specs…`.

*Source: [units.ts:67–69](../../../../packages/vibestack/src/units.ts#L67-L69)*

### `isPureTsFamilyOwner(ownerCfg)`

*Takes `ownerCfg` (`ResolvedOwnerConfig`); returns `boolean`.*

Delegates to `ownerCfg.targets.every((lang) => lang === "vibelang" || lang === "ts" || lang === "spec…`.

*Source: [units.ts:71–73](../../../../packages/vibestack/src/units.ts#L71-L73)*

### `isRootTsArtifact(genRoot, file)`

*Takes `genRoot` (`string`) and `file` (`string`); returns `boolean`.*

Returns false if `path.dirname(file)` is not the gen root, calls `path.basename(file)`, and returns whether the base is "package.json" or the base ends with ".ts" or the base ends with ".vibe".

*Source: [units.ts:75–79](../../../../packages/vibestack/src/units.ts#L75-L79)*

### `writeOracleBundle(root, staged, oracleRoot?)`

*Takes `root` (`string`), `staged` (`ReadonlyMap<string, string>`), and optional `oracleRoot` (`string`); returns `boolean`.*

- Calls `path.join(root, "gen")`.
- Sets the model files to whether `new Map<string, string>()`.
- For each `[file, text]` in `staged`:
  - When `path.dirname(file)` is the gen root:
    - Calls `path.basename(file)`.
    - If `!(base === MACHINE || base === "_conformance.ts")`, if `/^[A-Za-z0-9_]+\.ts$/.test(base)`, saves the base in the model files.
- Returns false if the model files' size is missing.
- Calls `path.join(cacheDirectory(oracleRoot), "oracle")`.
- Calls `fs.mkdirSync(oracleDir, { recursive: true })`.
- Sets the desired to whether `new Map<string, string>([ ["package.json", staged.get(path.join(genRoot, "package.j…`.
- Sets the oracle changed to false.
- For each `[name, text]` in `desired`:
  - Calls `path.join(oracleDir, name)`.
  - Sets the was to nothing (`undefined`).
  - Tries to updates the was to `fs.readFileSync(target, "utf8")`; if that fails, updates the was to nothing (`undefined`).
  - When the was is not the text:
    - Calls `writeWhole(target, text)`.
    - Updates the oracle changed to true.
- Walks through each entry in `fs.readdirSync(oracleDir)`:
  - When the desired does not contain the entry:
    - Calls `fs.rmSync(path.join(oracleDir, entry), { recursive: true, force: true })`.
    - Updates the oracle changed to true.
- Returns the oracle changed.

*Source: [units.ts:81–115](../../../../packages/vibestack/src/units.ts#L81-L115)*

### `projectNeedsOracle(oracleRoot)`

Write what a generation staged, only the files whose text changed, and return them. gen/traces, the simulations' scratch (simulate.ts), is cleared only when a file changed: then a model may have, and what was simulated of it is stale.

*Takes `oracleRoot` (`string`); returns `boolean`.*

Calls `loadConfig(oracleRoot)`, returns true if `!isPureTsFamilyOwner(cfg.rootOwner)`, and delegates to `Object.values(cfg.spec.ownerConfigs).some((ownerCfg) => !isPureTsFamilyOwner(ownerCfg))`.

*Source: [units.ts:121–125](../../../../packages/vibestack/src/units.ts#L121-L125)*

### `publishGen(root, staged, clearTraces?, oracleRoot?)`

*Takes `root` (`string`), `staged` (`ReadonlyMap<string, string>`), optional `clearTraces` (`boolean`), and optional `oracleRoot` (`string`); returns `string[]`.*

- Sets the changed to whether `new Map<string, string | undefined>()`.
- Calls `path.join(root, "gen")`.
- Calls `fs.existsSync(dir)`.
- Sets the skip root ts to whether the root is the oracle root and `!isTsFamilyOwner(ownerConfigFor(oracleRoot, ""))`.
- Sets the needs oracle to whether the skip root ts exists or `projectNeedsOracle(oracleRoot)`.
- Sets the disk keys to whether `new Set<string>()`.
- Sets the undo to nothing (`undefined`).
- Tries the following:
  - For each `[file, text]` in `staged`:
    - When `!(skipRootTs && isRootTsArtifact(dir, file))`:
      - Adds the file to the disk keys.
      - Sets the previous to nothing (`undefined`).
      - Tries to updates the previous to `fs.readFileSync(file, "utf8")`; if that fails, throws `error` if `(error as NodeJS.ErrnoException).code` is not "ENOENT".
      - When the previous is not the text:
        - Sets the saved to nothing (`undefined`).
        - When the previous is present:
          - Updates `undo ??= fs.mkdtempSync(path.join(dir, ".undo-"))`.
          - Updates the saved to `path.join(undo, path.basename(file))`.
          - Tries to call `fs.linkSync(file, saved)`; if that fails, calls `fs.renameSync(file, saved)`.
        - Saves the file in the changed.
        - Calls `writeWhole(file, text)`.
  - Sets the oracle changed to false.
  - When the needs oracle exists:
    - Updates the oracle changed to `writeOracleBundle(root, staged, oracleRoot)`.
  - Otherwise:
    - Calls `path.join(cacheDirectory(oracleRoot), "oracle")`.
    - When `fs.existsSync(staleOracleDir)`:
      - Calls `fs.rmSync(staleOracleDir, { recursive: true, force: true })`.
      - Updates the oracle changed to true.
  - If the clear traces exists and `changed.size` or the oracle changed exists, calls `fs.rmSync(path.join(root, SIMULATIONS), { recursive: true, force: true })`.
  If `error (error)` occurs:
    - For each `[file, previous]` in `changed`:
      - When the previous exists:
        - Calls `fs.renameSync(previous, file)`.
      - Otherwise:
        - Calls `fs.rmSync(file, { force: true })`.
    - If the existed is missing, calls `fs.rmSync(dir, { recursive: true, force: true })`.
    - If the undo exists, calls `fs.rmSync(undo, { recursive: true, force: true })`.
    - Throws `error`.
- If the undo exists, calls `fs.rmSync(undo, { recursive: true, force: true })`.
- Saves the root in the generations.
- Saves the root in the staged copies.
- Returns `[...changed.keys()]`.

*Source: [units.ts:127–177](../../../../packages/vibestack/src/units.ts#L127-L177)*

### `typeErrors(spec, ir, out, specs)`

Quint's errors, at their places in the Markdown: tangling keeps line numbers.

*Takes `spec` (`Spec`), `ir`, `out` (`string`), and `specs` (`Spec[]`); returns `Error`.*

Calls `(ir?.errors ?? []).map((e: any) => { const at = e.locs?.[0]; const owner = specs.find((…`, then returns whether `new Error(errors.join("\n") || out)`.

*Source: [units.ts:180–188](../../../../packages/vibestack/src/units.ts#L180-L188)*

### `generated(root, spec, ir, models, staged?, rootOwner?)`

The model of a spec, from Quint's typed IR: gen/<name>.ts and its simulation harness. `models` receives it.

*Takes `root` (`string`), `spec` (`Spec`), `ir`, `models` (`Map<string, Model>`), optional `staged` (`Map<string, string>`), and optional `rootOwner` (`ResolvedOwnerConfig`); returns `Model`.*

- Calls `genDir(root, staged)` (gen/ holds TypeScript that Node loads as ES modules, whatever the project's package.json says: a project whose package.json says `"type": "commonjs"` would otherwise fail to load every generated module. Beside its modules is its own copy of machine.ts (`MACHINE`), which its adapters import, and its code too, from its own gen/ alone: what a package publishes then carries the runtime its proofs and senders belong to, and imports no package for it.).
- Sets the top to `new Set<string>((ir.modules?.find((m: any) => m.name === spec.name)?.declarations ?…`.
- Sets the assigned to `new Set(spec.rules.flatMap(defines))`.
- Finds the entry in `[...top]` where the assigned does not contain the name and `!spec.builtins.includes(na…`.
- When the untracked exists:
  - Finds the entry in the spec's rules where `r.locals.includes(untracked)`.
  - Throws an error.
- When `isKind(spec)`:
  - Finds the entry in `(ir.modules?.find((m: any) => m.name === spec.name)?.declarations ?? [])` `(d: any) => d.kind === "def" && d.name === "initial"`.
  - Throws an error if the state exists.
  - Calls `kindModel(spec.name, spec.file, spec.imports, kindOf(spec, ir))`.
  - Saves the spec's name in the models.
  - Returns the kind.
- Sets the origins to whether `new Map<string, Origin>()`.
- Walks through each r in the spec's rules:
  - Walks through each d in its defs:
    - Saves the d in the origins.
- Calls `generate(ir, spec.name, spec.file, (d) => origins.get(d), models)`.
- Sets the write to `(name: string, text: string) => put(root, path.join(dir, name), text, staged)`.
- Calls `write(`${spec.name}.run.qnt`, model.harness)`.
- If `model.guardHarness`, calls `write(`${spec.name}.guard.run.qnt`, model.guardHarness)`.
- If `model.witness`, calls `write(witnessFile(spec.name), model.witness.harness)`.
- If `model.refusal`, calls `write(refusalFile(spec.name), model.refusal.harness)`.
- When the spec's instances length is missing:
  - Calls `write(`${spec.name}.ts`, model.ts)`.
  - Calls `writeFaces(root, root, dir, spec, model.ts, rootOwner, staged)` (Into `to`, the gen/ of the package in `dir`, what gen/<name>.ts (`text`) is for its shell: honors `ownerCfg` (Option B: `specs-only` -> no faces; `vibelang` -> `.effect.vibe` + optional `.react.ts`; `ts`+`effect` -> `.effect.ts` + optional `.react.ts`; `ts`+`plain` -> `.store.ts` + optional `.react.ts`).).
- If `model.opaques.length`, calls `write(`${spec.name}.sim.qnt`, simulated(spec.qnt, model.opaques))`.
- Calls `writeConformance(model, write)`.
- Saves the spec's name in the models.
- Returns the model.

*Source: [units.ts:191–225](../../../../packages/vibestack/src/units.ts#L191-L225)*

### `instantiated(root, spec, model, held, staged?, rootOwner?)`

The module of a spec whose instances were checked (kinds.ts): gen/<name>.ts with each instance as a constant after the spec's own definitions, its faces, and gen/<name>.reflect.qnt, the Quint that was checked.

*Takes `root` (`string`), `spec` (`Spec`), `model` (`Model`), `held` (`Held`), optional `staged` (`Map<string, string>`), and optional `rootOwner` (`ResolvedOwnerConfig`); returns `Model`.*

- Calls `genDir(root, staged)` (gen/ holds TypeScript that Node loads as ES modules, whatever the project's package.json says: a project whose package.json says `"type": "commonjs"` would otherwise fail to load every generated module. Beside its modules is its own copy of machine.ts (`MACHINE`), which its adapters import, and its code too, from its own gen/ alone: what a package publishes then carries the runtime its proofs and senders belong to, and imports no package for it.).
- Updates `model.ts = [model.ts.trimEnd(), ...held.ts, ""].join("\n")`.
- Sets the render to the model's render.
- Updates `model.render = (prefix, docs) => (prefix ? render(prefix, docs) : [render(…`.
- Sets the next model to the model.
- When `model.ir`:
  - Calls `held.evaluated.map((entry) => { const origin = spec.rules.find((r) => r.defs.includes(e…`.
  - Updates the next model to `{ ...model, ir: { ...model.ir, evaluatedInstances } }`.
- Calls `put(root, path.join(dir, `${spec.name}.ts`), nextModel.ts, staged)`.
- Calls `put(root, path.join(dir, reflectFile(spec.name)), held.reflect, staged)`.
- Calls `everyKindsTs(spec.name, spec.file, held)`.
- If the kinds file exists, calls `put(root, path.join(dir, `${spec.name}.kinds.ts`), kindsFile, staged)`.
- Calls `writeFaces(root, root, dir, spec, nextModel.ts, rootOwner, staged)` (Into `to`, the gen/ of the package in `dir`, what gen/<name>.ts (`text`) is for its shell: honors `ownerCfg` (Option B: `specs-only` -> no faces; `vibelang` -> `.effect.vibe` + optional `.react.ts`; `ts`+`effect` -> `.effect.ts` + optional `.react.ts`; `ts`+`plain` -> `.store.ts` + optional `.react.ts`).).
- Returns the next model.

*Source: [units.ts:231–257](../../../../packages/vibestack/src/units.ts#L231-L257)*

### `unstaged(root, name, staged)`

Takes back what a generation staged for a spec that turned out not to be valid, so that its last modules stay.

*Takes `root` (`string`), `name` (`string`), and `staged` (`Map<string, string>`).*

Calls `path.join(root, "gen")`, then evicts any entries from the staged where `path.dirname(file)` is the directory and `path.basename(file).startsWith(`${name}.`)`.

*Source: [units.ts:260–263](../../../../packages/vibestack/src/units.ts#L260-L263)*

### `packageFaceInfo(dir)`

*Takes `dir` (`string`); returns `PackageFaceInfo`.*

- Calls `path.join(dir, "package.json")`.
- Calls `fs.statSync(pkgPath, { bigint: true, throwIfNoEntry: false })`.
- Sets the at to ``${stat.dev}:${stat.ino}:${stat.size}:${stat.mtimeNs}:${stat.ctimeNs}`` when the stat exists, otherwise "".
- Looks up the directory in the face info cache.
- Returns the cached's info if the cached exists and the cached's stamp is the at.
- Calls `manifest(dir)`.
- Calls `["dependencies", "devDependencies", "peerDependencies"].some((kind) => pkg[kind]?.react)`.
- Sets the info to `{ pkg, ns: namespace(dir, pkg.name), hasReact }`.
- If the face info cache does not contain the directory and the face info cache's size is at least 64, calls `faceInfoCache.clear()`.
- Saves the directory in the face info cache.
- Returns the info.

*Source: [units.ts:267–279](../../../../packages/vibestack/src/units.ts#L267-L279)*

### `writeFaces(root, dir, to, spec, text, ownerCfg, staged?, info?)`

Into `to`, the gen/ of the package in `dir`, what gen/<name>.ts (`text`) is for its shell: honors `ownerCfg` (Option B: `specs-only` -> no faces; `vibelang` -> `.effect.vibe` + optional `.react.ts`; `ts`+`effect` -> `.effect.ts` + optional `.react.ts`; `ts`+`plain` -> `.store.ts` + optional `.react.ts`).

*Takes `root` (`string`), `dir` (`string`), `to` (`string`), `spec` (`Spec`), `text` (`string`), `ownerCfg` (`ResolvedOwnerConfig`), optional `staged` (`Map<string, string>`), and optional `info` (`PackageFaceInfo`); returns `string[]`.*

- Returns an empty list if the owner config's language is neither "vibelang" nor "ts".
- Sets the faces to whether `new Map<string, string>()`.
- When the owner config's language is "vibelang":
  - If `ownerCfg.faces.effect`, updates `Stores `path.join(to, `${spec.name}.effect.vibe`)` → `effectAdapterVibe(spec.name, spec.file, text, i…` in `faces``.
- Otherwise:
  - If `ownerCfg.faces.effect`, updates `Stores `path.join(to, `${spec.name}.effect.ts`)` → `effectAdapterTs(spec.name, spec.file, text, inf…` in `faces``.
  - If `ownerCfg.faces.store`, updates `Stores `path.join(to, `${spec.name}.store.ts`)` → `plainStoreTs(spec.name, spec.file, text)` in `faces``.
- Sets the emit react to whether the owner config's faces react is true or the owner config's faces react is "auto" and `info.hasReact`.
- When the emit react exists:
  - Calls `reactHook(spec.name, spec.file, text, ownerCfg.runtime, ownerCfg.lang)`.
  - If the hook exists, updates `Stores `path.join(to, `${spec.name}.react.ts`)` → `hook` in `faces``.
- Delegates to `[...faces].filter(([file, face]) => put(root, file, face, staged)).map(([file]) => file)`.

*Source: [units.ts:286–316](../../../../packages/vibestack/src/units.ts#L286-L316)*

### `namespace(dir, name)`

What tells the `Machine` services of one package from another's (gen/vibe.ts): the package's name, or else its path from the workspace or repository root, "." for that root, or its directory's name where there is neither. Never where a checkout happens to be, which would differ from one machine to the next in generated and built code.

*Takes `dir` (`string`) and `name`; returns `string`.*

- Returns the name if the name is a string and the name exists.
- Calls `fs.realpathSync(dir)`.
- For let up = real; ; up = path.dirname(up):
  - Returns path.relative(up, real).split(path.sep).join("/") || ". if `["pnpm-workspace.yaml", ".git"].some((f) => fs.existsSync(path.join(up, f)))`.
  - If the up is `path.dirname(up)`, delegates to `path.basename(real)`.

*Source: [units.ts:323–330](../../../../packages/vibestack/src/units.ts#L323-L330)*

### `safeEmittedPath(baseDir, relPosix, label?)`

Each owner's gen/, from the root's: the modules of its specs and of every spec they import, under the root's module names, with the types their drivers are written to, so that a package imports only from its own gen/. The Effect adapter and the React hook are written for the owner (`writeFaces`): that is the package the service runs in. A spec that is not valid keeps the modules its last generation wrote (`keepLast`). This ends a generation and returns the files it changed: what it did not write or keep, in the root's gen/ or an owner's, is removed, so that nothing stale survives a rename; but for gen/traces, where this check's simulations write what they run (simulate.ts), still running as this does, and which the next check begins by removing, and for gen/proof, which the proof stage keeps to the units it proves (pipeline.ts, `proofStage`), so that a check that proves nothing again writes nothing there.

*Takes `baseDir` (`string`), `relPosix` (`string`), and optional `label` (`string`); returns `string`.*

- Calls `relPosix.replaceAll("\\", "/").replace(/^(?:\.\/)+/, "")`.
- Calls `norm.split("/")`.
- Throws an error (`target backend emitted unsafe path "${relPosix}"`) if the norm is missing or the norm starts with "/" or `norm.includes("\0")` or `parts.some((p) => p === "" || p === "." || p === "..")` or the first item in the parts is ".git".
- Calls `path.resolve(baseDir, norm)`.
- Calls `path.resolve(baseDir)`.
- Throws an error (`target backend emitted path escaping ${label}: "${relPosix}"`) if the full is not the resolved base and the full does not start with `${resolvedBase}${path.sep}`.
- Returns the full.

*Source: [units.ts:342–354](../../../../packages/vibestack/src/units.ts#L342-L354)*

### `sweepTree(dir, written, wrote, preserveDirs?)`

*Takes `dir` (`string`), `written` (`ReadonlySet<string>`), `wrote` (`string[]`), and optional `preserveDirs` (`boolean`).*

- Returns if `!fs.existsSync(dir)`.
- Sets the keep ancestors to whether `new Set<string>()`.
- Walks through each w in the written:
  - Calls `path.dirname(w)`.
  - While the cur is not the directory and the cur starts with `${dir}${path.sep}`:
    - Adds the cur to the keep ancestors.
    - Updates the cur to `path.dirname(cur)`.
- Sets the walk to `(at: string) => { for (const entry of fs.readdirSync(at, { withFileTypes: true })) …`.
- Calls `walk(dir)`.
- If the preserve dirs is missing and `!fs.readdirSync(dir).length`, calls `fs.rmSync(dir, { recursive: true, force: true })`.

*Source: [units.ts:356–381](../../../../packages/vibestack/src/units.ts#L356-L381)*

### `mirrorGen(root, specs, scope?, inMemory?, _models?)`

*Takes `root` (`string`), `specs` (`Spec[]`), optional `scope` (`{ scratch: string; ownerDir: string }`), optional `inMemory` (`ReadonlyMap<string, string>`), and optional `_models` (`ReadonlyMap<string, Model>`); returns `string[]`.*

- Sets the output to `scope?.scratch ?? root`.
- Sets the cached text to `inMemory ?? stagedCopies.get(output)`.
- Sets the wrote to an empty list.
- Sets the written to whether `generations.get(output) ?? new Set<string>()`.
- Saves the output in the generations.
- Calls `written.add(path.join(output, SIMULATIONS))`.
- Calls `written.add(path.join(output, "gen", "proof"))`.
- Calls `path.join(output, "gen")`.
- Calls `loadConfig(root)`.
- Sets the root owner config to nothing (`undefined`) when the scope exists, otherwise the config's root owner.
- When the root owner config exists and `!isPureTsFamilyOwner(rootOwnerCfg)`:
  - When `fs.existsSync(from)`:
    - Calls `isTsFamilyOwner(rootOwnerCfg)`.
    - Walks through each entry in `fs.readdirSync(from, { withFileTypes: true })`:
      - When `entry.isFile()`:
        - Sets the is root managed to whether its name ends with ".qnt" or `(!keepTs && (entry.name.endsWith(".ts") || entry.nam…`.
        - When the is root managed exists:
          - Calls `path.join(from, entry.name)`.
          - When `!(written.has(full))`:
            - Calls `fs.rmSync(full, { force: true })`.
            - Appends the full to the wrote.
- Otherwise:
  - Calls `sweepTree(from, written, wrote)`.
- Sets the by name to `new Map(specs.map((s) => [s.name, s]))`.
- Calls `ownerConfigsFor(root, scope ? [scope.ownerDir] : codeDirs(root).filter(Boolean))`.
- Sets the roots by owner to whether `new Map<string, string[]>()`.
- For each `[dir, cfg]` in `owners`:
  - If `isPureTsFamilyOwner(cfg)`, saves the directory in the roots by owner.
- When `rootsByOwner.size`:
  - Walks through each spec in the specs:
    - Updates `Appends `spec.name` to `rootsByOwner.get(`${ownerFrom(root, spec.file, config.spec)}/`)``.
- Sets the from file set to whether `new Set<string>(fs.existsSync(from) ? fs.readdirSync(from) : [])`.
- When the cached text exists:
  - Walks through each file in `cachedText.keys()`:
    - If `path.dirname(file)` is the from, calls `fromFileSet.add(path.basename(file))`.
- Calls `[...fromFileSet].sort()`.
- For each `[dir, roots]` in `rootsByOwner`:
  - Looks up the directory in the owners.
  - Sets the needed to whether `new Set<string>()`.
  - Sets the need to `(name: string) => { if (!needed.has(name)) { needed.add(name); byName.get(name)?.im…`.
  - Walks through each name in the roots:
    - Calls `need(name)`.
  - Calls `path.join(root, dir, "gen")`.
  - Calls `path.join(root, dir)`.
  - Calls `fromFiles.filter((f) => needed.has(f.match(/^(\w+)\.(?:ts|conformance\.ts|kinds\.ts)$/)…`.
  - Sets the owner staged to whether `new Map<string, string>()`.
  - Sets the copied to whether `new Map<string, string>()`.
  - When `files.length`:
    - Walks through each f in `[...files, "package.json", MACHINE, ...files.some((f) => f.…`:
      - Calls `path.join(from, f)`.
      - Sets the text to `cachedText?.get(srcPath) ?? fs.readFileSync(srcPath, "utf8")`.
      - Saves the f in the copied.
      - Saves `path.join(to, f)` in the owner staged.
    - Calls `packageFaceInfo(ownerDir)`.
    - Walks through each spec in the specs:
      - Looks up ``${spec.name}.ts`` in the copied.
      - If the ts text is present, calls `writeFaces(output, ownerDir, to, spec, tsText, ownerCfg, ownerStaged, info)` (Into `to`, the gen/ of the package in `dir`, what gen/<name>.ts (`text`) is for its shell: honors `ownerCfg` (Option B: `specs-only` -> no faces; `vibelang` -> `.effect.vibe` + optional `.react.ts`; `ts`+`effect` -> `.effect.ts` + optional `.react.ts`; `ts`+`plain` -> `.store.ts` + optional `.react.ts`).).
    - When `ownerStaged.size`:
      - Calls `fs.mkdirSync(to, { recursive: true })`.
      - For each `[file, text]` in `ownerStaged`:
        - If `put(output, file, text)`, appends the file to the wrote.
  - Calls `sweepTree(to, written, wrote)`.
- Removes the output from the generations.
- Removes the output from the staged copies.
- Returns the wrote.

*Source: [units.ts:383–463](../../../../packages/vibestack/src/units.ts#L383-L463)*

### `targetModules(root, specs, owners)`

*Takes `root` (`string`), `specs` (`readonly Spec[]`), and `owners` (`ReadonlyMap<string, ResolvedOwnerConfig>`); returns `Map<string, Set<string>>`.*

- Sets the result to whether `new Map<string, Set<string>>()`.
- For each `[dir, cfg]` in `owners`:
  - If `!isPureTsFamilyOwner(cfg)`, saves the directory in the result.
- Returns the result if the result's size is missing.
- Calls `loadConfig(root)`.
- Sets the by name to `new Map(specs.map((s) => [s.name, s]))`.
- Sets the need to `(names: Set<string>, name: string) => { if (names.has(name)) return; names.add(name…`.
- Walks through each spec in the specs:
  - Calls `ownerFrom(root, spec.file, config.spec)`.
  - Looks up `dir ? `${dir}/` : ""` in the result.
  - If the names exists, calls `need(names, spec.name)`.
- Returns the result.

*Source: [units.ts:465–482](../../../../packages/vibestack/src/units.ts#L465-L482)*

### `emitTargetOwners(root, specs, models, scope?, held?)`

Emit any non-TS or multi-target owner (including root when `defaults.lang` is non-TS, or async TargetBackend.emitOwner implementations).

*Takes `root` (`string`), `specs` (`Spec[]`), `models` (`ReadonlyMap<string, Model>`), optional `scope` (`{ ownerDir: string }`), and optional `held` (`ReadonlyMap<string, Held>`); asynchronously returns `Promise<string[]>`.*

- Sets the wrote to an empty list.
- Sets the dirs to `[scope.ownerDir]` when the scope exists, otherwise `codeDirs(root)`.
- Calls `ownerConfigsFor(root, dirs)`.
- For each `[dir, needed]` in `targetModules(root, specs, owners)`:
  - Looks up the directory in the owners.
  - When `needed.size`:
    - Calls `path.join(root, dir)`.
    - Calls `path.join(ownerDir, "gen")`.
    - Calls `namespace(ownerDir, manifest(ownerDir).name)` (What tells the `Machine` services of one package from another's (gen/vibe.ts): the package's name, or else its path from the workspace or repository root, "." for that root, or its directory's name where there is neither. Never where a checkout happens to be, which would differ from one machine to the next in generated and built code.).
    - Sets the gen written to whether `new Set<string>()`.
    - Sets the owner root written to whether `new Set<string>()`.
    - Sets the owner root gen dirs to whether `new Set<string>()`.
    - When `ownerCfg.targets.includes("python")`:
      - Calls `path.join(to, "__pycache__")`.
      - If `fs.existsSync(pycache)`, adds the pycache to the gen written.
    - When the directory is "":
      - Calls `genWritten.add(path.join(root, SIMULATIONS))`.
      - Calls `genWritten.add(path.join(root, "gen", "proof"))`.
      - When `fs.existsSync(to)`:
        - Calls `isTsFamilyOwner(ownerCfg)`.
        - Walks through each f in `fs.readdirSync(to)`:
          - If the f ends with ".qnt" or the keep ts exists and the f ends with ".ts" or the f ends with ".vibe" or the f is "package.json", calls `genWritten.add(path.join(to, f))`.
    - Sets the emitted any to false.
    - Walks through each target language in the owner config's targets:
      - When the target language is not "specs-only":
        - Awaits `loadTarget(targetLang)`.
        - When the backend exists:
          - Updates the emitted any to true.
          - Sets the target owner to the owner config when the target language is the owner config's language, otherwise `{ ...ownerCfg, lang: targetLang }`.
          - Sets the ctx to `{ root, ownerDir, namespace: ownerNamespace, owner: targetOwner, specs, models, nee…`.
          - Awaits `backend.emitOwner(ctx)`.
          - Walks through each file in the emitted's files:
            - Sets the dest to `safeEmittedPath(ownerDir, file.path, "owner directory")` when `file.ownerRoot`, otherwise `safeEmit…`.
            - When `file.ownerRoot`:
              - Adds the dest to the owner root written.
              - Calls `path.dirname(dest)`.
              - If `path.basename(parentDir)` is "gen", adds the parent directory to the owner root gen dirs.
            - Otherwise:
              - Adds the dest to the gen written.
            - Sets the was to nothing (`undefined`).
            - Tries to updates the was to `fs.readFileSync(dest, "utf8")`; if that fails, updates the was to nothing (`undefined`).
            - When the was is not its content:
              - Calls `writeWhole(dest, file.content)`.
              - Appends the dest to the wrote.
    - When the emitted any exists:
      - If `fs.existsSync(to)`, calls `sweepTree(to, genWritten, wrote)`.
      - Walks through each gen subdir in the owner root gen dirs:
        - If `fs.existsSync(genSubdir)`, calls `sweepTree(genSubdir, ownerRootWritten, wrote)`.
- Returns the wrote.

*Source: [units.ts:485–566](../../../../packages/vibestack/src/units.ts#L485-L566)*

### `keepLast(output, name)`

The modules a spec's last generation wrote to gen/, kept by the generation running now, which could not generate them again: the spec is not valid. An application running from gen/ keeps its last good module while the spec is edited, and no stage reads it, since a check stops at the model.

*Takes `output` (`string`) and `name` (`string`).*

- Calls `path.join(output, "gen")`.
- Looks up the output in the generations.
- When the written exists and `fs.existsSync(dir)`:
  - Walks through each f in `fs.readdirSync(dir)`:
    - If the f starts with `${name}.`, calls `written.add(path.join(dir, f))`.

*Source: [units.ts:573–577](../../../../packages/vibestack/src/units.ts#L573-L577)*

### `signatureOf(output, name)`

What a module that imports this one reads of it when Quint typechecks the two: each top-level declaration without the body of a definition or an assumption, with the type and the effect Quint inferred for it, the variables each scheme quantifies renamed in the order they appear, and no ids, which shift with any edit above them. Undefined when Quint's output lacks the effects, or when the module declares a `const`, which an instance overrides with its own value.

*Takes `output` and `name` (`string`); returns `string | undefined`.*

Finds the entry in the output's modules `(m: any) => m?.name === name`, returns nothing (`undefined`) if `!Array.isArray(module?.declarations)` or the output's types is missing or the output's effects is missing or `module.declarations.some((d: any) => d?.kind === "const")`, sets the canonical to `(value: unknown, bound: string[] = []) => { const renamed = new Map<string, string>…`, and delegates to `sha(...module.declarations.map((d: any) => { const type = output.types[d.id]; const eff…`.

*Source: [units.ts:585–611](../../../../packages/vibestack/src/units.ts#L585-L611)*

### `projectionOf(output, name)`

What is remembered of Quint's typecheck of the module `name` (`typecheckAll`): the module, the type of each of its nodes, and its `signatureOf`. A type keeps no ids, and Quint's fresh type variables (`_t<n>`) are numbered again in the order they appear: both count what Quint read before, the bodies of the modules imported too, while a typecheck is remembered under only their signatures, so it must be what any typecheck under them gives. Undefined when the output has errors or no such module.

*Takes `output` and `name` (`string`); returns `Typed | undefined`.*

- Returns nothing (`undefined`) if `!Array.isArray(output?.modules)` or the output's types is missing or the output's types is not an object or `output.errors?.length`.
- Finds the entry in the output's modules `(m: any) => m?.name === name`.
- Returns nothing (`undefined`) if `!Array.isArray(module?.declarations)`.
- Sets the IDs to whether `new Set<number>()`.
- Sets the nodes to `[module]`.
- While `nodes.length`:
  - Calls `nodes.pop()`.
  - When the node exists or the node is not an object:
    - If `"id" in node` and the node's ID is a number and `Object.hasOwn(output.types, node.id)`, adds the node's ID to the IDs.
    - Appends `...Object.values(node)` to the nodes.
- Sets the fresh to whether `new Map<string, string>()`.
- Sets the renamed to `(variable: string) => /^_t\d+$/.test(variable) ? fresh.get(variable) ?? fresh.set(v…`.
- Sets the canonical to `(value: unknown): unknown => { if (Array.isArray(value)) return value.map(canonical…`.
- Calls `Object.fromEntries([...ids].sort((a, b) => a - b).map((id) => [id, canonical(output.typ…`.
- Returns `{ ir: { modules: [module], types }, signature: signatureOf(output, name) }`.

*Source: [units.ts:623–647](../../../../packages/vibestack/src/units.ts#L623-L647)*

### `encodeIrBigInts(value)`

*Takes `value`.*

- Returns `{ "#vb_bigint": value.toString() }` if the value is a bigint.
- If `Array.isArray(value)`, delegates to `value.map(encodeIrBigInts)`.
- Returns the value if the value is missing or the value is not an object.
- Sets the out to an empty object.
- For each `[k, v]` in `Object.entries(value)`:
  - Updates `out[k] = encodeIrBigInts(v)`.
- Returns the out.

*Source: [units.ts:649–656](../../../../packages/vibestack/src/units.ts#L649-L656)*

### `decodeIrBigInts(value)`

*Takes `value`.*

- If `Array.isArray(value)`, delegates to `value.map(decodeIrBigInts)`.
- Returns the value if the value is missing or the value is not an object.
- Sets the rec to the value.
- Calls `Object.keys(rec)`.
- If the keys' length is 1 and the first item in the keys is "#vb_bigint" and `typeof rec["#vb_bigint"]` is "string", delegates to `BigInt(rec["#vb_bigint"])`.
- Sets the out to an empty object.
- For each `[k, v]` in `Object.entries(rec)`:
  - Updates `out[k] = decodeIrBigInts(v)`.
- Returns the out.

*Source: [units.ts:658–669](../../../../packages/vibestack/src/units.ts#L658-L669)*

### `typecheckAll(memory, specs, output?, staged?)`

Quint's typed IR of every spec, typechecked without blocking, or remembered: it depends only on the Quint of the spec and on the signature of each module it imports (`signatureOf`), or that module's Quint when it has none (action.ts). A spec is typechecked once the modules it imports are, when `specs` has each after them as `readSpecs` does, so an edit inside a body that leaves a module's signature alone typechecks that module only; what is simulated and proved is still keyed by the Quint itself (`projectionOf` keeps what is remembered to what that key decides). Each promise rejects with the errors of its spec. This begins a generation of gen/ (`mirrorGen` ends it); gen/<name>.qnt is written for every spec, since the simulation harness imports it.

*Takes `memory` (`Memory`), `specs` (`Spec[]`), optional `output` (`string`), and optional `staged` (`Map<string, string>`); returns `Map<string, Promise<any>>`.*

- When the staged is missing:
  - Saves the output in the generations.
  - Calls `fs.rmSync(path.join(output, SIMULATIONS), { recursive: true, force: true })`.
- Calls `genDir(output, staged)` (gen/ holds TypeScript that Node loads as ES modules, whatever the project's package.json says: a project whose package.json says `"type": "commonjs"` would otherwise fail to load every generated module. Beside its modules is its own copy of machine.ts (`MACHINE`), which its adapters import, and its code too, from its own gen/ alone: what a package publishes then carries the runtime its proofs and senders belong to, and imports no package for it.).
- Walks through each spec in the specs:
  - Calls `put(output, path.join(dir, `${spec.name}.qnt`), spec.qnt, staged)`.
- Sets the checked to whether `new Map<string, Promise<Typed>>()`.
- Walks through each spec in the specs:
  - Sets the own to ``${spec.name}.qnt``.
  - Calls `modules(spec, specs)`.
  - Calls `Object.keys(inputs).filter((f) => f !== own).map((f) => [f, checked.get(f.slice(0, -".q…`.
  - Calls `(async (): Promise<Typed> => { for (const [file, imported] of below) { const signature …`.
  - Calls `typed.catch(() => {})`.
  - Saves its name in the checked.
- Returns `new Map([...checked].map(([name, typed]) => { const ir = typed.then((t) => t.ir); ir.catc…`.

*Source: [units.ts:683–729](../../../../packages/vibestack/src/units.ts#L683-L729)*

### `proofFileOf(m)`

*Takes `m` (`Model`); returns `string`.*

Delegates to `m.source.replace(/\.md$/, ".proof.dfy")`.

*Source: [units.ts:731](../../../../packages/vibestack/src/units.ts#L731)*

### `definesAnything(m)`

*Takes `m` (`Model`); returns `boolean`.*

Returns whether the m's exports types is non-empty or the m's exports values is non-empty.

*Source: [units.ts:732](../../../../packages/vibestack/src/units.ts#L732)*

### `proofUnits(root, models, srcFiles?)`

LemmaScript verifies one file at a time and does not carry definitions across imports, so every unit is proved as a bundle: what it imports, then itself. An imported module comes with its names prefixed by the module's name and without its own obligations, which are proved once, in its own unit; that keeps the cost of a proof proportional to the module, not to everything beneath it. What an imported module's own unit proved (each clause of its `_ensures` lemmas) is offered to the unit's proof file as a lemma; nothing else of it is. A unit may have a proof file: spec/<name>.proof.dfy for a spec, src/<path>.proof.dfy for src/<path>.ts. A spec that defines no type or value of its own, prose only or imports only, has no unit: it gives LemmaScript and Dafny nothing to check.

*Takes `root` (`string`), `models` (`Model[]`), and optional `srcFiles` (`SrcFile[]`); returns `Unit[]`.*

- Sets the by name to `new Map(models.map((m) => [m.name, m]))`.
- Sets the without imports to `(text: string, file: TS.SourceFile) => { const ts = tsApi(); const imports = file.s…`.
- Sets the without obligations to `(text: string) => text.replace(/^\s*\/\/@ ensures .*\n/gm, "")`.
- Sets the doc regex cache to whether `new Map<string, RegExp>()`.
- Sets the without docs of to `(text: string, source: string) => { let re = docRegexCache.get(source); if (!re) do…`.
- Sets the renderings to whether `new Map<string, string>()`.
- Sets the rendered to `(name: string, prefix: string) => { const key = `${name}:${prefix}`; const known = …`.
- Sets the docless renderings to whether `new Map<string, string>()`.
- Sets the rendered without docs to `(name: string, prefix: string) => { const key = `${name}:${prefix}`; let known = do…`.
- Sets the dep renderings to whether `new Map<string, string>()`.
- Sets the dep docless renderings to whether `new Map<string, string>()`.
- Sets the as dependency to `(name: string) => { let known = depRenderings.get(name); if (known === undefined) {…`.
- Sets the as dependency without docs to `(name: string) => { let known = depDoclessRenderings.get(name); if (known === undef…`.
- Sets the needs cache to whether `new Map<string, string[]>()`.
- Sets the needs to `(m: Model): string[] => { const cached = needsCache.get(m.name); if (cached) return…`.
- Sets the proving to `(m: Model) => [...m.laws.map((l) => l.name), ...(m.stateType ? [...m.transitions.ma…`.
- Sets the imported to `(beside: [string, string][]): Unit["imports"] => ({ get text() { return beside.map(…`.
- Sets the prefixed to `(names: string[]) => names.map((n): [string, string] => [n, `${n}_`])`.
- Sets the assumptions to `(m: Model | undefined) => ({ externs: m?.opaques.map((o) => o.name) ?? [], assumed:…`.
- Calls `models.filter(definesAnything).map((m) => { const deps = needs(m); const depModels = de…`.
- For each `{ file, code, python }` in `srcFiles`:
  - If the python exists, appends `{ unit: file.replaceAll("/", "-"), backend: "direct-dafny",…` to the units.
- Finds the entry in the source files where its ts is missing and its python is missing.
- Throws an error if the other exists.
- Sets the models by package to whether `new Map<string, Map<string, string>>()`.
- Sets the gen lookup for to `(dir: string) => { let lookup = modelsByPackage.get(dir); if (!lookup) { lookup = n…`.
- For each `{ file: f, code }` in `srcFiles.filter((u) => u.ts)`:
  - Calls `[...code.matchAll(/\/\/@\s*([\w-]*)/g)].map((m) => m[1])`.
  - Finds the entry in the used where `!ANNOTATIONS.includes(k)`.
  - Throws an error if the refused is present.
  - Calls `path.join(root, f)`.
  - Calls `sha("verified-src-v1", f, code)`.
  - Calls `lasting(`verified-src-v1 ${absFile}`, [absFile], cacheKey)`.
  - Sets the parsed source to nothing (`undefined`).
  - When the cached parsed is present:
    - Tries the following:
      - Calls `JSON.parse(cachedParsed)`.
      - If the object exists and the object is an object and `"kept" in obj` and the object's kept is a string and `"from" in obj` and `Array.isArray(obj.from)` and `obj.from.eve…`, updates the parsed source to `{ kept: obj.kept, from: obj.from }`.
      On failure: handles it with ``.
  - When the parsed source is missing:
    - Calls `checkVerifiedSource(f, code)` (Refuse in hand-written verified code what the proof would read one way and Node another: a renamed, default or namespace import, an export other than of a function, constant, type or interface declared in the file, any other top-level statement (LemmaScript does not model one, though Node runs it), and a `//@` that is not in a `//` comment (one in a block comment or a string is not an annotation, though it looks like one), and the names `Std` and `ProofLib`, which the proof gives to Dafny's libraries. And NUL, which no source needs.).
    - Updates the parsed source to `withoutImports(code, sf)`.
    - Calls `keep(JSON.stringify(parsedSrc))`.
  - Sets `{ kept, from }` to the parsed source.
  - Calls `genLookupFor(codeDirOf(f, root))`.
  - Calls `from.map((spec) => { // The gen/ of the file's own package: the root's, or the one an o…`.
  - Throws an error if `new Set(deps).size` exceeds 1.
  - Sets the d to the first item in the deps.
  - Sets the dep model to `byName.get(d)!` when the d exists, otherwise nothing (`undefined`).
  - Sets the dep needs to `needs(depModel)` when the dep model exists, otherwise an empty list.
  - Calls `imported(d ? [...prefixed(depNeeds), [d, ""]] : [])`.
  - Appends `{ requires: used.filter((k) => k === "requires").length, un…` to the units.
- Sets the seen units to whether `new Set<string>()`.
- Walks through each u in the units:
  - Throws an error if the seen units already contains its unit.
  - Adds its unit to the seen units.
- Returns the units.

*Source: [units.ts:750–951](../../../../packages/vibestack/src/units.ts#L750-L951)*

### `checkVerifiedSource(file, code)`

Refuse in hand-written verified code what the proof would read one way and Node another: a renamed, default or namespace import, an export other than of a function, constant, type or interface declared in the file, any other top-level statement (LemmaScript does not model one, though Node runs it), and a `//@` that is not in a `//` comment (one in a block comment or a string is not an annotation, though it looks like one), and the names `Std` and `ProofLib`, which the proof gives to Dafny's libraries. And NUL, which no source needs.

*Takes `file` (`string`) and `code` (`string`); returns `TS.SourceFile`.*

- Calls `tsApi()`.
- Calls `parsedSourceFile(file, code)`.
- Sets the refuse to `(at: number, why: string): never => { throw new Error(`${file}:${sf.getLineAndChara…`.
- Calls `plainText(file, code)`.
- Walks through each s in the sf's statements:
  - Finds the entry in `(ts.canHaveModifiers(s) ? ts.getModifiers(s) ?? [] : [])` where its kind is not the ts's syntax kind export keyword.
  - If the modifier exists, calls `refuse(modifier.getStart(), `\`${modifier.getText()}\` is not allowed in verified code`)`.
  - Sets the clause to its import clause when `ts.isImportDeclaration(s)`, otherwise nothing (`undefined`).
  - Sets the bindings to `clause?.namedBindings`.
  - If `clause?.name` or the bindings exists and `ts.isNamespaceImport(bindings)`, calls `refuse(s.getStart(), "verified code may import only by name (`import { a, type B } from…`.
  - Sets the renamed to `bindings && ts.isNamedImports(bindings) && bindings.elements.find((e) => e.property…`.
  - If the renamed exists, calls `refuse(renamed.getStart(), `\`${renamed.getText()}\`: verified code may not rename what…`.
  - Sets the allowed to whether `ts.isImportDeclaration(s)` or `ts.isInterfaceDeclaration(s)` or `ts.isTypeAliasDeclarat…`.
  - If the allowed is missing, calls `refuse(s.getStart(), "verified code may hold only imports, functions with a body, inter…`.
- Sets the line comments to an empty list.
- Sets the seen lead to whether `new Set<number>()`.
- Sets the seen trail to whether `new Set<number>()`.
- Sets the record comments to `(pos: number, leading: boolean) => { const seen = leading ? seenLead : seenTrail; i…`.
- Sets the visit to `(n: TS.Node) => { if (n.kind >= ts.SyntaxKind.FirstJSDocNode && n.kind <= ts.Syntax…`.
- Calls `visit(sf)`.
- Calls `recordComments(sf.endOfFileToken.pos, true)`.
- Sets the fallback collected to false.
- Sets the collect fallback to `() => { if (fallbackCollected) return; fallbackCollected = true; const walkTokens =…`.
- Walks through each m in `code.matchAll(/\/\/@/g)`:
  - Sets the inside to `() => lineComments.some(([from, to]) => from <= m.index && m.index < to)`.
  - When `!inside()`:
    - Calls `collectFallback()`.
    - If `!inside()`, calls `refuse(m.index, "`//@` here is not in a `//` comment (it is in a block comment or a str…`.
- Returns the sf.

*Source: [units.ts:960–1028](../../../../packages/vibestack/src/units.ts#L960-L1028)*

### `proofFiles(root)`

Every proof file of the project.

*Takes `root` (`string`); returns `string[]`.*

Calls `loadConfig(root)`, then delegates to `[specConfig.dir, ...codeDirs(root).map((dir) => `${dir}src`)] .flatMap((dir) => filesUn…`.

*Source: [units.ts:1031–1036](../../../../packages/vibestack/src/units.ts#L1031-L1036)*

### `strayProofFiles(root, units, models, scope?)`

Proof files that belong to no unit: a typo, a source file that is no longer proved, or the proof file of a spec that defines nothing, which is `emptySpec`.

*Takes `root` (`string`), `units` (`Unit[]`), `models` (`Model[]`), and optional `scope` (`"project" | "shard"`); returns `{ file: string; emptySpec: string | undefined; }[]`.*

- Sets the unit proof files to `new Set(units.map((u) => u.proofFile))`.
- Sets the model source by proof to whether `new Map<string, string>()`.
- Walks through each m in the models:
  - Calls `proofFileOf(m)`.
  - If the model source by proof does not contain the pf, saves the pf in the model source by proof.
- Delegates to `proofFiles(root) .filter((f) => !unitProofFiles.has(f) && (scope === "project" || model…`.

*Source: [units.ts:1042–1052](../../../../packages/vibestack/src/units.ts#L1042-L1052)*
