# solana.ts

*Source: [packages/vibestack/src/targets/solana.ts](../../../../../packages/vibestack/src/targets/solana.ts) · TypeScript · rev `a3cd49d3e8bd`*

## Types & Contracts

- **`MetaParityTarget`** *(interface)* — readonly `subject: string`, readonly `unboundedCode: "arg-unbounded-int" | "account-unbounded-int"`, readonly `mismatchCode: "arg-type-mismatch" | "account-field-type-mismatch"` · [solana.ts:156–160](../../../../../packages/vibestack/src/targets/solana.ts#L156-L160)
- **`SolanaReplayPrep`** *(interface)* — readonly `payload: string`, readonly `cacheEntry: Awaited<ReturnType<typeof entry>> | undefined`, readonly `passMessage: string` · [solana.ts:556–560](../../../../../packages/vibestack/src/targets/solana.ts#L556-L560)

## Behavior

### `cargoExtraDirs()`

*Returns `string[]`.*

Returns `[ path.join(os.homedir(), ".cargo", "bin"), path.join(os.homedir(), ".local", "share", "s…`.

*Source: [solana.ts:67–72](../../../../../packages/vibestack/src/targets/solana.ts#L67-L72)*

### `findBinary(name)`

*Takes `name: string`; returns `string | undefined`.*

Returns the result of `findBinaryIn(name, cargoExtraDirs())`.

*Source: [solana.ts:74–76](../../../../../packages/vibestack/src/targets/solana.ts#L74-L76)*

### `isSolanaFile(name)`

*Takes `name: string`; returns `boolean`.*

Returns `name.endsWith(".rs") || name === "Anchor.toml" || name === "Cargo.toml" || name === "Carg…`.

*Source: [solana.ts:78–84](../../../../../packages/vibestack/src/targets/solana.ts#L78-L84)*

### `collectSolanaFiles(dir)`

*Takes `dir: string`; returns `string[]`.*

Returns the result of `collectOwnerFiles(dir, SKIP_DIRS, isSolanaFile)`.

*Source: [solana.ts:86–88](../../../../../packages/vibestack/src/targets/solana.ts#L86-L88)*

### `discoverIdlFiles(ownerDir)`

*Takes `ownerDir: string`; returns `string[]`.*

- Computes `found` as `[]`.
- Calls `path.join(ownerDir, "codama.json")` (as `codamaCfg`).
- **If** `fs.existsSync(codamaCfg)`:
  - **Tries the following:**
    - Calls `JSON.parse(fs.readFileSync(codamaCfg, "utf8"))` (as `parsed`).
    - **If** `parsed.idl` is a string:
      - Calls `path.resolve(ownerDir, parsed.idl)` (as `resolved`).
      - If `fs.existsSync(resolved)`, calls `found.push(resolved)`.
    **On failure:** handles it with ``.
- Calls `path.join(ownerDir, "target", "idl")` (as `targetIdlDir`).
- **If** `fs.existsSync(targetIdlDir)`:
  - **For const item of fs.readdirSync(targetIdlDir).sort():**
    - If `item.endsWith(".json")`, calls `found.push(path.join(targetIdlDir, item))`.
- Calls `path.join(ownerDir, "idl.json")` (as `rootIdl`).
- If `fs.existsSync(rootIdl)`, calls `found.push(rootIdl)`.
- Returns `[...new Set(found)]`.

*Source: [solana.ts:90–113](../../../../../packages/vibestack/src/targets/solana.ts#L90-L113)*

### `discoverCodamaSdkDirs(ownerDir)`

*Takes `ownerDir: string`; returns `string[]`.*

- Calls `path.join(ownerDir, "codama.json")` (as `codamaCfg`).
- Returns `[]` if `!fs.existsSync(codamaCfg)`.
- Computes `parsed` as `undefined`.
- Tries to updates `parsed = JSON.parse(fs.readFileSync(codamaCfg, "utf8")) as Record<st…`; if that fails, returns `[]`.
- Computes `found` as `[]`.
- If `parsed.sdkDir` is a string and `parsed.sdkDir.trim()`, calls `found.push(path.resolve(ownerDir, parsed.sdkDir.trim()))`.
- Computes `scripts` as `parsed.scripts`.
- **If** `scripts` and `scripts` is an object and `!Array.isArray(scripts)`:
  - **For const entryCfg of Object.values(scripts as Record<string, unknown>):**
    - If `entryCfg` is missing or false or `entryCfg` is not an object or `Array.isArray(entryCfg)`, reads `continue;`.
    - Computes `args` as `(entryCfg as { args?: unknown }).args`.
    - If `!Array.isArray(args)`, reads `continue;`.
    - **For const arg of args:**
      - If `arg` is not a string or `!arg.trim()`, reads `continue;`.
      - Calls `path.resolve(ownerDir, arg.trim())` (as `resolved`).
      - If `fs.existsSync(resolved)` and `readRecordedSdkHash(resolved)` is not `undefined`, calls `found.push(resolved)`.
- Returns `[...new Set(found)]`.

*Source: [solana.ts:115–144](../../../../../packages/vibestack/src/targets/solana.ts#L115-L144)*

### `collectCodamaSdkMarkerFiles(ownerDir)`

*Takes `ownerDir: string`; returns `string[]`.*

- Computes `files` as `[]`.
- **For const sdkDir of discoverCodamaSdkDirs(ownerDir):**
  - **For const name of [".vibestack-idl-hash", "codama.hash", ".idl-hash…:**
    - Calls `path.join(sdkDir, name)` (as `candidate`).
    - If `fs.existsSync(candidate)`, calls `files.push(candidate)`.
- Returns `files`.

*Source: [solana.ts:146–155](../../../../../packages/vibestack/src/targets/solana.ts#L146-L155)*

### `checkMetaKindParity(kind, codamaNode, definedTypes, target, issues)`

*Takes `kind: string`, `codamaNode: CodamaTypeNode`, `definedTypes: ReadonlyMap<string, CodamaTypeNode>`, `target: MetaParityTarget`, `issues: CodamaParityIssue[]`.*

- Computes `{ subject, unboundedCode, mismatchCode }` as `target`.
- Calls `unwrapCodamaType(codamaNode, definedTypes)` (as `actual`).
- Computes `intFmt` as `SOLANA_INT_FORMATS[kind]`.
- If `intFmt`, returns the result of `checkScalarCodamaParity({ kind: "int", format: intFmt }, actual, subject, unboundedCode…`.
- If `PUBKEY_ALIASES` already contains `kind`, returns the result of `checkScalarCodamaParity({ kind: "pubkey" }, actual, subject, unboundedCode, mismatchCod…`.
- If `BYTES_ALIASES` already contains `kind`, returns the result of `checkScalarCodamaParity({ kind: "bytes" }, actual, subject, unboundedCode, mismatchCode…`.
- If `kind` is "int" or `kind` is "SafeInt" or `kind` is "BigInt", returns the result of `checkScalarCodamaParity({ kind: "unbounded-int", label: kind }, actual, subject, unboun…`.
- If `kind` is "bool", returns the result of `checkScalarCodamaParity({ kind: "bool" }, actual, subject, unboundedCode, mismatchCode,…`.
- If `kind` is "str", returns the result of `checkScalarCodamaParity({ kind: "str" }, actual, subject, unboundedCode, mismatchCode, …`.
- Calls `/^(?:List|Set)\[(.+)\]$/.exec(kind)` (as `listMatch`).
- **If** `listMatch`:
  - Calls `checkCodamaArrayNode(actual, subject, mismatchCode, issues)` (as `item`).
  - If `item`, calls `checkMetaKindParity(listMatch[1], item, definedTypes, { ...target, subject: `${subject}…`.

*Source: [solana.ts:162–185](../../../../../packages/vibestack/src/targets/solana.ts#L162-L185)*

### `checkSpecMetaAgainstIdl(meta, idl, unmodeledInstructions)`

*Takes `meta: SolanaSpecMeta`, `unmodeledInstructions: readonly string[]`; returns `CodamaParityIssue[]`.*

- Computes `issues` as `[]`.
- Computes `root` as `undefined`.
- Tries to updates `root = normalizeToCodama(idl)`; if that fails, returns `[{ code: "invalid-idl", severity: "error", subject: meta.module, message: error instanceo…`.
- Computes `program` as `root.program`.
- Calls `indexDefinedTypes(program)` (as `definedTypes`).
- Computes `unmodeled` as `new Set(unmodeledInstructions.map((n) => normalizeName(n)))`.
- Computes `ixByNorm` as `new Map(program.instructions.map((ix) => [normalizeName(ix.name), ix]))`.
- Computes `matchedIxs` as `new Set<string>()`.
- **For const ixMeta of meta.instructions:**
  - Calls `ixByNorm.get(ixMeta.normalizedName)` (as `ix`).
  - **If** `ix` is missing or false:
    - Calls `issues.push({ code: "instruction-missing", severity: "error", subject: ixMeta.name, mes…`.
    - Reads `continue;`.
  - Calls `matchedIxs.add(ixMeta.normalizedName)`.
  - **If** `ixMeta.hasSigner`:
    - Calls `ix.accounts.some((a) => a.isSigner === true)` (as `hasRequiredSigner`).
    - **If** `hasRequiredSigner` is missing or false:
      - Calls `ix.accounts.some((a) => a.isSigner === "either")` (as `hasEither`).
      - Calls `issues.push({ code: hasEither ? "signer-ambiguous" : "signer-missing", severity: "error…`.
  - Computes `accountNames` as `new Set(ix.accounts.map((a) => normalizeName(a.name)))`.
  - Computes `argsByNorm` as `new Map(ix.arguments.map((a) => [normalizeName(a.name), a]))`.
  - Computes `matchedArgs` as `new Set<string>()`.
  - **For const param of ixMeta.params:**
    - Calls `normalizeName(param.name)` (as `pNorm`).
    - Calls `argsByNorm.get(pNorm)` (as `idlArg`).
    - **If** `idlArg`:
      - Calls `matchedArgs.add(pNorm)`.
      - Calls `checkMetaKindParity( param.kind, idlArg.type, definedTypes, { subject: `${ixMeta.name}.…`.
    - **Otherwise:**
      - **If** `PUBKEY_ALIASES` already contains `param.kind` and `accountNames` already contains `pNorm`:
        - Reads `continue;`.
      - **Otherwise:**
        - **If** `param.kind` is "int" or `param.kind` is "SafeInt" or `param.kind` is "BigInt":
          - Calls `issues.push({ code: "arg-unbounded-int", severity: "error", subject: `${ixMeta.name}.${…`.
        - **Otherwise:**
          - Calls `issues.push({ code: "arg-missing", severity: "error", subject: `${ixMeta.name}.${param.…`.
  - **For const idlArg of ix.arguments:**
    - Calls `normalizeName(idlArg.name)` (as `aNorm`).
    - If `matchedArgs` does not contain `aNorm` and `aNorm` is not "discriminator", calls `issues.push({ code: "arg-extra", severity: "error", subject: `${ix.name}.${idlArg.name}…`.
- **For const ix of program.instructions:**
  - Calls `normalizeName(ix.name)` (as `norm`).
  - If `matchedIxs` does not contain `norm` and `unmodeled` does not contain `norm`, calls `issues.push({ code: "instruction-undocumented", severity: "error", subject: ix.name, me…`.
- Computes `accountsByNorm` as `new Map(program.accounts.map((a) => [normalizeName(a.name), a]))`.
- **For const accMeta of meta.accounts:**
  - Computes `idlAcc` as `accountsByNorm.get(normalizeName(accMeta.name)) ?? (program.accounts.length === 1 ?…`.
  - Calls `resolveAccountFieldsOrReport(accMeta.name, idlAcc, definedTypes, issues)` (as `matchedAcc`).
  - If `matchedAcc` is missing or false, reads `continue;`.
  - Computes `{ idlAcc: resolvedAcc, fields: idlField…` as `matchedAcc`.
  - **For const field of accMeta.fields:**
    - Calls `idlFields.get(normalizeName(field.name))` (as `idlField`).
    - **If** `idlField` is missing or false:
      - Calls `issues.push({ code: "account-field-missing", severity: "error", subject: `${accMeta.nam…`.
      - Reads `continue;`.
    - Calls `checkMetaKindParity( field.kind, idlField.type, definedTypes, { subject: `${accMeta.nam…`.
- Computes `idlErrors` as `new Set(program.errors.map((e) => normalizeName(e.name)))`.
- **For const errName of meta.errors:**
  - Calls `normalizeName(errName)` (as `norm`).
  - Calls `norm.replace(/^can_/, "")` (as `stripped`).
  - Computes `candidates` as `[norm, `${norm}_failed`, stripped, `${stripped}_failed`, `${stripped}_refused`]`.
  - If `!candidates.some((c) => idlErrors.has(c))`, calls `issues.push({ code: "error-missing", severity: "error", subject: errName, message: `Err…`.
- Returns `issues`.

*Source: [solana.ts:187–339](../../../../../packages/vibestack/src/targets/solana.ts#L187-L339)*

### `solanaFastStamps(root, ownerDir, clock?)`

*Takes `root: string`, `ownerDir: string`, `clock: { maxCtimeMs: number }`; returns `readonly [string, string][]`.*

Returns the result of `computeOwnerFastStamps( root, [...collectSolanaFiles(ownerDir), ...discoverIdlFiles(own…`.

*Source: [solana.ts:341–348](../../../../../packages/vibestack/src/targets/solana.ts#L341-L348)*

### `solanaInputFingerprint(ownerDir, kind, mode)`

*Takes `ownerDir: string`, `kind: "types" | "tests" | "driver"`, `mode: TestProfile`; returns `string | undefined`.*

Returns the result of `computeOwnerFingerprint( ownerDir, [...collectSolanaFiles(ownerDir), ...discoverIdlFile…`.

*Source: [solana.ts:350–358](../../../../../packages/vibestack/src/targets/solana.ts#L350-L358)*

### `toolVersion(name, args, cwd)`

*Takes `name: string`, `args: string[]`, `cwd: string`; returns `Promise<string | undefined>`.*

Returns the result of `probeToolVersion(findBinary(name), args, cwd)`.

*Source: [solana.ts:360–362](../../../../../packages/vibestack/src/targets/solana.ts#L360-L362)*

### `fingerprintSolidityOrSolanaToolVersions(ownerDir)`

*Takes `ownerDir: string`; asynchronously returns `Promise<TargetFingerprint>`.*

- Computes `cwd` as `fs.existsSync(ownerDir) ? ownerDir : process.cwd()`.
- Runs `toolVersion("rustc", ["--version"], cwd)` and `toolVersion("cargo", ["--version"], cwd)` and `toolVersion("anchor", ["--version"], cwd)` and `toolVersion("cargo-build-sbf", ["--version"], cwd)` and `findBinary("cargo-kani") ? toolVersion("cargo", ["kani", "-…` and `findBinary("cargo-audit") ? toolVersion("cargo", ["audit", …` and `findBinary("cargo-deny") ? toolVersion("cargo", ["deny", "-…` concurrently (as `[rustcVer, cargoVer, anchorVer, sbfVer,…`).
- Computes `extra` as `{}`.
- If `cargoVer`, updates `extra.cargo = cargoVer`.
- If `anchorVer`, updates `extra.anchor = anchorVer`.
- If `sbfVer`, updates `extra.sbf = sbfVer`.
- If `kaniVer`, updates `extra.kani = kaniVer`.
- If `auditVer`, updates `extra.audit = auditVer`.
- If `denyVer`, updates `extra.deny = denyVer`.
- **For const manifest of ["Anchor.toml", "Cargo.toml", "Cargo.lock", "coda…:**
  - Calls `path.join(ownerDir, manifest)` (as `full`).
  - If `fs.existsSync(full)`, updates `extra[manifest] = fileDigestIfExists(full)`.
- Returns `{ id: "solana", version: rustcVer ?? anchorVer ?? "unknown", extra, }`.

*Source: [solana.ts:364–391](../../../../../packages/vibestack/src/targets/solana.ts#L364-L391)*

### `readOwnerSpecMetas(ownerDir)`

*Takes `ownerDir: string`; returns `SolanaSpecMeta[]`.*

- Calls `path.join(ownerDir, "gen")` (as `genDir`).
- Computes `metas` as `[]`.
- Returns `metas` if `!fs.existsSync(genDir)`.
- **For const file of fs.readdirSync(genDir).sort():**
  - If `!file.endsWith("_spec_meta.json")`, reads `continue;`.
  - Tries to call `metas.push(JSON.parse(fs.readFileSync(path.join(genDir, file), "utf8")) as SolanaSpecMe…`; if that fails, reads `continue;`.
- Returns `metas`.

*Source: [solana.ts:393–406](../../../../../packages/vibestack/src/targets/solana.ts#L393-L406)*

### `evaluateCodamaIdlFiles(idlFiles, sdkDirs, checkParsed, summaryForCount, hashCheck)`

*Takes `idlFiles: readonly string[]`, `sdkDirs: readonly string[]`, `checkParsed: (parsed: unknown) => CodamaParityIssue[]`, `summaryForCount: (count: number) => string`, `hashCheck: boolean`; returns `StageOutcome | undefined`.*

- Computes `allIssues` as `[]`.
- **For const idlFile of idlFiles:**
  - Computes `parsed` as `undefined`.
  - **Tries the following:**
    - Updates `parsed = JSON.parse(fs.readFileSync(idlFile, "utf8")) as unknown`.
    - If `hashCheck`, calls `computeIdlHash(parsed)`.
    **If `error (error)` occurs:**
      - Calls `allIssues.push({ code: "invalid-idl", severity: "error", subject: path.basename(idlFile…`.
      - Reads `continue;`.
  - Calls `allIssues.push(...checkParsed(parsed))`.
  - **For const sdkDir of sdkDirs:**
    - Calls `checkCodamaSdkHash(parsed, { sdkDir, subject: path.basename(idlFile) })` (as `sdkIssue`).
    - If `sdkIssue`, calls `allIssues.push(sdkIssue)`.
- Returns `undefined` if `allIssues.length` is missing or false.
- Returns `{ ok: false, summary: summaryForCount(allIssues.length), detail: allIssues.map((i) => `[$…`.

*Source: [solana.ts:408–443](../../../../../packages/vibestack/src/targets/solana.ts#L408-L443)*

### `runCodamaTypecheckParity(ownerDir)`

*Takes `ownerDir: string`; returns `StageOutcome | undefined`.*

Calls `discoverIdlFiles(ownerDir)` (as `idlFiles`), returns `undefined` if `idlFiles.length` is missing or false, calls `readOwnerSpecMetas(ownerDir)` (as `metas`), and returns the result of `evaluateCodamaIdlFiles( idlFiles, discoverCodamaSdkDirs(ownerDir), (parsed) => metas.fl…`.

*Source: [solana.ts:445–456](../../../../../packages/vibestack/src/targets/solana.ts#L445-L456)*

### `typecheckSolanaOwner(req)`

*Takes `req: TypecheckRequest`; asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `SOLANA_MANIFESTS.some((m) => fs.existsSync(path.join(req.ownerDir, m)))` (as `hasManifest`).
- Returns `undefined` if `hasManifest` is missing or false.
- Calls `isFormatSkipped(req.owner.stages)` (as `skipFormat`).
- Awaits `fingerprintSolidityOrSolanaToolVersions(req.ownerDir)` (as `fp`).
- Calls `solanaInputFingerprint(req.ownerDir, "types", "normal")` (as `inputs`).
- Computes `kept` as `inputs ? await entry(req.root, "types", req.dirPrefix, { format: "solana-types-v3",…`.
- Returns `{ ok: true, summary: "Solana program passes policy lint, Codama parity, and cargo clippy"…` if `kept` and `recall<boolean>(req.memory, kept)`.
- Calls `path.join(req.ownerDir, "Cargo.toml")` (as `cargoToml`).
- Calls `fs.existsSync(cargoToml)` (as `hasCargo`).
- Computes `targetFlags` as `hasCargo ? (isWorkspaceManifest(cargoToml) ? ["--workspace"] : ["--manifest-path", …`.
- Computes `fmtArgs` as `!skipFormat && hasCargo && findBinary("rustfmt") ? resolveUserCargoFmtArgs(req.owne…`.
- Computes `clippyConfDir` as `hasCargo ? ensureClippyConfDir(req.root, req.ownerDir) : undefined`.
- Runs `policyLintStageFailure(req.ownerDir, "solana")` and `Promise.resolve(runCodamaTypecheckParity(req.ownerDir))` and `fmtArgs ? runCargoCommand(fmtArgs, req.ownerDir, undefined,…` and `hasCargo ? runStrictCargoClippy({ targetFlags, ownerDir: re…` concurrently (as `[policyFailure, parityFailure, fmtRes, …`).
- Returns `policyFailure` if `policyFailure`.
- Returns `parityFailure` if `parityFailure`.
- Returns `{ ok: false, summary: "Solana program failed cargo fmt --check", detail: fmtRes.output, c…` if `fmtRes` and `fmtRes.ok` is missing or false.
- Returns `clippyFailure` if `clippyFailure`.
- If `kept`, calls `store(req.memory, kept, true)`.
- Returns `{ ok: true, summary: "Solana program passes policy lint, Codama parity, and cargo clippy"…`.

*Source: [solana.ts:458–527](../../../../../packages/vibestack/src/targets/solana.ts#L458-L527)*

### `isSolanaGenInWorkspace(ownerDir, cargoToml)`

*Takes `ownerDir: string`, `cargoToml: string`; returns `boolean`.*

- Returns `false` if `!fs.existsSync(cargoToml)` or `!isWorkspaceManifest(cargoToml)`.
- **Tries the following:**
  - Calls `fs.readFileSync(cargoToml, "utf8")` (as `content`).
  - Computes `membersBlock` as `/\bmembers\s*=\s*\[([\s\S]*?)\]/.exec(content)?.[1] ?? ""`.
  - Calls `path.resolve(ownerDir, "gen")` (as `genAbs`).
  - **For const match of membersBlock.matchAll(/["']([^"']+)["']/g):**
    - Computes `pattern` as `match[1]`.
    - Returns `true` if `!pattern.includes("*")` and `path.resolve(ownerDir, pattern)` is `genAbs`.
  **On failure:**
    - Returns `false`.
- Returns `false`.

*Source: [solana.ts:529–543](../../../../../packages/vibestack/src/targets/solana.ts#L529-L543)*

### `buildSolanaReplayCargoArgs(ownerDir)`

*Takes `ownerDir: string`; returns `string[] | undefined`.*

- Calls `path.join(ownerDir, "gen", "Cargo.toml")` (as `genManifest`).
- Returns `undefined` if `!fs.existsSync(genManifest)`.
- Calls `path.join(ownerDir, "Cargo.toml")` (as `ownerManifest`).
- **If** `isSolanaGenInWorkspace(ownerDir, ownerManifest)`:
  - Calls `readRawCargoPackageName(genManifest)` (as `pkg`).
  - Returns `["test", "-p", pkg, "--test", "solana_replay", "--", "--nocapture"]` if `pkg`.
- Returns `["test", "--manifest-path", genManifest, "--test", "solana_replay", "--", "--nocapture"]`.

*Source: [solana.ts:545–554](../../../../../packages/vibestack/src/targets/solana.ts#L545-L554)*

### `encodeTraceJsonl(moduleName, traces)`

*Takes `moduleName: string`, `traces: ReplayRequest["traces"]`; returns `string`.*

Returns ``${traces.map((trace) => JSON.stringify({ module: moduleName, trace }, (_k, v) => (typeof…`.

*Source: [solana.ts:562–564](../../../../../packages/vibestack/src/targets/solana.ts#L562-L564)*

### `prepareSolanaReplay(req)`

*Takes `req: ReplayRequest`; asynchronously returns `Promise<{ readonly immediate: StageOutcome; } | SolanaReplayPrep>`.*

- Calls `path.join(req.ownerDir, "gen", "Cargo.toml")` (as `genManifest`).
- Returns `{ immediate: { ok: false, summary: `missing generated Solana crate at ${genManifest}`, ca…` if `!fs.existsSync(genManifest)`.
- Calls `encodeTraceJsonl(req.spec.name, req.traces)` (as `payload`).
- Calls `path.join(req.ownerDir, "gen")` (as `genDir`).
- Calls `collectOwnerFiles(genDir, SKIP_DIRS, (n) => n.endsWith(".rs") || n === "Cargo.toml")` (as `genFiles`).
- Calls `computeOwnerFingerprint(genDir, genFiles, "solana-replay-v1", "tests", "normal")` (as `genFp`).
- Awaits `fingerprintSolidityOrSolanaToolVersions(req.ownerDir)` (as `toolFp`).
- Calls `path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/")` (as `relOwner`).
- Computes `cacheEntry` as `genFp ? await entry(req.root, "action", `solana-replay:${relOwner}:${req.spec.name}…`.
- Computes `passMessage` as ``generated Solana core agrees with Quint on ${req.traces.length} traces${req.wireRo…`.
- Returns `{ immediate: { ok: true, summary: `${passMessage} (cached)`, cacheable: true } }` if `cacheEntry` and `recall<boolean>(req.memory, cacheEntry)`.
- Returns `{ payload, cacheEntry, passMessage }`.

*Source: [solana.ts:566–591](../../../../../packages/vibestack/src/targets/solana.ts#L566-L591)*

### `executeSolanaReplayGroup(items)`

*Takes `items: readonly ({ readonly req: ReplayRequest; readon…`.*

- Returns if `items.length` is missing or false.
- Computes `lead` as `items[0]!.req`.
- Calls `buildSolanaReplayCargoArgs(lead.ownerDir)` (as `cargoArgs`).
- **If** `cargoArgs` is missing or false:
  - **For const item of items:**
    - Calls `item.resolve({ ok: false, summary: "missing generated Solana crate", cacheable: false })`.
  - Returns.
- Computes `runBatch` as `async (subset: typeof items, suffix: string) => { const file = path.join(cacheDirec…`.
- Computes `tag` as `items.length === 1 ? lead.spec.name : `grp-${digest(items.map((i) => i.req.spec.nam…`.
- Awaits `runBatch(items, tag)` (as `combined`).
- **If** `combined.ok`:
  - **For const item of items:**
    - If `item.cacheEntry`, calls `store(item.req.memory, item.cacheEntry, true)`.
    - Calls `item.resolve({ ok: true, summary: item.passMessage, cacheable: true })`.
  - Returns.
- **If** `items.length` is `1`:
  - Calls `items[0]!.resolve({ ok: false, summary: `generated Solana core disagreed with Quint on …`.
  - Returns.
- **For const item of items:**
  - Awaits `runBatch([item], item.req.spec.name)` (as `single`).
  - **If** `single.ok`:
    - If `item.cacheEntry`, calls `store(item.req.memory, item.cacheEntry, true)`.
    - Calls `item.resolve({ ok: true, summary: item.passMessage, cacheable: true })`.
  - **Otherwise:**
    - Calls `item.resolve({ ok: false, summary: `generated Solana core disagreed with Quint on ${ite…`.

*Source: [solana.ts:593–656](../../../../../packages/vibestack/src/targets/solana.ts#L593-L656)*

### `replaySolanaBatch(reqs)`

*Takes `reqs: readonly ReplayRequest[]`; asynchronously returns `Promise<StageOutcome[]>`.*

Returns the result of `runGroupedReplayBatch(reqs, prepareSolanaReplay, executeSolanaReplayGroup)`.

*Source: [solana.ts:658–660](../../../../../packages/vibestack/src/targets/solana.ts#L658-L660)*

### `replaySolanaOwner(req)`

*Takes `req: ReplayRequest`; asynchronously returns `Promise<StageOutcome>`.*

Awaits `replaySolanaBatch([req])` (as `[outcome]`), then returns `outcome ?? { ok: false, summary: `Solana replay produced no outcome for ${req.spec.name}`…`.

*Source: [solana.ts:662–665](../../../../../packages/vibestack/src/targets/solana.ts#L662-L665)*

### `solanaProptestCasesForMode(mode)`

*Takes `mode: TestProfile`; returns `number`.*

Returns `mode === "nightly" ? 2048 : 256`.

*Source: [solana.ts:667–669](../../../../../packages/vibestack/src/targets/solana.ts#L667-L669)*

### `testSolanaOwner(req)`

*Takes `req: TestRequest`; asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `path.join(req.ownerDir, "Cargo.toml")` (as `cargoToml`).
- Calls `path.join(req.ownerDir, "gen", "Cargo.toml")` (as `genManifest`).
- Calls `fs.existsSync(cargoToml)` (as `hasOwner`).
- Computes `proptestEnabled` as `req.owner.faces.proptest !== false`.
- Computes `hasGenProps` as `proptestEnabled && fs.existsSync(genManifest) && fs.existsSync(path.join(req.ownerD…`.
- Returns `undefined` if `hasOwner` is missing or false and `hasGenProps` is missing or false.
- Awaits `fingerprintSolidityOrSolanaToolVersions(req.ownerDir)` (as `toolFp`).
- Calls `solanaInputFingerprint(req.ownerDir, "tests", req.mode)` (as `inputHash`).
- Computes `cacheRec` as `!req.fresh && inputHash ? await entry(req.root, "tests", req.dirPrefix, { format: "…`.
- Returns `{ ok: true, summary: "Solana Mollusk/unit tests pass (cached)", detail: "", cacheable: tr…` if `cacheRec` and `recall<boolean>(req.memory, cacheRec)`.
- Calls `Boolean(findBinary("cargo-nextest"))` (as `useNextest`).
- Computes `runner` as `useNextest ? ["nextest", "run", "--no-tests=pass"] : ["test"]`.
- Computes `wsMode` as `hasOwner && isWorkspaceManifest(cargoToml)`.
- Computes `suites` as `[]`.
- **If** `hasOwner`:
  - Computes `ownerArgs` as `wsMode ? [...runner, "--workspace"] : [...runner, "--manifest-path", cargoToml]`.
  - If `useNextest` is missing or false and `!workspaceHasDoctests(req.ownerDir)`, calls `ownerArgs.push("--all-targets")`.
  - Calls `suites.push({ args: ownerArgs, failMsg: "Solana Mollusk/unit tests failed" })`.
- If `hasGenProps` and `!(wsMode && isSolanaGenInWorkspace(req.ownerDir, cargoToml))`, calls `suites.push({ args: [...runner, "--manifest-path", genManifest, "--test", "solana_prope…`.
- Computes `testEnv` as `{ ...(process.env.PROPTEST_CASES ? {} : { PROPTEST_CASES: String(solanaProptestCase…`.
- **For const suite of suites:**
  - Awaits `runCargoCommand(suite.args, req.ownerDir, testEnv, req.memory.actionSignal)` (as `res`).
  - Returns `{ ok: false, summary: suite.failMsg, detail: res.output, cacheable: false }` if `res.ok` is missing or false.
- If `cacheRec`, calls `store(req.memory, cacheRec, true)`.
- Returns `{ ok: true, summary: `Solana Mollusk/unit tests pass${useNextest ? " (nextest)" : ""}`, d…`.

*Source: [solana.ts:671–727](../../../../../packages/vibestack/src/targets/solana.ts#L671-L727)*

### `findAnchorRoot(ownerDir)`

*Takes `ownerDir: string`; returns `string | undefined`.*

Returns `ownerDir` if `fs.existsSync(path.join(ownerDir, "Anchor.toml"))`, calls `resolveCargoWorkspaceRoot(ownerDir)` (as `wsRoot`), returns `wsRoot` if `fs.existsSync(path.join(wsRoot, "Anchor.toml"))`, and returns `undefined`.

*Source: [solana.ts:729–734](../../../../../packages/vibestack/src/targets/solana.ts#L729-L734)*

### `cargoUsesAnchorLang(ownerDir)`

*Takes `ownerDir: string`; returns `boolean`.*

- Calls `path.join(ownerDir, "Cargo.toml")` (as `cargoToml`).
- Returns `false` if `!fs.existsSync(cargoToml)`.
- Tries to returns the result of `/\banchor-lang\b/.test(fs.readFileSync(cargoToml, "utf8"))`; if that fails, returns `false`.

*Source: [solana.ts:736–744](../../../../../packages/vibestack/src/targets/solana.ts#L736-L744)*

### `checkAnchorIdlDrift(ownerDir, root, signal?)`

*Takes `ownerDir: string`, `root: string`, `signal: AbortSignal`; asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `findAnchorRoot(ownerDir)` (as `anchorRoot`).
- Returns `undefined` if `anchorRoot` is missing or false or `!cargoUsesAnchorLang(ownerDir)`.
- Calls `findBinary("anchor")` (as `anchorExe`).
- Returns `undefined` if `anchorExe` is missing or false.
- Calls `discoverIdlFiles(ownerDir)` (as `committedFiles`).
- Returns `undefined` if `committedFiles.length` is missing or false.
- Calls `cacheDirectory(root)` (as `outDir`).
- Calls `fs.mkdirSync(outDir, { recursive: true })`.
- Calls `path.join(outDir, `anchor-idl-${digest(ownerDir).slice(0, 8)}.json`)` (as `builtPath`).
- If `fs.existsSync(builtPath)`, calls `fs.rmSync(builtPath, { force: true })`.
- Awaits `exec(anchorExe, ["idl", "build", "--out", builtPath], anchorRoot, process.env, undefine…` (as `r`).
- **If** `r.status` is not `0` or `r.stopped` or `!fs.existsSync(builtPath)`:
  - Calls ``${r.stdout}\n${r.stderr}`.trim()` (as `out`).
  - Returns `{ ok: false, summary: "Anchor IDL build failed during drift check", detail: r.stopped ? `…`.
- Computes `builtHash` as `undefined`.
- Tries to updates `builtHash = computeIdlHash(JSON.parse(fs.readFileSync(builtPath, "utf8"…`; if that fails, returns `{ ok: false, summary: "Anchor IDL build produced invalid JSON", detail: error instanceof …`.
- **For const idlFile of committedFiles:**
  - **Tries the following:**
    - Calls `computeIdlHash(JSON.parse(fs.readFileSync(idlFile, "utf8")) as unknown)` (as `committedHash`).
    - Returns `{ ok: true, summary: "Anchor IDL matches committed IDL", detail: "", cacheable: true }` if `committedHash` is `builtHash`.
    **On failure:**
      - Reads `continue;`.
- Returns `{ ok: false, summary: "Anchor IDL drift detected: committed IDL does not match `anchor id…`.

*Source: [solana.ts:746–803](../../../../../packages/vibestack/src/targets/solana.ts#L746-L803)*

### `parseCargoAuditJson(stdout)`

*Takes `stdout: string`; returns `{ readonly ok: boolean; readonly advisories: readonly string[]; }`.*

- Calls `stdout.indexOf("{")` (as `start`).
- Returns `{ ok: false, advisories: ["[parse-error] cargo-audit produced no JSON output"] }` if `start` is below `0`.
- **Tries the following:**
  - Calls `JSON.parse(stdout.slice(start))` (as `parsed`).
  - Returns `{ ok: false, advisories: ["[parse-error] cargo-audit JSON report is missing `vulnerabilit…` if `parsed` is missing or false or `parsed` is not an object or `!("vulnerabilities" in parsed)`.
  - Computes `list` as `Array.isArray(parsed.vulnerabilities?.list) ? parsed.vulnerabilities.list : []`.
  - Calls `list.map((v) => { const id = v.advisory?.id ?? "RUSTSEC"; const title = v.advisory?.tit…` (as `advisories`).
  - Returns `{ ok: advisories.length === 0, advisories }`.
  **If `error (error)` occurs:**
    - Returns `{ ok: false, advisories: [`[parse-error] cargo-audit produced malformed JSON: ${error ins…`.

*Source: [solana.ts:805–833](../../../../../packages/vibestack/src/targets/solana.ts#L805-L833)*

### `findCargoLockfile(ownerDir)`

*Takes `ownerDir: string`; returns `string | undefined`.*

- Calls `path.join(ownerDir, "Cargo.lock")` (as `local`).
- Returns `local` if `fs.existsSync(local)`.
- Calls `path.join(resolveCargoWorkspaceRoot(ownerDir), "Cargo.lock")` (as `ws`).
- Returns `ws` if `fs.existsSync(ws)`.
- Returns `undefined`.

*Source: [solana.ts:835–841](../../../../../packages/vibestack/src/targets/solana.ts#L835-L841)*

### `runCargoSecurityAudit(req, explicit)`

*Takes `req: VerifyRequest`, `explicit: boolean`; asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `findCargoLockfile(req.ownerDir)` (as `lockfile`).
- **If** `lockfile` is missing or false:
  - Returns `undefined` if `explicit` is missing or false.
  - Returns `{ ok: true, summary: "Cargo security audit skipped (no Cargo.lock found)", detail: "", ca…`.
- Computes `hasDenyCfg` as `fs.existsSync(path.join(req.ownerDir, "deny.toml")) || fs.existsSync(path.join(reso…`.
- Computes `denyExe` as `hasDenyCfg ? findBinary("cargo-deny") : undefined`.
- Calls `findBinary("cargo-audit")` (as `auditExe`).
- **If** `denyExe` is missing or false and `auditExe` is missing or false:
  - Returns `undefined` if `explicit` is missing or false.
  - Calls `Boolean(process.env.CI)` (as `strict`).
  - Returns `{ ok: !strict, summary: strict ? "cargo-audit is not installed (required when verify is \…`.
- Computes `summaries` as `[]`.
- **If** `denyExe`:
  - Awaits `runCargoCommand(["deny", "check", "advisories"], req.ownerDir, undefined, req.memory.ac…` (as `r`).
  - Returns `{ ok: false, summary: "cargo-deny advisory check failed", detail: r.output, cacheable: fa…` if `r.ok` is missing or false.
  - Calls `summaries.push("cargo-deny passed")`.
- **If** `auditExe`:
  - Computes `offlineArgs` as `["audit", "-f", lockfile, "--json", "--no-fetch"]`.
  - Computes `baseArgs` as `process.env.VIBESTACK_OFFLINE === "1" ? offlineArgs : ["audit", "-f", lockfile, "--…`.
  - Awaits `exec(auditExe, baseArgs, req.ownerDir, process.env, undefined, req.memory.actionSignal)` (as `r`).
  - Computes `firstOut` as ``${r.stdout}\n${r.stderr}``.
  - If `r.status` is not `0` and `!r.stdout.includes('"vulnerabilities"')` and `!baseArgs.includes("--no-fetch")` and `/network|fetch|git|connect|resolve/i.test(…`, updates `r = await exec(auditExe, offlineArgs, req.ownerDir, process.env…`.
  - **If** `r.stopped` or `r.status` is not `0` and `!r.stdout.includes('"vulnerabilities"')`:
    - Calls ``${r.stdout}\n${r.stderr}`.trim()` (as `out`).
    - Returns `undefined` if `explicit` is missing or false and `/advisory database|couldn't fetch|not found/i.test(out)`.
    - Returns `{ ok: false, summary: "cargo-audit failed", detail: r.stopped ? `${r.stopped}\n${out}`.tr…`.
  - Calls `parseCargoAuditJson(r.stdout)` (as `parsed`).
  - Returns `{ ok: false, summary: `cargo-audit found ${parsed.advisories.length} advisory(ies)`, deta…` if `parsed.ok` is missing or false.
  - Calls `summaries.push("cargo-audit passed (0 advisories)")`.
- Returns `{ ok: true, summary: summaries.join("; "), detail: "", cacheable: true }`.

*Source: [solana.ts:843–910](../../../../../packages/vibestack/src/targets/solana.ts#L843-L910)*

### `verifySolanaOwner(req)`

*Takes `req: VerifyRequest`; asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `discoverIdlFiles(req.ownerDir)` (as `idlFiles`).
- Calls `discoverCodamaSdkDirs(req.ownerDir)` (as `sdkDirs`).
- **If** `idlFiles.length`:
  - Computes `ownedModules` as `new Set(readOwnerSpecMetas(req.ownerDir).map((m) => m.module))`.
  - Calls `[...req.models.values()].filter((model) => { if (model.kind || model.name === "num") re…` (as `activeModels`).
  - Calls `evaluateCodamaIdlFiles( idlFiles, sdkDirs, (parsed) => activeModels.flatMap((model) => …` (as `parityFail`).
  - Returns `parityFail` if `parityFail`.
- Computes `isNightly` as `(req as VerifyRequest & { readonly mode?: TestProfile }).mode === "nightly" || proc…`.
- Computes `mode` as `req.owner.stages.verify`.
- Computes `auditMode` as `req.owner.stages.audit`.
- Awaits `fingerprintSolidityOrSolanaToolVersions(req.ownerDir)` (as `fp`).
- Calls `solanaInputFingerprint(req.ownerDir, "types", isNightly ? "nightly" : "normal")` (as `inputs`).
- **If** `idlFiles.length` and `findAnchorRoot(req.ownerDir)` and `cargoUsesAnchorLang(req.ownerDir)` and `findBinary("anchor")`:
  - Computes `idlKept` as `inputs ? await entry(req.root, "action", `solana-verify-anchor-idl:${req.dirPrefix}…`.
  - **If** `idlKept` is missing or false or `!recall<boolean>(req.memory, idlKept)`:
    - Awaits `checkAnchorIdlDrift(req.ownerDir, req.root, req.memory.actionSignal)` (as `drift`).
    - Returns `drift` if `drift` and `drift.ok` is missing or false.
    - If `drift?.ok` and `idlKept`, calls `store(req.memory, idlKept, true)`.
- Computes `summaries` as `[]`.
- Computes `allCacheable` as `true`.
- Computes `collectOutcome` as `(outcome: StageOutcome | undefined): StageOutcome | undefined => { if (!outcome) re…`.
- **If** `mode` is "kani" or `mode` is "verus":
  - Computes `kept` as `inputs ? await entry(req.root, "action", `solana-verify-${mode}:${req.dirPrefix}`, …`.
  - Calls `collectOutcome(await runKaniOrVerusVerify({ mode, req, kept, allowMissingLocally: true,…` (as `failed`).
  - Returns `failed` if `failed`.
- Computes `hasTrident` as `fs.existsSync(path.join(req.ownerDir, "Trident.toml")) || fs.existsSync(path.join(r…`.
- **If** `hasTrident` and `isNightly`:
  - Calls `findBinary("trident")` (as `tridentExe`).
  - **If** `tridentExe` is missing or false:
    - Calls `collectOutcome({ ok: !process.env.CI, summary: "Trident skipped (not installed; install…` (as `failed`).
    - Returns `failed` if `failed`.
  - **Otherwise:**
    - Computes `kept` as `inputs ? await entry(req.root, "action", `solana-verify-trident:${req.dirPrefix}`, …`.
    - **If** `kept` and `recall<boolean>(req.memory, kept)`:
      - Calls `summaries.push("Trident fuzz campaign passed (cached)")`.
    - **Otherwise:**
      - Calls `collectOutcome(await runVerifyTool( tridentExe, ["fuzz", "run"], req.ownerDir, "Trident…` (as `failed`).
      - Returns `failed` if `failed`.
- **If** `auditMode` is not "skip" and `mode` is "audit" or `auditMode` is present:
  - Calls `collectOutcome(await runCargoSecurityAudit(req, mode === "audit"))` (as `failed`).
  - Returns `failed` if `failed`.
- Returns `{ ok: true, summary: summaries.join("; "), detail: "", cacheable: allCacheable }` if `summaries.length`.
- Returns `undefined`.

*Source: [solana.ts:912–1012](../../../../../packages/vibestack/src/targets/solana.ts#L912-L1012)*

### `solanaTarget`

*Returns `TargetBackend`.*

Computes `solanaTarget` as `{ id: "solana", label: "Solana (Anchor / Codama)", mode: "contract-conformance", ex…`.

*Source: [solana.ts:1014–1033](../../../../../packages/vibestack/src/targets/solana.ts#L1014-L1033)*
