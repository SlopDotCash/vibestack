# Module Specification: `solidity.ts`

- **Source:** `packages/vibestack/src/targets/solidity.ts` (TypeScript, rev `b2006af34ebd`)
- **Coverage:** 61 explained · 0 partial · 0 opaque (61 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `ForgeTestSummary` | readonly `passed: number`, readonly `failed: number`, readonly `skipped: number`, readonly `failures: readonly string[]` | `solidity.ts:L40-L45` |
| export interface | `HalmosResult` | readonly `ok: boolean`, readonly `passed: number`, readonly `failed: number`, readonly `counterexamples: readonly { readonly test: string; readonly detail: string }[]` | `solidity.ts:L47-L52` |
| export interface | `WagmiSyncResult` | readonly `checked: boolean`, readonly `ok: boolean`, readonly `message?: string` | `solidity.ts:L54-L58` |
| export interface | `SolidityAuditFinding` | readonly `severity: string`, readonly `check: string`, readonly `description: string` | `solidity.ts:L60-L64` |
| export interface | `SolidityAuditResult` | readonly `ok: boolean`, readonly `tool: "slither" \| "aderyn"`, readonly `findings: readonly SolidityAuditFinding[]` | `solidity.ts:L66-L70` |
| export interface | `NormalizedSolidityStep` | readonly `traceIndex: number`, readonly `stepIndex: number`, readonly `hasEvent: boolean`, readonly `eventType: string`, readonly `sender: string`, readonly `senderAddr: string`, readonly `hasArgs: boolean`, readonly `args: Record<string, unknown>`, readonly `state: Record<string, unknown>` | `solidity.ts:L72-L82` |

## Behaviors

### `foundryExtraDirs` (function)

- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `[ path.join(os.homedir(), ".foundry", "bin"), path.join(os.homedir(), ".cargo", "bin"), p…`.

<details>
<summary>Details & Provenance (`solidity.ts:L86-L93`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/solidity.ts:86-93` (offsets `2529..2753`, hash `33eda9dcf28a`)

</details>

### `isSolidityFile` (function)

- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `name.endsWith(".sol") || name === "foundry.toml" || name === "remappings.txt" || name ===…`.

<details>
<summary>Details & Provenance (`solidity.ts:L95-L96`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/solidity.ts:95-96` (offsets `2755..2911`, hash `dc00b1c91fcf`)

</details>

### `collectSolidityFiles` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `collectOwnerFiles(dir, SKIP_DIRS, isSolidityFile)`.

<details>
<summary>Details & Provenance (`solidity.ts:L98-L100`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/solidity.ts:98-100` (offsets `2913..3029`, hash `4d55a6e328a1`)

</details>

### `solidityFastStamps` (function)

- **Inputs:** `root: string`, `ownerDir: string`, `clock?: { maxCtimeMs: number }`
- **Contract (declared/inferred):** Returns `readonly [string, string][]`

**Execution sequence:**
1. Returns result of: Calls `collectTargetFastStamps("solidity", ownerDir, root, clock)`.

<details>
<summary>Details & Provenance (`solidity.ts:L102-L104`, status: explained)</summary>

- Raw return type: `readonly [string, string][]`
- Source span: `packages/vibestack/src/targets/solidity.ts:102-104` (offsets `3031..3224`, hash `caf6deec3236`)

</details>

### `solidityInputFingerprint` (function)

- **Inputs:** `ownerDir: string`, `kind: "types" | "tests" | "driver"`, `mode: TestProfile`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns result of: Calls `computeOwnerFingerprint(ownerDir, collectSolidityFiles(ownerDir), "solidity-v1", kind, …`.

<details>
<summary>Details & Provenance (`solidity.ts:L106-L108`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/solidity.ts:106-108` (offsets `3226..3459`, hash `6a818a2dc049`)

</details>

### `toolVersion` (function)

- **Inputs:** `name: string`, `args: string[]`, `cwd: string`
- **Contract (declared/inferred):** Returns `Promise<string | undefined>`

**Execution sequence:**
1. Returns result of: Calls `probeToolVersion(findBinary(name, foundryExtraDirs()), args, cwd)`.

<details>
<summary>Details & Provenance (`solidity.ts:L110-L112`, status: explained)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `packages/vibestack/src/targets/solidity.ts:110-112` (offsets `3461..3633`, hash `c769b0048052`)

</details>

### `fingerprintSolidity` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<TargetFingerprint>`

**Execution sequence:**
1. Sets `cwd` to `fs.existsSync(ownerDir) ? ownerDir : process.cwd()`.
2. Stores as `[forgeVer, halmosVer, kontrolVer, slith…`: **Runs concurrently**: `toolVersion("forge", ["--version"], cwd)`, `toolVersion("halmos", ["--version"], cwd)`, `toolVersion("kontrol", ["--version"], cwd)`, `toolVersion("slither", ["--version"], cwd)`, `toolVersion("aderyn", ["--version"], cwd)`
3. Sets `extra` to `{}`.
4. **If** `halmosVer`:
   1. Mutates state: extra.halmos = halmosVer.
5. **If** `kontrolVer`:
   1. Mutates state: extra.kontrol = kontrolVer.
6. **If** `slitherVer`:
   1. Mutates state: extra.slither = slitherVer.
7. **If** `aderynVer`:
   1. Mutates state: extra.aderyn = aderynVer.
8. **Loops (for-of)** over `const manifest of ["foundry.toml", "remappings.txt", ".gitmodules"]`:
   1. Stores as `full`: Calls `path.join(ownerDir, manifest)`.
   2. **If** `fs.existsSync(full)`:
      1. Mutates state: extra[manifest] = fileDigestIfExists(full).
9. Returns `{ id: "solidity", version: forgeVer ?? "unknown", extra, }`.

<details>
<summary>Details & Provenance (`solidity.ts:L114-L137`, status: explained)</summary>

- Raw return type: `Promise<TargetFingerprint>`
- Source span: `packages/vibestack/src/targets/solidity.ts:114-137` (offsets `3635..4622`, hash `55380bbba05b`)

</details>

### `findWagmiConfigs` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `found` to `[]`.
2. Sets `names` to `["wagmi.config.ts", "wagmi.config.js", "wagmi.config.mjs"]`.
3. Sets `scanDir` to `(dir: string, depth: number) => { if (!fs.existsSync(dir) || depth > 2) return; for…`.
4. Calls `scanDir(root, 0)`.
5. Returns `found`.

<details>
<summary>Details & Provenance (`solidity.ts:L139-L156`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/solidity.ts:139-156` (offsets `4624..5326`, hash `20b3093c1a4a`)

</details>

### `canonicalizeAbiParam` (function)

- **Inputs:** `param: Record<string, unknown>`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `base`: Calls `String(param.type ?? "")`.
2. **If** `Array.isArray(param.components) && param.components.length > 0`:
   1. Stores as `inner`: Calls `param.components .filter((c): c is Record<string, unknown> => typeof c === "object" && …`.
   2. Returns ``${base}(${inner})``.
3. Returns `base`.

<details>
<summary>Details & Provenance (`solidity.ts:L158-L168`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/solidity.ts:158-168` (offsets `5328..5739`, hash `b3051f9744a4`)

</details>

### `canonicalizeAbiEntries` (function)

- **Inputs:** `abi: unknown`
- **Contract (declared/inferred):** Returns `{ key: string; entry: Record<string, unknown>; }[]`

**Execution sequence:**
1. **If** `!Array.isArray(abi)`:
   1. Returns `[]`.
2. Returns result of: Calls `abi .filter((item): item is Record<string, unknown> => typeof item === "object" && item…`.

<details>
<summary>Details & Provenance (`solidity.ts:L170-L194`, status: explained)</summary>

- Raw return type: `{ key: string; entry: Record<string, unknown>; }[]`
- Source span: `packages/vibestack/src/targets/solidity.ts:170-194` (offsets `5741..6825`, hash `1278e0e3dc2f`)

</details>

### `canonicalizeAbi` (function)

- **Inputs:** `abi: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `JSON.stringify(canonicalizeAbiEntries(abi).map((e) => e.entry))`.

<details>
<summary>Details & Provenance (`solidity.ts:L196-L198`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/solidity.ts:196-198` (offsets `6827..6951`, hash `eadc400fcdc7`)

</details>

### `tsExprToValue` (function)

- **Inputs:** `ts: typeof TS`, `node: TS.Expression`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. **If** `ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isParenthesized…`:
   1. Returns result of: Calls `tsExprToValue(ts, node.expression)`.
2. **If** `ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)`:
   1. Returns `node.text`.
3. **If** `ts.isNumericLiteral(node)`:
   1. Returns result of: Calls `Number(node.text)`.
4. **If** `node.kind === ts.SyntaxKind.TrueKeyword`:
   1. Returns `true`.
5. **If** `node.kind === ts.SyntaxKind.FalseKeyword`:
   1. Returns `false`.
6. **If** `node.kind === ts.SyntaxKind.NullKeyword`:
   1. Returns `null`.
7. **If** `ts.isArrayLiteralExpression(node)`:
   1. Returns result of: Calls `node.elements.map((el) => (ts.isExpression(el) ? tsExprToValue(ts, el) : undefined))`.
8. **If** `ts.isObjectLiteralExpression(node)`:
   1. Sets `out` to `{}`.
   2. **Loops (for-of)** over `const prop of node.properties`:
      1. **If** `!ts.isPropertyAssignment(prop)`:
         1. **[Opaque expression]** `continue;` (`solidity.ts:L215`).
      2. Sets `key` to `undefined`.
      3. **If** `ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name) || ts.isNumericLite…`:
         1. Mutates state: key = prop.name.text.
      4. **If** `key !== undefined`:
         1. Mutates state: out[key] = tsExprToValue(ts, prop.initializer).
   3. Returns `out`.
9. Returns `undefined`.

<details>
<summary>Details & Provenance (`solidity.ts:L200-L225`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/vibestack/src/targets/solidity.ts:200-225` (offsets `6953..8145`, hash `a7e6641100c3`)

</details>

### `extractAbisFromTs` (function)

- **Inputs:** `source: string`
- **Contract (declared/inferred):** Returns `unknown[][]`

**Execution sequence:**
1. Stores as `ts`: Calls `tsApi()`.
2. Stores as `sf`: Calls `ts.createSourceFile("wagmi.ts", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)`.
3. Sets `found` to `[]`.
4. Sets `visit` to `(node: TS.Node) => { if (ts.isVariableDeclaration(node) && node.initializer) { cons…`.
5. Calls `visit(sf)`.
6. Returns `found`.

<details>
<summary>Details & Provenance (`solidity.ts:L227-L243`, status: explained)</summary>

- Raw return type: `unknown[][]`
- Source span: `packages/vibestack/src/targets/solidity.ts:227-243` (offsets `8147..8755`, hash `bf8ae27aa191`)

</details>

### `hasUserSolidityContracts` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `srcDir`: Calls `path.join(ownerDir, "src")`.
2. **If** `!fs.existsSync(srcDir)`:
   1. Returns `false`.
3. Returns result of: Calls `collectSolidityFiles(srcDir).some((abs) => { if (!abs.endsWith(".sol")) return false; c…`.

<details>
<summary>Details & Provenance (`solidity.ts:L245-L253`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/solidity.ts:245-253` (offsets `8757..9121`, hash `213098137816`)

</details>

### `extractWagmiOutputs` (function)

- **Inputs:** `configText: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `outputs` to `[]`.
2. **Loops (for-of)** over `const match of configText.matchAll(/\bout\s*:\s*["'`]([^"'`]+)["…`:
   1. Stores as `val`: Calls `match[1]?.trim()`.
   2. **If** `val`:
      1. Calls `outputs.push(val)`.
3. Returns `outputs.length ? [...new Set(outputs)] : ["src/gen/wagmi.ts"]`.

<details>
<summary>Details & Provenance (`solidity.ts:L255-L262`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/solidity.ts:255-262` (offsets `9123..9440`, hash `603dd38a43d6`)

</details>

### `checkWagmiAbiSync` (exported function)

- **Inputs:** `root: string`, `ownerDir: string`
- **Contract (declared/inferred):** Returns `WagmiSyncResult`

**Execution sequence:**
1. Stores as `configs`: Calls `findWagmiConfigs(root)`.
2. **If** `!configs.length`:
   1. Returns `{ checked: false, ok: true }`.
3. Stores as `outDir`: Calls `path.join(ownerDir, "out")`.
4. **If** `!fs.existsSync(outDir)`:
   1. **If** `hasUserSolidityContracts(ownerDir)`:
      1. Returns `{ checked: true, ok: false, message: `Foundry ABI artifacts are missing in ${path.relativ…`.
   2. Returns `{ checked: false, ok: true }`.
5. Sets `abiFiles` to `[]`.
6. Sets `walkOut` to `(dir: string) => { for (const item of fs.readdirSync(dir, { withFileTypes: true }))…`.
7. Calls `walkOut(outDir)`.
8. **If** `!abiFiles.length`:
   1. **If** `hasUserSolidityContracts(ownerDir)`:
      1. Returns `{ checked: true, ok: false, message: `no *.abi.json artifacts found in ${path.relative(ro…`.
   2. Returns `{ checked: false, ok: true }`.
9. **Loops (for-of)** over `const configFile of configs`:
   1. Stores as `configDir`: Calls `path.dirname(configFile)`.
   2. Stores as `configText`: Calls `fs.readFileSync(configFile, "utf8")`.
   3. **Loops (for-of)** over `const outRel of extractWagmiOutputs(configText)`:
      1. Stores as `wagmiOut`: Calls `path.resolve(configDir, outRel)`.
      2. **If** `!fs.existsSync(wagmiOut)`:
         1. Returns `{ checked: true, ok: false, message: `wagmi ABI output ${path.relative(root, wagmiOut)} i…`.
      3. Stores as `generatedText`: Calls `fs.readFileSync(wagmiOut, "utf8")`.
      4. Stores as `extractedAbis`: Calls `extractAbisFromTs(generatedText)`.
      5. Sets `canonicalGeneratedAbis` to `new Set(extractedAbis.map((arr) => canonicalizeAbi(arr)))`.
      6. Sets `allGeneratedKeys` to `new Set(extractedAbis.flatMap((arr) => canonicalizeAbiEntries(arr).map((e) => e.key…`.
      7. **Loops (for-of)** over `const artifact of abiFiles`:
         1. Stores as `expectedCanon`: Calls `canonicalizeAbi(artifact.abi)`.
         2. **If** `!expectedCanon || expectedCanon === "[]"`:
            1. **[Opaque expression]** `continue;` (`solidity.ts:L329`).
         3. **If** `canonicalGeneratedAbis.has(expectedCanon)`:
            1. **[Opaque expression]** `continue;` (`solidity.ts:L330`).
         4. Stores as `expectedEntries`: Calls `canonicalizeAbiEntries(artifact.abi)`.
         5. Stores as `missingEntry`: Calls `expectedEntries.find((e) => !allGeneratedKeys.has(e.key))`.
         6. Returns `{ checked: true, ok: false, message: missingEntry ? `wagmi ABI output ${path.relative(roo…`.
10. Returns `{ checked: true, ok: true }`.

<details>
<summary>Details & Provenance (`solidity.ts:L264-L345`, status: explained)</summary>

- Raw return type: `WagmiSyncResult`
- Source span: `packages/vibestack/src/targets/solidity.ts:264-345` (offsets `9442..12736`, hash `fdffbb671e8f`)

</details>

### `parseForgeTestJson` (exported function)

- **Inputs:** `stdout: string`
- **Contract (declared/inferred):** Returns `ForgeTestSummary`

**Execution sequence:**
1. Stores as `lines`: Calls `stdout.trim().split("\n").reverse()`.
2. **Loops (for-of)** over `const line of lines`:
   1. Stores as `trimmed`: Calls `line.trim()`.
   2. **If** `!trimmed.startsWith("{")`:
      1. **[Opaque expression]** `continue;` (`solidity.ts:L351`).
   3. **Runs protected scope** with failure handling:
      1. Stores as `parsed`: Calls `JSON.parse(trimmed)`.
      2. Sets `passed` to `0`.
      3. Sets `failed` to `0`.
      4. Sets `skipped` to `0`.
      5. Sets `failures` to `[]`.
      6. **Loops (for-of)** over `const [suite, body] of Object.entries(parsed)`:
         1. Sets `results` to `body?.test_results`.
         2. **If** `!results || typeof results !== "object"`:
            1. **[Opaque expression]** `continue;` (`solidity.ts:L360`).
         3. **Loops (for-of)** over `const [testName, res] of Object.entries(results)`:
            1. Stores as `status`: Calls `String(res?.status ?? "").toLowerCase()`.
            2. **If** `status === "success"`:
               1. Mutates state: Increments `passed`.
               **Otherwise:**
                  1. **If** `status === "skipped"`:
                     1. Mutates state: Increments `skipped`.
                     **Otherwise:**
                        1. Mutates state: Increments `failed`.
                        2. Calls `failures.push(`${suite}::${testName}${res?.reason ? ` (${res.reason})` : ""}`)`.
      7. Returns `{ passed, failed, skipped, failures }`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`solidity.ts:L375`).
3. Returns `{ passed: 0, failed: 0, skipped: 0, failures: [] }`.

<details>
<summary>Details & Provenance (`solidity.ts:L347-L379`, status: explained)</summary>

- Raw return type: `ForgeTestSummary`
- Source span: `packages/vibestack/src/targets/solidity.ts:347-379` (offsets `12738..13966`, hash `81b72c432ad9`)

</details>

### `parseHalmosOutput` (exported function)

- **Inputs:** `output: string`
- **Contract (declared/inferred):** Returns `HalmosResult`

**Execution sequence:**
1. Sets `passed` to `0`.
2. Sets `failed` to `0`.
3. Sets `counterexamples` to `[]`.
4. Stores as `lines`: Calls `output.split("\n")`.
5. **Loops (for)** over `let i = 0; i < lines.length; i++`:
   1. Sets `line` to `lines[i]`.
   2. **If** `/\[PASS\]/.test(line)`:
      1. Mutates state: Increments `passed`.
      **Otherwise:**
         1. **If** `/\[FAIL\]/.test(line)`:
            1. Mutates state: Increments `failed`.
            2. Stores as `testMatch`: Calls `line.match(/\[FAIL\]\s+([^\s(]+)/)`.
            3. Sets `test` to `testMatch?.[1] ?? "check"`.
            4. Sets `detailLines` to `[line.trim()]`.
            5. **Loops (while)** over `i + 1 < lines.length && /^\s+(?:Counterexample|p_|├|└|│)/.t…`:
               1. Mutates state: Increments `i`.
               2. Calls `detailLines.push(lines[i].trim())`.
            6. Calls `counterexamples.push({ test, detail: detailLines.join("\n") })`.
6. Returns `{ ok: failed === 0, passed, failed, counterexamples }`.

<details>
<summary>Details & Provenance (`solidity.ts:L381-L403`, status: explained)</summary>

- Raw return type: `HalmosResult`
- Source span: `packages/vibestack/src/targets/solidity.ts:381-403` (offsets `13968..14796`, hash `9bba04201b2c`)

</details>

### `hasHalmosTests` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `testDir`: Calls `path.join(ownerDir, "test")`.
2. **If** `!fs.existsSync(testDir)`:
   1. Returns `false`.
3. Stores as `files`: Calls `collectSolidityFiles(testDir)`.
4. Returns result of: Calls `files.some((file) => { if (file.endsWith(".halmos.t.sol")) return true; try { return /\…`.

<details>
<summary>Details & Provenance (`solidity.ts:L405-L417`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/solidity.ts:405-417` (offsets `14798..15222`, hash `395c79f6788a`)

</details>

### `prepareFoundryStage` (function)

- **Inputs:** `ownerDir: string`, `kind: "types" | "tests"`, `mode: TestProfile`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | { forgeExe: string; fp: TargetFingerprint; inputs: string | undefined; } | undefined>`

**Execution sequence:**
1. **If** `!fs.existsSync(path.join(ownerDir, "foundry.toml"))`:
   1. Returns `undefined`.
2. Stores as `forgeExe`: Calls `findBinary("forge", foundryExtraDirs())`.
3. **If** `!forgeExe`:
   1. Returns `{ ok: false, summary: "forge is not installed", detail: "Install Foundry (https://book.ge…`.
4. Returns `{ forgeExe, fp: await fingerprintSolidity(ownerDir), inputs: solidityInputFingerprint(own…`.

<details>
<summary>Details & Provenance (`solidity.ts:L419-L439`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | { forgeExe: string; fp: TargetFingerprint; inputs: string | undefined; } | undefined>`
- Source span: `packages/vibestack/src/targets/solidity.ts:419-439` (offsets `15224..15932`, hash `07cb0fed1ca3`)

</details>

### `collectUserSolidityFiles` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `collectSolidityFiles(ownerDir) .filter((abs) => abs.endsWith(".sol")) .map((abs) => pat…`.

<details>
<summary>Details & Provenance (`solidity.ts:L441-L446`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/solidity.ts:441-446` (offsets `15934..16218`, hash `c63caca9c71e`)

</details>

### `typecheckSolidityOwner` (function)

- **Inputs:** `req: TypecheckRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. Stores as `prep`: Awaits `prepareFoundryStage(req.ownerDir, "types", "normal")`.
2. **If** `!prep || "ok" in prep`:
   1. Returns `prep`.
3. Sets `{ forgeExe, fp, inputs }` to `prep`.
4. Stores as `skipFormat`: Calls `isFormatSkipped(req.owner.stages)`.
5. Sets `kept` to `inputs ? await entry(req.root, "types", req.dirPrefix, { format: "solidity-types-v3…`.
6. **If** `kept && recall<boolean>(req.memory, kept)`:
   1. Stores as `wagmi`: Calls `checkWagmiAbiSync(req.root, req.ownerDir)`.
   2. **If** `!wagmi.ok`:
      1. Returns `{ ok: false, summary: "wagmi ABI output is out of sync with Foundry artifacts", detail: w…`.
   3. Returns `{ ok: true, summary: "Solidity contracts pass policy lint and forge build", detail: "", c…`.
7. Sets `userSolFiles` to `!skipFormat ? collectUserSolidityFiles(req.ownerDir) : []`.
8. Stores as `[policyFailure, fmtRes, built]`: **Runs concurrently**: `policyLintStageFailure(req.ownerDir, "solidity")`, `userSolFiles.length ? exec(forgeExe, ["fmt", "--check", ...…`, `exec( forgeExe, ["build", "--deny-warnings", "--sizes", "--…`
9. **If** `policyFailure`:
   1. Returns `policyFailure`.
10. **If** `fmtRes && (fmtRes.status !== 0 || fmtRes.stopped)`:
   1. Stores as `fmtOut`: Calls ``${fmtRes.stdout}\n${fmtRes.stderr}`.trim()`.
   2. Returns `{ ok: false, summary: "Solidity contracts failed forge fmt --check", detail: fmtRes.stopp…`.
11. Stores as `output`: Calls ``${built.stdout}\n${built.stderr}`.trim()`.
12. **If** `built.status !== 0 || built.stopped`:
   1. Returns `{ ok: false, summary: "Solidity contracts failed forge build", detail: built.stopped ? `$…`.
13. Stores as `wagmi`: Calls `checkWagmiAbiSync(req.root, req.ownerDir)`.
14. **If** `!wagmi.ok`:
   1. Returns `{ ok: false, summary: "wagmi ABI output is out of sync with Foundry artifacts", detail: w…`.
15. **If** `kept`:
   1. Calls `store(req.memory, kept, true)`.
16. Returns `{ ok: true, summary: "Solidity contracts pass policy lint and forge build", detail: "", c…`.

<details>
<summary>Details & Provenance (`solidity.ts:L448-L534`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/solidity.ts:448-534` (offsets `16220..18977`, hash `88eff628eb6c`)

</details>

### `resolveSolBoundKey` (function)

- **Inputs:** `ir: ModuleIR`, `t: Json`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!t || typeof t !== "object"`:
   1. Returns `undefined`.
2. **If** `t.kind === "const"`:
   1. Stores as `def`: Calls `ir.typedefs.find((d) => d.name === t.name || d.base === t.name)`.
   2. Stores as `label`: Calls `(def?.base ?? String(t.name)).split("::").pop()`.
   3. **If** `label && SOL_INT_BOUNDS[label]`:
      1. Returns `label`.
   4. **If** `def`:
      1. Returns result of: Calls `resolveSolBoundKey(ir, def.type)`.
3. Stores as `nk`: Calls `ir.types.numericKind(t)`.
4. Returns `nk && SOL_INT_BOUNDS[nk] ? nk : undefined`.

<details>
<summary>Details & Provenance (`solidity.ts:L551-L561`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/solidity.ts:551-561` (offsets `19498..20003`, hash `f684e46f30f5`)

</details>

### `resolveSolSpecial` (function)

- **Inputs:** `ir: ModuleIR`, `t: Json`
- **Contract (declared/inferred):** Returns `"Address" | "Bytes" | "Bytes32" | undefined`

**Execution sequence:**
1. **If** `!t || typeof t !== "object" || t.kind !== "const"`:
   1. Returns `undefined`.
2. Stores as `def`: Calls `ir.typedefs.find((d) => d.name === t.name || d.base === t.name)`.
3. Stores as `label`: Calls `(def?.base ?? String(t.name)).split("::").pop()`.
4. **If** `label === "Address" || label === "Bytes32" || label === "Bytes"`:
   1. Returns `label`.
5. Returns `def ? resolveSolSpecial(ir, def.type) : undefined`.

<details>
<summary>Details & Provenance (`solidity.ts:L563-L569`, status: explained)</summary>

- Raw return type: `"Address" | "Bytes" | "Bytes32" | undefined`
- Source span: `packages/vibestack/src/targets/solidity.ts:563-569` (offsets `20005..20467`, hash `af343ef14041`)

</details>

### `toDeterministicAddress` (function)

- **Inputs:** `raw: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `s`: Calls `String(raw ?? "")`.
2. **If** `/^0x[0-9a-fA-F]{40}$/.test(s)`:
   1. Returns `s`.
3. Stores as `hex`: Calls `createHash("sha256").update(s).digest("hex").slice(0, 40)`.
4. Returns ``0x${hex}``.

<details>
<summary>Details & Provenance (`solidity.ts:L571-L576`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/solidity.ts:571-576` (offsets `20469..20698`, hash `254dc44a4ba0`)

</details>

### `toDeterministicBytes32` (function)

- **Inputs:** `raw: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `s` to `typeof raw === "object" && raw !== null && "digest" in raw ? String((raw as { diges…`.
2. **If** `/^0x[0-9a-fA-F]{64}$/.test(s)`:
   1. Returns `s`.
3. Stores as `hex`: Calls `createHash("sha256").update(s).digest("hex")`.
4. Returns ``0x${hex}``.

<details>
<summary>Details & Provenance (`solidity.ts:L578-L585`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/solidity.ts:578-585` (offsets `20700..21038`, hash `a5a84b528746`)

</details>

### `toHexBytes` (function)

- **Inputs:** `raw: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `Array.isArray(raw)`:
   1. Stores as `buf`: Calls `Buffer.from(raw.map((n) => Number(n) & 0xff))`.
   2. Returns ``0x${buf.toString("hex")}``.
2. Stores as `s`: Calls `String(raw ?? "")`.
3. **If** `/^0x[0-9a-fA-F]*$/.test(s) && s.length % 2 === 0`:
   1. Returns `s`.
4. Returns ``0x${Buffer.from(s, "utf8").toString("hex")}``.

<details>
<summary>Details & Provenance (`solidity.ts:L587-L595`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/solidity.ts:587-595` (offsets `21040..21372`, hash `3a495067186a`)

</details>

### `parseExactBigInt` (function)

- **Inputs:** `raw: unknown`, `where: string`
- **Contract (declared/inferred):** Returns `bigint`

**Execution sequence:**
1. **If** `typeof raw === "bigint"`:
   1. Returns `raw`.
2. **If** `typeof raw === "number"`:
   1. **If** `!Number.isInteger(raw)`:
      1. **Throws** `new Error(`${where}: non-integer numeric value ${raw}`)`.
   2. Returns result of: Calls `BigInt(raw)`.
3. **If** `typeof raw === "string" && /^-?\d+$/.test(raw.trim())`:
   1. Returns result of: Calls `BigInt(raw.trim())`.
4. **Throws** `new Error(`${where}: invalid integer value ${JSON.stringify(raw)}`)`.

<details>
<summary>Details & Provenance (`solidity.ts:L597-L607`, status: explained)</summary>

- Raw return type: `bigint`
- Source span: `packages/vibestack/src/targets/solidity.ts:597-607` (offsets `21374..21814`, hash `b7fb648aff6e`)

</details>

### `toJsonIntValue` (function)

- **Inputs:** `val: bigint`
- **Contract (declared/inferred):** Returns `string | number`

**Execution sequence:**
1. Returns `val >= BigInt(Number.MIN_SAFE_INTEGER) && val <= BigInt(Number.MAX_SAFE_INTEGER) ? Number…`.

<details>
<summary>Details & Provenance (`solidity.ts:L609-L613`, status: explained)</summary>

- Raw return type: `string | number`
- Source span: `packages/vibestack/src/targets/solidity.ts:609-613` (offsets `21816..22003`, hash `45eb11f670c4`)

</details>

### `extractMapEntries` (function)

- **Inputs:** `raw: unknown`
- **Contract (declared/inferred):** Returns `[unknown, unknown][]`

**Execution sequence:**
1. **If** `raw instanceof Map`:
   1. Returns `[...raw.entries()]`.
2. **If** `Array.isArray(raw)`:
   1. Returns result of: Calls `raw.map((item) => { if (Array.isArray(item) && item.length >= 2) return [item[0], item[…`.
3. **If** `raw && typeof raw === "object"`:
   1. Returns result of: Calls `Object.entries(raw as Record<string, unknown>)`.
4. Returns `[]`.

<details>
<summary>Details & Provenance (`solidity.ts:L615-L630`, status: explained)</summary>

- Raw return type: `[unknown, unknown][]`
- Source span: `packages/vibestack/src/targets/solidity.ts:615-630` (offsets `22005..22601`, hash `91bc058c32dd`)

</details>

### `normalizeSolidityValue` (function)

- **Inputs:** `ir: ModuleIR`, `t0: Json`, `raw: unknown`, `where: string`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. Stores as `boundKey`: Calls `resolveSolBoundKey(ir, t0)`.
2. **If** `boundKey`:
   1. Sets `[min, max]` to `SOL_INT_BOUNDS[boundKey]`.
   2. Stores as `bi`: Calls `parseExactBigInt(raw, where)`.
   3. **If** `bi < min || bi > max`:
      1. **Throws** `new Error(`${where}: ${boundKey} value ${bi} out of bounds [${min}, ${max}]`)`.
   4. Returns result of: Calls `toJsonIntValue(bi)`.
3. Stores as `special`: Calls `resolveSolSpecial(ir, t0)`.
4. **If** `special === "Address"`:
   1. Returns result of: Calls `toDeterministicAddress(raw)`.
5. **If** `special === "Bytes32"`:
   1. Returns result of: Calls `toDeterministicBytes32(raw)`.
6. **If** `special === "Bytes"`:
   1. Returns result of: Calls `toHexBytes(raw)`.
7. Stores as `resolved`: Calls `ir.types.resolve(t0)`.
8. **If** `resolved.kind === "bool"`:
   1. Returns result of: Calls `Boolean(raw)`.
9. **If** `resolved.kind === "str"`:
   1. Returns result of: Calls `String(raw ?? "")`.
10. **If** `resolved.kind === "list" || resolved.kind === "set"`:
   1. Sets `arr` to `Array.isArray(raw) ? raw : []`.
   2. Returns result of: Calls `arr.map((item, idx) => normalizeSolidityValue(ir, resolved.elem, item, `${where}[${idx}…`.
11. **If** `resolved.kind === "fun"`:
   1. Stores as `entries`: Calls `extractMapEntries(raw)`.
   2. Returns result of: Calls `entries.map(([k, v], idx) => ({ key: normalizeSolidityValue(ir, resolved.arg, k, `${whe…`.
12. **If** `resolved.kind === "sum"`:
   1. Sets `decl` to `t0.kind === "const" ? ir.types.typedef(t0.name) : ir.types.named(t0, "sum")`.
   2. Sets `sum` to `decl ? ir.types.resolve(decl.type) : resolved`.
   3. Stores as `variants`: Calls `ir.types.fields(sum)`.
   4. Sets `tagStr` to `typeof raw === "string" ? raw : raw && typeof raw === "object" && "tag" in raw ? St…`.
   5. Stores as `ord`: Calls `variants.findIndex((v) => v.fieldName === tagStr)`.
   6. **If** `ord < 0`:
      1. **Throws** `new Error(`${where}: unknown enum variant ${JSON.stringify(tagStr)}`)`.
   7. **If** `!ir.types.tagged(sum)`:
      1. Returns `ord`.
   8. Sets `variant` to `variants[ord]`.
   9. Sets `out` to `{ tag: ord }`.
   10. Stores as `carried`: Calls `ir.types.payload(variant)`.
   11. **If** `carried`:
      1. Sets `payloadRaw` to `raw && typeof raw === "object" && "value" in raw ? (raw as { value: unknown }).valu…`.
      2. Mutates state: out[toSolidityCamel(variant.fieldName)] = normalizeSolidityValue( ir, carried, payloadRaw, `${where}.….
   12. Returns `out`.
13. **If** `resolved.kind === "rec"`:
   1. Sets `decl` to `t0.kind === "const" ? ir.types.typedef(t0.name) : ir.types.named(t0, "rec")`.
   2. Sets `rec` to `decl ? ir.types.resolve(decl.type) : resolved`.
   3. Sets `src` to `raw && typeof raw === "object" ? raw : {}`.
   4. Sets `out` to `{}`.
   5. **Loops (for-of)** over `const f of ir.types.fields(rec)`:
      1. Stores as `fResolved`: Calls `ir.types.resolve(f.fieldType)`.
      2. Stores as `val`: Calls `normalizeSolidityValue(ir, f.fieldType, src[f.fieldName], `${where}.${f.fieldName}`)`.
      3. Mutates state: out[f.fieldName] = val.
      4. **If** `fResolved.kind === "list" || fResolved.kind === "set" || fResolved.kind === "fu…`:
         1. Mutates state: out[`${f.fieldName}__len`] = Array.isArray(val) ? val.length : 0.
   6. Returns `out`.
14. Returns `raw`.

<details>
<summary>Details & Provenance (`solidity.ts:L632-L707`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/vibestack/src/targets/solidity.ts:632-707` (offsets `22603..25798`, hash `4219e611a8d7`)

</details>

### `normalizeSolidityReplayFixture` (exported function)

- **Inputs:** `ir: ModuleIR`, `traces: readonly Step[][]`
- **Contract (declared/inferred):** Returns `{ readonly stepCount: number; readonly steps: readonly NormalizedSolidityStep[]; readonly allEventsHaveArgs: boolean; }`

**Execution sequence:**
1. Sets `transitionsByName` to `new Map(ir.roles.transitions.map((t) => [t.name, t]))`.
2. Sets `steps` to `[]`.
3. Sets `allEventsHaveArgs` to `true`.
4. **Loops (for)** over `let ti = 0; ti < traces.length; ti++`:
   1. Sets `trace` to `traces[ti] ?? []`.
   2. **Loops (for)** over `let si = 0; si < trace.length; si++`:
      1. Sets `step` to `trace[si]`.
      2. Sets `ev` to `step.event`.
      3. Stores as `hasEvent`: Calls `Boolean(ev?.type)`.
      4. Sets `eventType` to `ev?.type ?? ""`.
      5. Sets `sender` to `typeof ev?.by === "string" ? ev.by : ""`.
      6. Sets `senderAddr` to `sender ? toDeterministicAddress(sender) : ZERO_ADDRESS`.
      7. Sets `argsObj` to `{}`.
      8. Sets `hasArgs` to `false`.
      9. **If** `hasEvent`:
         1. Stores as `transition`: Calls `transitionsByName.get(eventType)`.
         2. Sets `nonSender` to `transition?.params.filter((p) => p.name !== "by") ?? []`.
         3. Sets `complete` to `Boolean(transition) && nonSender.every((p) => Object.hasOwn(ev!, p.name))`.
         4. **If** `complete`:
            1. Mutates state: hasArgs = true.
            2. **Loops (for-of)** over `const p of nonSender`:
               1. Stores as `pResolved`: Calls `ir.types.resolve(p.type)`.
               2. Stores as `val`: Calls `normalizeSolidityValue(ir, p.type, ev![p.name], `trace[${ti}][${si}].event.${p.name}`)`.
               3. Mutates state: argsObj[p.name] = val.
               4. **If** `pResolved.kind === "list" || pResolved.kind === "set" || pResolved.kind === "fu…`:
                  1. Mutates state: argsObj[`${p.name}__len`] = Array.isArray(val) ? val.length : 0.
            **Otherwise:**
               1. Mutates state: allEventsHaveArgs = false.
      10. Sets `stateObj` to `{}`.
      11. **If** `ir.roles.stateType && step.state !== undefined`:
         1. Stores as `resolved`: Calls `ir.types.resolve(ir.roles.stateType)`.
         2. Stores as `normalized`: Calls `normalizeSolidityValue(ir, ir.roles.stateType, step.state, `trace[${ti}][${si}].state`)`.
         3. Mutates state: stateObj = resolved.kind === "rec" && normalized && typeof normalized ….
      12. Calls `steps.push({ traceIndex: ti, stepIndex: si, hasEvent, eventType, sender, senderAddr, ha…`.
5. Returns `{ stepCount: steps.length, steps, allEventsHaveArgs }`.

<details>
<summary>Details & Provenance (`solidity.ts:L711-L759`, status: explained)</summary>

- Raw return type: `{ readonly stepCount: number; readonly steps: readonly NormalizedSolidityStep[]; readonly allEventsHaveArgs: boolean; }`
- Source span: `packages/vibestack/src/targets/solidity.ts:711-759` (offsets `25868..28350`, hash `570ac86ec83d`)

</details>

### `chunkSolidityReplaySteps` (function)

- **Inputs:** `steps: readonly NormalizedSolidityStep[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. **If** `!steps.length`:
   1. Returns `[]`.
2. Sets `byTrace` to `new Map<number, NormalizedSolidityStep[]>()`.
3. **Loops (for-of)** over `const step of steps`:
   1. Sets `list` to `byTrace.get(step.traceIndex) ?? []`.
   2. Calls `list.push(step)`.
   3. Mutates state: Stores `step.traceIndex` → `list` in `byTrace`.
4. Sets `payloads` to `[]`.
5. Sets `batch` to `[]`.
6. **Loops (for-of)** over `const traceSteps of byTrace.values()`:
   1. Sets `candidate` to `[...batch, ...traceSteps]`.
   2. Stores as `encoded`: Calls `JSON.stringify({ stepCount: candidate.length, steps: candidate })`.
   3. **If** `batch.length > 0 && Buffer.byteLength(encoded, "utf8") > MAX_REPLAY_ENV_BYTES`:
      1. Calls `payloads.push(JSON.stringify({ stepCount: batch.length, steps: batch }))`.
      2. Mutates state: batch = [...traceSteps].
      **Otherwise:**
         1. Mutates state: batch = candidate.
7. **If** `batch.length > 0`:
   1. Calls `payloads.push(JSON.stringify({ stepCount: batch.length, steps: batch }))`.
8. Returns `payloads`.

<details>
<summary>Details & Provenance (`solidity.ts:L763-L787`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/solidity.ts:763-787` (offsets `28390..29357`, hash `81b591a4f41b`)

</details>

### `findZeroArgReplayArtifact` (function)

- **Inputs:** `ownerDir: string`, `pascalName: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `artifactPath`: Calls `path.join(ownerDir, "out", `${pascalName}.sol`, `${pascalName}.json`)`.
2. **If** `!fs.existsSync(artifactPath)`:
   1. Returns `undefined`.
3. **Runs protected scope** with failure handling:
   1. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(artifactPath, "utf8"))`.
   2. Sets `abi` to `Array.isArray(parsed.abi) ? parsed.abi : []`.
   3. Stores as `hasSnapshot`: Calls `abi.some((item) => item.type === "function" && item.name === "stateSnapshot")`.
   4. Stores as `ctor`: Calls `abi.find((item) => item.type === "constructor")`.
   5. Sets `hasCtorArgs` to `Array.isArray(ctor?.inputs) && ctor.inputs.length > 0`.
   6. Sets `bytecodeObj` to `parsed.bytecode?.object ?? ""`.
   7. **If** `hasSnapshot && !hasCtorArgs && bytecodeObj.length > 2`:
      1. Returns ``${pascalName}.sol:${pascalName}``.
   **On failure** (`any exception`):
      1. Returns `undefined`.
4. Returns `undefined`.

<details>
<summary>Details & Provenance (`solidity.ts:L789-L809`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/solidity.ts:789-809` (offsets `29359..30339`, hash `328b5bf054e7`)

</details>

### `replaySolidityOwner` (function)

- **Inputs:** `req: ReplayRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome>`

**Execution sequence:**
1. **If** `!fs.existsSync(path.join(req.ownerDir, "foundry.toml"))`:
   1. Returns `{ ok: false, summary: `no foundry.toml found in ${req.ownerDir}`, cacheable: false }`.
2. Stores as `forgeExe`: Calls `findBinary("forge", foundryExtraDirs())`.
3. **If** `!forgeExe`:
   1. Returns `{ ok: false, summary: "forge is not installed", detail: "Install Foundry (https://book.ge…`.
4. Stores as `pascalName`: Calls `toSolidityPascal(req.spec.name)`.
5. Sets `customHarnessRel` to ``test/${pascalName}ReplayHarness.t.sol``.
6. Sets `relReplayPath` to `fs.existsSync(path.join(req.ownerDir, customHarnessRel)) ? customHarnessRel : `test…`.
7. Stores as `absReplayPath`: Calls `path.join(req.ownerDir, relReplayPath)`.
8. **If** `!fs.existsSync(absReplayPath)`:
   1. Returns `{ ok: false, summary: `missing generated Solidity replay harness at ${relReplayPath}`, ca…`.
9. Sets `fixture` to `undefined`.
10. **Runs protected scope** with failure handling:
   1. Mutates state: fixture = normalizeSolidityReplayFixture(req.model.ir, req.traces).
   **On failure** (`error (error)`):
      1. Returns `{ ok: false, summary: `Solidity replay fixture normalization failed for ${req.spec.name}`…`.
11. **If** `fixture.stepCount === 0`:
   1. Returns `{ ok: true, summary: `Foundry replay agrees with Quint on 0 traces`, cacheable: true }`.
12. Sets `replayArtifact` to `fixture.allEventsHaveArgs && relReplayPath.startsWith("test/gen/") ? findZeroArgRep…`.
13. Stores as `payloads`: Calls `chunkSolidityReplaySteps(fixture.steps)`.
14. Stores as `traceHash`: Calls `digest(payloads.join("\n"))`.
15. Stores as `fp`: Awaits `fingerprintSolidity(req.ownerDir)`.
16. Stores as `inputs`: Calls `solidityInputFingerprint(req.ownerDir, "tests", "normal")`.
17. Stores as `relOwner`: Calls `path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/")`.
18. Sets `kept` to `inputs ? await entry(req.root, "action", `solidity-replay:${relOwner}:${req.spec.na…`.
19. Sets `okSummary` to ``Foundry replay agrees with Quint on ${req.traces.length} traces``.
20. **If** `kept && recall<boolean>(req.memory, kept)`:
   1. Returns `{ ok: true, summary: `${okSummary} (cached)`, cacheable: true }`.
21. Sets `runChunk` to `async (payload: string): Promise<StageOutcome | undefined> => { const r = await exe…`.
22. Stores as `firstFail`: Awaits `runChunk(payloads[0]!)`.
23. **If** `firstFail`:
   1. Returns `firstFail`.
24. **If** `payloads.length > 1`:
   1. Stores as `restFails`: **Runs concurrently**: `payloads.slice(1).map((payload) => runChunk(payload))`
   2. Stores as `failed`: Calls `restFails.find((f): f is StageOutcome => Boolean(f))`.
   3. **If** `failed`:
      1. Returns `failed`.
25. **If** `kept`:
   1. Calls `store(req.memory, kept, true)`.
26. Returns `{ ok: true, summary: okSummary, cacheable: true }`.

<details>
<summary>Details & Provenance (`solidity.ts:L811-L917`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome>`
- Source span: `packages/vibestack/src/targets/solidity.ts:811-917` (offsets `30341..34493`, hash `5fa629f44feb`)

</details>

### `verifyForgeDeployScript` (exported function)

- **Inputs:** `ownerDir: string`, `forgeExe: string`, `signal?: AbortSignal`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. Stores as `scriptPath`: Calls `path.join(ownerDir, "script", "Deploy.s.sol")`.
2. **If** `!fs.existsSync(scriptPath)`:
   1. Returns `undefined`.
3. Stores as `r`: Awaits `exec(forgeExe, ["script", "script/Deploy.s.sol", "--offline"], ownerDir, process.env, u…`.
4. **If** `r.status === 0 && !r.stopped`:
   1. Returns `undefined`.
5. Stores as `output`: Calls ``${r.stdout}\n${r.stderr}`.trim()`.
6. Returns `{ ok: false, summary: "Foundry deploy script dry-run failed (script/Deploy.s.sol)", detai…`.

<details>
<summary>Details & Provenance (`solidity.ts:L919-L935`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/solidity.ts:919-935` (offsets `34495..35191`, hash `4418f3842205`)

</details>

### `forgeTestArgsForMode` (exported function)

- **Inputs:** `mode: TestProfile`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `["test", "--json", "--fuzz-runs", mode === "nightly" ? "2048" : "256"]`.

<details>
<summary>Details & Provenance (`solidity.ts:L937-L939`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/solidity.ts:937-939` (offsets `35193..35343`, hash `392b56012460`)

</details>

### `testSolidityOwner` (function)

- **Inputs:** `req: TestRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. Stores as `prep`: Awaits `prepareFoundryStage(req.ownerDir, "tests", req.mode)`.
2. **If** `!prep || "ok" in prep`:
   1. Returns `prep`.
3. Sets `{ forgeExe, fp, inputs }` to `prep`.
4. Sets `kept` to `!req.fresh && inputs ? await entry(req.root, "tests", req.dirPrefix, { format: "sol…`.
5. **If** `kept && recall<boolean>(req.memory, kept)`:
   1. Returns `{ ok: true, summary: "Foundry tests pass (cached)", detail: "", cacheable: true }`.
6. Stores as `r`: Awaits `exec(forgeExe, forgeTestArgsForMode(req.mode), req.ownerDir, process.env, undefined, re…`.
7. Sets `ok` to `r.status === 0 && !r.stopped`.
8. Stores as `parsed`: Calls `parseForgeTestJson(r.stdout)`.
9. **If** `!ok`:
   1. Sets `detail` to `parsed.failures.length ? parsed.failures.join("\n") : `${r.stdout}\n${r.stderr}`.tr…`.
   2. Returns `{ ok: false, summary: `Foundry tests failed (${parsed.failed || 1} failed)`, detail, cach…`.
10. Stores as `deployFailure`: Awaits `verifyForgeDeployScript(req.ownerDir, forgeExe, req.memory.actionSignal)`.
11. **If** `deployFailure`:
   1. Returns `deployFailure`.
12. **If** `kept`:
   1. Calls `store(req.memory, kept, true)`.
13. Returns `{ ok: true, summary: `Foundry tests pass (${parsed.passed} passed${parsed.skipped ? `, ${…`.

<details>
<summary>Details & Provenance (`solidity.ts:L941-L975`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/solidity.ts:941-975` (offsets `35345..36791`, hash `91c367ca9cc5`)

</details>

### `parseSlitherJson` (exported function)

- **Inputs:** `stdout: string`
- **Contract (declared/inferred):** Returns `SolidityAuditResult`

**Execution sequence:**
1. Stores as `trimmed`: Calls `stdout.trim()`.
2. Stores as `start`: Calls `trimmed.indexOf("{")`.
3. **If** `start < 0`:
   1. Returns `{ ok: false, tool: "slither", findings: [{ severity: "Error", check: "parse-error", descr…`.
4. **Runs protected scope** with failure handling:
   1. Stores as `parsed`: Calls `JSON.parse(trimmed.slice(start))`.
   2. **If** `!parsed || typeof parsed !== "object" || !parsed.results || typeof parsed.resul…`:
      1. Returns `{ ok: false, tool: "slither", findings: [{ severity: "Error", check: "parse-error", descr…`.
   3. Sets `detectors` to `Array.isArray(parsed.results.detectors) ? parsed.results.detectors : []`.
   4. Stores as `findings`: Calls `detectors .filter((d) => d.impact === "High" || d.impact === "Medium") .map((d) => ({ s…`.
   5. Returns `{ ok: findings.length === 0, tool: "slither", findings }`.
   **On failure** (`error (error)`):
      1. Returns `{ ok: false, tool: "slither", findings: [{ severity: "Error", check: "parse-error", descr…`.

<details>
<summary>Details & Provenance (`solidity.ts:L977-L1018`, status: explained)</summary>

- Raw return type: `SolidityAuditResult`
- Source span: `packages/vibestack/src/targets/solidity.ts:977-1018` (offsets `36793..38349`, hash `eb08de0d4f7b`)

</details>

### `parseAderynJson` (exported function)

- **Inputs:** `jsonText: string`
- **Contract (declared/inferred):** Returns `SolidityAuditResult`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `parsed`: Calls `JSON.parse(jsonText)`.
   2. **If** `!parsed || typeof parsed !== "object" || Array.isArray(parsed) || !Array.isArra…`:
      1. Returns `{ ok: false, tool: "aderyn", findings: [{ severity: "Error", check: "parse-error", descri…`.
   3. Sets `rawIssues` to `parsed.high_issues.issues`.
   4. Stores as `findings`: Calls `rawIssues.map((issue) => ({ severity: "High", check: String(issue.detector_name ?? issu…`.
   5. Returns `{ ok: findings.length === 0, tool: "aderyn", findings }`.
   **On failure** (`error (error)`):
      1. Returns `{ ok: false, tool: "aderyn", findings: [{ severity: "Error", check: "parse-error", descri…`.

<details>
<summary>Details & Provenance (`solidity.ts:L1020-L1050`, status: explained)</summary>

- Raw return type: `SolidityAuditResult`
- Source span: `packages/vibestack/src/targets/solidity.ts:1020-1050` (offsets `38351..39699`, hash `203375e8ee4e`)

</details>

### `runSolidityStaticAudit` (exported function)

- **Inputs:** `req: VerifyRequest`, `tool: "slither" | "aderyn"`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome>`

**Execution sequence:**
1. Stores as `exe`: Calls `findBinary(tool, foundryExtraDirs())`.
2. **If** `!exe`:
   1. Stores as `strict`: Calls `Boolean(process.env.CI)`.
   2. Sets `installCmd` to `tool === "aderyn" ? "cargo install aderyn" : "pip install slither-analyzer"`.
   3. Returns `{ ok: !strict, summary: strict ? `${tool} is not installed (required when running Solidit…`.
3. Stores as `{ kept, cached }`: Awaits `lookupSolidityVerifyCache( req, `solidity-verify-${tool}`, `solidity-verify-${tool}-v1`…`.
4. **If** `cached`:
   1. Returns `cached`.
5. **If** `tool === "slither"`:
   1. Stores as `r`: Awaits `exec( exe, [".", "--foundry-ignore-compile", "--exclude-dependencies", "--filter-paths"…`.
   2. Stores as `parsed`: Calls `parseSlitherJson(r.stdout)`.
   3. **If** `!parsed.ok`:
      1. Returns `{ ok: false, summary: `Slither found ${parsed.findings.length} high/medium severity findi…`.
   4. **If** `r.stopped || (r.status !== 0 && !r.stdout.includes('"results"'))`:
      1. Stores as `out`: Calls ``${r.stdout}\n${r.stderr}`.trim()`.
      2. Returns `{ ok: false, summary: "Slither static audit failed", detail: r.stopped ? `${r.stopped}\n$…`.
   5. Sets `okSummary` to `"Slither static audit passed (0 high/medium findings)"`.
   6. **If** `kept`:
      1. Calls `store(req.memory, kept, okSummary)`.
   7. Returns `{ ok: true, summary: okSummary, detail: "", cacheable: true }`.
6. Stores as `cacheDir`: Calls `cacheDirectory(req.root)`.
7. Calls `fs.mkdirSync(cacheDir, { recursive: true })`.
8. Stores as `reportPath`: Calls `path.join(cacheDir, `aderyn-${digest(req.ownerDir).slice(0, 8)}.json`)`.
9. Stores as `r`: Awaits `exec( exe, [".", "--src", "src", "--path-excludes", "gen/", "--skip-build", "--skip-clo…`.
10. **If** `r.stopped || (r.status !== 0 && !fs.existsSync(reportPath))`:
   1. Stores as `out`: Calls ``${r.stdout}\n${r.stderr}`.trim()`.
   2. Returns `{ ok: false, summary: "Aderyn static audit failed", detail: r.stopped ? `${r.stopped}\n${…`.
11. Sets `reportText` to `fs.existsSync(reportPath) ? fs.readFileSync(reportPath, "utf8") : "{}"`.
12. Stores as `parsed`: Calls `parseAderynJson(reportText)`.
13. **If** `!parsed.ok`:
   1. Returns `{ ok: false, summary: `Aderyn found ${parsed.findings.length} high severity finding(s)`, …`.
14. Sets `okSummary` to `"Aderyn static audit passed (0 high findings)"`.
15. **If** `kept`:
   1. Calls `store(req.memory, kept, okSummary)`.
16. Returns `{ ok: true, summary: okSummary, detail: "", cacheable: true }`.

<details>
<summary>Details & Provenance (`solidity.ts:L1052-L1144`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome>`
- Source span: `packages/vibestack/src/targets/solidity.ts:1052-1144` (offsets `39701..43070`, hash `9467d7b2e01b`)

</details>

### `lookupSolidityVerifyCache` (function)

- **Inputs:** `req: VerifyRequest`, `keyName: string`, `format: string`, `isNightly: boolean`, `extra: Record<string, string>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ kept: Awaited<ReturnType<typeof entry>> | undefined; cached?: StageOutcome; }>`

**Execution sequence:**
1. Stores as `fp`: Awaits `fingerprintSolidity(req.ownerDir)`.
2. Stores as `inputs`: Calls `solidityInputFingerprint(req.ownerDir, "tests", isNightly ? "nightly" : "normal")`.
3. Sets `kept` to `inputs ? await entry(req.root, "action", `${keyName}:${req.dirPrefix}`, { format, f…`.
4. Sets `cachedSummary` to `kept ? recall<string>(req.memory, kept) : undefined`.
5. Returns `cachedSummary ? { kept, cached: { ok: true, summary: `${cachedSummary} (cached)`, detail:…`.

<details>
<summary>Details & Provenance (`solidity.ts:L1146-L1167`, status: explained)</summary>

- Raw return type: `Promise<{ kept: Awaited<ReturnType<typeof entry>> | undefined; cached?: StageOutcome; }>`
- Source span: `packages/vibestack/src/targets/solidity.ts:1146-1167` (offsets `43072..43894`, hash `5475a49584ad`)

</details>

### `runSolidityAuditSelection` (function)

- **Inputs:** `req: VerifyRequest`, `selector: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. **If** `selector === "slither" || selector === "aderyn"`:
   1. Returns result of: Calls `runSolidityStaticAudit(req, selector)`.
2. Stores as `hasAderyn`: Calls `Boolean(findBinary("aderyn", foundryExtraDirs()))`.
3. Stores as `hasSlither`: Calls `Boolean(findBinary("slither", foundryExtraDirs()))`.
4. **If** `!hasAderyn && !hasSlither`:
   1. Returns `selector === "audit" ? runSolidityStaticAudit(req, "aderyn") : undefined`.
5. Sets `tools` to `[]`.
6. **If** `hasAderyn`:
   1. Calls `tools.push("aderyn")`.
7. **If** `hasSlither`:
   1. Calls `tools.push("slither")`.
8. Stores as `outcomes`: **Runs concurrently**: `tools.map((tool) => runSolidityStaticAudit(req, tool))`
9. Stores as `failed`: Calls `outcomes.find((res) => !res.ok)`.
10. **If** `failed`:
   1. Returns `failed`.
11. Returns `{ ok: true, summary: outcomes.map((res) => res.summary).join("; "), detail: "", cacheable…`.

<details>
<summary>Details & Provenance (`solidity.ts:L1169-L1190`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/solidity.ts:1169-1190` (offsets `43896..44862`, hash `f545087b624c`)

</details>

### `runSymbolicSolidityVerify` (function)

- **Inputs:** `req: VerifyRequest`, `verifyMode: "halmos" | "kontrol"`, `isNightly: boolean`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome>`

**Execution sequence:**
1. **If** `verifyMode === "kontrol"`:
   1. Stores as `kontrolExe`: Calls `findBinary("kontrol", foundryExtraDirs())`.
   2. **If** `!kontrolExe`:
      1. Stores as `strict`: Calls `Boolean(process.env.CI)`.
      2. Returns `{ ok: !strict, summary: strict ? 'kontrol is not installed (required when verify is "kont…`.
   3. Stores as `{ kept, cached }`: Awaits `lookupSolidityVerifyCache( req, "solidity-verify-kontrol", "solidity-verify-kontrol-v1"…`.
   4. **If** `cached`:
      1. Returns `cached`.
   5. Sets `args` to `isNightly ? ["prove", "--max-depth", "1000"] : ["prove"]`.
   6. Stores as `r`: Awaits `exec(kontrolExe, args, req.ownerDir, process.env, undefined, req.memory.actionSignal)`.
   7. Stores as `output`: Calls ``${r.stdout}\n${r.stderr}`.trim()`.
   8. Sets `ok` to `r.status === 0 && !r.stopped`.
   9. Sets `okSummary` to ``Kontrol proofs verified${isNightly ? " (nightly)" : ""}``.
   10. **If** `ok && kept`:
      1. Calls `store(req.memory, kept, okSummary)`.
   11. Returns `{ ok, summary: ok ? okSummary : "Kontrol verification failed", detail: ok ? "" : (r.stopp…`.
2. Stores as `halmosExe`: Calls `findBinary("halmos", foundryExtraDirs())`.
3. **If** `!halmosExe`:
   1. Stores as `strict`: Calls `Boolean(process.env.CI)`.
   2. Returns `{ ok: !strict, summary: strict ? 'halmos is not installed (required when verify is "halmo…`.
4. **If** `!hasHalmosTests(req.ownerDir)`:
   1. Returns `{ ok: true, summary: "Halmos found no check_* harnesses", detail: "", cacheable: true, }`.
5. Sets `loopBound` to `isNightly ? "4" : "2"`.
6. Stores as `{ kept, cached }`: Awaits `lookupSolidityVerifyCache( req, "solidity-verify", "solidity-verify-halmos-v1", isNight…`.
7. **If** `cached`:
   1. Returns `cached`.
8. Stores as `r`: Awaits `exec( halmosExe, ["--root", req.ownerDir, "--solver-timeout-assertion", "30000", "--loo…`.
9. Stores as `output`: Calls ``${r.stdout}\n${r.stderr}`.trim()`.
10. Stores as `parsed`: Calls `parseHalmosOutput(output)`.
11. Sets `ok` to `r.status === 0 && !r.stopped && parsed.ok`.
12. **If** `!ok`:
   1. Sets `ruleOrigins` to `new Map<string, string>()`.
   2. **Loops (for-of)** over `const model of req.models.values()`:
      1. **Loops (for-of)** over `const rule of [...model.always, ...model.steps.map((s) => s.nam…`:
         1. Stores as `orig`: Calls `model.ir.origin(rule)`.
         2. **If** `orig`:
            1. Mutates state: Stores `rule.toLowerCase()` → ``${model.source}, "${orig.rule}"`` in `ruleOrigins`.
   3. Stores as `cited`: Calls `parsed.counterexamples.map((cx) => { const ruleName = cx.test.replace(/^check_/, "").to…`.
   4. Returns `{ ok: false, summary: `Halmos found ${parsed.failed || 1} counterexample(s)`, detail: cit…`.
13. Sets `okSummary` to ``Halmos verified ${parsed.passed} check(s) (loop bound ${loopBound})``.
14. **If** `kept`:
   1. Calls `store(req.memory, kept, okSummary)`.
15. Returns `{ ok: true, summary: okSummary, detail: "", cacheable: true, }`.

<details>
<summary>Details & Provenance (`solidity.ts:L1192-L1305`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome>`
- Source span: `packages/vibestack/src/targets/solidity.ts:1192-1305` (offsets `44864..48715`, hash `583da7f4483b`)

</details>

### `verifySolidityOwner` (function)

- **Inputs:** `req: VerifyRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. Sets `verifyMode` to `req.owner.stages.verify`.
2. Sets `auditMode` to `req.owner.stages.audit`.
3. **If** `verifyMode === "slither" || verifyMode === "aderyn" || verifyMode === "audit"`:
   1. **If** `auditMode === "skip"`:
      1. Returns `undefined`.
   2. Returns result of: Calls `runSolidityAuditSelection(req, verifyMode)`.
4. **If** `verifyMode !== "halmos" && verifyMode !== "kontrol"`:
   1. **If** `auditMode !== "skip" && auditMode !== undefined && fs.existsSync(path.join(req.…`:
      1. Returns result of: Calls `runSolidityAuditSelection(req, auditMode)`.
   2. Returns `undefined`.
5. Sets `isNightly` to `(req as VerifyRequest & { readonly mode?: TestProfile }).mode === "nightly" || proc…`.
6. Sets `wantsAudit` to `auditMode !== "skip" && auditMode !== undefined && fs.existsSync(path.join(req.owne…`.
7. Stores as `[symbolicRes, auditRes]`: **Runs concurrently**: `runSymbolicSolidityVerify(req, verifyMode, isNightly)`, `wantsAudit ? runSolidityAuditSelection(req, auditMode) : Pr…`
8. **If** `!symbolicRes.ok`:
   1. Returns `symbolicRes`.
9. **If** `auditRes && !auditRes.ok`:
   1. Returns `auditRes`.
10. **If** `auditRes`:
   1. Returns `{ ok: true, summary: `${symbolicRes.summary}; ${auditRes.summary}`, detail: "", cacheable…`.
11. Returns `symbolicRes`.

<details>
<summary>Details & Provenance (`solidity.ts:L1307-L1343`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/solidity.ts:1307-1343` (offsets `48717..50159`, hash `ef696e5e0e18`)

</details>

### `solidityTarget` (exported value)

- **Contract (declared/inferred):** Returns `TargetBackend`

**Execution sequence:**
1. Sets `solidityTarget` to `{ id: "solidity", label: "Solidity (Foundry)", mode: "contract-conformance", extens…`.

<details>
<summary>Details & Provenance (`solidity.ts:L1345-L1364`, status: explained)</summary>

- Raw return type: `TargetBackend`
- Source span: `packages/vibestack/src/targets/solidity.ts:1345-1364` (offsets `50161..50804`, hash `68435651632a`)

</details>
