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

*Takes `name` (`string`); returns `boolean`.*

Returns `name.endsWith(".sol") || name === "foundry.toml" || name === "remappings.txt" || name ===…`.

*Source: [solidity.ts:95–96](../../../../../packages/vibestack/src/targets/solidity.ts#L95-L96)*

### `collectSolidityFiles(dir)`

*Takes `dir` (`string`); returns `string[]`.*

Returns the result of `collectOwnerFiles(dir, SKIP_DIRS, isSolidityFile)`.

*Source: [solidity.ts:98–100](../../../../../packages/vibestack/src/targets/solidity.ts#L98-L100)*

### `solidityFastStamps(root, ownerDir, clock?)`

*Takes `root` (`string`), `ownerDir` (`string`), and optional `clock` (`{ maxCtimeMs: number }`); returns `readonly [string, string][]`.*

Returns the result of `collectTargetFastStamps("solidity", ownerDir, root, clock)`.

*Source: [solidity.ts:102–104](../../../../../packages/vibestack/src/targets/solidity.ts#L102-L104)*

### `solidityInputFingerprint(ownerDir, kind, mode)`

*Takes `ownerDir` (`string`), `kind` (`"types" | "tests" | "driver"`), and `mode` (`TestProfile`); returns `string | undefined`.*

Returns the result of `computeOwnerFingerprint(ownerDir, collectSolidityFiles(ownerDir), "solidity-v1", kind, …`.

*Source: [solidity.ts:106–108](../../../../../packages/vibestack/src/targets/solidity.ts#L106-L108)*

### `toolVersion(name, args, cwd)`

*Takes `name` (`string`), `args` (`string[]`), and `cwd` (`string`); returns `Promise<string | undefined>`.*

Returns the result of `probeToolVersion(findBinary(name, foundryExtraDirs()), args, cwd)`.

*Source: [solidity.ts:110–112](../../../../../packages/vibestack/src/targets/solidity.ts#L110-L112)*

### `fingerprintSolidity(ownerDir)`

*Takes `ownerDir` (`string`); asynchronously returns `Promise<TargetFingerprint>`.*

- Sets `cwd` to `ownerDir` when `fs.existsSync(ownerDir)`, otherwise `process.cwd()`.
- Runs `toolVersion("forge", ["--version"], cwd)` and `toolVersion("halmos", ["--version"], cwd)` and `toolVersion("kontrol", ["--version"], cwd)` and `toolVersion("slither", ["--version"], cwd)` and `toolVersion("aderyn", ["--version"], cwd)` concurrently (as `[forgeVer, halmosVer, kontrolVer, slith…`).
- Sets `extra` to `{}`.
- If `halmosVer`, updates `extra.halmos = halmosVer`.
- If `kontrolVer`, updates `extra.kontrol = kontrolVer`.
- If `slitherVer`, updates `extra.slither = slitherVer`.
- If `aderynVer`, updates `extra.aderyn = aderynVer`.
- **For each `manifest` in `["foundry.toml", "remappings.txt", ".gitmodules"]`:**
  - Calls `path.join(ownerDir, manifest)` (as `full`).
  - If `fs.existsSync(full)`, updates `extra[manifest] = fileDigestIfExists(full)`.
- Returns `{ id: "solidity", version: forgeVer ?? "unknown", extra, }`.

*Source: [solidity.ts:114–137](../../../../../packages/vibestack/src/targets/solidity.ts#L114-L137)*

### `findWagmiConfigs(root)`

*Takes `root` (`string`); returns `string[]`.*

- Sets `found` to `[]`.
- Sets `names` to `["wagmi.config.ts", "wagmi.config.js", "wagmi.config.mjs"]`.
- Sets `scanDir` to `(dir: string, depth: number) => { if (!fs.existsSync(dir) || depth > 2) return; for…`.
- Calls `scanDir(root, 0)`.
- Returns `found`.

*Source: [solidity.ts:139–156](../../../../../packages/vibestack/src/targets/solidity.ts#L139-L156)*

### `canonicalizeAbiParam(param)`

*Takes `param` (`Record<string, unknown>`); returns `string`.*

- Calls `String(param.type ?? "")` (as `base`).
- **If** `Array.isArray(param.components)` and `param.components` is non-empty:
  - Calls `param.components .filter((c): c is Record<string, unknown> => typeof c === "object" && …` (as `inner`).
  - Returns ``${base}(${inner})``.
- Returns `base`.

*Source: [solidity.ts:158–168](../../../../../packages/vibestack/src/targets/solidity.ts#L158-L168)*

### `canonicalizeAbiEntries(abi)`

*Takes `abi`; returns `{ key: string; entry: Record<string, unknown>; }[]`.*

Returns `[]` if `!Array.isArray(abi)`, then returns the result of `abi .filter((item): item is Record<string, unknown> => typeof item === "object" && item…`.

*Source: [solidity.ts:170–194](../../../../../packages/vibestack/src/targets/solidity.ts#L170-L194)*

### `canonicalizeAbi(abi)`

*Takes `abi`; returns `string`.*

Returns the result of `JSON.stringify(canonicalizeAbiEntries(abi).map((e) => e.entry))`.

*Source: [solidity.ts:196–198](../../../../../packages/vibestack/src/targets/solidity.ts#L196-L198)*

### `tsExprToValue(ts, node)`

*Takes `ts` (`typeof TS`) and `node` (`TS.Expression`).*

- If `ts.isAsExpression(node)` or `ts.isSatisfiesExpression(node)` or `ts.isParenthesizedExpression(node)`, returns the result of `tsExprToValue(ts, node.expression)`.
- Returns `node.text` if `ts.isStringLiteral(node)` or `ts.isNoSubstitutionTemplateLiteral(node)`.
- If `ts.isNumericLiteral(node)`, returns the result of `Number(node.text)`.
- Returns `true` if `node.kind` is `ts.SyntaxKind.TrueKeyword`.
- Returns `false` if `node.kind` is `ts.SyntaxKind.FalseKeyword`.
- Returns `null` if `node.kind` is `ts.SyntaxKind.NullKeyword`.
- If `ts.isArrayLiteralExpression(node)`, returns the result of `node.elements.map((el) => (ts.isExpression(el) ? tsExprToValue(ts, el) : undefined))`.
- **If** `ts.isObjectLiteralExpression(node)`:
  - Sets `out` to `{}`.
  - **For each `prop` in `node.properties`:**
    - If `!ts.isPropertyAssignment(prop)`, skips to the next iteration.
    - Sets `key` to `undefined`.
    - If `ts.isIdentifier(prop.name)` or `ts.isStringLiteral(prop.name)` or `ts.isNumericLiteral(prop.name)`, updates `key = prop.name.text`.
    - If `key` is present, updates `out[key] = tsExprToValue(ts, prop.initializer)`.
  - Returns `out`.
- Returns `undefined`.

*Source: [solidity.ts:200–225](../../../../../packages/vibestack/src/targets/solidity.ts#L200-L225)*

### `extractAbisFromTs(source)`

*Takes `source` (`string`); returns `unknown[][]`.*

- Calls `tsApi()` (as `ts`).
- Calls `ts.createSourceFile("wagmi.ts", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)` (as `sf`).
- Sets `found` to `[]`.
- Sets `visit` to `(node: TS.Node) => { if (ts.isVariableDeclaration(node) && node.initializer) { cons…`.
- Calls `visit(sf)`.
- Returns `found`.

*Source: [solidity.ts:227–243](../../../../../packages/vibestack/src/targets/solidity.ts#L227-L243)*

### `hasUserSolidityContracts(ownerDir)`

*Takes `ownerDir` (`string`); returns `boolean`.*

Calls `path.join(ownerDir, "src")` (as `srcDir`), returns `false` if `!fs.existsSync(srcDir)`, and returns the result of `collectSolidityFiles(srcDir).some((abs) => { if (!abs.endsWith(".sol")) return false; c…`.

*Source: [solidity.ts:245–253](../../../../../packages/vibestack/src/targets/solidity.ts#L245-L253)*

### `extractWagmiOutputs(configText)`

*Takes `configText` (`string`); returns `string[]`.*

- Sets `outputs` to `[]`.
- **For each `match` in `configText.matchAll(/\bout\s*:\s*["'`]([^"'`]+)["'`]/g)`:**
  - Calls `match[1]?.trim()` (as `val`).
  - If `val`, appends `val` to `outputs`.
- Returns `outputs.length ? [...new Set(outputs)] : ["src/gen/wagmi.ts"]`.

*Source: [solidity.ts:255–262](../../../../../packages/vibestack/src/targets/solidity.ts#L255-L262)*

### `checkWagmiAbiSync(root, ownerDir)`

*Takes `root` (`string`) and `ownerDir` (`string`); returns `WagmiSyncResult`.*

- Calls `findWagmiConfigs(root)` (as `configs`).
- Returns `{ checked: false, ok: true }` if `configs.length` is missing or false.
- Calls `path.join(ownerDir, "out")` (as `outDir`).
- **If** `!fs.existsSync(outDir)`:
  - Returns `{ checked: true, ok: false, message: `Foundry ABI artifacts are missing in ${path.relativ…` if `hasUserSolidityContracts(ownerDir)`.
  - Returns `{ checked: false, ok: true }`.
- Sets `abiFiles` to `[]`.
- Sets `walkOut` to `(dir: string) => { for (const item of fs.readdirSync(dir, { withFileTypes: true }))…`.
- Calls `walkOut(outDir)`.
- **If** `abiFiles.length` is missing or false:
  - Returns `{ checked: true, ok: false, message: `no *.abi.json artifacts found in ${path.relative(ro…` if `hasUserSolidityContracts(ownerDir)`.
  - Returns `{ checked: false, ok: true }`.
- **For each `configFile` in `configs`:**
  - Calls `path.dirname(configFile)` (as `configDir`).
  - Calls `fs.readFileSync(configFile, "utf8")` (as `configText`).
  - **For each `outRel` in `extractWagmiOutputs(configText)`:**
    - Calls `path.resolve(configDir, outRel)` (as `wagmiOut`).
    - Returns `{ checked: true, ok: false, message: `wagmi ABI output ${path.relative(root, wagmiOut)} i…` if `!fs.existsSync(wagmiOut)`.
    - Calls `fs.readFileSync(wagmiOut, "utf8")` (as `generatedText`).
    - Calls `extractAbisFromTs(generatedText)` (as `extractedAbis`).
    - Sets `canonicalGeneratedAbis` to `new Set(extractedAbis.map((arr) => canonicalizeAbi(arr)))`.
    - Sets `allGeneratedKeys` to `new Set(extractedAbis.flatMap((arr) => canonicalizeAbiEntries(arr).map((e) => e.key…`.
    - **For each `artifact` in `abiFiles`:**
      - Calls `canonicalizeAbi(artifact.abi)` (as `expectedCanon`).
      - If `expectedCanon` is missing or false or `expectedCanon` is "[]", skips to the next iteration.
      - If `canonicalGeneratedAbis` already contains `expectedCanon`, skips to the next iteration.
      - Calls `canonicalizeAbiEntries(artifact.abi)` (as `expectedEntries`).
      - Finds the matching item in `expectedEntries` ((e) => !allGeneratedKeys.has(e.key)) (as `missingEntry`).
      - Returns `{ checked: true, ok: false, message: missingEntry ? `wagmi ABI output ${path.relative(roo…`.
- Returns `{ checked: true, ok: true }`.

*Source: [solidity.ts:264–345](../../../../../packages/vibestack/src/targets/solidity.ts#L264-L345)*

### `parseForgeTestJson(stdout)`

*Takes `stdout` (`string`); returns `ForgeTestSummary`.*

- Calls `stdout.trim().split("\n").reverse()` (as `lines`).
- **For each `line` in `lines`:**
  - Calls `line.trim()` (as `trimmed`).
  - If `trimmed` does not start with `"{"`, skips to the next iteration.
  - **Tries the following:**
    - Calls `JSON.parse(trimmed)` (as `parsed`).
    - Sets `passed` to `0`.
    - Sets `failed` to `0`.
    - Sets `skipped` to `0`.
    - Sets `failures` to `[]`.
    - **For each `[suite, body]` in `Object.entries(parsed)`:**
      - Sets `results` to `body?.test_results`.
      - If `results` is missing or false or `results` is not an object, skips to the next iteration.
      - **For each `[testName, res]` in `Object.entries(results)`:**
        - Calls `String(res?.status ?? "").toLowerCase()` (as `status`).
        - **If** `status` is "success":
          - Increments `passed`.
        - **Otherwise:**
          - **If** `status` is "skipped":
            - Increments `skipped`.
          - **Otherwise:**
            - Increments `failed`.
            - Appends ``${suite}::${testName}${res?.reason ? ` (${res.reason})` : …` to `failures`.
    - Returns `{ passed, failed, skipped, failures }`.
    **On failure:**
      - Skips to the next iteration.
- Returns `{ passed: 0, failed: 0, skipped: 0, failures: [] }`.

*Source: [solidity.ts:347–379](../../../../../packages/vibestack/src/targets/solidity.ts#L347-L379)*

### `parseHalmosOutput(output)`

*Takes `output` (`string`); returns `HalmosResult`.*

- Sets `passed` to `0`.
- Sets `failed` to `0`.
- Sets `counterexamples` to `[]`.
- Calls `output.split("\n")` (as `lines`).
- **For let i = 0; i < lines.length; i++:**
  - Sets `line` to `lines[i]`.
  - **If** `/\[PASS\]/.test(line)`:
    - Increments `passed`.
  - **Otherwise:**
    - **If** `/\[FAIL\]/.test(line)`:
      - Increments `failed`.
      - Calls `line.match(/\[FAIL\]\s+([^\s(]+)/)` (as `testMatch`).
      - Sets `test` to `testMatch?.[1] ?? "check"`.
      - Sets `detailLines` to `[line.trim()]`.
      - **For i + 1 < lines.length && /^\s+(?:Counterexample|p_|├|└|│)/.t…:**
        - Increments `i`.
        - Appends `lines[i].trim()` to `detailLines`.
      - Appends `{ test, detail: detailLines.join("\n") }` to `counterexamples`.
- Returns `{ ok: failed === 0, passed, failed, counterexamples }`.

*Source: [solidity.ts:381–403](../../../../../packages/vibestack/src/targets/solidity.ts#L381-L403)*

### `hasHalmosTests(ownerDir)`

*Takes `ownerDir` (`string`); returns `boolean`.*

Calls `path.join(ownerDir, "test")` (as `testDir`), returns `false` if `!fs.existsSync(testDir)`, calls `collectSolidityFiles(testDir)` (as `files`), and returns the result of `files.some((file) => { if (file.endsWith(".halmos.t.sol")) return true; try { return /\…`.

*Source: [solidity.ts:405–417](../../../../../packages/vibestack/src/targets/solidity.ts#L405-L417)*

### `prepareFoundryStage(ownerDir, kind, mode)`

*Takes `ownerDir` (`string`), `kind` (`"types" | "tests"`), and `mode` (`TestProfile`); asynchronously returns `Promise<StageOutcome | { forgeExe: string; fp: TargetFingerprint; inputs: string | undefined; } | undefined>`.*

Returns `undefined` if `!fs.existsSync(path.join(ownerDir, "foundry.toml"))`, calls `findBinary("forge", foundryExtraDirs())` (as `forgeExe`), returns `{ ok: false, summary: "forge is not installed", detail: "Install Foundry (https://book.ge…` if `forgeExe` is missing or false, and returns `{ forgeExe, fp: await fingerprintSolidity(ownerDir), inputs: solidityInputFingerprint(own…`.

*Source: [solidity.ts:419–439](../../../../../packages/vibestack/src/targets/solidity.ts#L419-L439)*

### `collectUserSolidityFiles(ownerDir)`

*Takes `ownerDir` (`string`); returns `string[]`.*

Returns the result of `collectSolidityFiles(ownerDir) .filter((abs) => abs.endsWith(".sol")) .map((abs) => pat…`.

*Source: [solidity.ts:441–446](../../../../../packages/vibestack/src/targets/solidity.ts#L441-L446)*

### `typecheckSolidityOwner(req)`

*Takes `req` (`TypecheckRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Awaits `prepareFoundryStage(req.ownerDir, "types", "normal")` (as `prep`).
- Returns `prep` if `prep` is missing or false or `"ok" in prep`.
- Sets `{ forgeExe, fp, inputs }` to `prep`.
- Calls `isFormatSkipped(req.owner.stages)` (as `skipFormat`).
- Sets `kept` to `inputs ? await entry(req.root, "types", req.dirPrefix, { format: "solidity-types-v3…`.
- **If** `kept` and `recall<boolean>(req.memory, kept)`:
  - Calls `checkWagmiAbiSync(req.root, req.ownerDir)` (as `wagmi`).
  - Returns `{ ok: false, summary: "wagmi ABI output is out of sync with Foundry artifacts", detail: w…` if `wagmi.ok` is missing or false.
  - Returns `{ ok: true, summary: "Solidity contracts pass policy lint and forge build", detail: "", c…`.
- Sets `userSolFiles` to `collectUserSolidityFiles(req.ownerDir)` when `skipFormat` is missing or false, otherwise `[]`.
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

*Takes `ir` (`ModuleIR`) and `t` (`Json`); returns `string | undefined`.*

- Returns `undefined` if `t` is missing or false or `t` is not an object.
- **If** `t.kind` is "const":
  - Finds the matching item in `ir.typedefs` ((d) => d.name === t.name || d.base === t.name) (as `def`).
  - Calls `(def?.base ?? String(t.name)).split("::").pop()` (as `label`).
  - Returns `label` if `label` and `SOL_INT_BOUNDS[label]`.
  - If `def`, returns the result of `resolveSolBoundKey(ir, def.type)`.
- Calls `ir.types.numericKind(t)` (as `nk`).
- Returns `nk && SOL_INT_BOUNDS[nk] ? nk : undefined`.

*Source: [solidity.ts:551–561](../../../../../packages/vibestack/src/targets/solidity.ts#L551-L561)*

### `resolveSolSpecial(ir, t)`

*Takes `ir` (`ModuleIR`) and `t` (`Json`); returns `"Address" | "Bytes" | "Bytes32" | undefined`.*

- Returns `undefined` if `t` is missing or false or `t` is not an object or `t.kind` is not "const".
- Finds the matching item in `ir.typedefs` ((d) => d.name === t.name || d.base === t.name) (as `def`).
- Calls `(def?.base ?? String(t.name)).split("::").pop()` (as `label`).
- Returns `label` if `label` is "Address" or `label` is "Bytes32" or `label` is "Bytes".
- Returns `def ? resolveSolSpecial(ir, def.type) : undefined`.

*Source: [solidity.ts:563–569](../../../../../packages/vibestack/src/targets/solidity.ts#L563-L569)*

### `toDeterministicAddress(raw)`

*Takes `raw`; returns `string`.*

Calls `String(raw ?? "")` (as `s`), returns `s` if `/^0x[0-9a-fA-F]{40}$/.test(s)`, calls `createHash("sha256").update(s).digest("hex").slice(0, 40)` (as `hex`), and returns ``0x${hex}``.

*Source: [solidity.ts:571–576](../../../../../packages/vibestack/src/targets/solidity.ts#L571-L576)*

### `toDeterministicBytes32(raw)`

*Takes `raw`; returns `string`.*

Sets `s` to `typeof raw === "object" && raw !== null && "digest" in raw ? String((raw as { diges…`, returns `s` if `/^0x[0-9a-fA-F]{64}$/.test(s)`, calls `createHash("sha256").update(s).digest("hex")` (as `hex`), and returns ``0x${hex}``.

*Source: [solidity.ts:578–585](../../../../../packages/vibestack/src/targets/solidity.ts#L578-L585)*

### `toHexBytes(raw)`

*Takes `raw`; returns `string`.*

- **If** `Array.isArray(raw)`:
  - Calls `Buffer.from(raw.map((n) => Number(n) & 0xff))` (as `buf`).
  - Returns ``0x${buf.toString("hex")}``.
- Calls `String(raw ?? "")` (as `s`).
- Returns `s` if `/^0x[0-9a-fA-F]*$/.test(s)` and `s.length % 2` is `0`.
- Returns ``0x${Buffer.from(s, "utf8").toString("hex")}``.

*Source: [solidity.ts:587–595](../../../../../packages/vibestack/src/targets/solidity.ts#L587-L595)*

### `parseExactBigInt(raw, where)`

*Takes `raw` and `where` (`string`); returns `bigint`.*

- Returns `raw` if `raw` is a bigint.
- **If** `raw` is a number:
  - Throws `Error` if `!Number.isInteger(raw)`.
  - Returns the result of `BigInt(raw)`.
- If `raw` is a string and `/^-?\d+$/.test(raw.trim())`, returns the result of `BigInt(raw.trim())`.
- Throws `Error`.

*Source: [solidity.ts:597–607](../../../../../packages/vibestack/src/targets/solidity.ts#L597-L607)*

### `toJsonIntValue(val)`

*Takes `val` (`bigint`); returns `string | number`.*

Returns `val >= BigInt(Number.MIN_SAFE_INTEGER) && val <= BigInt(Number.MAX_SAFE_INTEGER) ? Number…`.

*Source: [solidity.ts:609–613](../../../../../packages/vibestack/src/targets/solidity.ts#L609-L613)*

### `extractMapEntries(raw)`

*Takes `raw`.*

Returns `[...raw.entries()]` if `raw instanceof Map`, if `Array.isArray(raw)`, returns the result of `raw.map((item) => { if (Array.isArray(item) && item.length >= 2) return [item[0], item[…`, if `raw` and `raw` is an object, returns the result of `Object.entries(raw as Record<string, unknown>)`, and returns `[]`.

*Source: [solidity.ts:615–630](../../../../../packages/vibestack/src/targets/solidity.ts#L615-L630)*

### `normalizeSolidityValue(ir, t0, raw, where)`

*Takes `ir` (`ModuleIR`), `t0` (`Json`), `raw`, and `where` (`string`).*

- Calls `resolveSolBoundKey(ir, t0)` (as `boundKey`).
- **If** `boundKey`:
  - Sets `[min, max]` to `SOL_INT_BOUNDS[boundKey]`.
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
  - Sets `arr` to `raw` when `Array.isArray(raw)`, otherwise `[]`.
  - Returns the result of `arr.map((item, idx) => normalizeSolidityValue(ir, resolved.elem, item, `${where}[${idx}…`.
- **If** `resolved.kind` is "fun":
  - Calls `extractMapEntries(raw)` (as `entries`).
  - Returns the result of `entries.map(([k, v], idx) => ({ key: normalizeSolidityValue(ir, resolved.arg, k, `${whe…`.
- **If** `resolved.kind` is "sum":
  - Sets `decl` to `ir.types.typedef(t0.name)` when `t0.kind` is "const", otherwise `ir.types.named(t0, "sum")`.
  - Sets `sum` to `ir.types.resolve(decl.type)` when `decl`, otherwise `resolved`.
  - Calls `ir.types.fields(sum)` (as `variants`).
  - Sets `tagStr` to `raw` when `raw` is a string, otherwise `raw && typeof raw === "object" && "tag" in raw ? St…`.
  - Finds the index in `variants` ((v) => v.fieldName === tagStr) (as `ord`).
  - Throws `Error` if `ord` is below `0`.
  - Returns `ord` if `!ir.types.tagged(sum)`.
  - Sets `variant` to `variants[ord]`.
  - Sets `out` to `{ tag: ord }`.
  - Calls `ir.types.payload(variant)` (as `carried`).
  - **If** `carried`:
    - Sets `payloadRaw` to `raw && typeof raw === "object" && "value" in raw ? (raw as { value: unknown }).valu…`.
    - Updates `out[toSolidityCamel(variant.fieldName)] = normalizeSolidityValue( ir, carried, payloadRaw, `${where}.…`.
  - Returns `out`.
- **If** `resolved.kind` is "rec":
  - Sets `decl` to `ir.types.typedef(t0.name)` when `t0.kind` is "const", otherwise `ir.types.named(t0, "rec")`.
  - Sets `rec` to `ir.types.resolve(decl.type)` when `decl`, otherwise `resolved`.
  - Sets `src` to `raw` when `raw` and `raw` is an object, otherwise `{}`.
  - Sets `out` to `{}`.
  - **For each `f` in `ir.types.fields(rec)`:**
    - Calls `ir.types.resolve(f.fieldType)` (as `fResolved`).
    - Calls `normalizeSolidityValue(ir, f.fieldType, src[f.fieldName], `${where}.${f.fieldName}`)` (as `val`).
    - Updates `out[f.fieldName] = val`.
    - If `fResolved.kind` is "list" or `fResolved.kind` is "set" or `fResolved.kind` is "fun", updates `out[`${f.fieldName}__len`] = Array.isArray(val) ? val.length : 0`.
  - Returns `out`.
- Returns `raw`.

*Source: [solidity.ts:632–707](../../../../../packages/vibestack/src/targets/solidity.ts#L632-L707)*

### `normalizeSolidityReplayFixture(ir, traces)`

*Takes `ir` (`ModuleIR`) and `traces` (`readonly Step[][]`); returns `{ readonly stepCount: number; readonly steps: readonly NormalizedSolidityStep[]; readonly allEventsHaveArgs: boolean; }`.*

- Sets `transitionsByName` to `new Map(ir.roles.transitions.map((t) => [t.name, t]))`.
- Sets `steps` to `[]`.
- Sets `allEventsHaveArgs` to `true`.
- **For let ti = 0; ti < traces.length; ti++:**
  - Sets `trace` to `traces[ti] ?? []`.
  - **For let si = 0; si < trace.length; si++:**
    - Sets `step` to `trace[si]`.
    - Sets `ev` to `step.event`.
    - Calls `Boolean(ev?.type)` (as `hasEvent`).
    - Sets `eventType` to `ev?.type ?? ""`.
    - Sets `sender` to `ev.by` when `typeof ev?.by` is "string", otherwise `""`.
    - Sets `senderAddr` to `toDeterministicAddress(sender)` when `sender`, otherwise `ZERO_ADDRESS`.
    - Sets `argsObj` to `{}`.
    - Sets `hasArgs` to `false`.
    - **If** `hasEvent`:
      - Calls `transitionsByName.get(eventType)` (as `transition`).
      - Sets `nonSender` to `transition?.params.filter((p) => p.name !== "by") ?? []`.
      - Sets `complete` to `Boolean(transition) && nonSender.every((p) => Object.hasOwn(ev!, p.name))`.
      - **If** `complete`:
        - Updates `hasArgs = true`.
        - **For each `p` in `nonSender`:**
          - Calls `ir.types.resolve(p.type)` (as `pResolved`).
          - Calls `normalizeSolidityValue(ir, p.type, ev![p.name], `trace[${ti}][${si}].event.${p.name}`)` (as `val`).
          - Updates `argsObj[p.name] = val`.
          - If `pResolved.kind` is "list" or `pResolved.kind` is "set" or `pResolved.kind` is "fun", updates `argsObj[`${p.name}__len`] = Array.isArray(val) ? val.length : 0`.
      - **Otherwise:**
        - Updates `allEventsHaveArgs = false`.
    - Sets `stateObj` to `{}`.
    - **If** `ir.roles.stateType` and `step.state` is present:
      - Calls `ir.types.resolve(ir.roles.stateType)` (as `resolved`).
      - Calls `normalizeSolidityValue(ir, ir.roles.stateType, step.state, `trace[${ti}][${si}].state`)` (as `normalized`).
      - Updates `stateObj = resolved.kind === "rec" && normalized && typeof normalized …`.
    - Appends `{ traceIndex: ti, stepIndex: si, hasEvent, eventType, sende…` to `steps`.
- Returns `{ stepCount: steps.length, steps, allEventsHaveArgs }`.

*Source: [solidity.ts:711–759](../../../../../packages/vibestack/src/targets/solidity.ts#L711-L759)*

### `chunkSolidityReplaySteps(steps)`

*Takes `steps` (`readonly NormalizedSolidityStep[]`); returns `string[]`.*

- Returns `[]` if `steps.length` is missing or false.
- Sets `byTrace` to `new Map<number, NormalizedSolidityStep[]>()`.
- **For each `step` in `steps`:**
  - Sets `list` to `byTrace.get(step.traceIndex) ?? []`.
  - Appends `step` to `list`.
  - Saves `step.traceIndex` in `byTrace`.
- Sets `payloads` to `[]`.
- Sets `batch` to `[]`.
- **For each `traceSteps` in `byTrace.values()`:**
  - Sets `candidate` to `[...batch, ...traceSteps]`.
  - Calls `JSON.stringify({ stepCount: candidate.length, steps: candidate })` (as `encoded`).
  - **If** `batch` is non-empty and `Buffer.byteLength(encoded, "utf8")` exceeds `MAX_REPLAY_ENV_BYTES`:
    - Appends `JSON.stringify({ stepCount: batch.length, steps: batch })` to `payloads`.
    - Updates `batch = [...traceSteps]`.
  - **Otherwise:**
    - Updates `batch = candidate`.
- If `batch` is non-empty, appends `JSON.stringify({ stepCount: batch.length, steps: batch })` to `payloads`.
- Returns `payloads`.

*Source: [solidity.ts:763–787](../../../../../packages/vibestack/src/targets/solidity.ts#L763-L787)*

### `findZeroArgReplayArtifact(ownerDir, pascalName)`

*Takes `ownerDir` (`string`) and `pascalName` (`string`); returns `string | undefined`.*

- Calls `path.join(ownerDir, "out", `${pascalName}.sol`, `${pascalName}.json`)` (as `artifactPath`).
- Returns `undefined` if `!fs.existsSync(artifactPath)`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(artifactPath, "utf8"))` (as `parsed`).
  - Sets `abi` to `parsed.abi` when `Array.isArray(parsed.abi)`, otherwise `[]`.
  - Calls `abi.some((item) => item.type === "function" && item.name === "stateSnapshot")` (as `hasSnapshot`).
  - Finds the matching item in `abi` ((item) => item.type === "constructor") (as `ctor`).
  - Sets `hasCtorArgs` to `Array.isArray(ctor?.inputs) && ctor.inputs.length > 0`.
  - Sets `bytecodeObj` to `parsed.bytecode?.object ?? ""`.
  - Returns ``${pascalName}.sol:${pascalName}`` if `hasSnapshot` and `hasCtorArgs` is missing or false and `bytecodeObj.length` exceeds `2`.
  **On failure:**
    - Returns `undefined`.
- Returns `undefined`.

*Source: [solidity.ts:789–809](../../../../../packages/vibestack/src/targets/solidity.ts#L789-L809)*

### `replaySolidityOwner(req)`

*Takes `req` (`ReplayRequest`); asynchronously returns `Promise<StageOutcome>`.*

- Returns `{ ok: false, summary: `no foundry.toml found in ${req.ownerDir}`, cacheable: false }` if `!fs.existsSync(path.join(req.ownerDir, "foundry.toml"))`.
- Calls `findBinary("forge", foundryExtraDirs())` (as `forgeExe`).
- Returns `{ ok: false, summary: "forge is not installed", detail: "Install Foundry (https://book.ge…` if `forgeExe` is missing or false.
- Calls `toSolidityPascal(req.spec.name)` (as `pascalName`).
- Sets `customHarnessRel` to ``test/${pascalName}ReplayHarness.t.sol``.
- Sets `relReplayPath` to `customHarnessRel` when `fs.existsSync(path.join(req.ownerDir, customHarnessRel))`, otherwise ``test…`.
- Calls `path.join(req.ownerDir, relReplayPath)` (as `absReplayPath`).
- Returns `{ ok: false, summary: `missing generated Solidity replay harness at ${relReplayPath}`, ca…` if `!fs.existsSync(absReplayPath)`.
- Sets `fixture` to `undefined`.
- Tries to updates `fixture = normalizeSolidityReplayFixture(req.model.ir, req.traces)`; if that fails, returns `{ ok: false, summary: `Solidity replay fixture normalization failed for ${req.spec.name}`…`.
- Returns `{ ok: true, summary: `Foundry replay agrees with Quint on 0 traces`, cacheable: true }` if `fixture.stepCount` is `0`.
- Sets `replayArtifact` to `fixture.allEventsHaveArgs && relReplayPath.startsWith("test/gen/") ? findZeroArgRep…`.
- Calls `chunkSolidityReplaySteps(fixture.steps)` (as `payloads`).
- Calls `digest(payloads.join("\n"))` (as `traceHash`).
- Awaits `fingerprintSolidity(req.ownerDir)` (as `fp`).
- Calls `solidityInputFingerprint(req.ownerDir, "tests", "normal")` (as `inputs`).
- Calls `path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/")` (as `relOwner`).
- Sets `kept` to `inputs ? await entry(req.root, "action", `solidity-replay:${relOwner}:${req.spec.na…`.
- Sets `okSummary` to ``Foundry replay agrees with Quint on ${req.traces.length} traces``.
- Returns `{ ok: true, summary: `${okSummary} (cached)`, cacheable: true }` if `kept` and `recall<boolean>(req.memory, kept)`.
- Sets `runChunk` to `async (payload: string): Promise<StageOutcome | undefined> => { const r = await exe…`.
- Awaits `runChunk(payloads[0]!)` (as `firstFail`).
- Returns `firstFail` if `firstFail`.
- **If** `payloads.length` exceeds `1`:
  - Runs `payloads.slice(1).map((payload) => runChunk(payload))` concurrently (as `restFails`).
  - Finds the matching item in `restFails` ((f): f is StageOutcome => Boolean(f)) (as `failed`).
  - Returns `failed` if `failed`.
- If `kept`, calls `store(req.memory, kept, true)`.
- Returns `{ ok: true, summary: okSummary, cacheable: true }`.

*Source: [solidity.ts:811–917](../../../../../packages/vibestack/src/targets/solidity.ts#L811-L917)*

### `verifyForgeDeployScript(ownerDir, forgeExe, signal?)`

*Takes `ownerDir` (`string`), `forgeExe` (`string`), and optional `signal` (`AbortSignal`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `path.join(ownerDir, "script", "Deploy.s.sol")` (as `scriptPath`).
- Returns `undefined` if `!fs.existsSync(scriptPath)`.
- Awaits `exec(forgeExe, ["script", "script/Deploy.s.sol", "--offline"], ownerDir, process.env, u…` (as `r`).
- Returns `undefined` if `r.status` is `0` and `r.stopped` is missing or false.
- Calls ``${r.stdout}\n${r.stderr}`.trim()` (as `output`).
- Returns `{ ok: false, summary: "Foundry deploy script dry-run failed (script/Deploy.s.sol)", detai…`.

*Source: [solidity.ts:919–935](../../../../../packages/vibestack/src/targets/solidity.ts#L919-L935)*

### `forgeTestArgsForMode(mode)`

*Takes `mode` (`TestProfile`); returns `string[]`.*

Returns `["test", "--json", "--fuzz-runs", mode === "nightly" ? "2048" : "256"]`.

*Source: [solidity.ts:937–939](../../../../../packages/vibestack/src/targets/solidity.ts#L937-L939)*

### `testSolidityOwner(req)`

*Takes `req` (`TestRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Awaits `prepareFoundryStage(req.ownerDir, "tests", req.mode)` (as `prep`).
- Returns `prep` if `prep` is missing or false or `"ok" in prep`.
- Sets `{ forgeExe, fp, inputs }` to `prep`.
- Sets `kept` to `!req.fresh && inputs ? await entry(req.root, "tests", req.dirPrefix, { format: "sol…`.
- Returns `{ ok: true, summary: "Foundry tests pass (cached)", detail: "", cacheable: true }` if `kept` and `recall<boolean>(req.memory, kept)`.
- Awaits `exec(forgeExe, forgeTestArgsForMode(req.mode), req.ownerDir, process.env, undefined, re…` (as `r`).
- Sets `ok` to `r.status === 0 && !r.stopped`.
- Calls `parseForgeTestJson(r.stdout)` (as `parsed`).
- **If** `ok` is missing or false:
  - Sets `detail` to `parsed.failures.join("\n")` when `parsed.failures.length`, otherwise ``${r.stdout}\n${r.stderr}`.tr…`.
  - Returns `{ ok: false, summary: `Foundry tests failed (${parsed.failed || 1} failed)`, detail, cach…`.
- Awaits `verifyForgeDeployScript(req.ownerDir, forgeExe, req.memory.actionSignal)` (as `deployFailure`).
- Returns `deployFailure` if `deployFailure`.
- If `kept`, calls `store(req.memory, kept, true)`.
- Returns `{ ok: true, summary: `Foundry tests pass (${parsed.passed} passed${parsed.skipped ? `, ${…`.

*Source: [solidity.ts:941–975](../../../../../packages/vibestack/src/targets/solidity.ts#L941-L975)*

### `parseSlitherJson(stdout)`

*Takes `stdout` (`string`); returns `SolidityAuditResult`.*

- Calls `stdout.trim()` (as `trimmed`).
- Calls `trimmed.indexOf("{")` (as `start`).
- Returns `{ ok: false, tool: "slither", findings: [{ severity: "Error", check: "parse-error", descr…` if `start` is below `0`.
- **Tries the following:**
  - Calls `JSON.parse(trimmed.slice(start))` (as `parsed`).
  - Returns `{ ok: false, tool: "slither", findings: [{ severity: "Error", check: "parse-error", descr…` if `parsed` is missing or false or `parsed` is not an object or `parsed.results` is missing or false or `parsed.results` is not an object.
  - Sets `detectors` to `parsed.results.detectors` when `Array.isArray(parsed.results.detectors)`, otherwise `[]`.
  - Calls `detectors .filter((d) => d.impact === "High" || d.impact === "Medium") .map((d) => ({ s…` (as `findings`).
  - Returns `{ ok: findings.length === 0, tool: "slither", findings }`.
  **If `error (error)` occurs:**
    - Returns `{ ok: false, tool: "slither", findings: [{ severity: "Error", check: "parse-error", descr…`.

*Source: [solidity.ts:977–1018](../../../../../packages/vibestack/src/targets/solidity.ts#L977-L1018)*

### `parseAderynJson(jsonText)`

*Takes `jsonText` (`string`); returns `SolidityAuditResult`.*

- **Tries the following:**
  - Calls `JSON.parse(jsonText)` (as `parsed`).
  - Returns `{ ok: false, tool: "aderyn", findings: [{ severity: "Error", check: "parse-error", descri…` if `parsed` is missing or false or `parsed` is not an object or `Array.isArray(parsed)` or `!Array.isArray(parsed.high_issues?.issues)`.
  - Sets `rawIssues` to `parsed.high_issues.issues`.
  - Calls `rawIssues.map((issue) => ({ severity: "High", check: String(issue.detector_name ?? issu…` (as `findings`).
  - Returns `{ ok: findings.length === 0, tool: "aderyn", findings }`.
  **If `error (error)` occurs:**
    - Returns `{ ok: false, tool: "aderyn", findings: [{ severity: "Error", check: "parse-error", descri…`.

*Source: [solidity.ts:1020–1050](../../../../../packages/vibestack/src/targets/solidity.ts#L1020-L1050)*

### `runSolidityStaticAudit(req, tool)`

*Takes `req` (`VerifyRequest`) and `tool` (`"slither" | "aderyn"`); asynchronously returns `Promise<StageOutcome>`.*

- Calls `findBinary(tool, foundryExtraDirs())` (as `exe`).
- **If** `exe` is missing or false:
  - Calls `Boolean(process.env.CI)` (as `strict`).
  - Sets `installCmd` to `"cargo install aderyn"` when `tool` is "aderyn", otherwise `"pip install slither-analyzer"`.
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
  - Sets `okSummary` to `"Slither static audit passed (0 high/medium findings)"`.
  - If `kept`, calls `store(req.memory, kept, okSummary)`.
  - Returns `{ ok: true, summary: okSummary, detail: "", cacheable: true }`.
- Calls `cacheDirectory(req.root)` (as `cacheDir`).
- Calls `fs.mkdirSync(cacheDir, { recursive: true })`.
- Calls `path.join(cacheDir, `aderyn-${digest(req.ownerDir).slice(0, 8)}.json`)` (as `reportPath`).
- Awaits `exec( exe, [".", "--src", "src", "--path-excludes", "gen/", "--skip-build", "--skip-clo…` (as `r`).
- **If** `r.stopped` or `r.status` is not `0` and `!fs.existsSync(reportPath)`:
  - Calls ``${r.stdout}\n${r.stderr}`.trim()` (as `out`).
  - Returns `{ ok: false, summary: "Aderyn static audit failed", detail: r.stopped ? `${r.stopped}\n${…`.
- Sets `reportText` to `fs.readFileSync(reportPath, "utf8")` when `fs.existsSync(reportPath)`, otherwise `"{}"`.
- Calls `parseAderynJson(reportText)` (as `parsed`).
- Returns `{ ok: false, summary: `Aderyn found ${parsed.findings.length} high severity finding(s)`, …` if `parsed.ok` is missing or false.
- Sets `okSummary` to `"Aderyn static audit passed (0 high findings)"`.
- If `kept`, calls `store(req.memory, kept, okSummary)`.
- Returns `{ ok: true, summary: okSummary, detail: "", cacheable: true }`.

*Source: [solidity.ts:1052–1144](../../../../../packages/vibestack/src/targets/solidity.ts#L1052-L1144)*

### `lookupSolidityVerifyCache(req, keyName, format, isNightly, extra)`

*Takes `req` (`VerifyRequest`), `keyName` (`string`), `format` (`string`), `isNightly` (`boolean`), and `extra` (`Record<string, string>`); asynchronously returns `Promise<{ kept: Awaited<ReturnType<typeof entry>> | undefined; cached?: StageOutcome; }>`.*

- Awaits `fingerprintSolidity(req.ownerDir)` (as `fp`).
- Calls `solidityInputFingerprint(req.ownerDir, "tests", isNightly ? "nightly" : "normal")` (as `inputs`).
- Sets `kept` to `inputs ? await entry(req.root, "action", `${keyName}:${req.dirPrefix}`, { format, f…`.
- Sets `cachedSummary` to `recall<string>(req.memory, kept)` when `kept`, otherwise `undefined`.
- Returns `cachedSummary ? { kept, cached: { ok: true, summary: `${cachedSummary} (cached)`, detail:…`.

*Source: [solidity.ts:1146–1167](../../../../../packages/vibestack/src/targets/solidity.ts#L1146-L1167)*

### `runSolidityAuditSelection(req, selector)`

*Takes `req` (`VerifyRequest`) and `selector` (`string`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- If `selector` is "slither" or `selector` is "aderyn", returns the result of `runSolidityStaticAudit(req, selector)`.
- Calls `Boolean(findBinary("aderyn", foundryExtraDirs()))` (as `hasAderyn`).
- Calls `Boolean(findBinary("slither", foundryExtraDirs()))` (as `hasSlither`).
- Returns `selector === "audit" ? runSolidityStaticAudit(req, "aderyn") : undefined` if `hasAderyn` is missing or false and `hasSlither` is missing or false.
- Sets `tools` to `[]`.
- If `hasAderyn`, appends `"aderyn"` to `tools`.
- If `hasSlither`, appends `"slither"` to `tools`.
- Runs `tools.map((tool) => runSolidityStaticAudit(req, tool))` concurrently (as `outcomes`).
- Finds the matching item in `outcomes` ((res) => !res.ok) (as `failed`).
- Returns `failed` if `failed`.
- Returns `{ ok: true, summary: outcomes.map((res) => res.summary).join("; "), detail: "", cacheable…`.

*Source: [solidity.ts:1169–1190](../../../../../packages/vibestack/src/targets/solidity.ts#L1169-L1190)*

### `runSymbolicSolidityVerify(req, verifyMode, isNightly)`

*Takes `req` (`VerifyRequest`), `verifyMode` (`"halmos" | "kontrol"`), and `isNightly` (`boolean`); asynchronously returns `Promise<StageOutcome>`.*

- **If** `verifyMode` is "kontrol":
  - Calls `findBinary("kontrol", foundryExtraDirs())` (as `kontrolExe`).
  - **If** `kontrolExe` is missing or false:
    - Calls `Boolean(process.env.CI)` (as `strict`).
    - Returns `{ ok: !strict, summary: strict ? 'kontrol is not installed (required when verify is "kont…`.
  - Awaits `lookupSolidityVerifyCache( req, "solidity-verify-kontrol", "solidity-verify-kontrol-v1"…` (as `{ kept, cached }`).
  - Returns `cached` if `cached`.
  - Sets `args` to `["prove", "--max-depth", "1000"]` when `isNightly`, otherwise `["prove"]`.
  - Awaits `exec(kontrolExe, args, req.ownerDir, process.env, undefined, req.memory.actionSignal)` (as `r`).
  - Calls ``${r.stdout}\n${r.stderr}`.trim()` (as `output`).
  - Sets `ok` to `r.status === 0 && !r.stopped`.
  - Sets `okSummary` to ``Kontrol proofs verified${isNightly ? " (nightly)" : ""}``.
  - If `ok` and `kept`, calls `store(req.memory, kept, okSummary)`.
  - Returns `{ ok, summary: ok ? okSummary : "Kontrol verification failed", detail: ok ? "" : (r.stopp…`.
- Calls `findBinary("halmos", foundryExtraDirs())` (as `halmosExe`).
- **If** `halmosExe` is missing or false:
  - Calls `Boolean(process.env.CI)` (as `strict`).
  - Returns `{ ok: !strict, summary: strict ? 'halmos is not installed (required when verify is "halmo…`.
- Returns `{ ok: true, summary: "Halmos found no check_* harnesses", detail: "", cacheable: true, }` if `!hasHalmosTests(req.ownerDir)`.
- Sets `loopBound` to `"4"` when `isNightly`, otherwise `"2"`.
- Awaits `lookupSolidityVerifyCache( req, "solidity-verify", "solidity-verify-halmos-v1", isNight…` (as `{ kept, cached }`).
- Returns `cached` if `cached`.
- Awaits `exec( halmosExe, ["--root", req.ownerDir, "--solver-timeout-assertion", "30000", "--loo…` (as `r`).
- Calls ``${r.stdout}\n${r.stderr}`.trim()` (as `output`).
- Calls `parseHalmosOutput(output)` (as `parsed`).
- Sets `ok` to `r.status === 0 && !r.stopped && parsed.ok`.
- **If** `ok` is missing or false:
  - Sets `ruleOrigins` to `new Map<string, string>()`.
  - **For each `model` in `req.models.values()`:**
    - **For each `rule` in `[...model.always, ...model.steps.map((s) => s.name)]`:**
      - Calls `model.ir.origin(rule)` (as `orig`).
      - If `orig`, updates `Stores `rule.toLowerCase()` → ``${model.source}, "${orig.rule}"`` in `ruleOrigins``.
  - Calls `parsed.counterexamples.map((cx) => { const ruleName = cx.test.replace(/^check_/, "").to…` (as `cited`).
  - Returns `{ ok: false, summary: `Halmos found ${parsed.failed || 1} counterexample(s)`, detail: cit…`.
- Sets `okSummary` to ``Halmos verified ${parsed.passed} check(s) (loop bound ${loopBound})``.
- If `kept`, calls `store(req.memory, kept, okSummary)`.
- Returns `{ ok: true, summary: okSummary, detail: "", cacheable: true, }`.

*Source: [solidity.ts:1192–1305](../../../../../packages/vibestack/src/targets/solidity.ts#L1192-L1305)*

### `verifySolidityOwner(req)`

*Takes `req` (`VerifyRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Sets `verifyMode` to `req.owner.stages.verify`.
- Sets `auditMode` to `req.owner.stages.audit`.
- **If** `verifyMode` is "slither" or `verifyMode` is "aderyn" or `verifyMode` is "audit":
  - Returns `undefined` if `auditMode` is "skip".
  - Returns the result of `runSolidityAuditSelection(req, verifyMode)`.
- **If** `verifyMode` is not "halmos" and `verifyMode` is not "kontrol":
  - If `auditMode` is not "skip" and `auditMode` is present and `fs.existsSync(path.join(req.ownerDir, "src"))`, returns the result of `runSolidityAuditSelection(req, auditMode)`.
  - Returns `undefined`.
- Sets `isNightly` to `(req as VerifyRequest & { readonly mode?: TestProfile }).mode === "nightly" || proc…`.
- Sets `wantsAudit` to `auditMode !== "skip" && auditMode !== undefined && fs.existsSync(path.join(req.owne…`.
- Runs `runSymbolicSolidityVerify(req, verifyMode, isNightly)` and `wantsAudit ? runSolidityAuditSelection(req, auditMode) : Pr…` concurrently (as `[symbolicRes, auditRes]`).
- Returns `symbolicRes` if `symbolicRes.ok` is missing or false.
- Returns `auditRes` if `auditRes` and `auditRes.ok` is missing or false.
- Returns `{ ok: true, summary: `${symbolicRes.summary}; ${auditRes.summary}`, detail: "", cacheable…` if `auditRes`.
- Returns `symbolicRes`.

*Source: [solidity.ts:1307–1343](../../../../../packages/vibestack/src/targets/solidity.ts#L1307-L1343)*

### `solidityTarget`

*Returns `TargetBackend`.*

Sets `solidityTarget` to `{ id: "solidity", label: "Solidity (Foundry)", mode: "contract-conformance", extens…`.

*Source: [solidity.ts:1345–1364](../../../../../packages/vibestack/src/targets/solidity.ts#L1345-L1364)*
