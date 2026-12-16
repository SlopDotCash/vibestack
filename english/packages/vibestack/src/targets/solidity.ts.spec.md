# solidity.ts

*Source: [packages/vibestack/src/targets/solidity.ts](../../../../../packages/vibestack/src/targets/solidity.ts) · TypeScript · rev `b2006af34ebd`*

## Types & Contracts

- **`ForgeTestSummary`** *(interface)* — readonly `passed: number`, readonly `failed: number`, readonly `skipped: number`, readonly `failures: readonly string[]` · [solidity.ts:40–45](../../../../../packages/vibestack/src/targets/solidity.ts#L40-L45)
- **`HalmosResult`** *(interface)* — readonly `ok: boolean`, readonly `passed: number`, readonly `failed: number`, readonly `counterexamples: readonly { readonly test: string; readonly detail: string }[]` · [solidity.ts:47–52](../../../../../packages/vibestack/src/targets/solidity.ts#L47-L52)
- **`WagmiSyncResult`** *(interface)* — readonly `checked: boolean`, readonly `ok: boolean`, readonly `message?: string` · [solidity.ts:54–58](../../../../../packages/vibestack/src/targets/solidity.ts#L54-L58)
- **`SolidityAuditFinding`** *(interface)* — readonly `severity: string`, readonly `check: string`, readonly `description: string` · [solidity.ts:60–64](../../../../../packages/vibestack/src/targets/solidity.ts#L60-L64)
- **`SolidityAuditResult`** *(interface)* — readonly `ok: boolean`, readonly `tool: "slither" | "aderyn"`, readonly `findings: readonly SolidityAuditFinding[]` · [solidity.ts:66–70](../../../../../packages/vibestack/src/targets/solidity.ts#L66-L70)
- **`NormalizedSolidityStep`** *(interface)* — readonly `traceIndex: number`, readonly `stepIndex: number`, readonly `hasEvent: boolean`, readonly `eventType: string`, readonly `sender: string`, readonly `senderAddr: string`, readonly `hasArgs: boolean`, readonly `args: Record<string, unknown>`, readonly `state: Record<string, unknown>` · [solidity.ts:72–82](../../../../../packages/vibestack/src/targets/solidity.ts#L72-L82)

## Behavior

### `foundryExtraDirs()`

*Returns `string[]`.*

Returns `[ path.join(os.homedir(), ".foundry", "bin"), path.join(os.homedir(), ".cargo", "bin"), p…`.

*Source: [solidity.ts:86–93](../../../../../packages/vibestack/src/targets/solidity.ts#L86-L93)*

### `isSolidityFile(name)`

*Takes `name: string`; returns `boolean`.*

Returns `name.endsWith(".sol") || name === "foundry.toml" || name === "remappings.txt" || name ===…`.

*Source: [solidity.ts:95–96](../../../../../packages/vibestack/src/targets/solidity.ts#L95-L96)*

### `collectSolidityFiles(dir)`

*Takes `dir: string`; returns `string[]`.*

Returns the result of `collectOwnerFiles(dir, SKIP_DIRS, isSolidityFile)`.

*Source: [solidity.ts:98–100](../../../../../packages/vibestack/src/targets/solidity.ts#L98-L100)*

### `solidityFastStamps(root, ownerDir, clock?)`

*Takes `root: string`, `ownerDir: string`, `clock: { maxCtimeMs: number }`; returns `readonly [string, string][]`.*

Returns the result of `collectTargetFastStamps("solidity", ownerDir, root, clock)`.

*Source: [solidity.ts:102–104](../../../../../packages/vibestack/src/targets/solidity.ts#L102-L104)*

### `solidityInputFingerprint(ownerDir, kind, mode)`

*Takes `ownerDir: string`, `kind: "types" | "tests" | "driver"`, `mode: TestProfile`; returns `string | undefined`.*

Returns the result of `computeOwnerFingerprint(ownerDir, collectSolidityFiles(ownerDir), "solidity-v1", kind, …`.

*Source: [solidity.ts:106–108](../../../../../packages/vibestack/src/targets/solidity.ts#L106-L108)*

### `toolVersion(name, args, cwd)`

*Takes `name: string`, `args: string[]`, `cwd: string`; returns `Promise<string | undefined>`.*

Returns the result of `probeToolVersion(findBinary(name, foundryExtraDirs()), args, cwd)`.

*Source: [solidity.ts:110–112](../../../../../packages/vibestack/src/targets/solidity.ts#L110-L112)*

### `fingerprintSolidity(ownerDir)`

*Takes `ownerDir: string`; asynchronously returns `Promise<TargetFingerprint>`.*

- Computes `cwd` as `fs.existsSync(ownerDir) ? ownerDir : process.cwd()`.
- Runs `toolVersion("forge", ["--version"], cwd)` and `toolVersion("halmos", ["--version"], cwd)` and `toolVersion("kontrol", ["--version"], cwd)` and `toolVersion("slither", ["--version"], cwd)` and `toolVersion("aderyn", ["--version"], cwd)` concurrently (as `[forgeVer, halmosVer, kontrolVer, slith…`).
- Computes `extra` as `{}`.
- If `halmosVer`, updates `extra.halmos = halmosVer`.
- If `kontrolVer`, updates `extra.kontrol = kontrolVer`.
- If `slitherVer`, updates `extra.slither = slitherVer`.
- If `aderynVer`, updates `extra.aderyn = aderynVer`.
- **For const manifest of ["foundry.toml", "remappings.txt", ".gitmodules"]:**
  - Calls `path.join(ownerDir, manifest)` (as `full`).
  - If `fs.existsSync(full)`, updates `extra[manifest] = fileDigestIfExists(full)`.
- Returns `{ id: "solidity", version: forgeVer ?? "unknown", extra, }`.

*Source: [solidity.ts:114–137](../../../../../packages/vibestack/src/targets/solidity.ts#L114-L137)*

### `findWagmiConfigs(root)`

*Takes `root: string`; returns `string[]`.*

- Computes `found` as `[]`.
- Computes `names` as `["wagmi.config.ts", "wagmi.config.js", "wagmi.config.mjs"]`.
- Computes `scanDir` as `(dir: string, depth: number) => { if (!fs.existsSync(dir) || depth > 2) return; for…`.
- Calls `scanDir(root, 0)`.
- Returns `found`.

*Source: [solidity.ts:139–156](../../../../../packages/vibestack/src/targets/solidity.ts#L139-L156)*

### `canonicalizeAbiParam(param)`

*Takes `param: Record<string, unknown>`; returns `string`.*

- Calls `String(param.type ?? "")` (as `base`).
- **If** `Array.isArray(param.components)` and `param.components` is non-empty:
  - Calls `param.components .filter((c): c is Record<string, unknown> => typeof c === "object" && …` (as `inner`).
  - Returns ``${base}(${inner})``.
- Returns `base`.

*Source: [solidity.ts:158–168](../../../../../packages/vibestack/src/targets/solidity.ts#L158-L168)*

### `canonicalizeAbiEntries(abi)`

*Returns `{ key: string; entry: Record<string, unknown>; }[]`.*

Returns `[]` if `!Array.isArray(abi)`, then returns the result of `abi .filter((item): item is Record<string, unknown> => typeof item === "object" && item…`.

*Source: [solidity.ts:170–194](../../../../../packages/vibestack/src/targets/solidity.ts#L170-L194)*

### `canonicalizeAbi(abi)`

*Returns `string`.*

Returns the result of `JSON.stringify(canonicalizeAbiEntries(abi).map((e) => e.entry))`.

*Source: [solidity.ts:196–198](../../../../../packages/vibestack/src/targets/solidity.ts#L196-L198)*

### `tsExprToValue(ts, node)`

*Takes `ts: typeof TS`, `node: TS.Expression`.*

- If `ts.isAsExpression(node)` or `ts.isSatisfiesExpression(node)` or `ts.isParenthesizedExpression(node)`, returns the result of `tsExprToValue(ts, node.expression)`.
- Returns `node.text` if `ts.isStringLiteral(node)` or `ts.isNoSubstitutionTemplateLiteral(node)`.
- If `ts.isNumericLiteral(node)`, returns the result of `Number(node.text)`.
- Returns `true` if `node.kind` is `ts.SyntaxKind.TrueKeyword`.
- Returns `false` if `node.kind` is `ts.SyntaxKind.FalseKeyword`.
- Returns `null` if `node.kind` is `ts.SyntaxKind.NullKeyword`.
- If `ts.isArrayLiteralExpression(node)`, returns the result of `node.elements.map((el) => (ts.isExpression(el) ? tsExprToValue(ts, el) : undefined))`.
- **If** `ts.isObjectLiteralExpression(node)`:
  - Computes `out` as `{}`.
  - **For const prop of node.properties:**
    - If `!ts.isPropertyAssignment(prop)`, reads `continue;`.
    - Computes `key` as `undefined`.
    - If `ts.isIdentifier(prop.name)` or `ts.isStringLiteral(prop.name)` or `ts.isNumericLiteral(prop.name)`, updates `key = prop.name.text`.
    - If `key` is present, updates `out[key] = tsExprToValue(ts, prop.initializer)`.
  - Returns `out`.
- Returns `undefined`.

*Source: [solidity.ts:200–225](../../../../../packages/vibestack/src/targets/solidity.ts#L200-L225)*

### `extractAbisFromTs(source)`

*Takes `source: string`; returns `unknown[][]`.*

- Calls `tsApi()` (as `ts`).
- Calls `ts.createSourceFile("wagmi.ts", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)` (as `sf`).
- Computes `found` as `[]`.
- Computes `visit` as `(node: TS.Node) => { if (ts.isVariableDeclaration(node) && node.initializer) { cons…`.
- Calls `visit(sf)`.
- Returns `found`.

*Source: [solidity.ts:227–243](../../../../../packages/vibestack/src/targets/solidity.ts#L227-L243)*

### `hasUserSolidityContracts(ownerDir)`

*Takes `ownerDir: string`; returns `boolean`.*

Calls `path.join(ownerDir, "src")` (as `srcDir`), returns `false` if `!fs.existsSync(srcDir)`, and returns the result of `collectSolidityFiles(srcDir).some((abs) => { if (!abs.endsWith(".sol")) return false; c…`.

*Source: [solidity.ts:245–253](../../../../../packages/vibestack/src/targets/solidity.ts#L245-L253)*

### `extractWagmiOutputs(configText)`

*Takes `configText: string`; returns `string[]`.*

- Computes `outputs` as `[]`.
- **For const match of configText.matchAll(/\bout\s*:\s*["'`]([^"'`]+)["…:**
  - Calls `match[1]?.trim()` (as `val`).
  - If `val`, calls `outputs.push(val)`.
- Returns `outputs.length ? [...new Set(outputs)] : ["src/gen/wagmi.ts"]`.

*Source: [solidity.ts:255–262](../../../../../packages/vibestack/src/targets/solidity.ts#L255-L262)*

### `checkWagmiAbiSync(root, ownerDir)`

*Takes `root: string`, `ownerDir: string`; returns `WagmiSyncResult`.*

- Calls `findWagmiConfigs(root)` (as `configs`).
- Returns `{ checked: false, ok: true }` if `configs.length` is missing or false.
- Calls `path.join(ownerDir, "out")` (as `outDir`).
- **If** `!fs.existsSync(outDir)`:
  - Returns `{ checked: true, ok: false, message: `Foundry ABI artifacts are missing in ${path.relativ…` if `hasUserSolidityContracts(ownerDir)`.
  - Returns `{ checked: false, ok: true }`.
- Computes `abiFiles` as `[]`.
- Computes `walkOut` as `(dir: string) => { for (const item of fs.readdirSync(dir, { withFileTypes: true }))…`.
- Calls `walkOut(outDir)`.
- **If** `abiFiles.length` is missing or false:
  - Returns `{ checked: true, ok: false, message: `no *.abi.json artifacts found in ${path.relative(ro…` if `hasUserSolidityContracts(ownerDir)`.
  - Returns `{ checked: false, ok: true }`.
- **For const configFile of configs:**
  - Calls `path.dirname(configFile)` (as `configDir`).
  - Calls `fs.readFileSync(configFile, "utf8")` (as `configText`).
  - **For const outRel of extractWagmiOutputs(configText):**
    - Calls `path.resolve(configDir, outRel)` (as `wagmiOut`).
    - Returns `{ checked: true, ok: false, message: `wagmi ABI output ${path.relative(root, wagmiOut)} i…` if `!fs.existsSync(wagmiOut)`.
    - Calls `fs.readFileSync(wagmiOut, "utf8")` (as `generatedText`).
    - Calls `extractAbisFromTs(generatedText)` (as `extractedAbis`).
    - Computes `canonicalGeneratedAbis` as `new Set(extractedAbis.map((arr) => canonicalizeAbi(arr)))`.
    - Computes `allGeneratedKeys` as `new Set(extractedAbis.flatMap((arr) => canonicalizeAbiEntries(arr).map((e) => e.key…`.
    - **For const artifact of abiFiles:**
      - Calls `canonicalizeAbi(artifact.abi)` (as `expectedCanon`).
      - If `expectedCanon` is missing or false or `expectedCanon` is "[]", reads `continue;`.
      - If `canonicalGeneratedAbis` already contains `expectedCanon`, reads `continue;`.
      - Calls `canonicalizeAbiEntries(artifact.abi)` (as `expectedEntries`).
      - Calls `expectedEntries.find((e) => !allGeneratedKeys.has(e.key))` (as `missingEntry`).
      - Returns `{ checked: true, ok: false, message: missingEntry ? `wagmi ABI output ${path.relative(roo…`.
- Returns `{ checked: true, ok: true }`.

*Source: [solidity.ts:264–345](../../../../../packages/vibestack/src/targets/solidity.ts#L264-L345)*

### `parseForgeTestJson(stdout)`

*Takes `stdout: string`; returns `ForgeTestSummary`.*

- Calls `stdout.trim().split("\n").reverse()` (as `lines`).
- **For const line of lines:**
  - Calls `line.trim()` (as `trimmed`).
  - If `!trimmed.startsWith("{")`, reads `continue;`.
  - **Tries the following:**
    - Calls `JSON.parse(trimmed)` (as `parsed`).
    - Computes `passed` as `0`.
    - Computes `failed` as `0`.
    - Computes `skipped` as `0`.
    - Computes `failures` as `[]`.
    - **For const [suite, body] of Object.entries(parsed):**
      - Computes `results` as `body?.test_results`.
      - If `results` is missing or false or `results` is not an object, reads `continue;`.
      - **For const [testName, res] of Object.entries(results):**
        - Calls `String(res?.status ?? "").toLowerCase()` (as `status`).
        - **If** `status` is "success":
          - Increments `passed`.
        - **Otherwise:**
          - **If** `status` is "skipped":
            - Increments `skipped`.
          - **Otherwise:**
            - Increments `failed`.
            - Calls `failures.push(`${suite}::${testName}${res?.reason ? ` (${res.reason})` : ""}`)`.
    - Returns `{ passed, failed, skipped, failures }`.
    **On failure:**
      - Reads `continue;`.
- Returns `{ passed: 0, failed: 0, skipped: 0, failures: [] }`.

*Source: [solidity.ts:347–379](../../../../../packages/vibestack/src/targets/solidity.ts#L347-L379)*

### `parseHalmosOutput(output)`

*Takes `output: string`; returns `HalmosResult`.*

- Computes `passed` as `0`.
- Computes `failed` as `0`.
- Computes `counterexamples` as `[]`.
- Calls `output.split("\n")` (as `lines`).
- **For let i = 0; i < lines.length; i++:**
  - Computes `line` as `lines[i]`.
  - **If** `/\[PASS\]/.test(line)`:
    - Increments `passed`.
  - **Otherwise:**
    - **If** `/\[FAIL\]/.test(line)`:
      - Increments `failed`.
      - Calls `line.match(/\[FAIL\]\s+([^\s(]+)/)` (as `testMatch`).
      - Computes `test` as `testMatch?.[1] ?? "check"`.
      - Computes `detailLines` as `[line.trim()]`.
      - **For i + 1 < lines.length && /^\s+(?:Counterexample|p_|├|└|│)/.t…:**
        - Increments `i`.
        - Calls `detailLines.push(lines[i].trim())`.
      - Calls `counterexamples.push({ test, detail: detailLines.join("\n") })`.
- Returns `{ ok: failed === 0, passed, failed, counterexamples }`.

*Source: [solidity.ts:381–403](../../../../../packages/vibestack/src/targets/solidity.ts#L381-L403)*

### `hasHalmosTests(ownerDir)`

*Takes `ownerDir: string`; returns `boolean`.*

Calls `path.join(ownerDir, "test")` (as `testDir`), returns `false` if `!fs.existsSync(testDir)`, calls `collectSolidityFiles(testDir)` (as `files`), and returns the result of `files.some((file) => { if (file.endsWith(".halmos.t.sol")) return true; try { return /\…`.

*Source: [solidity.ts:405–417](../../../../../packages/vibestack/src/targets/solidity.ts#L405-L417)*

### `prepareFoundryStage(ownerDir, kind, mode)`

*Takes `ownerDir: string`, `kind: "types" | "tests"`, `mode: TestProfile`; asynchronously returns `Promise<StageOutcome | { forgeExe: string; fp: TargetFingerprint; inputs: string | undefined; } | undefined>`.*

Returns `undefined` if `!fs.existsSync(path.join(ownerDir, "foundry.toml"))`, calls `findBinary("forge", foundryExtraDirs())` (as `forgeExe`), returns `{ ok: false, summary: "forge is not installed", detail: "Install Foundry (https://book.ge…` if `forgeExe` is missing or false, and returns `{ forgeExe, fp: await fingerprintSolidity(ownerDir), inputs: solidityInputFingerprint(own…`.

*Source: [solidity.ts:419–439](../../../../../packages/vibestack/src/targets/solidity.ts#L419-L439)*

### `collectUserSolidityFiles(ownerDir)`

*Takes `ownerDir: string`; returns `string[]`.*

Returns the result of `collectSolidityFiles(ownerDir) .filter((abs) => abs.endsWith(".sol")) .map((abs) => pat…`.

*Source: [solidity.ts:441–446](../../../../../packages/vibestack/src/targets/solidity.ts#L441-L446)*

### `typecheckSolidityOwner(req)`

*Takes `req: TypecheckRequest`; asynchronously returns `Promise<StageOutcome | undefined>`.*

- Awaits `prepareFoundryStage(req.ownerDir, "types", "normal")` (as `prep`).
- Returns `prep` if `prep` is missing or false or `"ok" in prep`.
- Computes `{ forgeExe, fp, inputs }` as `prep`.
- Calls `isFormatSkipped(req.owner.stages)` (as `skipFormat`).
- Computes `kept` as `inputs ? await entry(req.root, "types", req.dirPrefix, { format: "solidity-types-v3…`.
- **If** `kept` and `recall<boolean>(req.memory, kept)`:
  - Calls `checkWagmiAbiSync(req.root, req.ownerDir)` (as `wagmi`).
  - Returns `{ ok: false, summary: "wagmi ABI output is out of sync with Foundry artifacts", detail: w…` if `wagmi.ok` is missing or false.
  - Returns `{ ok: true, summary: "Solidity contracts pass policy lint and forge build", detail: "", c…`.
- Computes `userSolFiles` as `!skipFormat ? collectUserSolidityFiles(req.ownerDir) : []`.
- Runs `policyLintStageFailure(req.ownerDir, "solidity")` and `userSolFiles.length ? exec(forgeExe, ["fmt", "--check", ...…` and `exec( forgeExe, ["build", "--deny-warnings", "--sizes", "--…` concurrently (as `[policyFailure, fmtRes, built]`).
- Returns `policyFailure` if `policyFailure`.
- **If** `fmtRes` and `fmtRes.status` is not `0` or `fmtRes.stopped`:
  - Calls ``${fmtRes.stdout}\n${fmtRes.stderr}`.trim()` (as `fmtOut`).
  - Returns `{ ok: false, summary: "Solidity contracts failed forge fmt --check", detail: fmtRes.stopp…`.
- Calls ``${built.stdout}\n${built.stderr}`.trim()` (as `output`).
- Returns `{ ok: false, summary: "Solidity contracts failed forge build", detail: built.stopped ? `$…` if `built.status` is not `0` or `built.stopped`.
- Calls `checkWagmiAbiSync(req.root, req.ownerDir)` (as `wagmi`).
- Returns `{ ok: false, summary: "wagmi ABI output is out of sync with Foundry artifacts", detail: w…` if `wagmi.ok` is missing or false.
- If `kept`, calls `store(req.memory, kept, true)`.
- Returns `{ ok: true, summary: "Solidity contracts pass policy lint and forge build", detail: "", c…`.

*Source: [solidity.ts:448–534](../../../../../packages/vibestack/src/targets/solidity.ts#L448-L534)*

### `resolveSolBoundKey(ir, t)`

*Takes `ir: ModuleIR`, `t: Json`; returns `string | undefined`.*

- Returns `undefined` if `t` is missing or false or `t` is not an object.
- **If** `t.kind` is "const":
  - Calls `ir.typedefs.find((d) => d.name === t.name || d.base === t.name)` (as `def`).
  - Calls `(def?.base ?? String(t.name)).split("::").pop()` (as `label`).
  - Returns `label` if `label` and `SOL_INT_BOUNDS[label]`.
  - If `def`, returns the result of `resolveSolBoundKey(ir, def.type)`.
- Calls `ir.types.numericKind(t)` (as `nk`).
- Returns `nk && SOL_INT_BOUNDS[nk] ? nk : undefined`.

*Source: [solidity.ts:551–561](../../../../../packages/vibestack/src/targets/solidity.ts#L551-L561)*

### `resolveSolSpecial(ir, t)`

*Takes `ir: ModuleIR`, `t: Json`; returns `"Address" | "Bytes" | "Bytes32" | undefined`.*

- Returns `undefined` if `t` is missing or false or `t` is not an object or `t.kind` is not "const".
- Calls `ir.typedefs.find((d) => d.name === t.name || d.base === t.name)` (as `def`).
- Calls `(def?.base ?? String(t.name)).split("::").pop()` (as `label`).
- Returns `label` if `label` is "Address" or `label` is "Bytes32" or `label` is "Bytes".
- Returns `def ? resolveSolSpecial(ir, def.type) : undefined`.

*Source: [solidity.ts:563–569](../../../../../packages/vibestack/src/targets/solidity.ts#L563-L569)*

### `toDeterministicAddress(raw)`

*Returns `string`.*

Calls `String(raw ?? "")` (as `s`), returns `s` if `/^0x[0-9a-fA-F]{40}$/.test(s)`, calls `createHash("sha256").update(s).digest("hex").slice(0, 40)` (as `hex`), and returns ``0x${hex}``.

*Source: [solidity.ts:571–576](../../../../../packages/vibestack/src/targets/solidity.ts#L571-L576)*

### `toDeterministicBytes32(raw)`

*Returns `string`.*

Computes `s` as `typeof raw === "object" && raw !== null && "digest" in raw ? String((raw as { diges…`, returns `s` if `/^0x[0-9a-fA-F]{64}$/.test(s)`, calls `createHash("sha256").update(s).digest("hex")` (as `hex`), and returns ``0x${hex}``.

*Source: [solidity.ts:578–585](../../../../../packages/vibestack/src/targets/solidity.ts#L578-L585)*

### `toHexBytes(raw)`

*Returns `string`.*

- **If** `Array.isArray(raw)`:
  - Calls `Buffer.from(raw.map((n) => Number(n) & 0xff))` (as `buf`).
  - Returns ``0x${buf.toString("hex")}``.
- Calls `String(raw ?? "")` (as `s`).
- Returns `s` if `/^0x[0-9a-fA-F]*$/.test(s)` and `s.length % 2` is `0`.
- Returns ``0x${Buffer.from(s, "utf8").toString("hex")}``.

*Source: [solidity.ts:587–595](../../../../../packages/vibestack/src/targets/solidity.ts#L587-L595)*

### `parseExactBigInt(raw, where)`

*Takes `where: string`; returns `bigint`.*

- Returns `raw` if `raw` is a bigint.
- **If** `raw` is a number:
  - Throws `Error` if `!Number.isInteger(raw)`.
  - Returns the result of `BigInt(raw)`.
- If `raw` is a string and `/^-?\d+$/.test(raw.trim())`, returns the result of `BigInt(raw.trim())`.
- Throws `Error`.

*Source: [solidity.ts:597–607](../../../../../packages/vibestack/src/targets/solidity.ts#L597-L607)*

### `toJsonIntValue(val)`

*Takes `val: bigint`; returns `string | number`.*

Returns `val >= BigInt(Number.MIN_SAFE_INTEGER) && val <= BigInt(Number.MAX_SAFE_INTEGER) ? Number…`.

*Source: [solidity.ts:609–613](../../../../../packages/vibestack/src/targets/solidity.ts#L609-L613)*

### `extractMapEntries(raw)`

Returns `[...raw.entries()]` if `raw instanceof Map`, if `Array.isArray(raw)`, returns the result of `raw.map((item) => { if (Array.isArray(item) && item.length >= 2) return [item[0], item[…`, if `raw` and `raw` is an object, returns the result of `Object.entries(raw as Record<string, unknown>)`, and returns `[]`.

*Source: [solidity.ts:615–630](../../../../../packages/vibestack/src/targets/solidity.ts#L615-L630)*

### `normalizeSolidityValue(ir, t0, raw, where)`

*Takes `ir: ModuleIR`, `t0: Json`, `where: string`.*

- Calls `resolveSolBoundKey(ir, t0)` (as `boundKey`).
- **If** `boundKey`:
  - Computes `[min, max]` as `SOL_INT_BOUNDS[boundKey]`.
  - Calls `parseExactBigInt(raw, where)` (as `bi`).
  - Throws `Error` if `bi` is below `min` or `bi` exceeds `max`.
  - Returns the result of `toJsonIntValue(bi)`.
- Calls `resolveSolSpecial(ir, t0)` (as `special`).
- If `special` is "Address", returns the result of `toDeterministicAddress(raw)`.
- If `special` is "Bytes32", returns the result of `toDeterministicBytes32(raw)`.
- If `special` is "Bytes", returns the result of `toHexBytes(raw)`.
- Calls `ir.types.resolve(t0)` (as `resolved`).
- If `resolved.kind` is "bool", returns the result of `Boolean(raw)`.
- If `resolved.kind` is "str", returns the result of `String(raw ?? "")`.
- **If** `resolved.kind` is "list" or `resolved.kind` is "set":
  - Computes `arr` as `Array.isArray(raw) ? raw : []`.
  - Returns the result of `arr.map((item, idx) => normalizeSolidityValue(ir, resolved.elem, item, `${where}[${idx}…`.
- **If** `resolved.kind` is "fun":
  - Calls `extractMapEntries(raw)` (as `entries`).
  - Returns the result of `entries.map(([k, v], idx) => ({ key: normalizeSolidityValue(ir, resolved.arg, k, `${whe…`.
- **If** `resolved.kind` is "sum":
  - Computes `decl` as `t0.kind === "const" ? ir.types.typedef(t0.name) : ir.types.named(t0, "sum")`.
  - Computes `sum` as `decl ? ir.types.resolve(decl.type) : resolved`.
  - Calls `ir.types.fields(sum)` (as `variants`).
  - Computes `tagStr` as `typeof raw === "string" ? raw : raw && typeof raw === "object" && "tag" in raw ? St…`.
  - Calls `variants.findIndex((v) => v.fieldName === tagStr)` (as `ord`).
  - Throws `Error` if `ord` is below `0`.
  - Returns `ord` if `!ir.types.tagged(sum)`.
  - Computes `variant` as `variants[ord]`.
  - Computes `out` as `{ tag: ord }`.
  - Calls `ir.types.payload(variant)` (as `carried`).
  - **If** `carried`:
    - Computes `payloadRaw` as `raw && typeof raw === "object" && "value" in raw ? (raw as { value: unknown }).valu…`.
    - Updates `out[toSolidityCamel(variant.fieldName)] = normalizeSolidityValue( ir, carried, payloadRaw, `${where}.…`.
  - Returns `out`.
- **If** `resolved.kind` is "rec":
  - Computes `decl` as `t0.kind === "const" ? ir.types.typedef(t0.name) : ir.types.named(t0, "rec")`.
  - Computes `rec` as `decl ? ir.types.resolve(decl.type) : resolved`.
  - Computes `src` as `raw && typeof raw === "object" ? raw : {}`.
  - Computes `out` as `{}`.
  - **For const f of ir.types.fields(rec):**
    - Calls `ir.types.resolve(f.fieldType)` (as `fResolved`).
    - Calls `normalizeSolidityValue(ir, f.fieldType, src[f.fieldName], `${where}.${f.fieldName}`)` (as `val`).
    - Updates `out[f.fieldName] = val`.
    - If `fResolved.kind` is "list" or `fResolved.kind` is "set" or `fResolved.kind` is "fun", updates `out[`${f.fieldName}__len`] = Array.isArray(val) ? val.length : 0`.
  - Returns `out`.
- Returns `raw`.

*Source: [solidity.ts:632–707](../../../../../packages/vibestack/src/targets/solidity.ts#L632-L707)*

### `normalizeSolidityReplayFixture(ir, traces)`

*Takes `ir: ModuleIR`, `traces: readonly Step[][]`; returns `{ readonly stepCount: number; readonly steps: readonly NormalizedSolidityStep[]; readonly allEventsHaveArgs: boolean; }`.*

- Computes `transitionsByName` as `new Map(ir.roles.transitions.map((t) => [t.name, t]))`.
- Computes `steps` as `[]`.
- Computes `allEventsHaveArgs` as `true`.
- **For let ti = 0; ti < traces.length; ti++:**
  - Computes `trace` as `traces[ti] ?? []`.
  - **For let si = 0; si < trace.length; si++:**
    - Computes `step` as `trace[si]`.
    - Computes `ev` as `step.event`.
    - Calls `Boolean(ev?.type)` (as `hasEvent`).
    - Computes `eventType` as `ev?.type ?? ""`.
    - Computes `sender` as `typeof ev?.by === "string" ? ev.by : ""`.
    - Computes `senderAddr` as `sender ? toDeterministicAddress(sender) : ZERO_ADDRESS`.
    - Computes `argsObj` as `{}`.
    - Computes `hasArgs` as `false`.
    - **If** `hasEvent`:
      - Calls `transitionsByName.get(eventType)` (as `transition`).
      - Computes `nonSender` as `transition?.params.filter((p) => p.name !== "by") ?? []`.
      - Computes `complete` as `Boolean(transition) && nonSender.every((p) => Object.hasOwn(ev!, p.name))`.
      - **If** `complete`:
        - Updates `hasArgs = true`.
        - **For const p of nonSender:**
          - Calls `ir.types.resolve(p.type)` (as `pResolved`).
          - Calls `normalizeSolidityValue(ir, p.type, ev![p.name], `trace[${ti}][${si}].event.${p.name}`)` (as `val`).
          - Updates `argsObj[p.name] = val`.
          - If `pResolved.kind` is "list" or `pResolved.kind` is "set" or `pResolved.kind` is "fun", updates `argsObj[`${p.name}__len`] = Array.isArray(val) ? val.length : 0`.
      - **Otherwise:**
        - Updates `allEventsHaveArgs = false`.
    - Computes `stateObj` as `{}`.
    - **If** `ir.roles.stateType` and `step.state` is present:
      - Calls `ir.types.resolve(ir.roles.stateType)` (as `resolved`).
      - Calls `normalizeSolidityValue(ir, ir.roles.stateType, step.state, `trace[${ti}][${si}].state`)` (as `normalized`).
      - Updates `stateObj = resolved.kind === "rec" && normalized && typeof normalized …`.
    - Calls `steps.push({ traceIndex: ti, stepIndex: si, hasEvent, eventType, sender, senderAddr, ha…`.
- Returns `{ stepCount: steps.length, steps, allEventsHaveArgs }`.

*Source: [solidity.ts:711–759](../../../../../packages/vibestack/src/targets/solidity.ts#L711-L759)*

### `chunkSolidityReplaySteps(steps)`

*Takes `steps: readonly NormalizedSolidityStep[]`; returns `string[]`.*

- Returns `[]` if `steps.length` is missing or false.
- Computes `byTrace` as `new Map<number, NormalizedSolidityStep[]>()`.
- **For const step of steps:**
  - Computes `list` as `byTrace.get(step.traceIndex) ?? []`.
  - Calls `list.push(step)`.
  - Saves `step.traceIndex` in `byTrace`.
- Computes `payloads` as `[]`.
- Computes `batch` as `[]`.
- **For const traceSteps of byTrace.values():**
  - Computes `candidate` as `[...batch, ...traceSteps]`.
  - Calls `JSON.stringify({ stepCount: candidate.length, steps: candidate })` (as `encoded`).
  - **If** `batch` is non-empty and `Buffer.byteLength(encoded, "utf8")` exceeds `MAX_REPLAY_ENV_BYTES`:
    - Calls `payloads.push(JSON.stringify({ stepCount: batch.length, steps: batch }))`.
    - Updates `batch = [...traceSteps]`.
  - **Otherwise:**
    - Updates `batch = candidate`.
- If `batch` is non-empty, calls `payloads.push(JSON.stringify({ stepCount: batch.length, steps: batch }))`.
- Returns `payloads`.

*Source: [solidity.ts:763–787](../../../../../packages/vibestack/src/targets/solidity.ts#L763-L787)*

### `findZeroArgReplayArtifact(ownerDir, pascalName)`

*Takes `ownerDir: string`, `pascalName: string`; returns `string | undefined`.*

- Calls `path.join(ownerDir, "out", `${pascalName}.sol`, `${pascalName}.json`)` (as `artifactPath`).
- Returns `undefined` if `!fs.existsSync(artifactPath)`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(artifactPath, "utf8"))` (as `parsed`).
  - Computes `abi` as `Array.isArray(parsed.abi) ? parsed.abi : []`.
  - Calls `abi.some((item) => item.type === "function" && item.name === "stateSnapshot")` (as `hasSnapshot`).
  - Calls `abi.find((item) => item.type === "constructor")` (as `ctor`).
  - Computes `hasCtorArgs` as `Array.isArray(ctor?.inputs) && ctor.inputs.length > 0`.
  - Computes `bytecodeObj` as `parsed.bytecode?.object ?? ""`.
  - Returns ``${pascalName}.sol:${pascalName}`` if `hasSnapshot` and `hasCtorArgs` is missing or false and `bytecodeObj.length` exceeds `2`.
  **On failure:**
    - Returns `undefined`.
- Returns `undefined`.

*Source: [solidity.ts:789–809](../../../../../packages/vibestack/src/targets/solidity.ts#L789-L809)*

### `replaySolidityOwner(req)`

*Takes `req: ReplayRequest`; asynchronously returns `Promise<StageOutcome>`.*

- Returns `{ ok: false, summary: `no foundry.toml found in ${req.ownerDir}`, cacheable: false }` if `!fs.existsSync(path.join(req.ownerDir, "foundry.toml"))`.
- Calls `findBinary("forge", foundryExtraDirs())` (as `forgeExe`).
- Returns `{ ok: false, summary: "forge is not installed", detail: "Install Foundry (https://book.ge…` if `forgeExe` is missing or false.
- Calls `toSolidityPascal(req.spec.name)` (as `pascalName`).
- Computes `customHarnessRel` as ``test/${pascalName}ReplayHarness.t.sol``.
- Computes `relReplayPath` as `fs.existsSync(path.join(req.ownerDir, customHarnessRel)) ? customHarnessRel : `test…`.
- Calls `path.join(req.ownerDir, relReplayPath)` (as `absReplayPath`).
- Returns `{ ok: false, summary: `missing generated Solidity replay harness at ${relReplayPath}`, ca…` if `!fs.existsSync(absReplayPath)`.
- Computes `fixture` as `undefined`.
- Tries to updates `fixture = normalizeSolidityReplayFixture(req.model.ir, req.traces)`; if that fails, returns `{ ok: false, summary: `Solidity replay fixture normalization failed for ${req.spec.name}`…`.
- Returns `{ ok: true, summary: `Foundry replay agrees with Quint on 0 traces`, cacheable: true }` if `fixture.stepCount` is `0`.
- Computes `replayArtifact` as `fixture.allEventsHaveArgs && relReplayPath.startsWith("test/gen/") ? findZeroArgRep…`.
- Calls `chunkSolidityReplaySteps(fixture.steps)` (as `payloads`).
- Calls `digest(payloads.join("\n"))` (as `traceHash`).
- Awaits `fingerprintSolidity(req.ownerDir)` (as `fp`).
- Calls `solidityInputFingerprint(req.ownerDir, "tests", "normal")` (as `inputs`).
- Calls `path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/")` (as `relOwner`).
- Computes `kept` as `inputs ? await entry(req.root, "action", `solidity-replay:${relOwner}:${req.spec.na…`.
- Computes `okSummary` as ``Foundry replay agrees with Quint on ${req.traces.length} traces``.
- Returns `{ ok: true, summary: `${okSummary} (cached)`, cacheable: true }` if `kept` and `recall<boolean>(req.memory, kept)`.
- Computes `runChunk` as `async (payload: string): Promise<StageOutcome | undefined> => { const r = await exe…`.
- Awaits `runChunk(payloads[0]!)` (as `firstFail`).
- Returns `firstFail` if `firstFail`.
- **If** `payloads.length` exceeds `1`:
  - Runs `payloads.slice(1).map((payload) => runChunk(payload))` concurrently (as `restFails`).
  - Calls `restFails.find((f): f is StageOutcome => Boolean(f))` (as `failed`).
  - Returns `failed` if `failed`.
- If `kept`, calls `store(req.memory, kept, true)`.
- Returns `{ ok: true, summary: okSummary, cacheable: true }`.

*Source: [solidity.ts:811–917](../../../../../packages/vibestack/src/targets/solidity.ts#L811-L917)*

### `verifyForgeDeployScript(ownerDir, forgeExe, signal?)`

*Takes `ownerDir: string`, `forgeExe: string`, `signal: AbortSignal`; asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `path.join(ownerDir, "script", "Deploy.s.sol")` (as `scriptPath`).
- Returns `undefined` if `!fs.existsSync(scriptPath)`.
- Awaits `exec(forgeExe, ["script", "script/Deploy.s.sol", "--offline"], ownerDir, process.env, u…` (as `r`).
- Returns `undefined` if `r.status` is `0` and `r.stopped` is missing or false.
- Calls ``${r.stdout}\n${r.stderr}`.trim()` (as `output`).
- Returns `{ ok: false, summary: "Foundry deploy script dry-run failed (script/Deploy.s.sol)", detai…`.

*Source: [solidity.ts:919–935](../../../../../packages/vibestack/src/targets/solidity.ts#L919-L935)*

### `forgeTestArgsForMode(mode)`

*Takes `mode: TestProfile`; returns `string[]`.*

Returns `["test", "--json", "--fuzz-runs", mode === "nightly" ? "2048" : "256"]`.

*Source: [solidity.ts:937–939](../../../../../packages/vibestack/src/targets/solidity.ts#L937-L939)*

### `testSolidityOwner(req)`

*Takes `req: TestRequest`; asynchronously returns `Promise<StageOutcome | undefined>`.*

- Awaits `prepareFoundryStage(req.ownerDir, "tests", req.mode)` (as `prep`).
- Returns `prep` if `prep` is missing or false or `"ok" in prep`.
- Computes `{ forgeExe, fp, inputs }` as `prep`.
- Computes `kept` as `!req.fresh && inputs ? await entry(req.root, "tests", req.dirPrefix, { format: "sol…`.
- Returns `{ ok: true, summary: "Foundry tests pass (cached)", detail: "", cacheable: true }` if `kept` and `recall<boolean>(req.memory, kept)`.
- Awaits `exec(forgeExe, forgeTestArgsForMode(req.mode), req.ownerDir, process.env, undefined, re…` (as `r`).
- Computes `ok` as `r.status === 0 && !r.stopped`.
- Calls `parseForgeTestJson(r.stdout)` (as `parsed`).
- **If** `ok` is missing or false:
  - Computes `detail` as `parsed.failures.length ? parsed.failures.join("\n") : `${r.stdout}\n${r.stderr}`.tr…`.
  - Returns `{ ok: false, summary: `Foundry tests failed (${parsed.failed || 1} failed)`, detail, cach…`.
- Awaits `verifyForgeDeployScript(req.ownerDir, forgeExe, req.memory.actionSignal)` (as `deployFailure`).
- Returns `deployFailure` if `deployFailure`.
- If `kept`, calls `store(req.memory, kept, true)`.
- Returns `{ ok: true, summary: `Foundry tests pass (${parsed.passed} passed${parsed.skipped ? `, ${…`.

*Source: [solidity.ts:941–975](../../../../../packages/vibestack/src/targets/solidity.ts#L941-L975)*

### `parseSlitherJson(stdout)`

*Takes `stdout: string`; returns `SolidityAuditResult`.*

- Calls `stdout.trim()` (as `trimmed`).
- Calls `trimmed.indexOf("{")` (as `start`).
- Returns `{ ok: false, tool: "slither", findings: [{ severity: "Error", check: "parse-error", descr…` if `start` is below `0`.
- **Tries the following:**
  - Calls `JSON.parse(trimmed.slice(start))` (as `parsed`).
  - Returns `{ ok: false, tool: "slither", findings: [{ severity: "Error", check: "parse-error", descr…` if `parsed` is missing or false or `parsed` is not an object or `parsed.results` is missing or false or `parsed.results` is not an object.
  - Computes `detectors` as `Array.isArray(parsed.results.detectors) ? parsed.results.detectors : []`.
  - Calls `detectors .filter((d) => d.impact === "High" || d.impact === "Medium") .map((d) => ({ s…` (as `findings`).
  - Returns `{ ok: findings.length === 0, tool: "slither", findings }`.
  **If `error (error)` occurs:**
    - Returns `{ ok: false, tool: "slither", findings: [{ severity: "Error", check: "parse-error", descr…`.

*Source: [solidity.ts:977–1018](../../../../../packages/vibestack/src/targets/solidity.ts#L977-L1018)*

### `parseAderynJson(jsonText)`

*Takes `jsonText: string`; returns `SolidityAuditResult`.*

- **Tries the following:**
  - Calls `JSON.parse(jsonText)` (as `parsed`).
  - Returns `{ ok: false, tool: "aderyn", findings: [{ severity: "Error", check: "parse-error", descri…` if `parsed` is missing or false or `parsed` is not an object or `Array.isArray(parsed)` or `!Array.isArray(parsed.high_issues?.issues)`.
  - Computes `rawIssues` as `parsed.high_issues.issues`.
  - Calls `rawIssues.map((issue) => ({ severity: "High", check: String(issue.detector_name ?? issu…` (as `findings`).
  - Returns `{ ok: findings.length === 0, tool: "aderyn", findings }`.
  **If `error (error)` occurs:**
    - Returns `{ ok: false, tool: "aderyn", findings: [{ severity: "Error", check: "parse-error", descri…`.

*Source: [solidity.ts:1020–1050](../../../../../packages/vibestack/src/targets/solidity.ts#L1020-L1050)*

### `runSolidityStaticAudit(req, tool)`

*Takes `req: VerifyRequest`, `tool: "slither" | "aderyn"`; asynchronously returns `Promise<StageOutcome>`.*

- Calls `findBinary(tool, foundryExtraDirs())` (as `exe`).
- **If** `exe` is missing or false:
  - Calls `Boolean(process.env.CI)` (as `strict`).
  - Computes `installCmd` as `tool === "aderyn" ? "cargo install aderyn" : "pip install slither-analyzer"`.
  - Returns `{ ok: !strict, summary: strict ? `${tool} is not installed (required when running Solidit…`.
- Awaits `lookupSolidityVerifyCache( req, `solidity-verify-${tool}`, `solidity-verify-${tool}-v1`…` (as `{ kept, cached }`).
- Returns `cached` if `cached`.
- **If** `tool` is "slither":
  - Awaits `exec( exe, [".", "--foundry-ignore-compile", "--exclude-dependencies", "--filter-paths"…` (as `r`).
  - Calls `parseSlitherJson(r.stdout)` (as `parsed`).
  - Returns `{ ok: false, summary: `Slither found ${parsed.findings.length} high/medium severity findi…` if `parsed.ok` is missing or false.
  - **If** `r.stopped` or `r.status` is not `0` and `!r.stdout.includes('"results"')`:
    - Calls ``${r.stdout}\n${r.stderr}`.trim()` (as `out`).
    - Returns `{ ok: false, summary: "Slither static audit failed", detail: r.stopped ? `${r.stopped}\n$…`.
  - Computes `okSummary` as `"Slither static audit passed (0 high/medium findings)"`.
  - If `kept`, calls `store(req.memory, kept, okSummary)`.
  - Returns `{ ok: true, summary: okSummary, detail: "", cacheable: true }`.
- Calls `cacheDirectory(req.root)` (as `cacheDir`).
- Calls `fs.mkdirSync(cacheDir, { recursive: true })`.
- Calls `path.join(cacheDir, `aderyn-${digest(req.ownerDir).slice(0, 8)}.json`)` (as `reportPath`).
- Awaits `exec( exe, [".", "--src", "src", "--path-excludes", "gen/", "--skip-build", "--skip-clo…` (as `r`).
- **If** `r.stopped` or `r.status` is not `0` and `!fs.existsSync(reportPath)`:
  - Calls ``${r.stdout}\n${r.stderr}`.trim()` (as `out`).
  - Returns `{ ok: false, summary: "Aderyn static audit failed", detail: r.stopped ? `${r.stopped}\n${…`.
- Computes `reportText` as `fs.existsSync(reportPath) ? fs.readFileSync(reportPath, "utf8") : "{}"`.
- Calls `parseAderynJson(reportText)` (as `parsed`).
- Returns `{ ok: false, summary: `Aderyn found ${parsed.findings.length} high severity finding(s)`, …` if `parsed.ok` is missing or false.
- Computes `okSummary` as `"Aderyn static audit passed (0 high findings)"`.
- If `kept`, calls `store(req.memory, kept, okSummary)`.
- Returns `{ ok: true, summary: okSummary, detail: "", cacheable: true }`.

*Source: [solidity.ts:1052–1144](../../../../../packages/vibestack/src/targets/solidity.ts#L1052-L1144)*

### `lookupSolidityVerifyCache(req, keyName, format, isNightly, extra)`

*Takes `req: VerifyRequest`, `keyName: string`, `format: string`, `isNightly: boolean`, `extra: Record<string, string>`; asynchronously returns `Promise<{ kept: Awaited<ReturnType<typeof entry>> | undefined; cached?: StageOutcome; }>`.*

- Awaits `fingerprintSolidity(req.ownerDir)` (as `fp`).
- Calls `solidityInputFingerprint(req.ownerDir, "tests", isNightly ? "nightly" : "normal")` (as `inputs`).
- Computes `kept` as `inputs ? await entry(req.root, "action", `${keyName}:${req.dirPrefix}`, { format, f…`.
- Computes `cachedSummary` as `kept ? recall<string>(req.memory, kept) : undefined`.
- Returns `cachedSummary ? { kept, cached: { ok: true, summary: `${cachedSummary} (cached)`, detail:…`.

*Source: [solidity.ts:1146–1167](../../../../../packages/vibestack/src/targets/solidity.ts#L1146-L1167)*

### `runSolidityAuditSelection(req, selector)`

*Takes `req: VerifyRequest`, `selector: string`; asynchronously returns `Promise<StageOutcome | undefined>`.*

- If `selector` is "slither" or `selector` is "aderyn", returns the result of `runSolidityStaticAudit(req, selector)`.
- Calls `Boolean(findBinary("aderyn", foundryExtraDirs()))` (as `hasAderyn`).
- Calls `Boolean(findBinary("slither", foundryExtraDirs()))` (as `hasSlither`).
- Returns `selector === "audit" ? runSolidityStaticAudit(req, "aderyn") : undefined` if `hasAderyn` is missing or false and `hasSlither` is missing or false.
- Computes `tools` as `[]`.
- If `hasAderyn`, calls `tools.push("aderyn")`.
- If `hasSlither`, calls `tools.push("slither")`.
- Runs `tools.map((tool) => runSolidityStaticAudit(req, tool))` concurrently (as `outcomes`).
- Calls `outcomes.find((res) => !res.ok)` (as `failed`).
- Returns `failed` if `failed`.
- Returns `{ ok: true, summary: outcomes.map((res) => res.summary).join("; "), detail: "", cacheable…`.

*Source: [solidity.ts:1169–1190](../../../../../packages/vibestack/src/targets/solidity.ts#L1169-L1190)*

### `runSymbolicSolidityVerify(req, verifyMode, isNightly)`

*Takes `req: VerifyRequest`, `verifyMode: "halmos" | "kontrol"`, `isNightly: boolean`; asynchronously returns `Promise<StageOutcome>`.*

- **If** `verifyMode` is "kontrol":
  - Calls `findBinary("kontrol", foundryExtraDirs())` (as `kontrolExe`).
  - **If** `kontrolExe` is missing or false:
    - Calls `Boolean(process.env.CI)` (as `strict`).
    - Returns `{ ok: !strict, summary: strict ? 'kontrol is not installed (required when verify is "kont…`.
  - Awaits `lookupSolidityVerifyCache( req, "solidity-verify-kontrol", "solidity-verify-kontrol-v1"…` (as `{ kept, cached }`).
  - Returns `cached` if `cached`.
  - Computes `args` as `isNightly ? ["prove", "--max-depth", "1000"] : ["prove"]`.
  - Awaits `exec(kontrolExe, args, req.ownerDir, process.env, undefined, req.memory.actionSignal)` (as `r`).
  - Calls ``${r.stdout}\n${r.stderr}`.trim()` (as `output`).
  - Computes `ok` as `r.status === 0 && !r.stopped`.
  - Computes `okSummary` as ``Kontrol proofs verified${isNightly ? " (nightly)" : ""}``.
  - If `ok` and `kept`, calls `store(req.memory, kept, okSummary)`.
  - Returns `{ ok, summary: ok ? okSummary : "Kontrol verification failed", detail: ok ? "" : (r.stopp…`.
- Calls `findBinary("halmos", foundryExtraDirs())` (as `halmosExe`).
- **If** `halmosExe` is missing or false:
  - Calls `Boolean(process.env.CI)` (as `strict`).
  - Returns `{ ok: !strict, summary: strict ? 'halmos is not installed (required when verify is "halmo…`.
- Returns `{ ok: true, summary: "Halmos found no check_* harnesses", detail: "", cacheable: true, }` if `!hasHalmosTests(req.ownerDir)`.
- Computes `loopBound` as `isNightly ? "4" : "2"`.
- Awaits `lookupSolidityVerifyCache( req, "solidity-verify", "solidity-verify-halmos-v1", isNight…` (as `{ kept, cached }`).
- Returns `cached` if `cached`.
- Awaits `exec( halmosExe, ["--root", req.ownerDir, "--solver-timeout-assertion", "30000", "--loo…` (as `r`).
- Calls ``${r.stdout}\n${r.stderr}`.trim()` (as `output`).
- Calls `parseHalmosOutput(output)` (as `parsed`).
- Computes `ok` as `r.status === 0 && !r.stopped && parsed.ok`.
- **If** `ok` is missing or false:
  - Computes `ruleOrigins` as `new Map<string, string>()`.
  - **For const model of req.models.values():**
    - **For const rule of [...model.always, ...model.steps.map((s) => s.nam…:**
      - Calls `model.ir.origin(rule)` (as `orig`).
      - If `orig`, updates `Stores `rule.toLowerCase()` → ``${model.source}, "${orig.rule}"`` in `ruleOrigins``.
  - Calls `parsed.counterexamples.map((cx) => { const ruleName = cx.test.replace(/^check_/, "").to…` (as `cited`).
  - Returns `{ ok: false, summary: `Halmos found ${parsed.failed || 1} counterexample(s)`, detail: cit…`.
- Computes `okSummary` as ``Halmos verified ${parsed.passed} check(s) (loop bound ${loopBound})``.
- If `kept`, calls `store(req.memory, kept, okSummary)`.
- Returns `{ ok: true, summary: okSummary, detail: "", cacheable: true, }`.

*Source: [solidity.ts:1192–1305](../../../../../packages/vibestack/src/targets/solidity.ts#L1192-L1305)*

### `verifySolidityOwner(req)`

*Takes `req: VerifyRequest`; asynchronously returns `Promise<StageOutcome | undefined>`.*

- Computes `verifyMode` as `req.owner.stages.verify`.
- Computes `auditMode` as `req.owner.stages.audit`.
- **If** `verifyMode` is "slither" or `verifyMode` is "aderyn" or `verifyMode` is "audit":
  - Returns `undefined` if `auditMode` is "skip".
  - Returns the result of `runSolidityAuditSelection(req, verifyMode)`.
- **If** `verifyMode` is not "halmos" and `verifyMode` is not "kontrol":
  - If `auditMode` is not "skip" and `auditMode` is present and `fs.existsSync(path.join(req.ownerDir, "src"))`, returns the result of `runSolidityAuditSelection(req, auditMode)`.
  - Returns `undefined`.
- Computes `isNightly` as `(req as VerifyRequest & { readonly mode?: TestProfile }).mode === "nightly" || proc…`.
- Computes `wantsAudit` as `auditMode !== "skip" && auditMode !== undefined && fs.existsSync(path.join(req.owne…`.
- Runs `runSymbolicSolidityVerify(req, verifyMode, isNightly)` and `wantsAudit ? runSolidityAuditSelection(req, auditMode) : Pr…` concurrently (as `[symbolicRes, auditRes]`).
- Returns `symbolicRes` if `symbolicRes.ok` is missing or false.
- Returns `auditRes` if `auditRes` and `auditRes.ok` is missing or false.
- Returns `{ ok: true, summary: `${symbolicRes.summary}; ${auditRes.summary}`, detail: "", cacheable…` if `auditRes`.
- Returns `symbolicRes`.

*Source: [solidity.ts:1307–1343](../../../../../packages/vibestack/src/targets/solidity.ts#L1307-L1343)*

### `solidityTarget`

*Returns `TargetBackend`.*

Computes `solidityTarget` as `{ id: "solidity", label: "Solidity (Foundry)", mode: "contract-conformance", extens…`.

*Source: [solidity.ts:1345–1364](../../../../../packages/vibestack/src/targets/solidity.ts#L1345-L1364)*
