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

*Takes `name` (`string`); returns `string | undefined`.*

Delegates to `findBinaryIn(name, cargoExtraDirs())`.

*Source: [solana.ts:74–76](../../../../../packages/vibestack/src/targets/solana.ts#L74-L76)*

### `isSolanaFile(name)`

*Takes `name` (`string`); returns `boolean`.*

Returns whether the name ends with ".rs" or the name is "Anchor.toml" or the name is "Cargo.toml" or the name is `"Carg…`.

*Source: [solana.ts:78–84](../../../../../packages/vibestack/src/targets/solana.ts#L78-L84)*

### `collectSolanaFiles(dir)`

*Takes `dir` (`string`); returns `string[]`.*

Delegates to `collectOwnerFiles(dir, SKIP_DIRS, isSolanaFile)`.

*Source: [solana.ts:86–88](../../../../../packages/vibestack/src/targets/solana.ts#L86-L88)*

### `discoverIdlFiles(ownerDir)`

*Takes `ownerDir` (`string`); returns `string[]`.*

- Sets the found to an empty list.
- Calls `path.join(ownerDir, "codama.json")`.
- When `fs.existsSync(codamaCfg)`:
  - Tries the following:
    - Calls `JSON.parse(fs.readFileSync(codamaCfg, "utf8"))`.
    - When the parsed's idl is a string:
      - Calls `path.resolve(ownerDir, parsed.idl)`.
      - If `fs.existsSync(resolved)`, appends the resolved to the found.
    On failure: handles it with ``.
- Calls `path.join(ownerDir, "target", "idl")`.
- When `fs.existsSync(targetIdlDir)`:
  - Walks through each item in `fs.readdirSync(targetIdlDir).sort()`:
    - If the item ends with ".json", appends `path.join(targetIdlDir, item)` to the found.
- Calls `path.join(ownerDir, "idl.json")`.
- If `fs.existsSync(rootIdl)`, appends the root idl to the found.
- Returns `[...new Set(found)]`.

*Source: [solana.ts:90–113](../../../../../packages/vibestack/src/targets/solana.ts#L90-L113)*

### `discoverCodamaSdkDirs(ownerDir)`

*Takes `ownerDir` (`string`); returns `string[]`.*

- Calls `path.join(ownerDir, "codama.json")`.
- Returns an empty list if `!fs.existsSync(codamaCfg)`.
- Sets the parsed to nothing (`undefined`).
- Tries to updates the parsed to whether `JSON.parse(fs.readFileSync(codamaCfg, "utf8")) as Record` is below `st…`; if that fails, returns an empty list.
- Sets the found to an empty list.
- If the parsed's sdk directory is a string and `parsed.sdkDir.trim()`, appends `path.resolve(ownerDir, parsed.sdkDir.trim())` to the found.
- Sets the scripts to the parsed's scripts.
- When the scripts exists and the scripts is an object and `!Array.isArray(scripts)`:
  - Walks through each entry config in `Object.values(scripts as Record<string, unknown>)`:
    - When the entry config exists or the entry config is not an object or `Array.isArray(entryCfg)`:
      - Sets the arguments to `(entryCfg as { args?: unknown }).args`.
      - When `Array.isArray(args)`:
        - Walks through each argument in the arguments:
          - When `!(typeof arg !== "string" || !arg.trim())`:
            - Calls `path.resolve(ownerDir, arg.trim())`.
            - If `fs.existsSync(resolved)` and `readRecordedSdkHash(resolved)` is not undefined, appends the resolved to the found.
- Returns `[...new Set(found)]`.

*Source: [solana.ts:115–144](../../../../../packages/vibestack/src/targets/solana.ts#L115-L144)*

### `collectCodamaSdkMarkerFiles(ownerDir)`

*Takes `ownerDir` (`string`); returns `string[]`.*

- Sets the files to an empty list.
- Walks through each sdk directory in `discoverCodamaSdkDirs(ownerDir)`:
  - Walks through each name in `[".vibestack-idl-hash", "codama.hash", ".idl-hash", "index.…`:
    - Calls `path.join(sdkDir, name)`.
    - If `fs.existsSync(candidate)`, appends the candidate to the files.
- Returns the files.

*Source: [solana.ts:146–155](../../../../../packages/vibestack/src/targets/solana.ts#L146-L155)*

### `checkMetaKindParity(kind, codamaNode, definedTypes, target, issues)`

*Takes `kind` (`string`), `codamaNode` (`CodamaTypeNode`), `definedTypes` (`ReadonlyMap<string, CodamaTypeNode>`), `target` (`MetaParityTarget`), and `issues` (`CodamaParityIssue[]`).*

- Sets `{ subject, unboundedCode, mismatchCode }` to the target.
- Calls `unwrapCodamaType(codamaNode, definedTypes)`.
- Sets the int fmt to the entry for the kind in SOLANA_INT_FORMATS.
- If the int fmt exists, delegates to `checkScalarCodamaParity({ kind: "int", format: intFmt }, actual, subject, unboundedCode…`.
- If the pubkey aliases (`PUBKEY_ALIASES`) already contains the kind, delegates to `checkScalarCodamaParity({ kind: "pubkey" }, actual, subject, unboundedCode, mismatchCod…`.
- If the bytes aliases (`BYTES_ALIASES`) already contains the kind, delegates to `checkScalarCodamaParity({ kind: "bytes" }, actual, subject, unboundedCode, mismatchCode…`.
- If the kind is "int" or the kind is "SafeInt" or the kind is "BigInt", delegates to `checkScalarCodamaParity({ kind: "unbounded-int", label: kind }, actual, subject, unboun…`.
- If the kind is "bool", delegates to `checkScalarCodamaParity({ kind: "bool" }, actual, subject, unboundedCode, mismatchCode,…`.
- If the kind is "str", delegates to `checkScalarCodamaParity({ kind: "str" }, actual, subject, unboundedCode, mismatchCode, …`.
- Calls `/^(?:List|Set)\[(.+)\]$/.exec(kind)`.
- When the list match exists:
  - Calls `checkCodamaArrayNode(actual, subject, mismatchCode, issues)`.
  - If the item exists, calls `checkMetaKindParity(listMatch[1], item, definedTypes, { ...target, subject: `${subject}…`.

*Source: [solana.ts:162–185](../../../../../packages/vibestack/src/targets/solana.ts#L162-L185)*

### `checkSpecMetaAgainstIdl(meta, idl, unmodeledInstructions?)`

*Takes `meta` (`SolanaSpecMeta`), `idl`, and optional `unmodeledInstructions` (`readonly string[]`); returns `CodamaParityIssue[]`.*

- Sets the issues to an empty list.
- Sets the root to nothing (`undefined`).
- Tries to updates the root to `normalizeToCodama(idl)`; if that fails, returns `[{ code: "invalid-idl", severity: "error", subject: meta.module, message: error instanceo…`.
- Sets the program to the root's program.
- Calls `indexDefinedTypes(program)`.
- Sets the unmodeled to `new Set(unmodeledInstructions.map((n) => normalizeName(n)))`.
- Sets the ix by norm to `new Map(program.instructions.map((ix) => [normalizeName(ix.name), ix]))`.
- Sets the matched ixs to whether `new Set<string>()`.
- Walks through each ix metadata in the metadata's instructions:
  - Looks up its normalized name in the ix by norm.
  - When the ix is missing:
    - Appends `{ code: "instruction-missing", severity: "error", subject: …` to the issues.
    - Skips to the next iteration.
  - Adds its normalized name to the matched ixs.
  - When `ixMeta.hasSigner`:
    - Calls `ix.accounts.some((a) => a.isSigner === true)`.
    - When the has required signer is missing:
      - Calls `ix.accounts.some((a) => a.isSigner === "either")`.
      - Appends `{ code: hasEither ? "signer-ambiguous" : "signer-missing", …` to the issues.
  - Sets the account names to `new Set(ix.accounts.map((a) => normalizeName(a.name)))`.
  - Sets the arguments by norm to `new Map(ix.arguments.map((a) => [normalizeName(a.name), a]))`.
  - Sets the matched arguments to whether `new Set<string>()`.
  - Walks through each parameter in its parameters:
    - Calls `normalizeName(param.name)`.
    - Looks up the p norm in the arguments by norm.
    - When the idl argument exists:
      - Adds the p norm to the matched arguments.
      - Calls `checkMetaKindParity( param.kind, idlArg.type, definedTypes, { subject: `${ixMeta.name}.…`.
    - Otherwise:
      - When the pubkey aliases (`PUBKEY_ALIASES`) already contains its kind and the account names already contains the p norm:
        - Skips to the next iteration.
      - Otherwise:
        - When it is an int or it is a SafeInt or it is a BigInt:
          - Appends `{ code: "arg-unbounded-int", severity: "error", subject: `$…` to the issues.
        - Otherwise:
          - Appends `{ code: "arg-missing", severity: "error", subject: `${ixMet…` to the issues.
  - Walks through each idl argument in the ix's arguments:
    - Calls `normalizeName(idlArg.name)`.
    - If the matched arguments does not contain the a norm and the a norm is not "discriminator", appends `{ code: "arg-extra", severity: "error", subject: `${ix.name…` to the issues.
- Walks through each ix in the program's instructions:
  - Calls `normalizeName(ix.name)`.
  - If the matched ixs does not contain the norm and the unmodeled does not contain the norm, appends `{ code: "instruction-undocumented", severity: "error", subj…` to the issues.
- Sets the accounts by norm to `new Map(program.accounts.map((a) => [normalizeName(a.name), a]))`.
- Walks through each acc metadata in the metadata's accounts:
  - Sets the idl acc to whether `accountsByNorm.get(normalizeName(accMeta.name)) ?? (program.accounts.length` is `1 ?…`.
  - Calls `resolveAccountFieldsOrReport(accMeta.name, idlAcc, definedTypes, issues)`.
  - When the matched acc exists:
    - Sets `{ idlAcc: resolvedAcc, fields: idlField…` to the matched acc.
    - Walks through each field in its fields:
      - Calls `idlFields.get(normalizeName(field.name))`.
      - When the idl field is missing:
        - Appends `{ code: "account-field-missing", severity: "error", subject…` to the issues.
        - Skips to the next iteration.
      - Calls `checkMetaKindParity( field.kind, idlField.type, definedTypes, { subject: `${accMeta.nam…`.
- Sets the idl errors to `new Set(program.errors.map((e) => normalizeName(e.name)))`.
- Walks through each error name in the metadata's errors:
  - Calls `normalizeName(errName)`.
  - Calls `norm.replace(/^can_/, "")`.
  - Sets the candidates to `[norm, `${norm}_failed`, stripped, `${stripped}_failed`, `${stripped}_refused`]`.
  - If `!candidates.some((c) => idlErrors.has(c))`, appends `{ code: "error-missing", severity: "error", subject: errNam…` to the issues.
- Returns the issues.

*Source: [solana.ts:187–339](../../../../../packages/vibestack/src/targets/solana.ts#L187-L339)*

### `solanaFastStamps(root, ownerDir, clock?)`

*Takes `root` (`string`), `ownerDir` (`string`), and optional `clock` (`{ maxCtimeMs: number }`); returns `readonly [string, string][]`.*

Delegates to `computeOwnerFastStamps( root, [...collectSolanaFiles(ownerDir), ...discoverIdlFiles(own…`.

*Source: [solana.ts:341–348](../../../../../packages/vibestack/src/targets/solana.ts#L341-L348)*

### `solanaInputFingerprint(ownerDir, kind, mode)`

*Takes `ownerDir` (`string`), `kind` (`"types" | "tests" | "driver"`), and `mode` (`TestProfile`); returns `string | undefined`.*

Delegates to `computeOwnerFingerprint( ownerDir, [...collectSolanaFiles(ownerDir), ...discoverIdlFile…`.

*Source: [solana.ts:350–358](../../../../../packages/vibestack/src/targets/solana.ts#L350-L358)*

### `toolVersion(name, args, cwd)`

*Takes `name` (`string`), `args` (`string[]`), and `cwd` (`string`); returns `Promise<string | undefined>`.*

Delegates to `probeToolVersion(findBinary(name), args, cwd)`.

*Source: [solana.ts:360–362](../../../../../packages/vibestack/src/targets/solana.ts#L360-L362)*

### `fingerprintSolidityOrSolanaToolVersions(ownerDir)`

*Takes `ownerDir` (`string`); asynchronously returns `Promise<TargetFingerprint>`.*

- Sets the working directory to the owner directory when `fs.existsSync(ownerDir)`, otherwise `process.cwd()`.
- Runs `toolVersion("rustc", ["--version"], cwd)` and `toolVersion("cargo", ["--version"], cwd)` and `toolVersion("anchor", ["--version"], cwd)` and `toolVersion("cargo-build-sbf", ["--version"], cwd)` and `findBinary("cargo-kani") ? toolVersion("cargo", ["kani", "-…` and `findBinary("cargo-audit") ? toolVersion("cargo", ["audit", …` and `findBinary("cargo-deny") ? toolVersion("cargo", ["deny", "-…` concurrently.
- Sets the extra to an empty object.
- If the cargo ver exists, updates `extra.cargo = cargoVer`.
- If the anchor ver exists, updates `extra.anchor = anchorVer`.
- If the sbf ver exists, updates `extra.sbf = sbfVer`.
- If the kani ver exists, updates `extra.kani = kaniVer`.
- If the audit ver exists, updates `extra.audit = auditVer`.
- If the deny ver exists, updates `extra.deny = denyVer`.
- Walks through each manifest in `["Anchor.toml", "Cargo.toml", "Cargo.lock", "codama.json"]`:
  - Calls `path.join(ownerDir, manifest)`.
  - If `fs.existsSync(full)`, updates `extra[manifest] = fileDigestIfExists(full)`.
- Returns `{ id: "solana", version: rustcVer ?? anchorVer ?? "unknown", extra, }`.

*Source: [solana.ts:364–391](../../../../../packages/vibestack/src/targets/solana.ts#L364-L391)*

### `readOwnerSpecMetas(ownerDir)`

*Takes `ownerDir` (`string`); returns `SolanaSpecMeta[]`.*

- Calls `path.join(ownerDir, "gen")`.
- Sets the metas to an empty list.
- Returns the metas if `!fs.existsSync(genDir)`.
- Walks through each file in `fs.readdirSync(genDir).sort()`:
  - When the file ends with "_spec_meta.json":
    - Tries to appends `JSON.parse(fs.readFileSync(path.join(genDir, file), "utf8")…` to the metas; if that fails, skips to the next iteration.
- Returns the metas.

*Source: [solana.ts:393–406](../../../../../packages/vibestack/src/targets/solana.ts#L393-L406)*

### `evaluateCodamaIdlFiles(idlFiles, sdkDirs, checkParsed, summaryForCount, hashCheck?)`

*Takes `idlFiles` (`readonly string[]`), `sdkDirs` (`readonly string[]`), `checkParsed` (`(parsed: unknown) => CodamaParityIssue[]`), `summaryForCount` (`(count: number) => string`), and optional `hashCheck` (`boolean`); returns `StageOutcome | undefined`.*

- Sets the all issues to an empty list.
- Walks through each idl file in the idl files:
  - Sets the parsed to nothing (`undefined`).
  - Tries the following:
    - Updates the parsed to `JSON.parse(fs.readFileSync(idlFile, "utf8")) as unknown`.
    - If the hash check exists, calls `computeIdlHash(parsed)`.
    If `error (error)` occurs:
      - Appends `{ code: "invalid-idl", severity: "error", subject: path.bas…` to the all issues.
      - Skips to the next iteration.
  - Appends `...checkParsed(parsed)` to the all issues.
  - Walks through each sdk directory in the sdk dirs:
    - Calls `checkCodamaSdkHash(parsed, { sdkDir, subject: path.basename(idlFile) })`.
    - If the sdk issue exists, appends the sdk issue to the all issues.
- Returns nothing (`undefined`) when the all issues' length is missing, otherwise returns `{ ok: false, summary: summaryForCount(allIssues.length), detail: allIssues.map((i) => `[$…`.

*Source: [solana.ts:408–443](../../../../../packages/vibestack/src/targets/solana.ts#L408-L443)*

### `runCodamaTypecheckParity(ownerDir)`

*Takes `ownerDir` (`string`); returns `StageOutcome | undefined`.*

Calls `discoverIdlFiles(ownerDir)`, returns nothing (`undefined`) if the idl files' length is missing, calls `readOwnerSpecMetas(ownerDir)`, and delegates to `evaluateCodamaIdlFiles( idlFiles, discoverCodamaSdkDirs(ownerDir), (parsed) => metas.fl…`.

*Source: [solana.ts:445–456](../../../../../packages/vibestack/src/targets/solana.ts#L445-L456)*

### `typecheckSolanaOwner(req)`

*Takes `req` (`TypecheckRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `SOLANA_MANIFESTS.some((m) => fs.existsSync(path.join(req.ownerDir, m)))`.
- Returns nothing (`undefined`) if the has manifest is missing.
- Calls `isFormatSkipped(req.owner.stages)`.
- Awaits `fingerprintSolidityOrSolanaToolVersions(req.ownerDir)`.
- Calls `solanaInputFingerprint(req.ownerDir, "types", "normal")`.
- Sets the kept to `inputs ? await entry(req.root, "types", req.dirPrefix, { format: "solana-types-v3",…`.
- Returns `{ ok: true, summary: "Solana program passes policy lint, Codama parity, and cargo clippy"…` if the kept exists and `recall<boolean>(req.memory, kept)`.
- Calls `path.join(req.ownerDir, "Cargo.toml")`.
- Calls `fs.existsSync(cargoToml)`.
- Sets the target flags to `hasCargo ? (isWorkspaceManifest(cargoToml) ? ["--workspace"] : ["--manifest-path", …`.
- Sets the fmt arguments to whether the skip format is missing and the has cargo exists and `findBinary("rustfmt") ? resolveUserCargoFmtArgs(req.owne…`.
- Sets the clippy conf directory to `ensureClippyConfDir(req.root, req.ownerDir)` when the has cargo exists, otherwise nothing (`undefined`).
- Runs `policyLintStageFailure(req.ownerDir, "solana")` and `Promise.resolve(runCodamaTypecheckParity(req.ownerDir))` and `fmtArgs ? runCargoCommand(fmtArgs, req.ownerDir, undefined,…` and `hasCargo ? runStrictCargoClippy({ targetFlags, ownerDir: re…` concurrently.
- Returns the policy failure if the policy failure exists.
- Returns the parity failure if the parity failure exists.
- Returns `{ ok: false, summary: "Solana program failed cargo fmt --check", detail: fmtRes.output, c…` if the fmt response exists and the fmt response's ok is missing.
- Returns the clippy failure if the clippy failure exists.
- If the kept exists, calls `store(req.memory, kept, true)`.
- Returns `{ ok: true, summary: "Solana program passes policy lint, Codama parity, and cargo clippy"…`.

*Source: [solana.ts:458–527](../../../../../packages/vibestack/src/targets/solana.ts#L458-L527)*

### `isSolanaGenInWorkspace(ownerDir, cargoToml)`

*Takes `ownerDir` (`string`) and `cargoToml` (`string`); returns `boolean`.*

- Returns false if `!fs.existsSync(cargoToml)` or `!isWorkspaceManifest(cargoToml)`.
- Tries the following:
  - Calls `fs.readFileSync(cargoToml, "utf8")`.
  - Sets the members block to /\bmembers\s*=\s*\[([\s\S]*?)\]/.exec(content)?.[1] ?? ".
  - Calls `path.resolve(ownerDir, "gen")`.
  - Walks through each match in `membersBlock.matchAll(/["']([^"']+)["']/g)`:
    - Sets the pattern to `match[1]`.
    - Returns true if `!pattern.includes("*")` and `path.resolve(ownerDir, pattern)` is the gen abs.
  On failure:
    - Returns false.
- Returns false.

*Source: [solana.ts:529–543](../../../../../packages/vibestack/src/targets/solana.ts#L529-L543)*

### `buildSolanaReplayCargoArgs(ownerDir)`

*Takes `ownerDir` (`string`); returns `string[] | undefined`.*

- Calls `path.join(ownerDir, "gen", "Cargo.toml")`.
- Returns nothing (`undefined`) if `!fs.existsSync(genManifest)`.
- Calls `path.join(ownerDir, "Cargo.toml")`.
- When `isSolanaGenInWorkspace(ownerDir, ownerManifest)`:
  - Calls `readRawCargoPackageName(genManifest)`.
  - Returns `["test", "-p", pkg, "--test", "solana_replay", "--", "--nocapture"]` if the package exists.
- Returns `["test", "--manifest-path", genManifest, "--test", "solana_replay", "--", "--nocapture"]`.

*Source: [solana.ts:545–554](../../../../../packages/vibestack/src/targets/solana.ts#L545-L554)*

### `encodeTraceJsonl(moduleName, traces)`

*Takes `moduleName` (`string`) and `traces` (`ReplayRequest["traces"]`); returns `string`.*

Returns ``${traces.map((trace) => JSON.stringify({ module: moduleName, trace }, (_k, v) => (typeof…`.

*Source: [solana.ts:562–564](../../../../../packages/vibestack/src/targets/solana.ts#L562-L564)*

### `prepareSolanaReplay(req)`

*Takes `req` (`ReplayRequest`); asynchronously returns `Promise<{ readonly immediate: StageOutcome; } | SolanaReplayPrep>`.*

- Calls `path.join(req.ownerDir, "gen", "Cargo.toml")`.
- Returns `{ immediate: { ok: false, summary: `missing generated Solana crate at ${genManifest}`, ca…` if `!fs.existsSync(genManifest)`.
- Calls `encodeTraceJsonl(req.spec.name, req.traces)`.
- Calls `path.join(req.ownerDir, "gen")`.
- Calls `collectOwnerFiles(genDir, SKIP_DIRS, (n) => n.endsWith(".rs") || n === "Cargo.toml")`.
- Calls `computeOwnerFingerprint(genDir, genFiles, "solana-replay-v1", "tests", "normal")`.
- Awaits `fingerprintSolidityOrSolanaToolVersions(req.ownerDir)`.
- Calls `path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/")`.
- Sets the cache entry to `genFp ? await entry(req.root, "action", `solana-replay:${relOwner}:${req.spec.name}…`.
- Sets the pass message to ``generated Solana core agrees with Quint on ${req.traces.length} traces${req.wireRo…`.
- Returns `{ immediate: { ok: true, summary: `${passMessage} (cached)`, cacheable: true } }` when the cache entry exists and `recall<boolean>(req.memory, cacheEntry)`, otherwise returns `payload`, `cacheEntry`, and `passMessage`.

*Source: [solana.ts:566–591](../../../../../packages/vibestack/src/targets/solana.ts#L566-L591)*

### `executeSolanaReplayGroup(items)`

*Takes `items` (`readonly ({ readonly req: ReplayRequest; readonly resolve: …`).*

- Returns if the items' length is missing.
- Sets the lead to `items[0]!.req`.
- Calls `buildSolanaReplayCargoArgs(lead.ownerDir)`.
- When the cargo arguments is missing:
  - Walks through each item in the items:
    - Calls `item.resolve({ ok: false, summary: "missing generated Solana crate", cacheable: false })`.
  - Returns.
- Sets the run batch to `async (subset: typeof items, suffix: string) => { const file = path.join(cacheDirec…`.
- Sets the tag to the lead's spec name when the items' length is 1, otherwise ``grp-${digest(items.map((i) => i.req.spec.nam…`.
- Awaits `runBatch(items, tag)`.
- When `combined.ok`:
  - Walks through each item in the items:
    - If `item.cacheEntry`, calls `store(item.req.memory, item.cacheEntry, true)`.
    - Calls `item.resolve({ ok: true, summary: item.passMessage, cacheable: true })`.
  - Returns.
- When the items' length is 1:
  - Calls `items[0]!.resolve({ ok: false, summary: `generated Solana core disagreed with Quint on …`.
  - Returns.
- Walks through each item in the items:
  - Awaits `runBatch([item], item.req.spec.name)`.
  - When `single.ok`:
    - If `item.cacheEntry`, calls `store(item.req.memory, item.cacheEntry, true)`.
    - Calls `item.resolve({ ok: true, summary: item.passMessage, cacheable: true })`.
  - Otherwise:
    - Calls `item.resolve({ ok: false, summary: `generated Solana core disagreed with Quint on ${ite…`.

*Source: [solana.ts:593–656](../../../../../packages/vibestack/src/targets/solana.ts#L593-L656)*

### `replaySolanaBatch(reqs)`

*Takes `reqs` (`readonly ReplayRequest[]`); asynchronously returns `Promise<StageOutcome[]>`.*

Delegates to `runGroupedReplayBatch(reqs, prepareSolanaReplay, executeSolanaReplayGroup)`.

*Source: [solana.ts:658–660](../../../../../packages/vibestack/src/targets/solana.ts#L658-L660)*

### `replaySolanaOwner(req)`

*Takes `req` (`ReplayRequest`); asynchronously returns `Promise<StageOutcome>`.*

Awaits `replaySolanaBatch([req])`, then returns `outcome ?? { ok: false, summary: `Solana replay produced no outcome for ${req.spec.name}`…`.

*Source: [solana.ts:662–665](../../../../../packages/vibestack/src/targets/solana.ts#L662-L665)*

### `solanaProptestCasesForMode(mode)`

*Takes `mode` (`TestProfile`); returns `number`.*

Returns whether the mode is `"nightly" ? 2048 : 256`.

*Source: [solana.ts:667–669](../../../../../packages/vibestack/src/targets/solana.ts#L667-L669)*

### `testSolanaOwner(req)`

*Takes `req` (`TestRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `path.join(req.ownerDir, "Cargo.toml")`.
- Calls `path.join(req.ownerDir, "gen", "Cargo.toml")`.
- Calls `fs.existsSync(cargoToml)`.
- Sets the proptest enabled to whether the request's owner faces proptest is not false.
- Sets the has gen props to whether the proptest enabled exists and `fs.existsSync(genManifest)` and `fs.existsSync(path.join(req.ownerD…`.
- Returns nothing (`undefined`) if the has owner is missing and the has gen props is missing.
- Awaits `fingerprintSolidityOrSolanaToolVersions(req.ownerDir)`.
- Calls `solanaInputFingerprint(req.ownerDir, "tests", req.mode)`.
- Sets the cache rec to whether the request's fresh is missing and `inputHash ? await entry(req.root, "tests", req.dirPrefix, { format: "…`.
- Returns `{ ok: true, summary: "Solana Mollusk/unit tests pass (cached)", detail: "", cacheable: tr…` if the cache rec exists and `recall<boolean>(req.memory, cacheRec)`.
- Calls `Boolean(findBinary("cargo-nextest"))`.
- Sets the runner to `["nextest", "run", "--no-tests=pass"]` when the use nextest exists, otherwise `["test"]`.
- Sets the ws mode to whether the has owner exists and `isWorkspaceManifest(cargoToml)`.
- Sets the suites to an empty list.
- When the has owner exists:
  - Sets the owner arguments to `[...runner, "--workspace"]` when the ws mode exists, otherwise `[...runner, "--manifest-path", cargoToml]`.
  - If the use nextest is missing and `!workspaceHasDoctests(req.ownerDir)`, appends "--all-targets" to the owner arguments.
  - Appends `{ args: ownerArgs, failMsg: "Solana Mollusk/unit tests fail…` to the suites.
- If the has gen props exists and `!(wsMode && isSolanaGenInWorkspace(req.ownerDir, cargoToml))`, appends `{ args: [...runner, "--manifest-path", genManifest, "--test…` to the suites.
- Sets the test environment to `{ ...(process.env.PROPTEST_CASES ? {} : { PROPTEST_CASES: String(solanaProptestCase…`.
- Walks through each suite in the suites:
  - Awaits `runCargoCommand(suite.args, req.ownerDir, testEnv, req.memory.actionSignal)`.
  - Returns `{ ok: false, summary: suite.failMsg, detail: res.output, cacheable: false }` if the response's ok is missing.
- If the cache rec exists, calls `store(req.memory, cacheRec, true)`.
- Returns `{ ok: true, summary: `Solana Mollusk/unit tests pass${useNextest ? " (nextest)" : ""}`, d…`.

*Source: [solana.ts:671–727](../../../../../packages/vibestack/src/targets/solana.ts#L671-L727)*

### `findAnchorRoot(ownerDir)`

*Takes `ownerDir` (`string`); returns `string | undefined`.*

Returns the owner directory if `fs.existsSync(path.join(ownerDir, "Anchor.toml"))`, calls `resolveCargoWorkspaceRoot(ownerDir)`, and returns the ws root when `fs.existsSync(path.join(wsRoot, "Anchor.toml"))`, otherwise returns nothing (`undefined`).

*Source: [solana.ts:729–734](../../../../../packages/vibestack/src/targets/solana.ts#L729-L734)*

### `cargoUsesAnchorLang(ownerDir)`

*Takes `ownerDir` (`string`); returns `boolean`.*

- Calls `path.join(ownerDir, "Cargo.toml")`.
- Returns false if `!fs.existsSync(cargoToml)`.
- Tries to delegates to `/\banchor-lang\b/.test(fs.readFileSync(cargoToml, "utf8"))`; if that fails, returns false.

*Source: [solana.ts:736–744](../../../../../packages/vibestack/src/targets/solana.ts#L736-L744)*

### `checkAnchorIdlDrift(ownerDir, root, signal?)`

*Takes `ownerDir` (`string`), `root` (`string`), and optional `signal` (`AbortSignal`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `findAnchorRoot(ownerDir)`.
- Returns nothing (`undefined`) if the anchor root is missing or `!cargoUsesAnchorLang(ownerDir)`.
- Calls `findBinary("anchor")`.
- Returns nothing (`undefined`) if the anchor exe is missing.
- Calls `discoverIdlFiles(ownerDir)`.
- Returns nothing (`undefined`) if the committed files' length is missing.
- Calls `cacheDirectory(root)`.
- Calls `fs.mkdirSync(outDir, { recursive: true })`.
- Calls `path.join(outDir, `anchor-idl-${digest(ownerDir).slice(0, 8)}.json`)`.
- If `fs.existsSync(builtPath)`, calls `fs.rmSync(builtPath, { force: true })`.
- Awaits `exec(anchorExe, ["idl", "build", "--out", builtPath], anchorRoot, process.env, undefine…`.
- When the r's status is not 0 or `r.stopped` or `!fs.existsSync(builtPath)`:
  - Calls ``${r.stdout}\n${r.stderr}`.trim()`.
  - Returns `{ ok: false, summary: "Anchor IDL build failed during drift check", detail: r.stopped ? `…`.
- Sets the built hash to nothing (`undefined`).
- Tries to updates the built hash to `computeIdlHash(JSON.parse(fs.readFileSync(builtPath, "utf8"…`; if that fails, returns `{ ok: false, summary: "Anchor IDL build produced invalid JSON", detail: error instanceof …`.
- Walks through each idl file in the committed files:
  - Tries the following:
    - Calls `computeIdlHash(JSON.parse(fs.readFileSync(idlFile, "utf8")) as unknown)`.
    - Returns `{ ok: true, summary: "Anchor IDL matches committed IDL", detail: "", cacheable: true }` if the committed hash is the built hash.
    On failure:
      - Skips to the next iteration.
- Returns `{ ok: false, summary: "Anchor IDL drift detected: committed IDL does not match `anchor id…`.

*Source: [solana.ts:746–803](../../../../../packages/vibestack/src/targets/solana.ts#L746-L803)*

### `parseCargoAuditJson(stdout)`

*Takes `stdout` (`string`); returns `{ readonly ok: boolean; readonly advisories: readonly string[]; }`.*

- Calls `stdout.indexOf("{")`.
- Returns `{ ok: false, advisories: ["[parse-error] cargo-audit produced no JSON output"] }` if the start is below 0.
- Tries the following:
  - Calls `JSON.parse(stdout.slice(start))`.
  - Returns `{ ok: false, advisories: ["[parse-error] cargo-audit JSON report is missing `vulnerabilit…` if the parsed is missing or the parsed is not an object or `!("vulnerabilities" in parsed)`.
  - Sets the list to the parsed's vulnerabilities list when `Array.isArray(parsed.vulnerabilities?.list)`, otherwise an empty list.
  - Calls `list.map((v) => { const id = v.advisory?.id ?? "RUSTSEC"; const title = v.advisory?.tit…`.
  - Returns whether `{ ok: advisories.length` is `0, advisories }`.
  If `error (error)` occurs:
    - Returns `{ ok: false, advisories: [`[parse-error] cargo-audit produced malformed JSON: ${error ins…`.

*Source: [solana.ts:805–833](../../../../../packages/vibestack/src/targets/solana.ts#L805-L833)*

### `findCargoLockfile(ownerDir)`

*Takes `ownerDir` (`string`); returns `string | undefined`.*

Calls `path.join(ownerDir, "Cargo.lock")`, returns the local if `fs.existsSync(local)`, calls `path.join(resolveCargoWorkspaceRoot(ownerDir), "Cargo.lock")`, and returns the ws when `fs.existsSync(ws)`, otherwise returns nothing (`undefined`).

*Source: [solana.ts:835–841](../../../../../packages/vibestack/src/targets/solana.ts#L835-L841)*

### `runCargoSecurityAudit(req, explicit)`

*Takes `req` (`VerifyRequest`) and `explicit` (`boolean`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `findCargoLockfile(req.ownerDir)`.
- If the lockfile is missing, returns nothing (`undefined`) when the explicit is missing, otherwise returns `{ ok: true, summary: "Cargo security audit skipped (no Cargo.lock found)", detail: "", ca…`.
- Sets the has deny config to whether `fs.existsSync(path.join(req.ownerDir, "deny.toml"))` or `fs.existsSync(path.join(reso…`.
- Sets the deny exe to `findBinary("cargo-deny")` when the has deny config exists, otherwise nothing (`undefined`).
- Calls `findBinary("cargo-audit")`.
- When the deny exe is missing and the audit exe is missing:
  - Returns nothing (`undefined`) if the explicit is missing.
  - Calls `Boolean(process.env.CI)`.
  - Returns `{ ok: !strict, summary: strict ? "cargo-audit is not installed (required when verify is \…`.
- Sets the summaries to an empty list.
- When the deny exe exists:
  - Awaits `runCargoCommand(["deny", "check", "advisories"], req.ownerDir, undefined, req.memory.ac…`.
  - Returns `{ ok: false, summary: "cargo-deny advisory check failed", detail: r.output, cacheable: fa…` if the r's ok is missing.
  - Appends "cargo-deny passed" to the summaries.
- When the audit exe exists:
  - Sets the offline arguments to `["audit", "-f", lockfile, "--json", "--no-fetch"]`.
  - Sets the base arguments to the offline arguments when the process's environment vibestack offline is "1", otherwise `["audit", "-f", lockfile, "--…`.
  - Awaits `exec(auditExe, baseArgs, req.ownerDir, process.env, undefined, req.memory.actionSignal)`.
  - Sets the first out to ``${r.stdout}\n${r.stderr}``.
  - If the r's status is not 0 and `!r.stdout.includes('"vulnerabilities"')` and `!baseArgs.includes("--no-fetch")` and `/network|fetch|git|connect|resolve/i.test(…`, updates the r to `await exec(auditExe, offlineArgs, req.ownerDir, process.env…`.
  - When `r.stopped` or the r's status is not 0 and `!r.stdout.includes('"vulnerabilities"')`:
    - Calls ``${r.stdout}\n${r.stderr}`.trim()`.
    - Returns nothing (`undefined`) when the explicit is missing and `/advisory database|couldn't fetch|not found/i.test(out)`, otherwise returns `{ ok: false, summary: "cargo-audit failed", detail: r.stopped ? `${r.stopped}\n${out}`.tr…`.
  - Calls `parseCargoAuditJson(r.stdout)`.
  - Returns `{ ok: false, summary: `cargo-audit found ${parsed.advisories.length} advisory(ies)`, deta…` if the parsed's ok is missing.
  - Appends "cargo-audit passed (0 advisories)" to the summaries.
- Returns `{ ok: true, summary: summaries.join("; "), detail: "", cacheable: true }`.

*Source: [solana.ts:843–910](../../../../../packages/vibestack/src/targets/solana.ts#L843-L910)*

### `verifySolanaOwner(req)`

*Takes `req` (`VerifyRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `discoverIdlFiles(req.ownerDir)`.
- Calls `discoverCodamaSdkDirs(req.ownerDir)`.
- When `idlFiles.length`:
  - Sets the owned modules to `new Set(readOwnerSpecMetas(req.ownerDir).map((m) => m.module))`.
  - Calls `[...req.models.values()].filter((model) => { if (model.kind || model.name === "num") re…`.
  - Calls `evaluateCodamaIdlFiles( idlFiles, sdkDirs, (parsed) => activeModels.flatMap((model) => …`.
  - Returns the parity fail if the parity fail exists.
- Sets the is nightly to whether `(req as VerifyRequest & { readonly mode?: TestProfile }).mode` is "nightly" or `proc…`.
- Sets the mode to the request's owner stages verify.
- Sets the audit mode to the request's owner stages audit.
- Awaits `fingerprintSolidityOrSolanaToolVersions(req.ownerDir)`.
- Calls `solanaInputFingerprint(req.ownerDir, "types", isNightly ? "nightly" : "normal")`.
- When `idlFiles.length` and `findAnchorRoot(req.ownerDir)` and `cargoUsesAnchorLang(req.ownerDir)` and `findBinary("anchor")`:
  - Sets the idl kept to `inputs ? await entry(req.root, "action", `solana-verify-anchor-idl:${req.dirPrefix}…`.
  - When the idl kept is missing or `!recall<boolean>(req.memory, idlKept)`:
    - Awaits `checkAnchorIdlDrift(req.ownerDir, req.root, req.memory.actionSignal)`.
    - Returns the drift if the drift exists and the drift's ok is missing.
    - If `drift?.ok` and the idl kept exists, calls `store(req.memory, idlKept, true)`.
- Sets the summaries to an empty list.
- Sets the all cacheable to true.
- Sets the collect outcome to `(outcome: StageOutcome | undefined): StageOutcome | undefined => { if (!outcome) re…`.
- When the mode is "kani" or the mode is "verus":
  - Sets the kept to `inputs ? await entry(req.root, "action", `solana-verify-${mode}:${req.dirPrefix}`, …`.
  - Calls `collectOutcome(await runKaniOrVerusVerify({ mode, req, kept, allowMissingLocally: true,…`.
  - Returns the failed if the failed exists.
- Sets the has trident to whether `fs.existsSync(path.join(req.ownerDir, "Trident.toml"))` or `fs.existsSync(path.join(r…`.
- When the has trident exists and the is nightly exists:
  - Calls `findBinary("trident")`.
  - When the trident exe is missing:
    - Calls `collectOutcome({ ok: !process.env.CI, summary: "Trident skipped (not installed; install…`.
    - Returns the failed if the failed exists.
  - Otherwise:
    - Sets the kept to `inputs ? await entry(req.root, "action", `solana-verify-trident:${req.dirPrefix}`, …`.
    - When the kept exists and `recall<boolean>(req.memory, kept)`:
      - Appends "Trident fuzz campaign passed (cached)" to the summaries.
    - Otherwise:
      - Calls `collectOutcome(await runVerifyTool( tridentExe, ["fuzz", "run"], req.ownerDir, "Trident…`.
      - Returns the failed if the failed exists.
- When the audit mode is not "skip" and the mode is "audit" or the audit mode is present:
  - Calls `collectOutcome(await runCargoSecurityAudit(req, mode === "audit"))`.
  - Returns the failed if the failed exists.
- Returns `{ ok: true, summary: summaries.join("; "), detail: "", cacheable: allCacheable }` when `summaries.length`, otherwise returns nothing (`undefined`).

*Source: [solana.ts:912–1012](../../../../../packages/vibestack/src/targets/solana.ts#L912-L1012)*

### `solanaTarget`

*Returns `TargetBackend`.*

Sets the solana target to `{ id: "solana", label: "Solana (Anchor / Codama)", mode: "contract-conformance", ex…`.

*Source: [solana.ts:1014–1033](../../../../../packages/vibestack/src/targets/solana.ts#L1014-L1033)*
