# solana.ts

*Source: [packages/vibestack/src/targets/solana.ts](../../../../../packages/vibestack/src/targets/solana.ts) · TypeScript · rev `a3cd49d3e8bd`*

## Data Shapes & Contracts

### `MetaParityTarget` *(Data Shape)* · [solana.ts:156–160](../../../../../packages/vibestack/src/targets/solana.ts#L156-L160)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **subject** | text | required, read-only |
| **unboundedCode** | "arg-unbounded-int" or "account-unbounded-int" | required, read-only |
| **mismatchCode** | "arg-type-mismatch" or "account-field-type-mismatch" | required, read-only |

### `SolanaReplayPrep` *(Data Shape)* · [solana.ts:556–560](../../../../../packages/vibestack/src/targets/solana.ts#L556-L560)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **payload** | text | required, read-only |
| **cacheEntry** | optional `Awaited<ReturnType<typeof entry>>` | required, read-only |
| **passMessage** | text | required, read-only |

## Behavior

### `cargoExtraDirs()`

*Returns list of text.*

Returns `[ path.join(os.homedir(), ".cargo", "bin"), path.join(os.homedir(), ".local", "share", "s…`.

*Source: [solana.ts:67–72](../../../../../packages/vibestack/src/targets/solana.ts#L67-L72)*

### `findBinary(name)`

*Takes `name` (text); returns optional text.*

Delegates to `findBinaryIn(name, cargoExtraDirs())`.

*Source: [solana.ts:74–76](../../../../../packages/vibestack/src/targets/solana.ts#L74-L76)*

### `isSolanaFile(name)`

*Takes `name` (text); returns yes/no flag.*

Returns whether the name ends with ".rs" or the name is "Anchor.toml" or the name is "Cargo.toml" or the name is `"Carg…`.

*Source: [solana.ts:78–84](../../../../../packages/vibestack/src/targets/solana.ts#L78-L84)*

### `collectSolanaFiles(dir)`

*Takes `dir` (text); returns list of text.*

Delegates to `collectOwnerFiles(dir, SKIP_DIRS, isSolanaFile)`.

*Source: [solana.ts:86–88](../../../../../packages/vibestack/src/targets/solana.ts#L86-L88)*

### `discoverIdlFiles(ownerDir)`

*Takes `ownerDir` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["discoverIdlFiles"])
    s2["Set found"]
    s1 --> s2
    s3["Builds path from ownerDir / codama.json"]
    s2 --> s3
    s4{"fs.existsSync(codamaCfg)?"}
    s3 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6["Builds path from ownerDir / target / idl"]
    s4 --> s6
    s7{"fs.existsSync(targetIdlDir)?"}
    s6 --> s7
    s8["Handle branch"]
    s7 -- "Yes" --> s8
    s9["Builds path from ownerDir / idl.json"]
    s7 --> s9
    s10{"fs.existsSync(rootIdl)?"}
    s9 --> s10
    s11["Appends rootIdl to found"]
    s10 -- "Yes" --> s11
    s12(["Return [...new Set(found)]"])
    s10 --> s12
```

- Sets the found to an empty list.
- Builds a temporary path alongside the destination.
- When `fs.existsSync(codamaCfg)`:
  - Tries the following:
    - Parses `fs.readFileSync(codamaCfg, "utf8")` as JSON.
    - When the parsed's idl is a string:
      - Resolves path from `ownerDir` / `parsed.idl`.
      - If `fs.existsSync(resolved)`, appends the resolved to the found.
    On failure: handles it with ``.
- Builds a temporary path alongside the destination.
- When `fs.existsSync(targetIdlDir)`:
  - Walks through each item in `fs.readdirSync(targetIdlDir).sort()`:
    - If the item ends with ".json", appends `path.join(targetIdlDir, item)` to the found.
- Builds a temporary path alongside the destination.
- If `fs.existsSync(rootIdl)`, appends the root idl to the found.
- Returns `[...new Set(found)]`.

*Source: [solana.ts:90–113](../../../../../packages/vibestack/src/targets/solana.ts#L90-L113)*

### `discoverCodamaSdkDirs(ownerDir)`

*Takes `ownerDir` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["discoverCodamaSdkDirs"])
    s2["Builds path from ownerDir / codama.json"]
    s1 --> s2
    s3{"!fs.existsSync(codamaCfg)?"}
    s2 --> s3
    s4["Return []"]
    s3 -- "Yes" --> s4
    s5["Set parsed"]
    s3 --> s5
    s6["Protected scope + error handlers"]
    s5 --> s6
    s7["Set found"]
    s6 --> s7
    s8{"the parsed's sdk directory is a string and …?"}
    s7 --> s8
    s9["Appends path.resolve(ownerDir, parsed.sdkDi…"]
    s8 -- "Yes" --> s9
    s10["Set scripts"]
    s8 --> s10
    s11{"the scripts exists and the scripts is an ob…?"}
    s10 --> s11
    s12["Handle branch"]
    s11 -- "Yes" --> s12
    s13(["Return [...new Set(found)]"])
    s11 --> s13
```

- Builds a temporary path alongside the destination.
- Returns an empty list if `!fs.existsSync(codamaCfg)`.
- Sets the parsed to nothing (`undefined`).
- Tries to updates the parsed to `JSON.parse(fs.readFileSync(codamaCfg, "utf8")) as Record<st…`; if that fails, returns an empty list.
- Sets the found to an empty list.
- If the parsed's sdk directory is a string and `parsed.sdkDir.trim()`, appends `path.resolve(ownerDir, parsed.sdkDir.trim())` to the found.
- Sets the scripts to the parsed's scripts.
- When the scripts exists and the scripts is an object and the scripts is not an array:
  - Walks through each entry config in `Object.values(scripts as Record<string, unknown>)`:
    - When the entry config exists or the entry config is not an object or the entry config is an array:
      - Sets the arguments to `(entryCfg as { args?: unknown }).args`.
      - When the arguments is an array:
        - Walks through each argument in the arguments:
          - When `!(typeof arg !== "string" || !arg.trim())`:
            - Resolves path from `ownerDir` / `arg.trim()`.
            - If `fs.existsSync(resolved)` and `readRecordedSdkHash(resolved)` is not undefined, appends the resolved to the found.
- Returns `[...new Set(found)]`.

*Source: [solana.ts:115–144](../../../../../packages/vibestack/src/targets/solana.ts#L115-L144)*

### `collectCodamaSdkMarkerFiles(ownerDir)`

*Takes `ownerDir` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["collectCodamaSdkMarkerFiles"])
    s2["Set files"]
    s1 --> s2
    s3["For each sdkDir in discoverCodamaSdkDirs(owne…"]
    s2 --> s3
    s4(["Return files"])
    s3 --> s4
```

- Sets the files to an empty list.
- Walks through each sdk directory in `discoverCodamaSdkDirs(ownerDir)`:
  - Walks through each name in `[".vibestack-idl-hash", "codama.hash", ".idl-hash", "index.…`:
    - Builds a temporary path alongside the destination.
    - If `fs.existsSync(candidate)`, appends the candidate to the files.
- Returns the files.

*Source: [solana.ts:146–155](../../../../../packages/vibestack/src/targets/solana.ts#L146-L155)*

### `checkMetaKindParity(kind, codamaNode, definedTypes, target, issues)`

*Takes `kind` (text), `codamaNode` (`CodamaTypeNode`), `definedTypes` (`ReadonlyMap<string, CodamaTypeNode>`), `target` (`MetaParityTarget`), and `issues` (list of `CodamaParityIssue`).*

```mermaid
flowchart TD
    s1(["checkMetaKindParity"])
    s2["Set { subject, unboundedCode, mismatchCode }"]
    s1 --> s2
    s3["unwrapCodamaType(codamaNode, definedTypes)"]
    s2 --> s3
    s4["Set int fmt"]
    s3 --> s4
    s5{"the int fmt exists?"}
    s4 --> s5
    s6["checkScalarCodamaParity({ kind: int, format…"]
    s5 -- "Yes" --> s6
    s7{"the pubkey aliases (PUBKEY_ALIASES) already…?"}
    s5 --> s7
    s8["checkScalarCodamaParity({ kind: pubkey }, a…"]
    s7 -- "Yes" --> s8
    s9{"the bytes aliases (BYTES_ALIASES) already c…?"}
    s7 --> s9
    s10["checkScalarCodamaParity({ kind: bytes }, ac…"]
    s9 -- "Yes" --> s10
    s11{"the kind is int or the kind is SafeInt or t…?"}
    s9 --> s11
    s12["checkScalarCodamaParity({ kind: unbounded-i…"]
    s11 -- "Yes" --> s12
    s13{"the kind is bool?"}
    s11 --> s13
    s14["checkScalarCodamaParity({ kind: bool }, act…"]
    s13 -- "Yes" --> s14
    s15{"the kind is str?"}
    s13 --> s15
    s16["checkScalarCodamaParity({ kind: str }, actu…"]
    s15 -- "Yes" --> s16
    s17["/^(?:List/Set)\[(.+)\]$/.exec(kind)"]
    s15 --> s17
    s18{"the list match exists?"}
    s17 --> s18
    s19["checkCodamaArrayNode(actual, subject, misma…"]
    s18 -- "Yes" --> s19
```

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

*Takes `meta` (`SolanaSpecMeta`), `idl`, and optional `unmodeledInstructions` (list of text); returns list of `CodamaParityIssue`.*

- Sets the issues to an empty list.
- Sets the root to nothing (`undefined`).
- Tries to updates the root to `normalizeToCodama(idl)`; if that fails, returns `[{ code: "invalid-idl", severity: "error", subject: meta.module, message: error instanceo…`.
- Sets the program to the root's program.
- Calls `indexDefinedTypes(program)`.
- Sets the unmodeled to `new Set(unmodeledInstructions.map((n) => normalizeName(n)))`.
- Sets the ix by norm to `new Map(program.instructions.map((ix) => [normalizeName(ix.name), ix]))`.
- Sets the matched ixs to `new Set<string>()`.
- Walks through each ix metadata in the metadata's instructions:
  - Looks up its normalized name in the ix by norm.
  - When the ix is missing:
    - Appends an object containing `code`, `severity`, and `subject` to the issues.
    - Skips to the next iteration.
  - Adds its normalized name to the matched ixs.
  - When `ixMeta.hasSigner`:
    - Checks whether any item in the ix's accounts has is signer matches true.
    - When the has required signer is missing:
      - Checks whether any item in the ix's accounts has is signer matches "either".
      - Appends `{ code: hasEither ? "signer-ambiguous" : "signer-missing", …` to the issues.
  - Sets the account names to `new Set(ix.accounts.map((a) => normalizeName(a.name)))`.
  - Sets the arguments by norm to `new Map(ix.arguments.map((a) => [normalizeName(a.name), a]))`.
  - Sets the matched arguments to `new Set<string>()`.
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
          - Appends an object containing `code`, `severity`, and `subject` to the issues.
        - Otherwise:
          - Appends an object containing `code`, `severity`, and `subject` to the issues.
  - Walks through each idl argument in the ix's arguments:
    - Calls `normalizeName(idlArg.name)`.
    - If the matched arguments does not contain the a norm and the a norm is not "discriminator", appends an object containing `code`, `severity`, and `subject` to the issues.
- Walks through each ix in the program's instructions:
  - Calls `normalizeName(ix.name)`.
  - If the matched ixs does not contain the norm and the unmodeled does not contain the norm, appends an object containing `code` and `severity` to the issues.
- Sets the accounts by norm to `new Map(program.accounts.map((a) => [normalizeName(a.name), a]))`.
- Walks through each acc metadata in the metadata's accounts:
  - Sets the idl acc to `accountsByNorm.get(normalizeName(accMeta.name))` (falling back to whether `(program.accounts.length` is `1 ?…`).
  - Calls `resolveAccountFieldsOrReport(accMeta.name, idlAcc, definedTypes, issues)`.
  - When the matched acc exists:
    - Sets `{ idlAcc: resolvedAcc, fields: idlField…` to the matched acc.
    - Walks through each field in its fields:
      - Calls `idlFields.get(normalizeName(field.name))`.
      - When the idl field is missing:
        - Appends an object containing `code` and `severity` to the issues.
        - Skips to the next iteration.
      - Calls `checkMetaKindParity( field.kind, idlField.type, definedTypes, { subject: `${accMeta.nam…`.
- Sets the idl errors to `new Set(program.errors.map((e) => normalizeName(e.name)))`.
- Walks through each error name in the metadata's errors:
  - Calls `normalizeName(errName)`.
  - Calls `norm.replace(/^can_/, "")`.
  - Sets the candidates to `[norm, `${norm}_failed`, stripped, `${stripped}_failed`, `${stripped}_refused`]`.
  - If `!candidates.some((c) => idlErrors.has(c))`, appends an object containing `code`, `severity`, and `subject` to the issues.
- Returns the issues.

*Source: [solana.ts:187–339](../../../../../packages/vibestack/src/targets/solana.ts#L187-L339)*

### `solanaFastStamps(root, ownerDir, clock?)`

*Takes `root` (text), `ownerDir` (text), and optional `clock` (`{ maxCtimeMs: number }`); returns list of `[string, string]`.*

Delegates to `computeOwnerFastStamps( root, [...collectSolanaFiles(ownerDir), ...discoverIdlFiles(own…`.

*Source: [solana.ts:341–348](../../../../../packages/vibestack/src/targets/solana.ts#L341-L348)*

### `solanaInputFingerprint(ownerDir, kind, mode)`

*Takes `ownerDir` (text), `kind` ("types", "tests", or "driver"), and `mode` (`TestProfile`); returns optional text.*

Delegates to `computeOwnerFingerprint( ownerDir, [...collectSolanaFiles(ownerDir), ...discoverIdlFile…`.

*Source: [solana.ts:350–358](../../../../../packages/vibestack/src/targets/solana.ts#L350-L358)*

### `toolVersion(name, args, cwd)`

*Takes `name` (text), `args` (list of text), and `cwd` (text); asynchronously returns optional text.*

Delegates to `probeToolVersion(findBinary(name), args, cwd)`.

*Source: [solana.ts:360–362](../../../../../packages/vibestack/src/targets/solana.ts#L360-L362)*

### `fingerprintSolidityOrSolanaToolVersions(ownerDir)`

*Takes `ownerDir` (text); asynchronously returns `TargetFingerprint`.*

```mermaid
flowchart TD
    s1(["fingerprintSolidityOrSolanaToolVersions"])
    s2["Set working directory"]
    s1 --> s2
    s3["concurrent"]
    s2 --> s3
    s4["Set extra"]
    s3 --> s4
    s5{"the cargo ver exists?"}
    s4 --> s5
    s6["extra.cargo = cargoVer"]
    s5 -- "Yes" --> s6
    s7{"the anchor ver exists?"}
    s5 --> s7
    s8["extra.anchor = anchorVer"]
    s7 -- "Yes" --> s8
    s9{"the sbf ver exists?"}
    s7 --> s9
    s10["extra.sbf = sbfVer"]
    s9 -- "Yes" --> s10
    s11{"the kani ver exists?"}
    s9 --> s11
    s12["extra.kani = kaniVer"]
    s11 -- "Yes" --> s12
    s13{"the audit ver exists?"}
    s11 --> s13
    s14["extra.audit = auditVer"]
    s13 -- "Yes" --> s14
    s15{"the deny ver exists?"}
    s13 --> s15
    s16["extra.deny = denyVer"]
    s15 -- "Yes" --> s16
    s17["For each manifest in [Anchor.toml, Cargo.toml…"]
    s15 --> s17
    s18(["Return { id: solana, version: rustcVer ?? …"])
    s17 --> s18
```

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
  - Builds a temporary path alongside the destination.
  - If `fs.existsSync(full)`, updates `extra[manifest] = fileDigestIfExists(full)`.
- Returns an object containing `id`, `version`, and `extra`.

*Source: [solana.ts:364–391](../../../../../packages/vibestack/src/targets/solana.ts#L364-L391)*

### `readOwnerSpecMetas(ownerDir)`

*Takes `ownerDir` (text); returns list of `SolanaSpecMeta`.*

```mermaid
flowchart TD
    s1(["readOwnerSpecMetas"])
    s2["Builds path from ownerDir / gen"]
    s1 --> s2
    s3["Set metas"]
    s2 --> s3
    s4{"!fs.existsSync(genDir)?"}
    s3 --> s4
    s5["Return metas"]
    s4 -- "Yes" --> s5
    s6["For each file in fs.readdirSync(genDir).sort()"]
    s4 --> s6
    s7(["Return metas"])
    s6 --> s7
```

- Builds a temporary path alongside the destination.
- Sets the metas to an empty list.
- Returns the metas if `!fs.existsSync(genDir)`.
- Walks through each file in `fs.readdirSync(genDir).sort()`:
  - When the file ends with "_spec_meta.json":
    - Tries to appends `JSON.parse(fs.readFileSync(path.join(genDir, file), "utf8")…` to the metas; if that fails, skips to the next iteration.
- Returns the metas.

*Source: [solana.ts:393–406](../../../../../packages/vibestack/src/targets/solana.ts#L393-L406)*

### `evaluateCodamaIdlFiles(idlFiles, sdkDirs, checkParsed, summaryForCount, hashCheck?)`

*Takes `idlFiles` (list of text), `sdkDirs` (list of text), `checkParsed` (function returning list of `CodamaParityIssue`), `summaryForCount` (function returning text), and optional `hashCheck` (yes/no flag); returns optional `StageOutcome`.*

```mermaid
flowchart TD
    s1(["evaluateCodamaIdlFiles"])
    s2["Set all issues"]
    s1 --> s2
    s3["For each idlFile in idlFiles"]
    s2 --> s3
    s4{"the all issues' length is missing?"}
    s3 --> s4
    s5["Return undefined"]
    s4 -- "Yes" --> s5
    s6(["Return { ok: false, summary: summaryForCou…"])
    s4 --> s6
```

- Sets the all issues to an empty list.
- Walks through each idl file in the idl files:
  - Sets the parsed to nothing (`undefined`).
  - Tries the following:
    - Updates the parsed to `JSON.parse(fs.readFileSync(idlFile, "utf8")) as unknown`.
    - If the hash check exists, calls `computeIdlHash(parsed)`.
    If `error (error)` occurs:
      - Appends an object containing `code`, `severity`, and `subject` to the all issues.
      - Skips to the next iteration.
  - Appends `...checkParsed(parsed)` to the all issues.
  - Walks through each sdk directory in the sdk dirs:
    - Calls `checkCodamaSdkHash(parsed, { sdkDir, subject: path.basename(idlFile) })`.
    - If the sdk issue exists, appends the sdk issue to the all issues.
- Returns nothing (`undefined`) when the all issues' length is missing, otherwise returns an object containing `ok`, `summary`, and `detail`.

*Source: [solana.ts:408–443](../../../../../packages/vibestack/src/targets/solana.ts#L408-L443)*

### `runCodamaTypecheckParity(ownerDir)`

*Takes `ownerDir` (text); returns optional `StageOutcome`.*

Calls `discoverIdlFiles(ownerDir)`, returns nothing (`undefined`) if the idl files' length is missing, calls `readOwnerSpecMetas(ownerDir)`, and delegates to `evaluateCodamaIdlFiles( idlFiles, discoverCodamaSdkDirs(ownerDir), (parsed) => metas.fl…`.

*Source: [solana.ts:445–456](../../../../../packages/vibestack/src/targets/solana.ts#L445-L456)*

### `typecheckSolanaOwner(req)`

*Takes `req` (`TypecheckRequest`); asynchronously returns optional `StageOutcome`.*

```mermaid
flowchart TD
    s1(["typecheckSolanaOwner"])
    s2["Checks whether any item in SOLANA_MANIFESTS m…"]
    s1 --> s2
    s3{"the has manifest is missing?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["isFormatSkipped(req.owner.stages)"]
    s3 --> s5
    s6["fingerprintSolidityOrSolanaToolVersions(req.o…"]
    s5 --> s6
    s7["solanaInputFingerprint(req.ownerDir, types, n…"]
    s6 --> s7
    s8["Set kept"]
    s7 --> s8
    s9{"the kept exists and recallboolean(req.memor…?"}
    s8 --> s9
    s10["Return { ok: true, summary: Solana program …"]
    s9 -- "Yes" --> s10
    s11["Builds path from req.ownerDir / Cargo.toml"]
    s9 --> s11
    s12["Checks whether cargoToml exists"]
    s11 --> s12
    s13["Set target flags"]
    s12 --> s13
    s14["Set fmt arguments"]
    s13 --> s14
    s15["Set clippy conf directory"]
    s14 --> s15
    s16["concurrent"]
    s15 --> s16
    s17{"the policy failure exists?"}
    s16 --> s17
    s18["Return policyFailure"]
    s17 -- "Yes" --> s18
    s19{"the parity failure exists?"}
    s17 --> s19
    s20["Return parityFailure"]
    s19 -- "Yes" --> s20
    s21{"the fmt response exists and the fmt respons…?"}
    s19 --> s21
    s22["Return { ok: false, summary: Solana program…"]
    s21 -- "Yes" --> s22
    s23{"the clippy failure exists?"}
    s21 --> s23
    s24["Return clippyFailure"]
    s23 -- "Yes" --> s24
    s25{"the kept exists?"}
    s23 --> s25
    s26["store(req.memory, kept, true)"]
    s25 -- "Yes" --> s26
```

- Checks whether any item in the solana manifests (`SOLANA_MANIFESTS`) satisfies `fs.existsSync(path.join(req.ownerDir, m))`.
- Returns nothing (`undefined`) if the has manifest is missing.
- Calls `isFormatSkipped(req.owner.stages)`.
- Awaits `fingerprintSolidityOrSolanaToolVersions(req.ownerDir)`.
- Calls `solanaInputFingerprint(req.ownerDir, "types", "normal")`.
- Sets the kept to `inputs ? await entry(req.root, "types", req.dirPrefix, { format: "solana-types-v3",…`.
- Returns an object containing `ok` and `summary` if the kept exists and `recall<boolean>(req.memory, kept)`.
- Builds a temporary path alongside the destination.
- Checks whether `cargoToml` exists.
- Sets the target flags to `hasCargo ? (isWorkspaceManifest(cargoToml) ? ["--workspace"] : ["--manifest-path", …`.
- Sets the fmt arguments to whether the skip format is missing and the has cargo exists and `findBinary("rustfmt") ? resolveUserCargoFmtArgs(req.owne…`.
- Sets the clippy conf directory to `ensureClippyConfDir(req.root, req.ownerDir)` when the has cargo exists, otherwise nothing (`undefined`).
- Runs `policyLintStageFailure(req.ownerDir, "solana")` and `Promise.resolve(runCodamaTypecheckParity(req.ownerDir))` and `fmtArgs ? runCargoCommand(fmtArgs, req.ownerDir, undefined,…` and `hasCargo ? runStrictCargoClippy({ targetFlags, ownerDir: re…` concurrently.
- Returns the policy failure if the policy failure exists.
- Returns the parity failure if the parity failure exists.
- Returns an object containing `ok`, `summary`, and `detail` if the fmt response exists and the fmt response's ok is missing.
- Returns the clippy failure if the clippy failure exists.
- If the kept exists, calls `store(req.memory, kept, true)`.
- Returns an object containing `ok` and `summary`.

*Source: [solana.ts:458–527](../../../../../packages/vibestack/src/targets/solana.ts#L458-L527)*

### `isSolanaGenInWorkspace(ownerDir, cargoToml)`

*Takes `ownerDir` (text) and `cargoToml` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["isSolanaGenInWorkspace"])
    s2{"!fs.existsSync(cargoToml) or the cargo toml…?"}
    s1 --> s2
    s3["Return false"]
    s2 -- "Yes" --> s3
    s4["Protected scope + error handlers"]
    s2 --> s4
    s5(["Return false"])
    s4 --> s5
```

- Returns false if `!fs.existsSync(cargoToml)` or the cargo toml is not a workspace manifest.
- Tries the following:
  - Reads file `cargoToml`.
  - Sets the members block to /\bmembers\s*=\s*\[([\s\S]*?)\]/.exec(content)?.[1] ?? ".
  - Resolves path from `ownerDir` / `"gen"`.
  - Walks through each match in `membersBlock.matchAll(/["']([^"']+)["']/g)`:
    - Sets the pattern to `match[1]`.
    - Returns true if `!pattern.includes("*")` and `path.resolve(ownerDir, pattern)` is the gen abs.
  On failure:
    - Returns false.
- Returns false.

*Source: [solana.ts:529–543](../../../../../packages/vibestack/src/targets/solana.ts#L529-L543)*

### `buildSolanaReplayCargoArgs(ownerDir)`

*Takes `ownerDir` (text); returns optional list of text.*

```mermaid
flowchart TD
    s1(["buildSolanaReplayCargoArgs"])
    s2["Builds path from ownerDir / gen / Cargo.toml"]
    s1 --> s2
    s3{"!fs.existsSync(genManifest)?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["Builds path from ownerDir / Cargo.toml"]
    s3 --> s5
    s6{"isSolanaGenInWorkspace(ownerDir, ownerManif…?"}
    s5 --> s6
    s7["readRawCargoPackageName(genManifest)"]
    s6 -- "Yes" --> s7
    s8(["Return [test, --manifest-path, genManifest…"])
    s6 --> s8
```

- Builds a temporary path alongside the destination.
- Returns nothing (`undefined`) if `!fs.existsSync(genManifest)`.
- Builds a temporary path alongside the destination.
- When `isSolanaGenInWorkspace(ownerDir, ownerManifest)`:
  - Calls `readRawCargoPackageName(genManifest)`.
  - Returns `["test", "-p", pkg, "--test", "solana_replay", "--", "--nocapture"]` if the package exists.
- Returns `["test", "--manifest-path", genManifest, "--test", "solana_replay", "--", "--nocapture"]`.

*Source: [solana.ts:545–554](../../../../../packages/vibestack/src/targets/solana.ts#L545-L554)*

### `encodeTraceJsonl(moduleName, traces)`

*Takes `moduleName` (text) and `traces` (`ReplayRequest["traces"]`); returns text.*

Returns ``${traces.map((trace) => JSON.stringify({ module: moduleName, trace }, (_k, v) => (typeof…`.

*Source: [solana.ts:562–564](../../../../../packages/vibestack/src/targets/solana.ts#L562-L564)*

### `prepareSolanaReplay(req)`

*Takes `req` (`ReplayRequest`); asynchronously returns `{ readonly immediate: StageOutcome; } | SolanaReplayPrep`.*

- Builds a temporary path alongside the destination.
- Returns an object containing `immediate`, `ok`, `summary`, and `genManifest` if `!fs.existsSync(genManifest)`.
- Calls `encodeTraceJsonl(req.spec.name, req.traces)`.
- Builds a temporary path alongside the destination.
- Calls `collectOwnerFiles(genDir, SKIP_DIRS, (n) => n.endsWith(".rs") || n === "Cargo.toml")`.
- Calls `computeOwnerFingerprint(genDir, genFiles, "solana-replay-v1", "tests", "normal")`.
- Awaits `fingerprintSolidityOrSolanaToolVersions(req.ownerDir)`.
- Calls `path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/")`.
- Sets the cache entry to `genFp ? await entry(req.root, "action", `solana-replay:${relOwner}:${req.spec.name}…`.
- Sets the pass message to ``generated Solana core agrees with Quint on ${req.traces.length} traces${req.wireRo…`.
- Returns an object containing `immediate`, `ok`, `summary`, `passMessage`, and `cacheable` when the cache entry exists and `recall<boolean>(req.memory, cacheEntry)`, otherwise returns `payload`, `cacheEntry`, and `passMessage`.

*Source: [solana.ts:566–591](../../../../../packages/vibestack/src/targets/solana.ts#L566-L591)*

### `executeSolanaReplayGroup(items)`

*Takes `items` (`({ readonly req: ReplayRequest; readonly resolve: …`).*

```mermaid
flowchart TD
    s1(["executeSolanaReplayGroup"])
    s2{"the items' length is missing?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["Set lead"]
    s2 --> s4
    s5["buildSolanaReplayCargoArgs(lead.ownerDir)"]
    s4 --> s5
    s6{"the cargo arguments is missing?"}
    s5 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8["Set runBatch(subset, suffix)"]
    s6 --> s8
    s9["Set tag"]
    s8 --> s9
    s10["runBatch(items, tag)"]
    s9 --> s10
    s11{"combined.ok?"}
    s10 --> s11
    s12["Handle branch"]
    s11 -- "Yes" --> s12
    s13{"the items' length is 1?"}
    s11 --> s13
    s14["items[0]!.resolve({ ok: false, summary: gen…"]
    s13 -- "Yes" --> s14
    s15["For each item in items"]
    s13 --> s15
```

- Returns if the items' length is missing.
- Sets the lead to `items[0]!.req`.
- Calls `buildSolanaReplayCargoArgs(lead.ownerDir)`.
- When the cargo arguments is missing:
  - Walks through each item in the items:
    - Calls `item.resolve({ ok: false, summary: "missing generated Solana crate", cacheable: false })`.
  - Returns.
- Helper **`runBatch(subset, suffix)`:**
  - Builds a temporary path alongside the destination.
  - Calls `writeWhole(file, subset.map((i) => i.payload).join(""))`.
  - Delegates to `runCargoCommand( cargoArgs, lead.ownerDir, { VIBESTACK_REPLAY_TRACES: file, ...(lead.wi…`.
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

*Takes `reqs` (list of `ReplayRequest`); asynchronously returns list of `StageOutcome`.*

Delegates to `runGroupedReplayBatch(reqs, prepareSolanaReplay, executeSolanaReplayGroup)`.

*Source: [solana.ts:658–660](../../../../../packages/vibestack/src/targets/solana.ts#L658-L660)*

### `replaySolanaOwner(req)`

*Takes `req` (`ReplayRequest`); asynchronously returns `StageOutcome`.*

Awaits `replaySolanaBatch([req])`, then returns the outcome (falling back to an object containing `ok` and `summary`).

*Source: [solana.ts:662–665](../../../../../packages/vibestack/src/targets/solana.ts#L662-L665)*

### `solanaProptestCasesForMode(mode)`

*Takes `mode` (`TestProfile`); returns number.*

Returns whether the mode is `"nightly" ? 2048 : 256`.

*Source: [solana.ts:667–669](../../../../../packages/vibestack/src/targets/solana.ts#L667-L669)*

### `testSolanaOwner(req)`

*Takes `req` (`TestRequest`); asynchronously returns optional `StageOutcome`.*

```mermaid
flowchart TD
    s1(["testSolanaOwner"])
    s2["Builds path from req.ownerDir / Cargo.toml"]
    s1 --> s2
    s3["Builds path from req.ownerDir / gen / Cargo.t…"]
    s2 --> s3
    s4["Checks whether cargoToml exists"]
    s3 --> s4
    s5["Set proptest enabled"]
    s4 --> s5
    s6["Set has gen props"]
    s5 --> s6
    s7{"the has owner is missing and the has gen pr…?"}
    s6 --> s7
    s8["Return undefined"]
    s7 -- "Yes" --> s8
    s9["fingerprintSolidityOrSolanaToolVersions(req.o…"]
    s7 --> s9
    s10["solanaInputFingerprint(req.ownerDir, tests, r…"]
    s9 --> s10
    s11["Set cache rec"]
    s10 --> s11
    s12{"the cache rec exists and recallboolean(req.…?"}
    s11 --> s12
    s13["Return { ok: true, summary: Solana Mollusk/…"]
    s12 -- "Yes" --> s13
    s14["Boolean(findBinary(cargo-nextest))"]
    s12 --> s14
    s15["Set runner"]
    s14 --> s15
    s16["Set ws mode"]
    s15 --> s16
    s17["Set suites"]
    s16 --> s17
    s18{"the has owner exists?"}
    s17 --> s18
    s19["Handle branch"]
    s18 -- "Yes" --> s19
    s20{"the has gen props exists and !(wsMode && is…?"}
    s18 --> s20
    s21["Appends { args: [...runner, --manifest-path…"]
    s20 -- "Yes" --> s21
    s22["Set test environment"]
    s20 --> s22
    s23["For each suite in suites"]
    s22 --> s23
    s24{"the cache rec exists?"}
    s23 --> s24
    s25["store(req.memory, cacheRec, true)"]
    s24 -- "Yes" --> s25
```

- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Checks whether `cargoToml` exists.
- Sets the proptest enabled to whether the request's owner faces proptest is not false.
- Sets the has gen props to whether the proptest enabled exists and `fs.existsSync(genManifest)` and `fs.existsSync(path.join(req.ownerD…`.
- Returns nothing (`undefined`) if the has owner is missing and the has gen props is missing.
- Awaits `fingerprintSolidityOrSolanaToolVersions(req.ownerDir)`.
- Calls `solanaInputFingerprint(req.ownerDir, "tests", req.mode)`.
- Sets the cache rec to whether the request's fresh is missing and `inputHash ? await entry(req.root, "tests", req.dirPrefix, { format: "…`.
- Returns an object containing `ok`, `summary`, `detail`, and `cacheable` if the cache rec exists and `recall<boolean>(req.memory, cacheRec)`.
- Calls `Boolean(findBinary("cargo-nextest"))`.
- Sets the runner to `["nextest", "run", "--no-tests=pass"]` when the use nextest exists, otherwise `["test"]`.
- Sets the ws mode to whether the has owner exists and the cargo toml is a workspace manifest.
- Sets the suites to an empty list.
- When the has owner exists:
  - Sets the owner arguments to `[...runner, "--workspace"]` when the ws mode exists, otherwise `[...runner, "--manifest-path", cargoToml]`.
  - If the use nextest is missing and `!workspaceHasDoctests(req.ownerDir)`, appends "--all-targets" to the owner arguments.
  - Appends an object containing `args` and `failMsg` to the suites.
- If the has gen props exists and `!(wsMode && isSolanaGenInWorkspace(req.ownerDir, cargoToml))`, appends an object containing `args` and `genManifest` to the suites.
- Sets the test environment to `{ ...(process.env.PROPTEST_CASES ? {} : { PROPTEST_CASES: String(solanaProptestCase…`.
- Walks through each suite in the suites:
  - Awaits `runCargoCommand(suite.args, req.ownerDir, testEnv, req.memory.actionSignal)`.
  - Returns an object containing `ok`, `summary`, `detail`, and `cacheable` if the response's ok is missing.
- If the cache rec exists, calls `store(req.memory, cacheRec, true)`.
- Returns an object containing `ok` and `summary`.

*Source: [solana.ts:671–727](../../../../../packages/vibestack/src/targets/solana.ts#L671-L727)*

### `findAnchorRoot(ownerDir)`

*Takes `ownerDir` (text); returns optional text.*

Returns the owner directory if `fs.existsSync(path.join(ownerDir, "Anchor.toml"))`, calls `resolveCargoWorkspaceRoot(ownerDir)`, and returns the ws root when `fs.existsSync(path.join(wsRoot, "Anchor.toml"))`, otherwise returns nothing (`undefined`).

*Source: [solana.ts:729–734](../../../../../packages/vibestack/src/targets/solana.ts#L729-L734)*

### `cargoUsesAnchorLang(ownerDir)`

*Takes `ownerDir` (text); returns yes/no flag.*

- Builds a temporary path alongside the destination.
- Returns false if `!fs.existsSync(cargoToml)`.
- Tries to delegates to `/\banchor-lang\b/.test(fs.readFileSync(cargoToml, "utf8"))`; if that fails, returns false.

*Source: [solana.ts:736–744](../../../../../packages/vibestack/src/targets/solana.ts#L736-L744)*

### `checkAnchorIdlDrift(ownerDir, root, signal?)`

*Takes `ownerDir` (text), `root` (text), and optional `signal` (`AbortSignal`); asynchronously returns optional `StageOutcome`.*

```mermaid
flowchart TD
    s1(["checkAnchorIdlDrift"])
    s2["findAnchorRoot(ownerDir)"]
    s1 --> s2
    s3{"the anchor root is missing or !cargoUsesAnc…?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["findBinary(anchor)"]
    s3 --> s5
    s6{"the anchor exe is missing?"}
    s5 --> s6
    s7["Return undefined"]
    s6 -- "Yes" --> s7
    s8["discoverIdlFiles(ownerDir)"]
    s6 --> s8
    s9{"the committed files' length is missing?"}
    s8 --> s9
    s10["Return undefined"]
    s9 -- "Yes" --> s10
    s11["cacheDirectory(root)"]
    s9 --> s11
    s12["Creates directory outDir"]
    s11 --> s12
    s13["Builds path from outDir / anchor-idl-${digest…"]
    s12 --> s13
    s14{"fs.existsSync(builtPath)?"}
    s13 --> s14
    s15["fs.rmSync(builtPath, { force: true })"]
    s14 -- "Yes" --> s15
    s16["exec(anchorExe, [idl, build, --out, builtPath…"]
    s14 --> s16
    s17{"the r's status is not 0 or r.stopped or !fs…?"}
    s16 --> s17
    s18["Trims whitespace from ${r.stdout}\n${r.stde…"]
    s17 -- "Yes" --> s18
    s19["Set built hash"]
    s17 --> s19
    s20["Protected scope + error handlers"]
    s19 --> s20
    s21["For each idlFile in committedFiles"]
    s20 --> s21
    s22(["Return { ok: false, summary: Anchor IDL dr…"])
    s21 --> s22
```

- Calls `findAnchorRoot(ownerDir)`.
- Returns nothing (`undefined`) if the anchor root is missing or `!cargoUsesAnchorLang(ownerDir)`.
- Calls `findBinary("anchor")`.
- Returns nothing (`undefined`) if the anchor exe is missing.
- Calls `discoverIdlFiles(ownerDir)`.
- Returns nothing (`undefined`) if the committed files' length is missing.
- Calls `cacheDirectory(root)`.
- Creates directory `outDir`.
- Builds a temporary path alongside the destination.
- If `fs.existsSync(builtPath)`, calls `fs.rmSync(builtPath, { force: true })`.
- Awaits `exec(anchorExe, ["idl", "build", "--out", builtPath], anchorRoot, process.env, undefine…`.
- When the r's status is not 0 or `r.stopped` or `!fs.existsSync(builtPath)`:
  - Trims whitespace from ``${r.stdout}\n${r.stderr}``.
  - Returns an object containing `ok`, `summary`, and `detail`.
- Sets the built hash to nothing (`undefined`).
- Tries to updates the built hash to `computeIdlHash(JSON.parse(fs.readFileSync(builtPath, "utf8"…`; if that fails, returns an object containing `ok`, `summary`, and `detail`.
- Walks through each idl file in the committed files:
  - Tries the following:
    - Calls `computeIdlHash(JSON.parse(fs.readFileSync(idlFile, "utf8")) as unknown)`.
    - Returns an object containing `ok`, `summary`, `detail`, and `cacheable` if the committed hash is the built hash.
    On failure:
      - Skips to the next iteration.
- Returns an object containing `ok` and `summary`.

*Source: [solana.ts:746–803](../../../../../packages/vibestack/src/targets/solana.ts#L746-L803)*

### `parseCargoAuditJson(stdout)`

*Takes `stdout` (text); returns `{ readonly ok: boolean; readonly advisories: readonly string[]; }`.*

```mermaid
flowchart TD
    s1(["parseCargoAuditJson"])
    s2["stdout.indexOf({)"]
    s1 --> s2
    s3{"the start is below 0?"}
    s2 --> s3
    s4["Return { ok: false, advisories: [[parse-err…"]
    s3 -- "Yes" --> s4
    s5["Protected scope + error handlers"]
    s3 --> s5
```

- Calls `stdout.indexOf("{")`.
- Returns an object containing `ok` and `advisories` if the start is below 0.
- Tries the following:
  - Parses `stdout.slice(start)` as JSON.
  - Returns an object containing `ok` and `advisories` if the parsed is missing or the parsed is not an object or `!("vulnerabilities" in parsed)`.
  - Sets the list to the parsed's vulnerabilities list when the parsed's vulnerabilities list is an array, otherwise an empty list.
  - Transforms each item of the list.
  - Returns `{ ok: advisories.length === 0, advisories }`.
  If `error (error)` occurs:
    - Returns an object containing `ok` and `advisories`.

*Source: [solana.ts:805–833](../../../../../packages/vibestack/src/targets/solana.ts#L805-L833)*

### `findCargoLockfile(ownerDir)`

*Takes `ownerDir` (text); returns optional text.*

Builds a temporary path alongside the destination, returns the local if `fs.existsSync(local)`, builds a temporary path alongside the destination, and returns the ws when `fs.existsSync(ws)`, otherwise returns nothing (`undefined`).

*Source: [solana.ts:835–841](../../../../../packages/vibestack/src/targets/solana.ts#L835-L841)*

### `runCargoSecurityAudit(req, explicit)`

*Takes `req` (`VerifyRequest`) and `explicit` (yes/no flag); asynchronously returns optional `StageOutcome`.*

```mermaid
flowchart TD
    s1(["runCargoSecurityAudit"])
    s2["findCargoLockfile(req.ownerDir)"]
    s1 --> s2
    s3{"the lockfile is missing?"}
    s2 --> s3
    s4["Handle branch"]
    s3 -- "Yes" --> s4
    s5["Set has deny config"]
    s3 --> s5
    s6["Set deny exe"]
    s5 --> s6
    s7["findBinary(cargo-audit)"]
    s6 --> s7
    s8{"the deny exe is missing and the audit exe i…?"}
    s7 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
    s10["Set summaries"]
    s8 --> s10
    s11{"the deny exe exists?"}
    s10 --> s11
    s12["runCargoCommand([deny, check, advisories], …"]
    s11 -- "Yes" --> s12
    s13{"the audit exe exists?"}
    s11 --> s13
    s14["Handle branch"]
    s13 -- "Yes" --> s14
    s15(["Return { ok: true, summary: summaries.join…"])
    s13 --> s15
```

- Calls `findCargoLockfile(req.ownerDir)`.
- If the lockfile is missing, returns nothing (`undefined`) when the explicit is missing, otherwise returns an object containing `ok`, `summary`, and `detail`.
- Sets the has deny config to whether `fs.existsSync(path.join(req.ownerDir, "deny.toml"))` or `fs.existsSync(path.join(reso…`.
- Sets the deny exe to `findBinary("cargo-deny")` when the has deny config exists, otherwise nothing (`undefined`).
- Calls `findBinary("cargo-audit")`.
- When the deny exe is missing and the audit exe is missing:
  - Returns nothing (`undefined`) if the explicit is missing.
  - Calls `Boolean(process.env.CI)`.
  - Returns an object containing `ok` and `summary`.
- Sets the summaries to an empty list.
- When the deny exe exists:
  - Awaits `runCargoCommand(["deny", "check", "advisories"], req.ownerDir, undefined, req.memory.ac…`.
  - Returns an object containing `ok`, `summary`, `detail`, and `cacheable` if the r's ok is missing.
  - Appends "cargo-deny passed" to the summaries.
- When the audit exe exists:
  - Sets the offline arguments to `["audit", "-f", lockfile, "--json", "--no-fetch"]`.
  - Sets the base arguments to the offline arguments when the process's environment vibestack offline is "1", otherwise `["audit", "-f", lockfile, "--…`.
  - Awaits `exec(auditExe, baseArgs, req.ownerDir, process.env, undefined, req.memory.actionSignal)`.
  - Sets the first out to ``${r.stdout}\n${r.stderr}``.
  - If the r's status is not 0 and `!r.stdout.includes('"vulnerabilities"')` and `!baseArgs.includes("--no-fetch")` and `/network|fetch|git|connect|resolve/i.test(…`, updates `r` to `await exec(auditExe, offlineArgs, req.ownerDir, process.env…`.
  - When `r.stopped` or the r's status is not 0 and `!r.stdout.includes('"vulnerabilities"')`:
    - Trims whitespace from ``${r.stdout}\n${r.stderr}``.
    - Returns nothing (`undefined`) when the explicit is missing and `/advisory database|couldn't fetch|not found/i.test(out)`, otherwise returns an object containing `ok`, `summary`, `detail`, and `out`.
  - Calls `parseCargoAuditJson(r.stdout)`.
  - Returns an object containing `ok` and `summary` if the parsed's ok is missing.
  - Appends "cargo-audit passed (0 advisories)" to the summaries.
- Returns an object containing `ok`, `summary`, `detail`, and `cacheable`.

*Source: [solana.ts:843–910](../../../../../packages/vibestack/src/targets/solana.ts#L843-L910)*

### `verifySolanaOwner(req)`

*Takes `req` (`VerifyRequest`); asynchronously returns optional `StageOutcome`.*

- Calls `discoverIdlFiles(req.ownerDir)`.
- Calls `discoverCodamaSdkDirs(req.ownerDir)`.
- When `idlFiles.length`:
  - Sets the owned modules to `new Set(readOwnerSpecMetas(req.ownerDir).map((m) => m.module))`.
  - Filters `[...req.models.values()]` to items where `{ if (model.kind || model.name` is `"num") return…`.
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
- Helper **`collectOutcome(outcome)`:**
  - Returns nothing (`undefined`) if the outcome is missing.
  - Returns the outcome if the outcome's ok is missing.
  - Appends the outcome's summary to the summaries.
  - If the outcome's cacheable is false, updates the all cacheable to false.
  - Returns nothing (`undefined`).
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
- Returns an object containing `ok`, `summary`, `detail`, and `cacheable` when `summaries.length`, otherwise returns nothing (`undefined`).

*Source: [solana.ts:912–1012](../../../../../packages/vibestack/src/targets/solana.ts#L912-L1012)*

### `solanaTarget`

*Returns `TargetBackend`.*

Sets the solana target to an object containing `id`, `label`, and `mode`.

*Source: [solana.ts:1014–1033](../../../../../packages/vibestack/src/targets/solana.ts#L1014-L1033)*
