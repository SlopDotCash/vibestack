# Module Specification: `solana.ts`

- **Source:** `packages/vibestack/src/targets/solana.ts` (TypeScript, rev `a3cd49d3e8bd`)
- **Coverage:** 42 explained · 0 partial · 0 opaque (42 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `MetaParityTarget` | readonly `subject: string`, readonly `unboundedCode: "arg-unbounded-int" \| "account-unbounded-int"`, readonly `mismatchCode: "arg-type-mismatch" \| "account-field-type-mismatch"` | `solana.ts:L156-L160` |
| interface | `SolanaReplayPrep` | readonly `payload: string`, readonly `cacheEntry: Awaited<ReturnType<typeof entry>> \| undefined`, readonly `passMessage: string` | `solana.ts:L556-L560` |

## Behaviors

### `cargoExtraDirs` (function)

- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `[ path.join(os.homedir(), ".cargo", "bin"), path.join(os.homedir(), ".local", "share", "s…`.

<details>
<summary>Details & Provenance (`solana.ts:L67-L72`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/solana.ts:67-72` (offsets `1867..2062`, hash `3574abf3befe`)

</details>

### `findBinary` (function)

- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns result of: Calls `findBinaryIn(name, cargoExtraDirs())`.

<details>
<summary>Details & Provenance (`solana.ts:L74-L76`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/solana.ts:74-76` (offsets `2064..2168`, hash `4b4eb65cd5f3`)

</details>

### `isSolanaFile` (function)

- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `name.endsWith(".rs") || name === "Anchor.toml" || name === "Cargo.toml" || name === "Carg…`.

<details>
<summary>Details & Provenance (`solana.ts:L78-L84`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/solana.ts:78-84` (offsets `2170..2389`, hash `763743989c51`)

</details>

### `collectSolanaFiles` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `collectOwnerFiles(dir, SKIP_DIRS, isSolanaFile)`.

<details>
<summary>Details & Provenance (`solana.ts:L86-L88`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/solana.ts:86-88` (offsets `2391..2503`, hash `b0a74f1eb72e`)

</details>

### `discoverIdlFiles` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `found` to `[]`.
2. Stores as `codamaCfg`: Calls `path.join(ownerDir, "codama.json")`.
3. **If** `fs.existsSync(codamaCfg)`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(codamaCfg, "utf8"))`.
      2. **If** `typeof parsed.idl === "string"`:
         1. Stores as `resolved`: Calls `path.resolve(ownerDir, parsed.idl)`.
         2. **If** `fs.existsSync(resolved)`:
            1. Calls `found.push(resolved)`.
      **On failure** (`any exception`): handles via `undefined`.
4. Stores as `targetIdlDir`: Calls `path.join(ownerDir, "target", "idl")`.
5. **If** `fs.existsSync(targetIdlDir)`:
   1. **Loops (for-of)** over `const item of fs.readdirSync(targetIdlDir).sort()`:
      1. **If** `item.endsWith(".json")`:
         1. Calls `found.push(path.join(targetIdlDir, item))`.
6. Stores as `rootIdl`: Calls `path.join(ownerDir, "idl.json")`.
7. **If** `fs.existsSync(rootIdl)`:
   1. Calls `found.push(rootIdl)`.
8. Returns `[...new Set(found)]`.

<details>
<summary>Details & Provenance (`solana.ts:L90-L113`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/solana.ts:90-113` (offsets `2505..3421`, hash `d8334fcacdb2`)

</details>

### `discoverCodamaSdkDirs` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `codamaCfg`: Calls `path.join(ownerDir, "codama.json")`.
2. **If** `!fs.existsSync(codamaCfg)`:
   1. Returns `[]`.
3. Sets `parsed` to `undefined`.
4. **Runs protected scope** with failure handling:
   1. Mutates state: parsed = JSON.parse(fs.readFileSync(codamaCfg, "utf8")) as Record<st….
   **On failure** (`any exception`):
      1. Returns `[]`.
5. Sets `found` to `[]`.
6. **If** `typeof parsed.sdkDir === "string" && parsed.sdkDir.trim()`:
   1. Calls `found.push(path.resolve(ownerDir, parsed.sdkDir.trim()))`.
7. Sets `scripts` to `parsed.scripts`.
8. **If** `scripts && typeof scripts === "object" && !Array.isArray(scripts)`:
   1. **Loops (for-of)** over `const entryCfg of Object.values(scripts as Record<string, unknown>)`:
      1. **If** `!entryCfg || typeof entryCfg !== "object" || Array.isArray(entryCfg)`:
         1. **[Opaque expression]** `continue;` (`solana.ts:L131`).
      2. Sets `args` to `(entryCfg as { args?: unknown }).args`.
      3. **If** `!Array.isArray(args)`:
         1. **[Opaque expression]** `continue;` (`solana.ts:L133`).
      4. **Loops (for-of)** over `const arg of args`:
         1. **If** `typeof arg !== "string" || !arg.trim()`:
            1. **[Opaque expression]** `continue;` (`solana.ts:L135`).
         2. Stores as `resolved`: Calls `path.resolve(ownerDir, arg.trim())`.
         3. **If** `fs.existsSync(resolved) && readRecordedSdkHash(resolved) !== undefined`:
            1. Calls `found.push(resolved)`.
9. Returns `[...new Set(found)]`.

<details>
<summary>Details & Provenance (`solana.ts:L115-L144`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/solana.ts:115-144` (offsets `3423..4624`, hash `1c3908318ca1`)

</details>

### `collectCodamaSdkMarkerFiles` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `files` to `[]`.
2. **Loops (for-of)** over `const sdkDir of discoverCodamaSdkDirs(ownerDir)`:
   1. **Loops (for-of)** over `const name of [".vibestack-idl-hash", "codama.hash", ".idl-hash…`:
      1. Stores as `candidate`: Calls `path.join(sdkDir, name)`.
      2. **If** `fs.existsSync(candidate)`:
         1. Calls `files.push(candidate)`.
3. Returns `files`.

<details>
<summary>Details & Provenance (`solana.ts:L146-L155`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/solana.ts:146-155` (offsets `4626..5018`, hash `05c8e3a677df`)

</details>

### `checkMetaKindParity` (function)

- **Inputs:** `kind: string`, `codamaNode: CodamaTypeNode`, `definedTypes: ReadonlyMap<string, CodamaTypeNode>`, `target: MetaParityTarget`, `issues: CodamaParityIssue[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `{ subject, unboundedCode, mismatchCode }` to `target`.
2. Stores as `actual`: Calls `unwrapCodamaType(codamaNode, definedTypes)`.
3. Sets `intFmt` to `SOLANA_INT_FORMATS[kind]`.
4. **If** `intFmt`:
   1. Returns result of: Calls `checkScalarCodamaParity({ kind: "int", format: intFmt }, actual, subject, unboundedCode…`.
5. **If** `PUBKEY_ALIASES.has(kind)`:
   1. Returns result of: Calls `checkScalarCodamaParity({ kind: "pubkey" }, actual, subject, unboundedCode, mismatchCod…`.
6. **If** `BYTES_ALIASES.has(kind)`:
   1. Returns result of: Calls `checkScalarCodamaParity({ kind: "bytes" }, actual, subject, unboundedCode, mismatchCode…`.
7. **If** `kind === "int" || kind === "SafeInt" || kind === "BigInt"`:
   1. Returns result of: Calls `checkScalarCodamaParity({ kind: "unbounded-int", label: kind }, actual, subject, unboun…`.
8. **If** `kind === "bool"`:
   1. Returns result of: Calls `checkScalarCodamaParity({ kind: "bool" }, actual, subject, unboundedCode, mismatchCode,…`.
9. **If** `kind === "str"`:
   1. Returns result of: Calls `checkScalarCodamaParity({ kind: "str" }, actual, subject, unboundedCode, mismatchCode, …`.
10. Stores as `listMatch`: Calls `/^(?:List|Set)\[(.+)\]$/.exec(kind)`.
11. **If** `listMatch`:
   1. Stores as `item`: Calls `checkCodamaArrayNode(actual, subject, mismatchCode, issues)`.
   2. **If** `item`:
      1. Calls `checkMetaKindParity(listMatch[1], item, definedTypes, { ...target, subject: `${subject}…`.

<details>
<summary>Details & Provenance (`solana.ts:L162-L185`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/targets/solana.ts:162-185` (offsets `5230..6727`, hash `884417b07ce3`)

</details>

### `checkSpecMetaAgainstIdl` (function)

- **Inputs:** `meta: SolanaSpecMeta`, `idl: unknown`, `unmodeledInstructions: readonly string[]`
- **Contract (declared/inferred):** Returns `CodamaParityIssue[]`

**Execution sequence:**
1. Sets `issues` to `[]`.
2. Sets `root` to `undefined`.
3. **Runs protected scope** with failure handling:
   1. Mutates state: root = normalizeToCodama(idl).
   **On failure** (`error (error)`):
      1. Returns `[{ code: "invalid-idl", severity: "error", subject: meta.module, message: error instanceo…`.
4. Sets `program` to `root.program`.
5. Stores as `definedTypes`: Calls `indexDefinedTypes(program)`.
6. Sets `unmodeled` to `new Set(unmodeledInstructions.map((n) => normalizeName(n)))`.
7. Sets `ixByNorm` to `new Map(program.instructions.map((ix) => [normalizeName(ix.name), ix]))`.
8. Sets `matchedIxs` to `new Set<string>()`.
9. **Loops (for-of)** over `const ixMeta of meta.instructions`:
   1. Stores as `ix`: Calls `ixByNorm.get(ixMeta.normalizedName)`.
   2. **If** `!ix`:
      1. Calls `issues.push({ code: "instruction-missing", severity: "error", subject: ixMeta.name, mes…`.
      2. **[Opaque expression]** `continue;` (`solana.ts:L219`).
   3. Calls `matchedIxs.add(ixMeta.normalizedName)`.
   4. **If** `ixMeta.hasSigner`:
      1. Stores as `hasRequiredSigner`: Calls `ix.accounts.some((a) => a.isSigner === true)`.
      2. **If** `!hasRequiredSigner`:
         1. Stores as `hasEither`: Calls `ix.accounts.some((a) => a.isSigner === "either")`.
         2. Calls `issues.push({ code: hasEither ? "signer-ambiguous" : "signer-missing", severity: "error…`.
   5. Sets `accountNames` to `new Set(ix.accounts.map((a) => normalizeName(a.name)))`.
   6. Sets `argsByNorm` to `new Map(ix.arguments.map((a) => [normalizeName(a.name), a]))`.
   7. Sets `matchedArgs` to `new Set<string>()`.
   8. **Loops (for-of)** over `const param of ixMeta.params`:
      1. Stores as `pNorm`: Calls `normalizeName(param.name)`.
      2. Stores as `idlArg`: Calls `argsByNorm.get(pNorm)`.
      3. **If** `idlArg`:
         1. Calls `matchedArgs.add(pNorm)`.
         2. Calls `checkMetaKindParity( param.kind, idlArg.type, definedTypes, { subject: `${ixMeta.name}.…`.
         **Otherwise:**
            1. **If** `PUBKEY_ALIASES.has(param.kind) && accountNames.has(pNorm)`:
               1. **[Opaque expression]** `continue;` (`solana.ts:L253`).
               **Otherwise:**
                  1. **If** `param.kind === "int" || param.kind === "SafeInt" || param.kind === "BigInt"`:
                     1. Calls `issues.push({ code: "arg-unbounded-int", severity: "error", subject: `${ixMeta.name}.${…`.
                     **Otherwise:**
                        1. Calls `issues.push({ code: "arg-missing", severity: "error", subject: `${ixMeta.name}.${param.…`.
   9. **Loops (for-of)** over `const idlArg of ix.arguments`:
      1. Stores as `aNorm`: Calls `normalizeName(idlArg.name)`.
      2. **If** `!matchedArgs.has(aNorm) && aNorm !== "discriminator"`:
         1. Calls `issues.push({ code: "arg-extra", severity: "error", subject: `${ix.name}.${idlArg.name}…`.
10. **Loops (for-of)** over `const ix of program.instructions`:
   1. Stores as `norm`: Calls `normalizeName(ix.name)`.
   2. **If** `!matchedIxs.has(norm) && !unmodeled.has(norm)`:
      1. Calls `issues.push({ code: "instruction-undocumented", severity: "error", subject: ix.name, me…`.
11. Sets `accountsByNorm` to `new Map(program.accounts.map((a) => [normalizeName(a.name), a]))`.
12. **Loops (for-of)** over `const accMeta of meta.accounts`:
   1. Sets `idlAcc` to `accountsByNorm.get(normalizeName(accMeta.name)) ?? (program.accounts.length === 1 ?…`.
   2. Stores as `matchedAcc`: Calls `resolveAccountFieldsOrReport(accMeta.name, idlAcc, definedTypes, issues)`.
   3. **If** `!matchedAcc`:
      1. **[Opaque expression]** `continue;` (`solana.ts:L300`).
   4. Sets `{ idlAcc: resolvedAcc, fields: idlField…` to `matchedAcc`.
   5. **Loops (for-of)** over `const field of accMeta.fields`:
      1. Stores as `idlField`: Calls `idlFields.get(normalizeName(field.name))`.
      2. **If** `!idlField`:
         1. Calls `issues.push({ code: "account-field-missing", severity: "error", subject: `${accMeta.nam…`.
         2. **[Opaque expression]** `continue;` (`solana.ts:L311`).
      3. Calls `checkMetaKindParity( field.kind, idlField.type, definedTypes, { subject: `${accMeta.nam…`.
13. Sets `idlErrors` to `new Set(program.errors.map((e) => normalizeName(e.name)))`.
14. **Loops (for-of)** over `const errName of meta.errors`:
   1. Stores as `norm`: Calls `normalizeName(errName)`.
   2. Stores as `stripped`: Calls `norm.replace(/^can_/, "")`.
   3. Sets `candidates` to `[norm, `${norm}_failed`, stripped, `${stripped}_failed`, `${stripped}_refused`]`.
   4. **If** `!candidates.some((c) => idlErrors.has(c))`:
      1. Calls `issues.push({ code: "error-missing", severity: "error", subject: errName, message: `Err…`.
15. Returns `issues`.

<details>
<summary>Details & Provenance (`solana.ts:L187-L339`, status: explained)</summary>

- Raw return type: `CodamaParityIssue[]`
- Source span: `packages/vibestack/src/targets/solana.ts:187-339` (offsets `6729..12598`, hash `3b9c39fa17b3`)

</details>

### `solanaFastStamps` (function)

- **Inputs:** `root: string`, `ownerDir: string`, `clock?: { maxCtimeMs: number }`
- **Contract (declared/inferred):** Returns `readonly [string, string][]`

**Execution sequence:**
1. Returns result of: Calls `computeOwnerFastStamps( root, [...collectSolanaFiles(ownerDir), ...discoverIdlFiles(own…`.

<details>
<summary>Details & Provenance (`solana.ts:L341-L348`, status: explained)</summary>

- Raw return type: `readonly [string, string][]`
- Source span: `packages/vibestack/src/targets/solana.ts:341-348` (offsets `12600..13067`, hash `af6b1688d264`)

</details>

### `solanaInputFingerprint` (function)

- **Inputs:** `ownerDir: string`, `kind: "types" | "tests" | "driver"`, `mode: TestProfile`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns result of: Calls `computeOwnerFingerprint( ownerDir, [...collectSolanaFiles(ownerDir), ...discoverIdlFile…`.

<details>
<summary>Details & Provenance (`solana.ts:L350-L358`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/solana.ts:350-358` (offsets `13069..13399`, hash `6d4794575c16`)

</details>

### `toolVersion` (function)

- **Inputs:** `name: string`, `args: string[]`, `cwd: string`
- **Contract (declared/inferred):** Returns `Promise<string | undefined>`

**Execution sequence:**
1. Returns result of: Calls `probeToolVersion(findBinary(name), args, cwd)`.

<details>
<summary>Details & Provenance (`solana.ts:L360-L362`, status: explained)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `packages/vibestack/src/targets/solana.ts:360-362` (offsets `13401..13553`, hash `31d4823f6be5`)

</details>

### `fingerprintSolidityOrSolanaToolVersions` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<TargetFingerprint>`

**Execution sequence:**
1. Sets `cwd` to `fs.existsSync(ownerDir) ? ownerDir : process.cwd()`.
2. Stores as `[rustcVer, cargoVer, anchorVer, sbfVer,…`: **Runs concurrently**: `toolVersion("rustc", ["--version"], cwd)`, `toolVersion("cargo", ["--version"], cwd)`, `toolVersion("anchor", ["--version"], cwd)`, `toolVersion("cargo-build-sbf", ["--version"], cwd)`, `findBinary("cargo-kani") ? toolVersion("cargo", ["kani", "-…`, `findBinary("cargo-audit") ? toolVersion("cargo", ["audit", …`, `findBinary("cargo-deny") ? toolVersion("cargo", ["deny", "-…`
3. Sets `extra` to `{}`.
4. **If** `cargoVer`:
   1. Mutates state: extra.cargo = cargoVer.
5. **If** `anchorVer`:
   1. Mutates state: extra.anchor = anchorVer.
6. **If** `sbfVer`:
   1. Mutates state: extra.sbf = sbfVer.
7. **If** `kaniVer`:
   1. Mutates state: extra.kani = kaniVer.
8. **If** `auditVer`:
   1. Mutates state: extra.audit = auditVer.
9. **If** `denyVer`:
   1. Mutates state: extra.deny = denyVer.
10. **Loops (for-of)** over `const manifest of ["Anchor.toml", "Cargo.toml", "Cargo.lock", "coda…`:
   1. Stores as `full`: Calls `path.join(ownerDir, manifest)`.
   2. **If** `fs.existsSync(full)`:
      1. Mutates state: extra[manifest] = fileDigestIfExists(full).
11. Returns `{ id: "solana", version: rustcVer ?? anchorVer ?? "unknown", extra, }`.

<details>
<summary>Details & Provenance (`solana.ts:L364-L391`, status: explained)</summary>

- Raw return type: `Promise<TargetFingerprint>`
- Source span: `packages/vibestack/src/targets/solana.ts:364-391` (offsets `13555..14937`, hash `b4ded260b70c`)

</details>

### `readOwnerSpecMetas` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `SolanaSpecMeta[]`

**Execution sequence:**
1. Stores as `genDir`: Calls `path.join(ownerDir, "gen")`.
2. Sets `metas` to `[]`.
3. **If** `!fs.existsSync(genDir)`:
   1. Returns `metas`.
4. **Loops (for-of)** over `const file of fs.readdirSync(genDir).sort()`:
   1. **If** `!file.endsWith("_spec_meta.json")`:
      1. **[Opaque expression]** `continue;` (`solana.ts:L398`).
   2. **Runs protected scope** with failure handling:
      1. Calls `metas.push(JSON.parse(fs.readFileSync(path.join(genDir, file), "utf8")) as SolanaSpecMe…`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`solana.ts:L402`).
5. Returns `metas`.

<details>
<summary>Details & Provenance (`solana.ts:L393-L406`, status: explained)</summary>

- Raw return type: `SolanaSpecMeta[]`
- Source span: `packages/vibestack/src/targets/solana.ts:393-406` (offsets `14939..15404`, hash `ccca919678f7`)

</details>

### `evaluateCodamaIdlFiles` (function)

- **Inputs:** `idlFiles: readonly string[]`, `sdkDirs: readonly string[]`, `checkParsed: (parsed: unknown) => CodamaParityIssue[]`, `summaryForCount: (count: number) => string`, `hashCheck: boolean`
- **Contract (declared/inferred):** Returns `StageOutcome | undefined`

**Execution sequence:**
1. Sets `allIssues` to `[]`.
2. **Loops (for-of)** over `const idlFile of idlFiles`:
   1. Sets `parsed` to `undefined`.
   2. **Runs protected scope** with failure handling:
      1. Mutates state: parsed = JSON.parse(fs.readFileSync(idlFile, "utf8")) as unknown.
      2. **If** `hashCheck`:
         1. Calls `computeIdlHash(parsed)`.
      **On failure** (`error (error)`):
         1. Calls `allIssues.push({ code: "invalid-idl", severity: "error", subject: path.basename(idlFile…`.
         2. **[Opaque expression]** `continue;` (`solana.ts:L428`).
   3. Calls `allIssues.push(...checkParsed(parsed))`.
   4. **Loops (for-of)** over `const sdkDir of sdkDirs`:
      1. Stores as `sdkIssue`: Calls `checkCodamaSdkHash(parsed, { sdkDir, subject: path.basename(idlFile) })`.
      2. **If** `sdkIssue`:
         1. Calls `allIssues.push(sdkIssue)`.
3. **If** `!allIssues.length`:
   1. Returns `undefined`.
4. Returns `{ ok: false, summary: summaryForCount(allIssues.length), detail: allIssues.map((i) => `[$…`.

<details>
<summary>Details & Provenance (`solana.ts:L408-L443`, status: explained)</summary>

- Raw return type: `StageOutcome | undefined`
- Source span: `packages/vibestack/src/targets/solana.ts:408-443` (offsets `15406..16584`, hash `04cbccd67a34`)

</details>

### `runCodamaTypecheckParity` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `StageOutcome | undefined`

**Execution sequence:**
1. Stores as `idlFiles`: Calls `discoverIdlFiles(ownerDir)`.
2. **If** `!idlFiles.length`:
   1. Returns `undefined`.
3. Stores as `metas`: Calls `readOwnerSpecMetas(ownerDir)`.
4. Returns result of: Calls `evaluateCodamaIdlFiles( idlFiles, discoverCodamaSdkDirs(ownerDir), (parsed) => metas.fl…`.

<details>
<summary>Details & Provenance (`solana.ts:L445-L456`, status: explained)</summary>

- Raw return type: `StageOutcome | undefined`
- Source span: `packages/vibestack/src/targets/solana.ts:445-456` (offsets `16586..17054`, hash `7f0b8782f075`)

</details>

### `typecheckSolanaOwner` (function)

- **Inputs:** `req: TypecheckRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. Stores as `hasManifest`: Calls `SOLANA_MANIFESTS.some((m) => fs.existsSync(path.join(req.ownerDir, m)))`.
2. **If** `!hasManifest`:
   1. Returns `undefined`.
3. Stores as `skipFormat`: Calls `isFormatSkipped(req.owner.stages)`.
4. Stores as `fp`: Awaits `fingerprintSolidityOrSolanaToolVersions(req.ownerDir)`.
5. Stores as `inputs`: Calls `solanaInputFingerprint(req.ownerDir, "types", "normal")`.
6. Sets `kept` to `inputs ? await entry(req.root, "types", req.dirPrefix, { format: "solana-types-v3",…`.
7. **If** `kept && recall<boolean>(req.memory, kept)`:
   1. Returns `{ ok: true, summary: "Solana program passes policy lint, Codama parity, and cargo clippy"…`.
8. Stores as `cargoToml`: Calls `path.join(req.ownerDir, "Cargo.toml")`.
9. Stores as `hasCargo`: Calls `fs.existsSync(cargoToml)`.
10. Sets `targetFlags` to `hasCargo ? (isWorkspaceManifest(cargoToml) ? ["--workspace"] : ["--manifest-path", …`.
11. Sets `fmtArgs` to `!skipFormat && hasCargo && findBinary("rustfmt") ? resolveUserCargoFmtArgs(req.owne…`.
12. Sets `clippyConfDir` to `hasCargo ? ensureClippyConfDir(req.root, req.ownerDir) : undefined`.
13. Stores as `[policyFailure, parityFailure, fmtRes, …`: **Runs concurrently**: `policyLintStageFailure(req.ownerDir, "solana")`, `Promise.resolve(runCodamaTypecheckParity(req.ownerDir))`, `fmtArgs ? runCargoCommand(fmtArgs, req.ownerDir, undefined,…`, `hasCargo ? runStrictCargoClippy({ targetFlags, ownerDir: re…`
14. **If** `policyFailure`:
   1. Returns `policyFailure`.
15. **If** `parityFailure`:
   1. Returns `parityFailure`.
16. **If** `fmtRes && !fmtRes.ok`:
   1. Returns `{ ok: false, summary: "Solana program failed cargo fmt --check", detail: fmtRes.output, c…`.
17. **If** `clippyFailure`:
   1. Returns `clippyFailure`.
18. **If** `kept`:
   1. Calls `store(req.memory, kept, true)`.
19. Returns `{ ok: true, summary: "Solana program passes policy lint, Codama parity, and cargo clippy"…`.

<details>
<summary>Details & Provenance (`solana.ts:L458-L527`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/solana.ts:458-527` (offsets `17056..19497`, hash `411c79806e7c`)

</details>

### `isSolanaGenInWorkspace` (function)

- **Inputs:** `ownerDir: string`, `cargoToml: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!fs.existsSync(cargoToml) || !isWorkspaceManifest(cargoToml)`:
   1. Returns `false`.
2. **Runs protected scope** with failure handling:
   1. Stores as `content`: Calls `fs.readFileSync(cargoToml, "utf8")`.
   2. Sets `membersBlock` to `/\bmembers\s*=\s*\[([\s\S]*?)\]/.exec(content)?.[1] ?? ""`.
   3. Stores as `genAbs`: Calls `path.resolve(ownerDir, "gen")`.
   4. **Loops (for-of)** over `const match of membersBlock.matchAll(/["']([^"']+)["']/g)`:
      1. Sets `pattern` to `match[1]`.
      2. **If** `!pattern.includes("*") && path.resolve(ownerDir, pattern) === genAbs`:
         1. Returns `true`.
   **On failure** (`any exception`):
      1. Returns `false`.
3. Returns `false`.

<details>
<summary>Details & Provenance (`solana.ts:L529-L543`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/solana.ts:529-543` (offsets `19499..20112`, hash `f0f6d3dc96bf`)

</details>

### `buildSolanaReplayCargoArgs` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `string[] | undefined`

**Execution sequence:**
1. Stores as `genManifest`: Calls `path.join(ownerDir, "gen", "Cargo.toml")`.
2. **If** `!fs.existsSync(genManifest)`:
   1. Returns `undefined`.
3. Stores as `ownerManifest`: Calls `path.join(ownerDir, "Cargo.toml")`.
4. **If** `isSolanaGenInWorkspace(ownerDir, ownerManifest)`:
   1. Stores as `pkg`: Calls `readRawCargoPackageName(genManifest)`.
   2. **If** `pkg`:
      1. Returns `["test", "-p", pkg, "--test", "solana_replay", "--", "--nocapture"]`.
5. Returns `["test", "--manifest-path", genManifest, "--test", "solana_replay", "--", "--nocapture"]`.

<details>
<summary>Details & Provenance (`solana.ts:L545-L554`, status: explained)</summary>

- Raw return type: `string[] | undefined`
- Source span: `packages/vibestack/src/targets/solana.ts:545-554` (offsets `20114..20672`, hash `df6e2508f2a0`)

</details>

### `encodeTraceJsonl` (function)

- **Inputs:** `moduleName: string`, `traces: ReplayRequest["traces"]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${traces.map((trace) => JSON.stringify({ module: moduleName, trace }, (_k, v) => (typeof…`.

<details>
<summary>Details & Provenance (`solana.ts:L562-L564`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/solana.ts:562-564` (offsets `20836..21078`, hash `6221f86255c9`)

</details>

### `prepareSolanaReplay` (function)

- **Inputs:** `req: ReplayRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ readonly immediate: StageOutcome; } | SolanaReplayPrep>`

**Execution sequence:**
1. Stores as `genManifest`: Calls `path.join(req.ownerDir, "gen", "Cargo.toml")`.
2. **If** `!fs.existsSync(genManifest)`:
   1. Returns `{ immediate: { ok: false, summary: `missing generated Solana crate at ${genManifest}`, ca…`.
3. Stores as `payload`: Calls `encodeTraceJsonl(req.spec.name, req.traces)`.
4. Stores as `genDir`: Calls `path.join(req.ownerDir, "gen")`.
5. Stores as `genFiles`: Calls `collectOwnerFiles(genDir, SKIP_DIRS, (n) => n.endsWith(".rs") || n === "Cargo.toml")`.
6. Stores as `genFp`: Calls `computeOwnerFingerprint(genDir, genFiles, "solana-replay-v1", "tests", "normal")`.
7. Stores as `toolFp`: Awaits `fingerprintSolidityOrSolanaToolVersions(req.ownerDir)`.
8. Stores as `relOwner`: Calls `path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/")`.
9. Sets `cacheEntry` to `genFp ? await entry(req.root, "action", `solana-replay:${relOwner}:${req.spec.name}…`.
10. Sets `passMessage` to ``generated Solana core agrees with Quint on ${req.traces.length} traces${req.wireRo…`.
11. **If** `cacheEntry && recall<boolean>(req.memory, cacheEntry)`:
   1. Returns `{ immediate: { ok: true, summary: `${passMessage} (cached)`, cacheable: true } }`.
12. Returns `{ payload, cacheEntry, passMessage }`.

<details>
<summary>Details & Provenance (`solana.ts:L566-L591`, status: explained)</summary>

- Raw return type: `Promise<{ readonly immediate: StageOutcome; } | SolanaReplayPrep>`
- Source span: `packages/vibestack/src/targets/solana.ts:566-591` (offsets `21080..22585`, hash `bbf07c2f9c6c`)

</details>

### `executeSolanaReplayGroup` (function)

- **Inputs:** `items: readonly ({ readonly req: ReplayRequest; readon…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. **If** `!items.length`:
   1. Returns `void`.
2. Sets `lead` to `items[0]!.req`.
3. Stores as `cargoArgs`: Calls `buildSolanaReplayCargoArgs(lead.ownerDir)`.
4. **If** `!cargoArgs`:
   1. **Loops (for-of)** over `const item of items`:
      1. Calls `item.resolve({ ok: false, summary: "missing generated Solana crate", cacheable: false })`.
   2. Returns `void`.
5. Sets `runBatch` to `async (subset: typeof items, suffix: string) => { const file = path.join(cacheDirec…`.
6. Sets `tag` to `items.length === 1 ? lead.spec.name : `grp-${digest(items.map((i) => i.req.spec.nam…`.
7. Stores as `combined`: Awaits `runBatch(items, tag)`.
8. **If** `combined.ok`:
   1. **Loops (for-of)** over `const item of items`:
      1. **If** `item.cacheEntry`:
         1. Calls `store(item.req.memory, item.cacheEntry, true)`.
      2. Calls `item.resolve({ ok: true, summary: item.passMessage, cacheable: true })`.
   2. Returns `void`.
9. **If** `items.length === 1`:
   1. Calls `items[0]!.resolve({ ok: false, summary: `generated Solana core disagreed with Quint on …`.
   2. Returns `void`.
10. **Loops (for-of)** over `const item of items`:
   1. Stores as `single`: Awaits `runBatch([item], item.req.spec.name)`.
   2. **If** `single.ok`:
      1. **If** `item.cacheEntry`:
         1. Calls `store(item.req.memory, item.cacheEntry, true)`.
      2. Calls `item.resolve({ ok: true, summary: item.passMessage, cacheable: true })`.
      **Otherwise:**
         1. Calls `item.resolve({ ok: false, summary: `generated Solana core disagreed with Quint on ${ite…`.

<details>
<summary>Details & Provenance (`solana.ts:L593-L656`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/targets/solana.ts:593-656` (offsets `22587..24650`, hash `6f6d74c718a0`)

</details>

### `replaySolanaBatch` (exported function)

- **Inputs:** `reqs: readonly ReplayRequest[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome[]>`

**Execution sequence:**
1. Returns result of: Calls `runGroupedReplayBatch(reqs, prepareSolanaReplay, executeSolanaReplayGroup)`.

<details>
<summary>Details & Provenance (`solana.ts:L658-L660`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome[]>`
- Source span: `packages/vibestack/src/targets/solana.ts:658-660` (offsets `24652..24837`, hash `e842be2187ea`)

</details>

### `replaySolanaOwner` (function)

- **Inputs:** `req: ReplayRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome>`

**Execution sequence:**
1. Stores as `[outcome]`: Awaits `replaySolanaBatch([req])`.
2. Returns `outcome ?? { ok: false, summary: `Solana replay produced no outcome for ${req.spec.name}`…`.

<details>
<summary>Details & Provenance (`solana.ts:L662-L665`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome>`
- Source span: `packages/vibestack/src/targets/solana.ts:662-665` (offsets `24839..25090`, hash `2e9f0a800a53`)

</details>

### `solanaProptestCasesForMode` (exported function)

- **Inputs:** `mode: TestProfile`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns `mode === "nightly" ? 2048 : 256`.

<details>
<summary>Details & Provenance (`solana.ts:L667-L669`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/targets/solana.ts:667-669` (offsets `25092..25207`, hash `6abab9cc13cb`)

</details>

### `testSolanaOwner` (function)

- **Inputs:** `req: TestRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. Stores as `cargoToml`: Calls `path.join(req.ownerDir, "Cargo.toml")`.
2. Stores as `genManifest`: Calls `path.join(req.ownerDir, "gen", "Cargo.toml")`.
3. Stores as `hasOwner`: Calls `fs.existsSync(cargoToml)`.
4. Sets `proptestEnabled` to `req.owner.faces.proptest !== false`.
5. Sets `hasGenProps` to `proptestEnabled && fs.existsSync(genManifest) && fs.existsSync(path.join(req.ownerD…`.
6. **If** `!hasOwner && !hasGenProps`:
   1. Returns `undefined`.
7. Stores as `toolFp`: Awaits `fingerprintSolidityOrSolanaToolVersions(req.ownerDir)`.
8. Stores as `inputHash`: Calls `solanaInputFingerprint(req.ownerDir, "tests", req.mode)`.
9. Sets `cacheRec` to `!req.fresh && inputHash ? await entry(req.root, "tests", req.dirPrefix, { format: "…`.
10. **If** `cacheRec && recall<boolean>(req.memory, cacheRec)`:
   1. Returns `{ ok: true, summary: "Solana Mollusk/unit tests pass (cached)", detail: "", cacheable: tr…`.
11. Stores as `useNextest`: Calls `Boolean(findBinary("cargo-nextest"))`.
12. Sets `runner` to `useNextest ? ["nextest", "run", "--no-tests=pass"] : ["test"]`.
13. Sets `wsMode` to `hasOwner && isWorkspaceManifest(cargoToml)`.
14. Sets `suites` to `[]`.
15. **If** `hasOwner`:
   1. Sets `ownerArgs` to `wsMode ? [...runner, "--workspace"] : [...runner, "--manifest-path", cargoToml]`.
   2. **If** `!useNextest && !workspaceHasDoctests(req.ownerDir)`:
      1. Calls `ownerArgs.push("--all-targets")`.
   3. Calls `suites.push({ args: ownerArgs, failMsg: "Solana Mollusk/unit tests failed" })`.
16. **If** `hasGenProps && !(wsMode && isSolanaGenInWorkspace(req.ownerDir, cargoToml))`:
   1. Calls `suites.push({ args: [...runner, "--manifest-path", genManifest, "--test", "solana_prope…`.
17. Sets `testEnv` to `{ ...(process.env.PROPTEST_CASES ? {} : { PROPTEST_CASES: String(solanaProptestCase…`.
18. **Loops (for-of)** over `const suite of suites`:
   1. Stores as `res`: Awaits `runCargoCommand(suite.args, req.ownerDir, testEnv, req.memory.actionSignal)`.
   2. **If** `!res.ok`:
      1. Returns `{ ok: false, summary: suite.failMsg, detail: res.output, cacheable: false }`.
19. **If** `cacheRec`:
   1. Calls `store(req.memory, cacheRec, true)`.
20. Returns `{ ok: true, summary: `Solana Mollusk/unit tests pass${useNextest ? " (nextest)" : ""}`, d…`.

<details>
<summary>Details & Provenance (`solana.ts:L671-L727`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/solana.ts:671-727` (offsets `25209..27769`, hash `54dd365a8d64`)

</details>

### `findAnchorRoot` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `fs.existsSync(path.join(ownerDir, "Anchor.toml"))`:
   1. Returns `ownerDir`.
2. Stores as `wsRoot`: Calls `resolveCargoWorkspaceRoot(ownerDir)`.
3. **If** `fs.existsSync(path.join(wsRoot, "Anchor.toml"))`:
   1. Returns `wsRoot`.
4. Returns `undefined`.

<details>
<summary>Details & Provenance (`solana.ts:L729-L734`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/solana.ts:729-734` (offsets `27771..28054`, hash `302f1182f0f5`)

</details>

### `cargoUsesAnchorLang` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `cargoToml`: Calls `path.join(ownerDir, "Cargo.toml")`.
2. **If** `!fs.existsSync(cargoToml)`:
   1. Returns `false`.
3. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `/\banchor-lang\b/.test(fs.readFileSync(cargoToml, "utf8"))`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`solana.ts:L736-L744`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/solana.ts:736-744` (offsets `28056..28330`, hash `cf79b4f01d07`)

</details>

### `checkAnchorIdlDrift` (exported function)

- **Inputs:** `ownerDir: string`, `root: string`, `signal?: AbortSignal`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. Stores as `anchorRoot`: Calls `findAnchorRoot(ownerDir)`.
2. **If** `!anchorRoot || !cargoUsesAnchorLang(ownerDir)`:
   1. Returns `undefined`.
3. Stores as `anchorExe`: Calls `findBinary("anchor")`.
4. **If** `!anchorExe`:
   1. Returns `undefined`.
5. Stores as `committedFiles`: Calls `discoverIdlFiles(ownerDir)`.
6. **If** `!committedFiles.length`:
   1. Returns `undefined`.
7. Stores as `outDir`: Calls `cacheDirectory(root)`.
8. Calls `fs.mkdirSync(outDir, { recursive: true })`.
9. Stores as `builtPath`: Calls `path.join(outDir, `anchor-idl-${digest(ownerDir).slice(0, 8)}.json`)`.
10. **If** `fs.existsSync(builtPath)`:
   1. Calls `fs.rmSync(builtPath, { force: true })`.
11. Stores as `r`: Awaits `exec(anchorExe, ["idl", "build", "--out", builtPath], anchorRoot, process.env, undefine…`.
12. **If** `r.status !== 0 || r.stopped || !fs.existsSync(builtPath)`:
   1. Stores as `out`: Calls ``${r.stdout}\n${r.stderr}`.trim()`.
   2. Returns `{ ok: false, summary: "Anchor IDL build failed during drift check", detail: r.stopped ? `…`.
13. Sets `builtHash` to `undefined`.
14. **Runs protected scope** with failure handling:
   1. Mutates state: builtHash = computeIdlHash(JSON.parse(fs.readFileSync(builtPath, "utf8"….
   **On failure** (`error (error)`):
      1. Returns `{ ok: false, summary: "Anchor IDL build produced invalid JSON", detail: error instanceof …`.
15. **Loops (for-of)** over `const idlFile of committedFiles`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `committedHash`: Calls `computeIdlHash(JSON.parse(fs.readFileSync(idlFile, "utf8")) as unknown)`.
      2. **If** `committedHash === builtHash`:
         1. Returns `{ ok: true, summary: "Anchor IDL matches committed IDL", detail: "", cacheable: true }`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`solana.ts:L793`).
16. Returns `{ ok: false, summary: "Anchor IDL drift detected: committed IDL does not match `anchor id…`.

<details>
<summary>Details & Provenance (`solana.ts:L746-L803`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/solana.ts:746-803` (offsets `28332..30402`, hash `ea2a8aea093a`)

</details>

### `parseCargoAuditJson` (exported function)

- **Inputs:** `stdout: string`
- **Contract (declared/inferred):** Returns `{ readonly ok: boolean; readonly advisories: readonly string[]; }`

**Execution sequence:**
1. Stores as `start`: Calls `stdout.indexOf("{")`.
2. **If** `start < 0`:
   1. Returns `{ ok: false, advisories: ["[parse-error] cargo-audit produced no JSON output"] }`.
3. **Runs protected scope** with failure handling:
   1. Stores as `parsed`: Calls `JSON.parse(stdout.slice(start))`.
   2. **If** `!parsed || typeof parsed !== "object" || !("vulnerabilities" in parsed)`:
      1. Returns `{ ok: false, advisories: ["[parse-error] cargo-audit JSON report is missing `vulnerabilit…`.
   3. Sets `list` to `Array.isArray(parsed.vulnerabilities?.list) ? parsed.vulnerabilities.list : []`.
   4. Stores as `advisories`: Calls `list.map((v) => { const id = v.advisory?.id ?? "RUSTSEC"; const title = v.advisory?.tit…`.
   5. Returns `{ ok: advisories.length === 0, advisories }`.
   **On failure** (`error (error)`):
      1. Returns `{ ok: false, advisories: [`[parse-error] cargo-audit produced malformed JSON: ${error ins…`.

<details>
<summary>Details & Provenance (`solana.ts:L805-L833`, status: explained)</summary>

- Raw return type: `{ readonly ok: boolean; readonly advisories: readonly string[]; }`
- Source span: `packages/vibestack/src/targets/solana.ts:805-833` (offsets `30404..31735`, hash `f992456ef713`)

</details>

### `findCargoLockfile` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `local`: Calls `path.join(ownerDir, "Cargo.lock")`.
2. **If** `fs.existsSync(local)`:
   1. Returns `local`.
3. Stores as `ws`: Calls `path.join(resolveCargoWorkspaceRoot(ownerDir), "Cargo.lock")`.
4. **If** `fs.existsSync(ws)`:
   1. Returns `ws`.
5. Returns `undefined`.

<details>
<summary>Details & Provenance (`solana.ts:L835-L841`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/solana.ts:835-841` (offsets `31737..32029`, hash `71178aa788ce`)

</details>

### `runCargoSecurityAudit` (exported function)

- **Inputs:** `req: VerifyRequest`, `explicit: boolean`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. Stores as `lockfile`: Calls `findCargoLockfile(req.ownerDir)`.
2. **If** `!lockfile`:
   1. **If** `!explicit`:
      1. Returns `undefined`.
   2. Returns `{ ok: true, summary: "Cargo security audit skipped (no Cargo.lock found)", detail: "", ca…`.
3. Sets `hasDenyCfg` to `fs.existsSync(path.join(req.ownerDir, "deny.toml")) || fs.existsSync(path.join(reso…`.
4. Sets `denyExe` to `hasDenyCfg ? findBinary("cargo-deny") : undefined`.
5. Stores as `auditExe`: Calls `findBinary("cargo-audit")`.
6. **If** `!denyExe && !auditExe`:
   1. **If** `!explicit`:
      1. Returns `undefined`.
   2. Stores as `strict`: Calls `Boolean(process.env.CI)`.
   3. Returns `{ ok: !strict, summary: strict ? "cargo-audit is not installed (required when verify is \…`.
7. Sets `summaries` to `[]`.
8. **If** `denyExe`:
   1. Stores as `r`: Awaits `runCargoCommand(["deny", "check", "advisories"], req.ownerDir, undefined, req.memory.ac…`.
   2. **If** `!r.ok`:
      1. Returns `{ ok: false, summary: "cargo-deny advisory check failed", detail: r.output, cacheable: fa…`.
   3. Calls `summaries.push("cargo-deny passed")`.
9. **If** `auditExe`:
   1. Sets `offlineArgs` to `["audit", "-f", lockfile, "--json", "--no-fetch"]`.
   2. Sets `baseArgs` to `process.env.VIBESTACK_OFFLINE === "1" ? offlineArgs : ["audit", "-f", lockfile, "--…`.
   3. Stores as `r`: Awaits `exec(auditExe, baseArgs, req.ownerDir, process.env, undefined, req.memory.actionSignal)`.
   4. Sets `firstOut` to ``${r.stdout}\n${r.stderr}``.
   5. **If** `r.status !== 0 && !r.stdout.includes('"vulnerabilities"') && !baseArgs.includes…`:
      1. Mutates state: r = await exec(auditExe, offlineArgs, req.ownerDir, process.env….
   6. **If** `r.stopped || (r.status !== 0 && !r.stdout.includes('"vulnerabilities"'))`:
      1. Stores as `out`: Calls ``${r.stdout}\n${r.stderr}`.trim()`.
      2. **If** `!explicit && /advisory database|couldn't fetch|not found/i.test(out)`:
         1. Returns `undefined`.
      3. Returns `{ ok: false, summary: "cargo-audit failed", detail: r.stopped ? `${r.stopped}\n${out}`.tr…`.
   7. Stores as `parsed`: Calls `parseCargoAuditJson(r.stdout)`.
   8. **If** `!parsed.ok`:
      1. Returns `{ ok: false, summary: `cargo-audit found ${parsed.advisories.length} advisory(ies)`, deta…`.
   9. Calls `summaries.push("cargo-audit passed (0 advisories)")`.
10. Returns `{ ok: true, summary: summaries.join("; "), detail: "", cacheable: true }`.

<details>
<summary>Details & Provenance (`solana.ts:L843-L910`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/solana.ts:843-910` (offsets `32031..34950`, hash `f1979e0cc696`)

</details>

### `verifySolanaOwner` (function)

- **Inputs:** `req: VerifyRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. Stores as `idlFiles`: Calls `discoverIdlFiles(req.ownerDir)`.
2. Stores as `sdkDirs`: Calls `discoverCodamaSdkDirs(req.ownerDir)`.
3. **If** `idlFiles.length`:
   1. Sets `ownedModules` to `new Set(readOwnerSpecMetas(req.ownerDir).map((m) => m.module))`.
   2. Stores as `activeModels`: Calls `[...req.models.values()].filter((model) => { if (model.kind || model.name === "num") re…`.
   3. Stores as `parityFail`: Calls `evaluateCodamaIdlFiles( idlFiles, sdkDirs, (parsed) => activeModels.flatMap((model) => …`.
   4. **If** `parityFail`:
      1. Returns `parityFail`.
4. Sets `isNightly` to `(req as VerifyRequest & { readonly mode?: TestProfile }).mode === "nightly" || proc…`.
5. Sets `mode` to `req.owner.stages.verify`.
6. Sets `auditMode` to `req.owner.stages.audit`.
7. Stores as `fp`: Awaits `fingerprintSolidityOrSolanaToolVersions(req.ownerDir)`.
8. Stores as `inputs`: Calls `solanaInputFingerprint(req.ownerDir, "types", isNightly ? "nightly" : "normal")`.
9. **If** `idlFiles.length && findAnchorRoot(req.ownerDir) && cargoUsesAnchorLang(req.owne…`:
   1. Sets `idlKept` to `inputs ? await entry(req.root, "action", `solana-verify-anchor-idl:${req.dirPrefix}…`.
   2. **If** `!idlKept || !recall<boolean>(req.memory, idlKept)`:
      1. Stores as `drift`: Awaits `checkAnchorIdlDrift(req.ownerDir, req.root, req.memory.actionSignal)`.
      2. **If** `drift && !drift.ok`:
         1. Returns `drift`.
      3. **If** `drift?.ok && idlKept`:
         1. Calls `store(req.memory, idlKept, true)`.
10. Sets `summaries` to `[]`.
11. Sets `allCacheable` to `true`.
12. Sets `collectOutcome` to `(outcome: StageOutcome | undefined): StageOutcome | undefined => { if (!outcome) re…`.
13. **If** `mode === "kani" || mode === "verus"`:
   1. Sets `kept` to `inputs ? await entry(req.root, "action", `solana-verify-${mode}:${req.dirPrefix}`, …`.
   2. Stores as `failed`: Calls `collectOutcome(await runKaniOrVerusVerify({ mode, req, kept, allowMissingLocally: true,…`.
   3. **If** `failed`:
      1. Returns `failed`.
14. Sets `hasTrident` to `fs.existsSync(path.join(req.ownerDir, "Trident.toml")) || fs.existsSync(path.join(r…`.
15. **If** `hasTrident && isNightly`:
   1. Stores as `tridentExe`: Calls `findBinary("trident")`.
   2. **If** `!tridentExe`:
      1. Stores as `failed`: Calls `collectOutcome({ ok: !process.env.CI, summary: "Trident skipped (not installed; install…`.
      2. **If** `failed`:
         1. Returns `failed`.
      **Otherwise:**
         1. Sets `kept` to `inputs ? await entry(req.root, "action", `solana-verify-trident:${req.dirPrefix}`, …`.
         2. **If** `kept && recall<boolean>(req.memory, kept)`:
            1. Calls `summaries.push("Trident fuzz campaign passed (cached)")`.
            **Otherwise:**
               1. Stores as `failed`: Calls `collectOutcome(await runVerifyTool( tridentExe, ["fuzz", "run"], req.ownerDir, "Trident…`.
               2. **If** `failed`:
                  1. Returns `failed`.
16. **If** `auditMode !== "skip" && (mode === "audit" || auditMode !== undefined)`:
   1. Stores as `failed`: Calls `collectOutcome(await runCargoSecurityAudit(req, mode === "audit"))`.
   2. **If** `failed`:
      1. Returns `failed`.
17. **If** `summaries.length`:
   1. Returns `{ ok: true, summary: summaries.join("; "), detail: "", cacheable: allCacheable }`.
18. Returns `undefined`.

<details>
<summary>Details & Provenance (`solana.ts:L912-L1012`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/solana.ts:912-1012` (offsets `34952..39248`, hash `ef5ea7c314fe`)

</details>

### `solanaTarget` (exported value)

- **Contract (declared/inferred):** Returns `TargetBackend`

**Execution sequence:**
1. Sets `solanaTarget` to `{ id: "solana", label: "Solana (Anchor / Codama)", mode: "contract-conformance", ex…`.

<details>
<summary>Details & Provenance (`solana.ts:L1014-L1033`, status: explained)</summary>

- Raw return type: `TargetBackend`
- Source span: `packages/vibestack/src/targets/solana.ts:1014-1033` (offsets `39250..39941`, hash `429503e1e107`)

</details>
