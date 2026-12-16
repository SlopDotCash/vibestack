# units.ts

*Source: [packages/vibestack/src/units.ts](../../../../packages/vibestack/src/units.ts) · TypeScript · rev `eb7865b16b40`*

## Overview

```mermaid
flowchart LR
    genDir["genDir"]
    put["put"]
    machineText["machineText"]
    projectNeedsOracle["projectNeedsOracle"]
    isPureTsFamilyOwner["isPureTsFamilyOwner"]
    publishGen["publishGen"]
    writeOracleBundle["writeOracleBundle"]
    generated["generated"]
    writeFaces["writeFaces"]
    instantiated["instantiated"]
    mirrorGen["mirrorGen"]
    isTsFamilyOwner["isTsFamilyOwner"]
    sweepTree["sweepTree"]
    packageFaceInfo["packageFaceInfo"]
    emitTargetOwners["emitTargetOwners"]
    namespace["namespace"]
    typecheckAll["typecheckAll"]
    Typed["Typed"]
    proofUnits["proofUnits"]
    definesAnything["definesAnything"]
    checkVerifiedSource["checkVerifiedSource"]
    strayProofFiles["strayProofFiles"]
    proofFileOf["proofFileOf"]
    proofFiles["proofFiles"]
    genDir --> put
    genDir --> machineText
    projectNeedsOracle --> isPureTsFamilyOwner
    publishGen --> writeOracleBundle
    generated --> genDir
    generated --> put
    generated --> writeFaces
    instantiated --> genDir
    instantiated --> put
    instantiated --> writeFaces
    writeFaces --> put
    mirrorGen --> isTsFamilyOwner
    mirrorGen --> sweepTree
    mirrorGen --> packageFaceInfo
    mirrorGen --> writeFaces
    emitTargetOwners --> namespace
    emitTargetOwners --> isTsFamilyOwner
    emitTargetOwners --> sweepTree
    typecheckAll --> genDir
    typecheckAll --> put
    typecheckAll --> Typed
    proofUnits --> definesAnything
    proofUnits --> checkVerifiedSource
    proofUnits --> put
    proofUnits --> generated
    strayProofFiles --> proofFileOf
    strayProofFiles --> proofFiles
```

## Data Shapes & Contracts

### `PackageFaceInfo` *(Data Shape)* · [units.ts:265](../../../../packages/vibestack/src/units.ts#L265)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **pkg** | `ReturnType<typeof manifest>` | required |
| **ns** | text | required |
| **hasReact** | yes/no flag | required |

### `Typed` *(Data Shape)* · [units.ts:614](../../../../packages/vibestack/src/units.ts#L614)

A spec as Quint typechecked it: its own module and the types of its expressions, and its `signatureOf` when known.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ir** | `{ modules: unknown[]; types: Record<string, unknown> }` | required |
| **signature** | text | optional |

## Behavior

### `put(root, file, text, staged?)`

*Takes `root` (text), `file` (text), `text` (text), and optional `staged` (map from text to text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["put"])
    s2{"the staged exists?"}
    s1 --> s2
    s3["Stores file → text in staged"]
    s2 -- "Yes" --> s3
    s4["generations.get(root)?.add(file)"]
    s2 --> s4
    s5["Set was"]
    s4 --> s5
    s6["Protected scope + error handlers"]
    s5 --> s6
    s7{"the was is the text?"}
    s6 --> s7
    s8["Return false"]
    s7 -- "Yes" --> s8
    s9["writeWhole(file, text)"]
    s7 --> s9
    s10(["Return true"])
    s9 --> s10
```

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

Reads file `path.join(import.meta.dirname, "machine.ts")`.

*Source: [units.ts:51](../../../../packages/vibestack/src/units.ts#L51)*

### `genDir(root, staged?)`

gen/ holds TypeScript that Node loads as ES modules, whatever the project's package.json says: a project whose package.json says `"type": "commonjs"` would otherwise fail to load every generated module. Beside its modules is its own copy of machine.ts (`MACHINE`), which its adapters import, and its code too, from its own gen/ alone: what a package publishes then carries the runtime its proofs and senders belong to, and imports no package for it.

*Takes `root` (text) and optional `staged` (map from text to text); returns text.*

- Builds a temporary path alongside the destination.
- If the staged is missing, creates directory `dir`.
- Calls `put(root, path.join(dir, "package.json"), `${JSON.stringify({ type: "module" })}\n`, st…`.
- Calls `put(root, path.join(dir, MACHINE), machineText, staged)`.
- Returns the directory.

*Source: [units.ts:59–65](../../../../packages/vibestack/src/units.ts#L59-L65)*

### `isTsFamilyOwner(ownerCfg)`

*Takes `ownerCfg` (`ResolvedOwnerConfig`); returns yes/no flag.*

Checks whether any item in the owner config's targets satisfies the language is "vibelang" or the language is "ts" or the language is `…`.

*Source: [units.ts:67–69](../../../../packages/vibestack/src/units.ts#L67-L69)*

### `isPureTsFamilyOwner(ownerCfg)`

*Takes `ownerCfg` (`ResolvedOwnerConfig`); returns yes/no flag.*

Checks whether every item in the owner config's targets satisfies the language is "vibelang" or the language is "ts" or the language is `…`.

*Source: [units.ts:71–73](../../../../packages/vibestack/src/units.ts#L71-L73)*

### `isRootTsArtifact(genRoot, file)`

*Takes `genRoot` (text) and `file` (text); returns yes/no flag.*

Returns false if `path.dirname(file)` is not the gen root, gets the file name of `file`, and returns whether the base is "package.json" or the base ends with ".ts" or the base ends with ".vibe".

*Source: [units.ts:75–79](../../../../packages/vibestack/src/units.ts#L75-L79)*

### `writeOracleBundle(root, staged, oracleRoot?)`

*Takes `root` (text), `staged` (`ReadonlyMap<string, string>`), and optional `oracleRoot` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["writeOracleBundle"])
    s2["Builds path from root / gen"]
    s1 --> s2
    s3["Set model files"]
    s2 --> s3
    s4["For each [file, text] in staged"]
    s3 --> s4
    s5{"the model files' size is missing?"}
    s4 --> s5
    s6["Return false"]
    s5 -- "Yes" --> s6
    s7["Builds path from cacheDirectory(oracleRoot) /…"]
    s5 --> s7
    s8["Creates directory oracleDir"]
    s7 --> s8
    s9["Set desired"]
    s8 --> s9
    s10["Set oracle changed"]
    s9 --> s10
    s11["For each [name, text] in desired"]
    s10 --> s11
    s12["For each entry in fs.readdirSync(oracleDir)"]
    s11 --> s12
    s13(["Return oracleChanged"])
    s12 --> s13
```

- Builds a temporary path alongside the destination.
- Sets the model files to `new Map<string, string>()`.
- Walks through each entry (`file` and `text`) in the staged:
  - When `path.dirname(file)` is the gen root:
    - Gets the file name of `file`.
    - If `!(base === MACHINE || base === "_conformance.ts")`, if `/^[A-Za-z0-9_]+\.ts$/.test(base)`, saves the base in the model files.
- Returns false if the model files' size is missing.
- Builds a temporary path alongside the destination.
- Creates directory `oracleDir`.
- Sets the desired to `new Map<string, string>([ ["package.json", staged.get(path.join(genRoot, "package.j…`.
- Sets the oracle changed to false.
- Walks through each entry (`name` and `text`) in the desired:
  - Builds a temporary path alongside the destination.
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

*Takes `oracleRoot` (text); returns yes/no flag.*

Calls `loadConfig(oracleRoot)`, returns true if the config's root owner is not a pure ts family owner, and checks whether any item in `Object.values(cfg.spec.ownerConfigs)` satisfies the owner config is not a pure ts family owner.

*Source: [units.ts:121–125](../../../../packages/vibestack/src/units.ts#L121-L125)*

### `publishGen(root, staged, clearTraces?, oracleRoot?)`

*Takes `root` (text), `staged` (`ReadonlyMap<string, string>`), optional `clearTraces` (yes/no flag), and optional `oracleRoot` (text); returns list of text.*

- Sets the changed to `new Map<string, string | undefined>()`.
- Builds a temporary path alongside the destination.
- Checks whether `dir` exists.
- Sets the skip root ts to whether the root is the oracle root and `!isTsFamilyOwner(ownerConfigFor(oracleRoot, ""))`.
- Sets the needs oracle to whether the skip root ts exists or `projectNeedsOracle(oracleRoot)`.
- Sets the disk keys to `new Set<string>()`.
- Sets the undo to nothing (`undefined`).
- Tries the following:
  - Walks through each entry (`file` and `text`) in the staged:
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
    - Builds a temporary path alongside the destination.
    - When `fs.existsSync(staleOracleDir)`:
      - Calls `fs.rmSync(staleOracleDir, { recursive: true, force: true })`.
      - Updates the oracle changed to true.
  - If the clear traces exists and `changed.size` or the oracle changed exists, calls `fs.rmSync(path.join(root, SIMULATIONS), { recursive: true, force: true })`.
  If `error (error)` occurs:
    - Walks through each entry (`file` and `previous`) in the changed:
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

*Takes `spec` (`Spec`), `ir`, `out` (text), and `specs` (list of `Spec`); returns `Error`.*

Transforms each item of `(ir?.errors ?? [])`, then returns whether `new Error(errors.join("\n") || out)`.

*Source: [units.ts:180–188](../../../../packages/vibestack/src/units.ts#L180-L188)*

### `generated(root, spec, ir, models, staged?, rootOwner?)`

The model of a spec, from Quint's typed IR: gen/<name>.ts and its simulation harness. `models` receives it.

*Takes `root` (text), `spec` (`Spec`), `ir`, `models` (map from text to `Model`), optional `staged` (map from text to text), and optional `rootOwner` (`ResolvedOwnerConfig`); returns `Model`.*

```mermaid
flowchart TD
    s1(["generated"])
    s2["genDir(root, staged)"]
    s1 --> s2
    s3["Set top"]
    s2 --> s3
    s4["Set assigned"]
    s3 --> s4
    s5["Finds the matching item in [...top] ((name) =…"]
    s4 --> s5
    s6{"the untracked exists?"}
    s5 --> s6
    s7["Finds the matching item in spec.rules ((r) …"]
    s6 -- "Yes" --> s7
    s8{"the spec is a kind?"}
    s6 --> s8
    s9["Finds the matching item in (ir.modules?.fin…"]
    s8 -- "Yes" --> s9
    s10["Set origins"]
    s8 --> s10
    s11["For each r in spec.rules"]
    s10 --> s11
    s12["generate(ir, spec.name, spec.file, (d) = orig…"]
    s11 --> s12
    s13["Set write(name, text)"]
    s12 --> s13
    s14["write(${spec.name}.run.qnt, model.harness)"]
    s13 --> s14
    s15{"model.guardHarness?"}
    s14 --> s15
    s16["write(${spec.name}.guard.run.qnt, model.gua…"]
    s15 -- "Yes" --> s16
    s17{"model.witness?"}
    s15 --> s17
    s18["write(witnessFile(spec.name), model.witness…"]
    s17 -- "Yes" --> s18
    s19{"model.refusal?"}
    s17 --> s19
    s20["write(refusalFile(spec.name), model.refusal…"]
    s19 -- "Yes" --> s20
    s21{"the spec's instances length is missing?"}
    s19 --> s21
    s22["write(${spec.name}.ts, model.ts)"]
    s21 -- "Yes" --> s22
    s23{"model.opaques.length?"}
    s21 --> s23
    s24["write(${spec.name}.sim.qnt, simulated(spec.…"]
    s23 -- "Yes" --> s24
    s25["writeConformance(model, write)"]
    s23 --> s25
```

- Calls `genDir(root, staged)` (gen/ holds TypeScript that Node loads as ES modules, whatever the project's package.json says: a project whose package.json says `"type": "commonjs"` would otherwise fail to load every generated module. Beside its modules is its own copy of machine.ts (`MACHINE`), which its adapters import, and its code too, from its own gen/ alone: what a package publishes then carries the runtime its proofs and senders belong to, and imports no package for it.).
- Sets the top to `new Set<string>((ir.modules?.find((m: any) => m.name === spec.name)?.declarations ?…`.
- Sets the assigned to `new Set(spec.rules.flatMap(defines))`.
- Finds the entry in `[...top]` where the assigned does not contain the name and `!spec.builtins.includes(na…`.
- When the untracked exists:
  - Finds the entry in the spec's rules where `r.locals.includes(untracked)`.
  - Throws an error.
- When the spec is a kind:
  - Finds the entry in `(ir.modules?.find((m: any) => m.name === spec.name)?.declarations ?? [])` `(d: any) => d.kind === "def" && d.name === "initial"`.
  - Throws an error if the state exists.
  - Calls `kindModel(spec.name, spec.file, spec.imports, kindOf(spec, ir))`.
  - Saves the spec's name in the models.
  - Returns the kind.
- Sets the origins to `new Map<string, Origin>()`.
- Walks through each `r` in the spec's rules:
  - Walks through each `d` in its defs:
    - Saves `d` in the origins.
- Calls `generate(ir, spec.name, spec.file, (d) => origins.get(d), models)`.
- Helper **`write(name, text)`** — Delegates to `put(root, path.join(dir, name), text, staged)`.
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

*Takes `root` (text), `spec` (`Spec`), `model` (`Model`), `held` (`Held`), optional `staged` (map from text to text), and optional `rootOwner` (`ResolvedOwnerConfig`); returns `Model`.*

- Calls `genDir(root, staged)` (gen/ holds TypeScript that Node loads as ES modules, whatever the project's package.json says: a project whose package.json says `"type": "commonjs"` would otherwise fail to load every generated module. Beside its modules is its own copy of machine.ts (`MACHINE`), which its adapters import, and its code too, from its own gen/ alone: what a package publishes then carries the runtime its proofs and senders belong to, and imports no package for it.).
- Updates `model.ts = [model.ts.trimEnd(), ...held.ts, ""].join("\n")`.
- Sets the render to the model's render.
- Updates `model.render = (prefix, docs) => (prefix ? render(prefix, docs) : [render(…`.
- Sets the next model to the model.
- When `model.ir`:
  - Transforms each item of the held's evaluated.
  - Updates the next model to an object containing `ir` and `evaluatedInstances`.
- Calls `put(root, path.join(dir, `${spec.name}.ts`), nextModel.ts, staged)`.
- Calls `put(root, path.join(dir, reflectFile(spec.name)), held.reflect, staged)`.
- Calls `everyKindsTs(spec.name, spec.file, held)`.
- If the kinds file exists, calls `put(root, path.join(dir, `${spec.name}.kinds.ts`), kindsFile, staged)`.
- Calls `writeFaces(root, root, dir, spec, nextModel.ts, rootOwner, staged)` (Into `to`, the gen/ of the package in `dir`, what gen/<name>.ts (`text`) is for its shell: honors `ownerCfg` (Option B: `specs-only` -> no faces; `vibelang` -> `.effect.vibe` + optional `.react.ts`; `ts`+`effect` -> `.effect.ts` + optional `.react.ts`; `ts`+`plain` -> `.store.ts` + optional `.react.ts`).).
- Returns the next model.

*Source: [units.ts:231–257](../../../../packages/vibestack/src/units.ts#L231-L257)*

### `unstaged(root, name, staged)`

Takes back what a generation staged for a spec that turned out not to be valid, so that its last modules stay.

*Takes `root` (text), `name` (text), and `staged` (map from text to text).*

Builds a temporary path alongside the destination, then evicts any entries from the staged where `path.dirname(file)` is the directory and `path.basename(file).startsWith(`${name}.`)`.

*Source: [units.ts:260–263](../../../../packages/vibestack/src/units.ts#L260-L263)*

### `packageFaceInfo(dir)`

*Takes `dir` (text); returns `PackageFaceInfo`.*

- Builds a temporary path alongside the destination.
- Calls `fs.statSync(pkgPath, { bigint: true, throwIfNoEntry: false })`.
- Sets the at to ``${stat.dev}:${stat.ino}:${stat.size}:${stat.mtimeNs}:${stat.ctimeNs}`` when the stat exists, otherwise "".
- Looks up the directory in the face info cache.
- Returns the cached's info if the cached exists and the cached's stamp is the at.
- Calls `manifest(dir)`.
- Checks whether any item in `["dependencies", "devDependencies", "peerDependencies"]` satisfies `pkg[kind]?.react`.
- Sets the info to `{ pkg, ns: namespace(dir, pkg.name), hasReact }`.
- If the face info cache does not contain the directory and the face info cache's size is at least 64, calls `faceInfoCache.clear()`.
- Saves the directory in the face info cache.
- Returns the info.

*Source: [units.ts:267–279](../../../../packages/vibestack/src/units.ts#L267-L279)*

### `writeFaces(root, dir, to, spec, text, ownerCfg, staged?, info?)`

Into `to`, the gen/ of the package in `dir`, what gen/<name>.ts (`text`) is for its shell: honors `ownerCfg` (Option B: `specs-only` -> no faces; `vibelang` -> `.effect.vibe` + optional `.react.ts`; `ts`+`effect` -> `.effect.ts` + optional `.react.ts`; `ts`+`plain` -> `.store.ts` + optional `.react.ts`).

*Takes `root` (text), `dir` (text), `to` (text), `spec` (`Spec`), `text` (text), `ownerCfg` (`ResolvedOwnerConfig`), optional `staged` (map from text to text), and optional `info` (`PackageFaceInfo`); returns list of text.*

```mermaid
flowchart TD
    s1(["writeFaces"])
    s2{"the owner config's language is neither vibe…?"}
    s1 --> s2
    s3["Return []"]
    s2 -- "Yes" --> s3
    s4["Set faces"]
    s2 --> s4
    s5{"the owner config's language is vibelang?"}
    s4 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7["Set emit react"]
    s5 --> s7
    s8{"the emit react exists?"}
    s7 --> s8
    s9["reactHook(spec.name, spec.file, text, owner…"]
    s8 -- "Yes" --> s9
    s10["Maps each item of [...faces].filter(([file, f…"]
    s8 --> s10
```

- Returns an empty list if the owner config's language is neither "vibelang" nor "ts".
- Sets the faces to `new Map<string, string>()`.
- When the owner config's language is "vibelang":
  - If `ownerCfg.faces.effect`, updates `Stores `path.join(to, `${spec.name}.effect.vibe`)` → `effectAdapterVibe(spec.name, spec.file, text, i…` in `faces``.
- Otherwise:
  - If `ownerCfg.faces.effect`, updates `Stores `path.join(to, `${spec.name}.effect.ts`)` → `effectAdapterTs(spec.name, spec.file, text, inf…` in `faces``.
  - If `ownerCfg.faces.store`, updates `Stores `path.join(to, `${spec.name}.store.ts`)` → `plainStoreTs(spec.name, spec.file, text)` in `faces``.
- Sets the emit react to whether the owner config's faces react is true or the owner config's faces react is "auto" and `info.hasReact`.
- When the emit react exists:
  - Calls `reactHook(spec.name, spec.file, text, ownerCfg.runtime, ownerCfg.lang)`.
  - If the hook exists, updates `Stores `path.join(to, `${spec.name}.react.ts`)` → `hook` in `faces``.
- Transforms each item of `[...faces].filter(([file, face]) => put(root, file, face, staged))`.

*Source: [units.ts:286–316](../../../../packages/vibestack/src/units.ts#L286-L316)*

### `namespace(dir, name)`

What tells the `Machine` services of one package from another's (gen/vibe.ts): the package's name, or else its path from the workspace or repository root, "." for that root, or its directory's name where there is neither. Never where a checkout happens to be, which would differ from one machine to the next in generated and built code.

*Takes `dir` (text) and `name`; returns text.*

```mermaid
flowchart TD
    s1(["namespace"])
    s2{"the name is a string and the name exists?"}
    s1 --> s2
    s3["Return name"]
    s2 -- "Yes" --> s3
    s4["fs.realpathSync(dir)"]
    s2 --> s4
    s5["For let up = real; ; up = path.dirname(up)"]
    s4 --> s5
```

- Returns the name if the name is a string and the name exists.
- Calls `fs.realpathSync(dir)`.
- For let up = real; ; up = path.dirname(up):
  - Returns path.relative(up, real).split(path.sep).join("/") || ". if `["pnpm-workspace.yaml", ".git"].some((f) => fs.existsSync(path.join(up, f)))`.
  - If the up is `path.dirname(up)`, gets the file name of `real`.

*Source: [units.ts:323–330](../../../../packages/vibestack/src/units.ts#L323-L330)*

### `safeEmittedPath(baseDir, relPosix, label?)`

Each owner's gen/, from the root's: the modules of its specs and of every spec they import, under the root's module names, with the types their drivers are written to, so that a package imports only from its own gen/. The Effect adapter and the React hook are written for the owner (`writeFaces`): that is the package the service runs in. A spec that is not valid keeps the modules its last generation wrote (`keepLast`). This ends a generation and returns the files it changed: what it did not write or keep, in the root's gen/ or an owner's, is removed, so that nothing stale survives a rename; but for gen/traces, where this check's simulations write what they run (simulate.ts), still running as this does, and which the next check begins by removing, and for gen/proof, which the proof stage keeps to the units it proves (pipeline.ts, `proofStage`), so that a check that proves nothing again writes nothing there.

*Takes `baseDir` (text), `relPosix` (text), and optional `label` (text); returns text.*

- Calls `relPosix.replaceAll("\\", "/").replace(/^(?:\.\/)+/, "")`.
- Splits `norm` on "/".
- Throws an error (`target backend emitted unsafe path "${relPosix}"`) if the norm is missing or the norm starts with "/" or `norm.includes("\0")` or `parts.some((p) => p === "" || p === "." || p === "..")` or the first item in the parts is ".git".
- Resolves path from `baseDir` / `norm`.
- Resolves path from `baseDir`.
- Throws an error (`target backend emitted path escaping ${label}: "${relPosix}"`) if the full is not the resolved base and the full does not start with `${resolvedBase}${path.sep}`.
- Returns the full.

*Source: [units.ts:342–354](../../../../packages/vibestack/src/units.ts#L342-L354)*

### `sweepTree(dir, written, wrote, preserveDirs?)`

*Takes `dir` (text), `written` (set of text), `wrote` (list of text), and optional `preserveDirs` (yes/no flag).*

```mermaid
flowchart TD
    s1(["sweepTree"])
    s2{"!fs.existsSync(dir)?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["Set keep ancestors"]
    s2 --> s4
    s5["For each w in written"]
    s4 --> s5
    s6["Set walk(at)"]
    s5 --> s6
    s7["walk(dir)"]
    s6 --> s7
    s8{"the preserve dirs is missing and !fs.readdi…?"}
    s7 --> s8
    s9["fs.rmSync(dir, { recursive: true, force: tr…"]
    s8 -- "Yes" --> s9
```

- Returns if `!fs.existsSync(dir)`.
- Sets the keep ancestors to `new Set<string>()`.
- Walks through each `w` in the written:
  - Gets the parent directory of `w`.
  - While the cur is not the directory and the cur starts with `${dir}${path.sep}`:
    - Adds the cur to the keep ancestors.
    - Updates the cur to `path.dirname(cur)`.
- Helper **`walk(at)`:**
  - Walks through each entry in `fs.readdirSync(at, { withFileTypes: true })`:
    - Builds a temporary path alongside the destination.
    - When `!(written.has(full))`:
      - When `entry.isDirectory()` and the keep ancestors already contains the full:
        - Calls `walk(full)`.
        - If `!fs.readdirSync(full).length`, calls `fs.rmSync(full, { recursive: true, force: true })`.
        - Skips to the next iteration.
      - Calls `fs.rmSync(full, { recursive: true, force: true })`.
      - Appends the full to the wrote.
- Calls `walk(dir)`.
- If the preserve dirs is missing and `!fs.readdirSync(dir).length`, calls `fs.rmSync(dir, { recursive: true, force: true })`.

*Source: [units.ts:356–381](../../../../packages/vibestack/src/units.ts#L356-L381)*

### `mirrorGen(root, specs, scope?, inMemory?, _models?)`

*Takes `root` (text), `specs` (list of `Spec`), optional `scope` (`{ scratch: string; ownerDir: string }`), optional `inMemory` (`ReadonlyMap<string, string>`), and optional `_models` (`ReadonlyMap<string, Model>`); returns list of text.*

- Sets the output to `scope?.scratch` (falling back to the root).
- Sets the cached text to the in memory (falling back to `stagedCopies.get(output)`).
- Sets the wrote to an empty list.
- Sets the written to `generations.get(output)` (falling back to `new Set<string>()`).
- Saves the output in the generations.
- Calls `written.add(path.join(output, SIMULATIONS))`.
- Calls `written.add(path.join(output, "gen", "proof"))`.
- Builds a temporary path alongside the destination.
- Calls `loadConfig(root)`.
- Sets the root owner config to nothing (`undefined`) when the scope exists, otherwise the config's root owner.
- When the root owner config exists and the root owner config is not a pure ts family owner:
  - When `fs.existsSync(from)`:
    - Calls `isTsFamilyOwner(rootOwnerCfg)`.
    - Walks through each entry in `fs.readdirSync(from, { withFileTypes: true })`:
      - When `entry.isFile()`:
        - Sets the is root managed to whether its name ends with ".qnt" or `(!keepTs && (entry.name.endsWith(".ts") || entry.nam…`.
        - When the is root managed exists:
          - Builds a temporary path alongside the destination.
          - When `!(written.has(full))`:
            - Calls `fs.rmSync(full, { force: true })`.
            - Appends the full to the wrote.
- Otherwise:
  - Calls `sweepTree(from, written, wrote)`.
- Sets the by name to `new Map(specs.map((s) => [s.name, s]))`.
- Calls `ownerConfigsFor(root, scope ? [scope.ownerDir] : codeDirs(root).filter(Boolean))`.
- Sets the roots by owner to `new Map<string, string[]>()`.
- Walks through each entry (`dir` and `cfg`) in the owners:
  - If the config is a pure ts family owner, saves the directory in the roots by owner.
- When `rootsByOwner.size`:
  - Walks through each spec in the specs:
    - Updates `Appends `spec.name` to `rootsByOwner.get(`${ownerFrom(root, spec.file, config.spec)}/`)``.
- Sets the from file set to `new Set<string>(fs.existsSync(from) ? fs.readdirSync(from) : [])`.
- When the cached text exists:
  - Walks through each file in `cachedText.keys()`:
    - If `path.dirname(file)` is the from, calls `fromFileSet.add(path.basename(file))`.
- Sorts `[...fromFileSet]`.
- Walks through each entry (`dir` and `roots`) in the roots by owner:
  - Looks up the directory in the owners.
  - Sets the needed to `new Set<string>()`.
  - Helper **`need(name)`:**
    - When the needed does not contain the name:
      - Adds the name to the needed.
      - Calls `byName.get(name)?.imports.forEach(need)`.
  - Walks through each name in the roots:
    - Calls `need(name)`.
  - Builds a temporary path alongside the destination.
  - Builds a temporary path alongside the destination.
  - Filters the from files to items where `needed.has(f.match(/^(\w+)\.(?:ts|conformance\.ts|ki…`.
  - Sets the owner staged to `new Map<string, string>()`.
  - Sets the copied to `new Map<string, string>()`.
  - When `files.length`:
    - Walks through each `f` in `[...files, "package.json", MACHINE, ...files.some((f) => f.…`:
      - Builds a temporary path alongside the destination.
      - Sets the text to `cachedText?.get(srcPath)` (falling back to `fs.readFileSync(srcPath, "utf8")`).
      - Saves `f` in the copied.
      - Saves `path.join(to, f)` in the owner staged.
    - Calls `packageFaceInfo(ownerDir)`.
    - Walks through each spec in the specs:
      - Looks up ``${spec.name}.ts`` in the copied.
      - If the ts text is present, calls `writeFaces(output, ownerDir, to, spec, tsText, ownerCfg, ownerStaged, info)` (Into `to`, the gen/ of the package in `dir`, what gen/<name>.ts (`text`) is for its shell: honors `ownerCfg` (Option B: `specs-only` -> no faces; `vibelang` -> `.effect.vibe` + optional `.react.ts`; `ts`+`effect` -> `.effect.ts` + optional `.react.ts`; `ts`+`plain` -> `.store.ts` + optional `.react.ts`).).
    - When `ownerStaged.size`:
      - Creates directory `to`.
      - Walks through each entry (`file` and `text`) in the owner staged:
        - If `put(output, file, text)`, appends the file to the wrote.
  - Calls `sweepTree(to, written, wrote)`.
- Removes the output from the generations.
- Removes the output from the staged copies.
- Returns the wrote.

*Source: [units.ts:383–463](../../../../packages/vibestack/src/units.ts#L383-L463)*

### `targetModules(root, specs, owners)`

*Takes `root` (text), `specs` (list of `Spec`), and `owners` (`ReadonlyMap<string, ResolvedOwnerConfig>`); returns map from text to set of text.*

```mermaid
flowchart TD
    s1(["targetModules"])
    s2["Set result"]
    s1 --> s2
    s3["For each [dir, cfg] in owners"]
    s2 --> s3
    s4{"the result's size is missing?"}
    s3 --> s4
    s5["Return result"]
    s4 -- "Yes" --> s5
    s6["loadConfig(root)"]
    s4 --> s6
    s7["Set by name"]
    s6 --> s7
    s8["Set need(names, name)"]
    s7 --> s8
    s9["For each spec in specs"]
    s8 --> s9
    s10(["Return result"])
    s9 --> s10
```

- Sets the result to `new Map<string, Set<string>>()`.
- Walks through each entry (`dir` and `cfg`) in the owners:
  - If the config is not a pure ts family owner, saves the directory in the result.
- Returns the result if the result's size is missing.
- Calls `loadConfig(root)`.
- Sets the by name to `new Map(specs.map((s) => [s.name, s]))`.
- Helper **`need(names, name)`:**
  - Returns if the names already contains the name.
  - Adds the name to the names.
  - Walks through each dep in `byName.get(name)?.imports ?? []`:
    - Calls `need(names, dep)`.
- Walks through each spec in the specs:
  - Calls `ownerFrom(root, spec.file, config.spec)`.
  - Looks up `dir ? `${dir}/` : ""` in the result.
  - If the names exists, calls `need(names, spec.name)`.
- Returns the result.

*Source: [units.ts:465–482](../../../../packages/vibestack/src/units.ts#L465-L482)*

### `emitTargetOwners(root, specs, models, scope?, held?)`

Emit any non-TS or multi-target owner (including root when `defaults.lang` is non-TS, or async TargetBackend.emitOwner implementations).

*Takes `root` (text), `specs` (list of `Spec`), `models` (`ReadonlyMap<string, Model>`), optional `scope` (`{ ownerDir: string }`), and optional `held` (`ReadonlyMap<string, Held>`); asynchronously returns list of text.*

- Sets the wrote to an empty list.
- Sets the dirs to `[scope.ownerDir]` when the scope exists, otherwise `codeDirs(root)`.
- Calls `ownerConfigsFor(root, dirs)`.
- Walks through each entry (`dir` and `needed`) in `targetModules(root, specs, owners)`:
  - Looks up the directory in the owners.
  - When `needed.size`:
    - Builds a temporary path alongside the destination.
    - Builds a temporary path alongside the destination.
    - Calls `namespace(ownerDir, manifest(ownerDir).name)` (What tells the `Machine` services of one package from another's (gen/vibe.ts): the package's name, or else its path from the workspace or repository root, "." for that root, or its directory's name where there is neither. Never where a checkout happens to be, which would differ from one machine to the next in generated and built code.).
    - Sets the gen written to `new Set<string>()`.
    - Sets the owner root written to `new Set<string>()`.
    - Sets the owner root gen dirs to `new Set<string>()`.
    - When `ownerCfg.targets.includes("python")`:
      - Builds a temporary path alongside the destination.
      - If `fs.existsSync(pycache)`, adds the pycache to the gen written.
    - When the directory is "":
      - Calls `genWritten.add(path.join(root, SIMULATIONS))`.
      - Calls `genWritten.add(path.join(root, "gen", "proof"))`.
      - When `fs.existsSync(to)`:
        - Calls `isTsFamilyOwner(ownerCfg)`.
        - Walks through each `f` in `fs.readdirSync(to)`:
          - If `f` ends with ".qnt" or the keep ts exists and `f` ends with ".ts" or `f` ends with ".vibe" or `f` is "package.json", calls `genWritten.add(path.join(to, f))`.
    - Sets the emitted any to false.
    - Walks through each target language in the owner config's targets:
      - When the target language is not "specs-only":
        - Awaits `loadTarget(targetLang)`.
        - When the backend exists:
          - Updates the emitted any to true.
          - Sets the target owner to the owner config when the target language is the owner config's language, otherwise `{ ...ownerCfg, lang: targetLang }`.
          - Sets the ctx to an object containing `root`, `namespace`, `owner`, and `specs`.
          - Awaits `backend.emitOwner(ctx)`.
          - Walks through each file in the emitted's files:
            - Sets the dest to `safeEmittedPath(ownerDir, file.path, "owner directory")` when `file.ownerRoot`, otherwise `safeEmit…`.
            - When `file.ownerRoot`:
              - Adds the dest to the owner root written.
              - Gets the parent directory of `dest`.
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

*Takes `output` (text) and `name` (text).*

```mermaid
flowchart TD
    s1(["keepLast"])
    s2["Builds path from output / gen"]
    s1 --> s2
    s3["generations.get(output)"]
    s2 --> s3
    s4{"the written exists and fs.existsSync(dir)?"}
    s3 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
```

- Builds a temporary path alongside the destination.
- Looks up the output in the generations.
- When the written exists and `fs.existsSync(dir)`:
  - Walks through each `f` in `fs.readdirSync(dir)`:
    - If `f` starts with `${name}.`, calls `written.add(path.join(dir, f))`.

*Source: [units.ts:573–577](../../../../packages/vibestack/src/units.ts#L573-L577)*

### `signatureOf(output, name)`

What a module that imports this one reads of it when Quint typechecks the two: each top-level declaration without the body of a definition or an assumption, with the type and the effect Quint inferred for it, the variables each scheme quantifies renamed in the order they appear, and no ids, which shift with any edit above them. Undefined when Quint's output lacks the effects, or when the module declares a `const`, which an instance overrides with its own value.

*Takes `output` and `name` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["signatureOf"])
    s2["Finds the matching item in output?.modules ((…"]
    s1 --> s2
    s3{"the module's declarations is not an array o…?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["Set canonical(value, bound)"]
    s3 --> s5
    s6["sha(...module.declarations.map((d: any) = { c…"]
    s5 --> s6
```

- Finds the entry in the output's modules `(m: any) => m?.name === name`.
- Returns nothing (`undefined`) if the module's declarations is not an array or the output's types is missing or the output's effects is missing or `module.declarations.some((d: any) => d?.kind === "const")`.
- Helper **`canonical(value, bound)`:**
  - Sets the renamed to `new Map<string, string>()`.
  - Helper **`walk(v)`:**
    - If `v` is an array, transforms each item of `v`.
    - Returns `v` if `v` is missing or `v` is not an object.
    - Calls `Object.fromEntries(Object.entries(v).filter(([k]) => k !== "id").sort(([a], [b]) => (a …`.
    - When the node is a var or the node is a variable and the node's name is a string and `bound.includes(node.name)`:
      - If the renamed does not contain the node's name, updates `Stores `node.name` → ``#${renamed.size}`` in `renamed``.
      - Updates `node.name = renamed.get(node.name)`.
    - Returns the node.
  - Returns JSON.stringify(walk(value), (_k, v) => (typeof v === "bigint" ? `${v}n` : v)) ?? ".
- Delegates to `sha(...module.declarations.map((d: any) => { const type = output.types[d.id]; const eff…`.

*Source: [units.ts:585–611](../../../../packages/vibestack/src/units.ts#L585-L611)*

### `projectionOf(output, name)`

What is remembered of Quint's typecheck of the module `name` (`typecheckAll`): the module, the type of each of its nodes, and its `signatureOf`. A type keeps no ids, and Quint's fresh type variables (`_t<n>`) are numbered again in the order they appear: both count what Quint read before, the bodies of the modules imported too, while a typecheck is remembered under only their signatures, so it must be what any typecheck under them gives. Undefined when the output has errors or no such module.

*Takes `output` and `name` (text); returns optional `Typed`.*

```mermaid
flowchart TD
    s1(["projectionOf"])
    s2{"the output's modules is not an array or the…?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Finds the matching item in output.modules ((m…"]
    s2 --> s4
    s5{"the module's declarations is not an array?"}
    s4 --> s5
    s6["Return undefined"]
    s5 -- "Yes" --> s6
    s7["Set IDs"]
    s5 --> s7
    s8["Set nodes"]
    s7 --> s8
    s9["For nodes.length"]
    s8 --> s9
    s10["Set fresh"]
    s9 --> s10
    s11["Set renamed(variable)"]
    s10 --> s11
    s12["Set canonical(value)"]
    s11 --> s12
    s13["Object.fromEntries([...ids].sort((a, b) = a -…"]
    s12 --> s13
    s14(["Return { ir: { modules: [module], types },…"])
    s13 --> s14
```

- Returns nothing (`undefined`) if the output's modules is not an array or the output's types is missing or the output's types is not an object or `output.errors?.length`.
- Finds the entry in the output's modules `(m: any) => m?.name === name`.
- Returns nothing (`undefined`) if the module's declarations is not an array.
- Sets the IDs to `new Set<number>()`.
- Sets the nodes to `[module]`.
- While `nodes.length`:
  - Calls `nodes.pop()`.
  - When the node exists or the node is not an object:
    - If `"id" in node` and the node's ID is a number and `Object.hasOwn(output.types, node.id)`, adds the node's ID to the IDs.
    - Appends `...Object.values(node)` to the nodes.
- Sets the fresh to `new Map<string, string>()`.
- Helper **`renamed(variable)`** — Returns `/^_t\d+$/.test(variable) ? fresh.get(variable)` (falling back to `fresh.set(variable, `_t${fresh.size}`).…`).
- Helper **`canonical(value)`:**
  - If the value is an array, transforms each item of the value.
  - Returns the value if the value is missing or the value is not an object.
  - Calls `Object.fromEntries(Object.entries(value).flatMap(([k, v]) => k === "id" ? [] : [[k, (k …`.
  - If the node is a var and the node's name is a string, updates `node.name = renamed(node.name)`.
  - Returns the node.
- Calls `Object.fromEntries([...ids].sort((a, b) => a - b).map((id) => [id, canonical(output.typ…`.
- Returns an object containing `ir`, `modules`, `types`, and `signature`.

*Source: [units.ts:623–647](../../../../packages/vibestack/src/units.ts#L623-L647)*

### `encodeIrBigInts(value)`

*Takes `value`.*

```mermaid
flowchart TD
    s1(["encodeIrBigInts"])
    s2{"the value is a bigint?"}
    s1 --> s2
    s3["Return { #vb_bigint: value.toString() }"]
    s2 -- "Yes" --> s3
    s4{"the value is an array?"}
    s2 --> s4
    s5["Maps each item of value (encodeIrBigInts)"]
    s4 -- "Yes" --> s5
    s6{"the value is missing or the value is not an…?"}
    s4 --> s6
    s7["Return value"]
    s6 -- "Yes" --> s7
    s8["Set out"]
    s6 --> s8
    s9["For each [k, v] in Object.entries(value)"]
    s8 --> s9
    s10(["Return out"])
    s9 --> s10
```

- Returns `{ "#vb_bigint": value.toString() }` if the value is a bigint.
- If the value is an array, transforms each item of the value.
- Returns the value if the value is missing or the value is not an object.
- Sets the out to an empty object.
- Walks through each entry (`k` and `v`) in `Object.entries(value)`:
  - Updates `out[k] = encodeIrBigInts(v)`.
- Returns the out.

*Source: [units.ts:649–656](../../../../packages/vibestack/src/units.ts#L649-L656)*

### `decodeIrBigInts(value)`

*Takes `value`.*

```mermaid
flowchart TD
    s1(["decodeIrBigInts"])
    s2{"the value is an array?"}
    s1 --> s2
    s3["Maps each item of value (decodeIrBigInts)"]
    s2 -- "Yes" --> s3
    s4{"the value is missing or the value is not an…?"}
    s2 --> s4
    s5["Return value"]
    s4 -- "Yes" --> s5
    s6["Set rec"]
    s4 --> s6
    s7["Lists the keys of rec"]
    s6 --> s7
    s8{"the keys' length is 1 and the first item in…?"}
    s7 --> s8
    s9["BigInt(rec[#vb_bigint])"]
    s8 -- "Yes" --> s9
    s10["Set out"]
    s8 --> s10
    s11["For each [k, v] in Object.entries(rec)"]
    s10 --> s11
    s12(["Return out"])
    s11 --> s12
```

- If the value is an array, transforms each item of the value.
- Returns the value if the value is missing or the value is not an object.
- Sets the rec to the value.
- Lists the keys of `rec`.
- If the keys' length is 1 and the first item in the keys is "#vb_bigint" and `typeof rec["#vb_bigint"]` is "string", delegates to `BigInt(rec["#vb_bigint"])`.
- Sets the out to an empty object.
- Walks through each entry (`k` and `v`) in `Object.entries(rec)`:
  - Updates `out[k] = decodeIrBigInts(v)`.
- Returns the out.

*Source: [units.ts:658–669](../../../../packages/vibestack/src/units.ts#L658-L669)*

### `typecheckAll(memory, specs, output?, staged?)`

Quint's typed IR of every spec, typechecked without blocking, or remembered: it depends only on the Quint of the spec and on the signature of each module it imports (`signatureOf`), or that module's Quint when it has none (action.ts). A spec is typechecked once the modules it imports are, when `specs` has each after them as `readSpecs` does, so an edit inside a body that leaves a module's signature alone typechecks that module only; what is simulated and proved is still keyed by the Quint itself (`projectionOf` keeps what is remembered to what that key decides). Each promise rejects with the errors of its spec. This begins a generation of gen/ (`mirrorGen` ends it); gen/<name>.qnt is written for every spec, since the simulation harness imports it.

*Takes `memory` (`Memory`), `specs` (list of `Spec`), optional `output` (text), and optional `staged` (map from text to text); returns map from text to async any value.*

```mermaid
flowchart TD
    s1(["typecheckAll"])
    s2{"the staged is missing?"}
    s1 --> s2
    s3["Stores output → new Set() in generations"]
    s2 -- "Yes" --> s3
    s4["genDir(output, staged)"]
    s2 --> s4
    s5["For each spec in specs"]
    s4 --> s5
    s6["Set checked"]
    s5 --> s6
    s7["For each spec in specs"]
    s6 --> s7
    s8(["Return new Map([...checked].map(([name, ty…"])
    s7 --> s8
```

- When the staged is missing:
  - Saves the output in the generations.
  - Calls `fs.rmSync(path.join(output, SIMULATIONS), { recursive: true, force: true })`.
- Calls `genDir(output, staged)` (gen/ holds TypeScript that Node loads as ES modules, whatever the project's package.json says: a project whose package.json says `"type": "commonjs"` would otherwise fail to load every generated module. Beside its modules is its own copy of machine.ts (`MACHINE`), which its adapters import, and its code too, from its own gen/ alone: what a package publishes then carries the runtime its proofs and senders belong to, and imports no package for it.).
- Walks through each spec in the specs:
  - Calls `put(output, path.join(dir, `${spec.name}.qnt`), spec.qnt, staged)`.
- Sets the checked to `new Map<string, Promise<Typed>>()`.
- Walks through each spec in the specs:
  - Sets the own to ``${spec.name}.qnt``.
  - Calls `modules(spec, specs)`.
  - Transforms each item of `Object.keys(inputs).filter((f) => f !== own)`.
  - Calls `(async (): Promise<Typed> => { for (const [file, imported] of below) { const signature …`.
  - Calls `typed.catch(() => {})`.
  - Saves its name in the checked.
- Returns `new Map([...checked].map(([name, typed]) => { const ir = typed.then((t) => t.ir); ir.catc…`.

*Source: [units.ts:683–729](../../../../packages/vibestack/src/units.ts#L683-L729)*

### `proofFileOf(m)`

*Takes `m` (`Model`); returns text.*

Delegates to `m.source.replace(/\.md$/, ".proof.dfy")`.

*Source: [units.ts:731](../../../../packages/vibestack/src/units.ts#L731)*

### `definesAnything(m)`

*Takes `m` (`Model`); returns yes/no flag.*

Returns whether the m's exports types is non-empty or the m's exports values is non-empty.

*Source: [units.ts:732](../../../../packages/vibestack/src/units.ts#L732)*

### `proofUnits(root, models, srcFiles?)`

LemmaScript verifies one file at a time and does not carry definitions across imports, so every unit is proved as a bundle: what it imports, then itself. An imported module comes with its names prefixed by the module's name and without its own obligations, which are proved once, in its own unit; that keeps the cost of a proof proportional to the module, not to everything beneath it. What an imported module's own unit proved (each clause of its `_ensures` lemmas) is offered to the unit's proof file as a lemma; nothing else of it is. A unit may have a proof file: spec/<name>.proof.dfy for a spec, src/<path>.proof.dfy for src/<path>.ts. A spec that defines no type or value of its own, prose only or imports only, has no unit: it gives LemmaScript and Dafny nothing to check.

*Takes `root` (text), `models` (list of `Model`), and optional `srcFiles` (list of `SrcFile`); returns list of `Unit`.*

- Sets the by name to `new Map(models.map((m) => [m.name, m]))`.
- Helper **`withoutImports(text, file)`:**
  - Calls `tsApi()`.
  - Filters the file's statements to items `ts.isImportDeclaration`.
  - Calls `imports.reduceRight((rest, d) => rest.slice(0, d.getFullStart()) + rest.slice(d.getEnd(…`.
  - Returns `{ kept, from: imports.map((d) => (d.moduleSpecifier as TS.StringLiteral).text) }`.
- Helper **`withoutObligations(text)`** — Delegates to `text.replace(/^\s*\/\/@ ensures .*\n/gm, "")`.
- Sets the doc regex cache to `new Map<string, RegExp>()`.
- Helper **`withoutDocsOf(text, source)`:**
  - Looks up the source in the doc regex cache.
  - If the re is missing, updates `Stores `source` → `re = new RegExp(`^\\/\\*\\* [^\\n]* \\(${escape…` in `docRegexCache``.
  - Delegates to `text.replace(re, "")`.
- Sets the renderings to `new Map<string, string>()`.
- Helper **`rendered(name, prefix)`:**
  - Sets the key to ``${name}:${prefix}``.
  - Looks up the key in the renderings.
  - Returns the known if the known is present.
  - Calls `byName.get(name)!.render(prefix, true)`.
  - Saves the key in the renderings.
  - Returns the text.
- Sets the docless renderings to `new Map<string, string>()`.
- Helper **`renderedWithoutDocs(name, prefix)`:**
  - Sets the key to ``${name}:${prefix}``.
  - Looks up the known for the key in the docless renderings, creating one with `withoutDocsOf(rendered(name, prefix), byName.get(name)!.sou…` if absent.
  - Returns the known.
- Sets the dep renderings to `new Map<string, string>()`.
- Sets the dep docless renderings to `new Map<string, string>()`.
- Helper **`asDependency(name)`** — Looks up the known for the name in the dep renderings, creating one with `withoutObligations(rendered(name, `${name}_`))` if absent, then returns the known.
- Helper **`asDependencyWithoutDocs(name)`** — Looks up the known for the name in the dep docless renderings, creating one with `withoutDocsOf(asDependency(name), byName.get(name)!.source)` if absent, then returns the known.
- Sets the needs cache to `new Map<string, string[]>()`.
- Helper **`needs(m)`:**
  - Looks up the m's name in the needs cache.
  - Returns the cached if the cached exists.
  - Sets the seen to `new Set<string>()`.
  - Sets the order to an empty list.
  - Helper **`visit(cur)`:**
    - Walks through each dep in the cur's imports:
      - When `!(seen.has(dep))`:
        - Adds the dep to the seen.
        - Calls `visit(byName.get(dep)!)`.
        - Appends the dep to the order.
  - Calls `visit(m)`.
  - Saves the m's name in the needs cache.
  - Returns the order.
- Helper **`proving(m)`** — Returns `[...m.laws.map((l) => l.name), ...(m.stateType ? [...m.transitions.map((t) => t.name), "s…`.
- Helper **`imported(beside)`** — Returns `{ get text() { return beside.map(([n, prefix]) => renderedWithoutDocs(n, prefix)).join("\…`.
- Helper **`prefixed(names)`** — Transforms each item of the names.
- Helper **`assumptions(m)`** — Returns an object containing `externs` and `assumed`.
- Transforms each item of `models.filter(definesAnything)`.
- Walks through each item in the source files:
  - If the python exists, appends an object containing `unit` and `backend` to the units.
- Finds the entry in the source files where its ts is missing and its python is missing.
- Throws an error if the other exists.
- Sets the models by package to `new Map<string, Map<string, string>>()`.
- Helper **`genLookupFor(dir)`:**
  - Looks up the directory in the models by package.
  - When the lookup is missing:
    - Updates the lookup to `new Map(models.map((m) => [path.join(root, `${dir}gen/${m.n…`.
    - Saves the directory in the models by package.
  - Returns the lookup.
- Walks through each item in `srcFiles.filter((u) => u.ts)`:
  - Transforms each item of `[...code.matchAll(/\/\/@\s*([\w-]*)/g)]`.
  - Finds the entry in the used where `!ANNOTATIONS.includes(k)`.
  - Throws an error if the refused is present.
  - Builds a temporary path alongside the destination.
  - Calls `sha("verified-src-v1", f, code)`.
  - Calls `lasting(`verified-src-v1 ${absFile}`, [absFile], cacheKey)`.
  - Sets the parsed source to nothing (`undefined`).
  - When the cached parsed is present:
    - Tries the following:
      - Parses `cachedParsed` as JSON.
      - If the object exists and the object is an object and `"kept" in obj` and the object's kept is a string and `"from" in obj` and the object's from is an array and `obj.from.eve…`, updates the parsed source to `{ kept: obj.kept, from: obj.from }`.
      On failure: handles it with ``.
  - When the parsed source is missing:
    - Calls `checkVerifiedSource(f, code)` (Refuse in hand-written verified code what the proof would read one way and Node another: a renamed, default or namespace import, an export other than of a function, constant, type or interface declared in the file, any other top-level statement (LemmaScript does not model one, though Node runs it), and a `//@` that is not in a `//` comment (one in a block comment or a string is not an annotation, though it looks like one), and the names `Std` and `ProofLib`, which the proof gives to Dafny's libraries. And NUL, which no source needs.).
    - Updates the parsed source to `withoutImports(code, sf)`.
    - Calls `keep(JSON.stringify(parsedSrc))`.
  - Sets `{ kept, from }` to the parsed source.
  - Calls `genLookupFor(codeDirOf(f, root))`.
  - Transforms each item of the from.
  - Throws an error if `new Set(deps).size` exceeds 1.
  - Sets `d` to the first item in the deps.
  - Sets the dep model to `byName.get(d)!` when `d` exists, otherwise nothing (`undefined`).
  - Sets the dep needs to `needs(depModel)` when the dep model exists, otherwise an empty list.
  - Calls `imported(d ? [...prefixed(depNeeds), [d, ""]] : [])`.
  - Appends `{ requires: used.filter((k) => k === "requires").length, un…` to the units.
- Sets the seen units to `new Set<string>()`.
- Walks through each `u` in the units:
  - Throws an error if the seen units already contains its unit.
  - Adds its unit to the seen units.
- Returns the units.

*Source: [units.ts:750–951](../../../../packages/vibestack/src/units.ts#L750-L951)*

### `checkVerifiedSource(file, code)`

Refuse in hand-written verified code what the proof would read one way and Node another: a renamed, default or namespace import, an export other than of a function, constant, type or interface declared in the file, any other top-level statement (LemmaScript does not model one, though Node runs it), and a `//@` that is not in a `//` comment (one in a block comment or a string is not an annotation, though it looks like one), and the names `Std` and `ProofLib`, which the proof gives to Dafny's libraries. And NUL, which no source needs.

*Takes `file` (text) and `code` (text); returns `TS.SourceFile`.*

- Calls `tsApi()`.
- Calls `parsedSourceFile(file, code)`.
- Helper **`refuse(at, why)`** — Throws an error (`${file}:${sf.getLineAndCharacterOfPosition(at).line + 1}: ${why}`).
- Calls `plainText(file, code)`.
- Walks through each `s` in the sf's statements:
  - Finds the entry in `(ts.canHaveModifiers(s) ? ts.getModifiers(s) ?? [] : [])` where its kind is not the ts's syntax kind export keyword.
  - If the modifier exists, calls `refuse(modifier.getStart(), `\`${modifier.getText()}\` is not allowed in verified code`)`.
  - Sets the clause to its import clause when `s` is an import declaration, otherwise nothing (`undefined`).
  - Sets the bindings to `clause?.namedBindings`.
  - If `clause?.name` or the bindings exists and the bindings is a namespace import, calls `refuse(s.getStart(), "verified code may import only by name (`import { a, type B } from…`.
  - Sets the renamed to `bindings && ts.isNamedImports(bindings) && bindings.elements.find((e) => e.property…`.
  - If the renamed exists, calls `refuse(renamed.getStart(), `\`${renamed.getText()}\`: verified code may not rename what…`.
  - Sets the allowed to whether `s` is an import declaration or `s` is an interface declaration or `ts.isTypeAliasDeclarat…`.
  - If the allowed is missing, calls `refuse(s.getStart(), "verified code may hold only imports, functions with a body, inter…`.
- Sets the line comments to an empty list.
- Sets the seen lead to `new Set<number>()`.
- Sets the seen trail to `new Set<number>()`.
- Helper **`recordComments(pos, leading)`:**
  - Sets the seen to the seen lead when the leading exists, otherwise the seen trail.
  - Returns if the seen already contains the position.
  - Adds the position to the seen.
  - Sets the ranges to `ts.getLeadingCommentRanges(code, pos)` when the leading exists, otherwise `ts.getTrailingCommentRanges(code,…`.
  - When the ranges exists:
    - Walks through each `c` in the ranges:
      - If its kind is the ts's syntax kind single line comment trivia, appends `[c.pos, c.end]` to the line comments.
- Helper **`visit(n)`:**
  - Returns if the n's kind is at least the ts's syntax kind first js doc node and the n's kind is at most the ts's syntax kind last js doc node.
  - If `n` is a call expression and `(n.expression.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(n.expression) && n.expression.text === "re…`, calls `refuse(n.getStart(), "verified code may not load other code with import() or require()")`.
  - When `n` is an identifier and the n's text is "Std" or the n's text is "ProofLib":
    - Sets the declaration to the n's parent.
    - If `(ts.isVariableDeclaration(declaration) || ts.isParameter(declaration) || ts.isFunctionDeclaration(declaration) || ts.isFunctionExpression(d…`, calls `refuse(n.getStart(), `\`${n.text}\` names a Dafny library in the proof; use another nam…`.
  - Calls `recordComments(n.pos, true)`.
  - Calls `recordComments(n.end, false)`.
  - If `n` is a block and the n's statements is empty, calls `recordComments(n.getStart(sf) + 1, true)`.
  - Calls `ts.forEachChild(n, visit)`.
- Calls `visit(sf)`.
- Calls `recordComments(sf.endOfFileToken.pos, true)`.
- Sets the fallback collected to false.
- Helper **`collectFallback()`:**
  - Returns if the fallback collected exists.
  - Updates the fallback collected to true.
  - Helper **`walkTokens(n)`:**
    - Returns if the n's kind is at least the ts's syntax kind first js doc node and the n's kind is at most the ts's syntax kind last js doc node.
    - Calls `recordComments(n.pos, true)`.
    - Calls `recordComments(n.end, false)`.
    - Calls `n.getChildren(sf).forEach(walkTokens)`.
  - Calls `walkTokens(sf)`.
- Walks through each `m` in `code.matchAll(/\/\/@/g)`:
  - Helper **`inside()`** — Checks whether any item in the line comments `([from, to]) => from <= m.index && m.index < to`.
  - When `!inside()`:
    - Calls `collectFallback()`.
    - If `!inside()`, calls `refuse(m.index, "`//@` here is not in a `//` comment (it is in a block comment or a str…`.
- Returns the sf.

*Source: [units.ts:960–1028](../../../../packages/vibestack/src/units.ts#L960-L1028)*

### `proofFiles(root)`

Every proof file of the project.

*Takes `root` (text); returns list of text.*

Calls `loadConfig(root)`, then filters `[specConfig.dir, ...codeDirs(root).map((dir) => `${dir}src`)]
    .flatMap((dir) => filesUnder(root, dir))` ((f) => f.endsWith(".proof.dfy") && !isExcludedSpecPath(f, s…).

*Source: [units.ts:1031–1036](../../../../packages/vibestack/src/units.ts#L1031-L1036)*

### `strayProofFiles(root, units, models, scope?)`

Proof files that belong to no unit: a typo, a source file that is no longer proved, or the proof file of a spec that defines nothing, which is `emptySpec`.

*Takes `root` (text), `units` (list of `Unit`), `models` (list of `Model`), and optional `scope` ("project" or "shard"); returns `{ file: string; emptySpec: string | undefined; }[]`.*

- Sets the unit proof files to `new Set(units.map((u) => u.proofFile))`.
- Sets the model source by proof to `new Map<string, string>()`.
- Walks through each `m` in the models:
  - Calls `proofFileOf(m)`.
  - If the model source by proof does not contain the pf, saves the pf in the model source by proof.
- Transforms each item of `proofFiles(root)
    .filter((f) => !unitProofFiles.has(f) && (scope === "project" || modelSourceByProof.has(f)))`.

*Source: [units.ts:1042–1052](../../../../packages/vibestack/src/units.ts#L1042-L1052)*
