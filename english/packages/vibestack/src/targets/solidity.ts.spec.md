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

Returns whether the name ends with ".sol" or the name is "foundry.toml" or the name is "remappings.txt" or the name is `…`.

*Source: [solidity.ts:95–96](../../../../../packages/vibestack/src/targets/solidity.ts#L95-L96)*

### `collectSolidityFiles(dir)`

*Takes `dir` (`string`); returns `string[]`.*

Delegates to `collectOwnerFiles(dir, SKIP_DIRS, isSolidityFile)`.

*Source: [solidity.ts:98–100](../../../../../packages/vibestack/src/targets/solidity.ts#L98-L100)*

### `solidityFastStamps(root, ownerDir, clock?)`

*Takes `root` (`string`), `ownerDir` (`string`), and optional `clock` (`{ maxCtimeMs: number }`); returns `readonly [string, string][]`.*

Delegates to `collectTargetFastStamps("solidity", ownerDir, root, clock)`.

*Source: [solidity.ts:102–104](../../../../../packages/vibestack/src/targets/solidity.ts#L102-L104)*

### `solidityInputFingerprint(ownerDir, kind, mode)`

*Takes `ownerDir` (`string`), `kind` (`"types" | "tests" | "driver"`), and `mode` (`TestProfile`); returns `string | undefined`.*

Delegates to `computeOwnerFingerprint(ownerDir, collectSolidityFiles(ownerDir), "solidity-v1", kind, …`.

*Source: [solidity.ts:106–108](../../../../../packages/vibestack/src/targets/solidity.ts#L106-L108)*

### `toolVersion(name, args, cwd)`

*Takes `name` (`string`), `args` (`string[]`), and `cwd` (`string`); returns `Promise<string | undefined>`.*

Delegates to `probeToolVersion(findBinary(name, foundryExtraDirs()), args, cwd)`.

*Source: [solidity.ts:110–112](../../../../../packages/vibestack/src/targets/solidity.ts#L110-L112)*

### `fingerprintSolidity(ownerDir)`

*Takes `ownerDir` (`string`); asynchronously returns `Promise<TargetFingerprint>`.*

- Sets the working directory to the owner directory when `fs.existsSync(ownerDir)`, otherwise `process.cwd()`.
- Runs `toolVersion("forge", ["--version"], cwd)` and `toolVersion("halmos", ["--version"], cwd)` and `toolVersion("kontrol", ["--version"], cwd)` and `toolVersion("slither", ["--version"], cwd)` and `toolVersion("aderyn", ["--version"], cwd)` concurrently.
- Sets the extra to an empty object.
- If the halmos ver exists, updates `extra.halmos = halmosVer`.
- If the kontrol ver exists, updates `extra.kontrol = kontrolVer`.
- If the slither ver exists, updates `extra.slither = slitherVer`.
- If the aderyn ver exists, updates `extra.aderyn = aderynVer`.
- Walks through each manifest in `["foundry.toml", "remappings.txt", ".gitmodules"]`:
  - Calls `path.join(ownerDir, manifest)`.
  - If `fs.existsSync(full)`, updates `extra[manifest] = fileDigestIfExists(full)`.
- Returns `{ id: "solidity", version: forgeVer ?? "unknown", extra, }`.

*Source: [solidity.ts:114–137](../../../../../packages/vibestack/src/targets/solidity.ts#L114-L137)*

### `findWagmiConfigs(root)`

*Takes `root` (`string`); returns `string[]`.*

- Sets the found to an empty list.
- Sets the names to `["wagmi.config.ts", "wagmi.config.js", "wagmi.config.mjs"]`.
- Sets the scan directory to `(dir: string, depth: number) => { if (!fs.existsSync(dir) || depth > 2) return; for…`.
- Calls `scanDir(root, 0)`.
- Returns the found.

*Source: [solidity.ts:139–156](../../../../../packages/vibestack/src/targets/solidity.ts#L139-L156)*

### `canonicalizeAbiParam(param)`

*Takes `param` (`Record<string, unknown>`); returns `string`.*

- Calls `String(param.type ?? "")`.
- When `Array.isArray(param.components)` and the parameter's components is non-empty:
  - Calls `param.components .filter((c): c is Record<string, unknown> => typeof c === "object" && …`.
  - Returns ``${base}(${inner})``.
- Returns the base.

*Source: [solidity.ts:158–168](../../../../../packages/vibestack/src/targets/solidity.ts#L158-L168)*

### `canonicalizeAbiEntries(abi)`

*Takes `abi`; returns `{ key: string; entry: Record<string, unknown>; }[]`.*

Returns an empty list if `!Array.isArray(abi)`, then delegates to `abi .filter((item): item is Record<string, unknown> => typeof item === "object" && item…`.

*Source: [solidity.ts:170–194](../../../../../packages/vibestack/src/targets/solidity.ts#L170-L194)*

### `canonicalizeAbi(abi)`

*Takes `abi`; returns `string`.*

Delegates to `JSON.stringify(canonicalizeAbiEntries(abi).map((e) => e.entry))`.

*Source: [solidity.ts:196–198](../../../../../packages/vibestack/src/targets/solidity.ts#L196-L198)*

### `tsExprToValue(ts, node)`

*Takes `ts` (`typeof TS`) and `node` (`TS.Expression`).*

- If `ts.isAsExpression(node)` or `ts.isSatisfiesExpression(node)` or `ts.isParenthesizedExpression(node)`, delegates to `tsExprToValue(ts, node.expression)`.
- Returns the node's text if `ts.isStringLiteral(node)` or `ts.isNoSubstitutionTemplateLiteral(node)`.
- If `ts.isNumericLiteral(node)`, parses the node's text as a number.
- Returns true if the node's kind is the ts's syntax kind true keyword.
- Returns false if the node's kind is the ts's syntax kind false keyword.
- Returns nothing (`null`) if the node's kind is the ts's syntax kind null keyword.
- If `ts.isArrayLiteralExpression(node)`, delegates to `node.elements.map((el) => (ts.isExpression(el) ? tsExprToValue(ts, el) : undefined))`.
- When `ts.isObjectLiteralExpression(node)`:
  - Sets the out to an empty object.
  - Walks through each property in the node's properties:
    - When `ts.isPropertyAssignment(prop)`:
      - Sets the key to nothing (`undefined`).
      - If `ts.isIdentifier(prop.name)` or `ts.isStringLiteral(prop.name)` or `ts.isNumericLiteral(prop.name)`, updates the key to its name text.
      - If the key is present, updates `out[key] = tsExprToValue(ts, prop.initializer)`.
  - Returns the out.
- Returns nothing (`undefined`).

*Source: [solidity.ts:200–225](../../../../../packages/vibestack/src/targets/solidity.ts#L200-L225)*

### `extractAbisFromTs(source)`

*Takes `source` (`string`); returns `unknown[][]`.*

- Calls `tsApi()`.
- Calls `ts.createSourceFile("wagmi.ts", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)`.
- Sets the found to an empty list.
- Sets the visit to `(node: TS.Node) => { if (ts.isVariableDeclaration(node) && node.initializer) { cons…`.
- Calls `visit(sf)`.
- Returns the found.

*Source: [solidity.ts:227–243](../../../../../packages/vibestack/src/targets/solidity.ts#L227-L243)*

### `hasUserSolidityContracts(ownerDir)`

*Takes `ownerDir` (`string`); returns `boolean`.*

Calls `path.join(ownerDir, "src")`, returns false if `!fs.existsSync(srcDir)`, and delegates to `collectSolidityFiles(srcDir).some((abs) => { if (!abs.endsWith(".sol")) return false; c…`.

*Source: [solidity.ts:245–253](../../../../../packages/vibestack/src/targets/solidity.ts#L245-L253)*

### `extractWagmiOutputs(configText)`

*Takes `configText` (`string`); returns `string[]`.*

- Sets the outputs to an empty list.
- For each `match` in `configText.matchAll(/\bout\s*:\s*["'`]([^"'`]+)["'`]/g)`:
  - Calls `match[1]?.trim()`.
  - If the value exists, appends the value to the outputs.
- Returns `outputs.length ? [...new Set(outputs)] : ["src/gen/wagmi.ts"]`.

*Source: [solidity.ts:255–262](../../../../../packages/vibestack/src/targets/solidity.ts#L255-L262)*

### `checkWagmiAbiSync(root, ownerDir)`

*Takes `root` (`string`) and `ownerDir` (`string`); returns `WagmiSyncResult`.*

- Calls `findWagmiConfigs(root)`.
- Returns `{ checked: false, ok: true }` if the configs' length is missing.
- Calls `path.join(ownerDir, "out")`.
- If `!fs.existsSync(outDir)`, returns `{ checked: true, ok: false, message: `Foundry ABI artifacts are missing in ${path.relativ…` when `hasUserSolidityContracts(ownerDir)`, otherwise returns `{ checked: false, ok: true }`.
- Sets the abi files to an empty list.
- Sets the walk out to `(dir: string) => { for (const item of fs.readdirSync(dir, { withFileTypes: true }))…`.
- Calls `walkOut(outDir)`.
- If the abi files' length is missing, returns `{ checked: true, ok: false, message: `no *.abi.json artifacts found in ${path.relative(ro…` when `hasUserSolidityContracts(ownerDir)`, otherwise returns `{ checked: false, ok: true }`.
- Walks through each config file in the configs:
  - Calls `path.dirname(configFile)`.
  - Calls `fs.readFileSync(configFile, "utf8")`.
  - Walks through each out direction in `extractWagmiOutputs(configText)`:
    - Calls `path.resolve(configDir, outRel)`.
    - Returns `{ checked: true, ok: false, message: `wagmi ABI output ${path.relative(root, wagmiOut)} i…` if `!fs.existsSync(wagmiOut)`.
    - Calls `fs.readFileSync(wagmiOut, "utf8")`.
    - Calls `extractAbisFromTs(generatedText)`.
    - Sets the canonical generated abis to `new Set(extractedAbis.map((arr) => canonicalizeAbi(arr)))`.
    - Sets the all generated keys to `new Set(extractedAbis.flatMap((arr) => canonicalizeAbiEntries(arr).map((e) => e.key…`.
    - Walks through each artifact in the abi files:
      - Calls `canonicalizeAbi(artifact.abi)`.
      - When the expected canon exists or the expected canon is "[]":
        - When `!(canonicalGeneratedAbis.has(expectedCanon))`:
          - Calls `canonicalizeAbiEntries(artifact.abi)`.
          - Finds the entry in the expected entries where the all generated keys does not contain its key.
          - Returns `{ checked: true, ok: false, message: missingEntry ? `wagmi ABI output ${path.relative(roo…`.
- Returns `{ checked: true, ok: true }`.

*Source: [solidity.ts:264–345](../../../../../packages/vibestack/src/targets/solidity.ts#L264-L345)*

### `parseForgeTestJson(stdout)`

*Takes `stdout` (`string`); returns `ForgeTestSummary`.*

- Calls `stdout.trim().split("\n").reverse()`.
- Walks through each line in the lines:
  - Calls `line.trim()`.
  - When the trimmed starts with "{":
    - Tries the following:
      - Calls `JSON.parse(trimmed)`.
      - Sets the passed to 0.
      - Sets the failed to 0.
      - Sets the skipped to 0.
      - Sets the failures to an empty list.
      - For each `[suite, body]` in `Object.entries(parsed)`:
        - Sets the results to `body?.test_results`.
        - When the results exists or the results is not an object:
          - For each `[testName, res]` in `Object.entries(results)`:
            - Calls `String(res?.status ?? "").toLowerCase()`.
            - When the status is "success":
              - Increments the passed.
            - Otherwise:
              - When the status is "skipped":
                - Increments the skipped.
              - Otherwise:
                - Increments the failed.
                - Appends ``${suite}::${testName}${res?.reason ? ` (${res.reason})` : …` to the failures.
      - Returns `passed`, `failed`, `skipped`, and `failures`.
      On failure:
        - Skips to the next iteration.
- Returns `{ passed: 0, failed: 0, skipped: 0, failures: [] }`.

*Source: [solidity.ts:347–379](../../../../../packages/vibestack/src/targets/solidity.ts#L347-L379)*

### `parseHalmosOutput(output)`

*Takes `output` (`string`); returns `HalmosResult`.*

- Sets the passed to 0.
- Sets the failed to 0.
- Sets the counterexamples to an empty list.
- Calls `output.split("\n")`.
- For let i = 0; i < lines.length; i++:
  - Sets the line to the entry for the i in lines.
  - When `/\[PASS\]/.test(line)`:
    - Increments the passed.
  - Otherwise:
    - When `/\[FAIL\]/.test(line)`:
      - Increments the failed.
      - Calls `line.match(/\[FAIL\]\s+([^\s(]+)/)`.
      - Sets the test to testMatch?.[1] ?? "check.
      - Sets the detail lines to `[line.trim()]`.
      - While `i + 1` is below the lines' length and `/^\s+(?:Counterexample|p_|├|└|│)/.t…`:
        - Increments the i.
        - Appends `lines[i].trim()` to the detail lines.
      - Appends `{ test, detail: detailLines.join("\n") }` to the counterexamples.
- Returns whether `{ ok: failed` is `0, passed, failed, counterexamples }`.

*Source: [solidity.ts:381–403](../../../../../packages/vibestack/src/targets/solidity.ts#L381-L403)*

### `hasHalmosTests(ownerDir)`

*Takes `ownerDir` (`string`); returns `boolean`.*

Calls `path.join(ownerDir, "test")`, returns false if `!fs.existsSync(testDir)`, calls `collectSolidityFiles(testDir)`, and delegates to `files.some((file) => { if (file.endsWith(".halmos.t.sol")) return true; try { return /\…`.

*Source: [solidity.ts:405–417](../../../../../packages/vibestack/src/targets/solidity.ts#L405-L417)*

### `prepareFoundryStage(ownerDir, kind, mode)`

*Takes `ownerDir` (`string`), `kind` (`"types" | "tests"`), and `mode` (`TestProfile`); asynchronously returns `Promise<StageOutcome | { forgeExe: string; fp: TargetFingerprint; inputs: string | undefined; } | undefined>`.*

Returns nothing (`undefined`) if `!fs.existsSync(path.join(ownerDir, "foundry.toml"))`, calls `findBinary("forge", foundryExtraDirs())`, and returns `{ ok: false, summary: "forge is not installed", detail: "Install Foundry (https://book.ge…` when the forge exe is missing, otherwise returns `{ forgeExe, fp: await fingerprintSolidity(ownerDir), inputs: solidityInputFingerprint(own…`.

*Source: [solidity.ts:419–439](../../../../../packages/vibestack/src/targets/solidity.ts#L419-L439)*

### `collectUserSolidityFiles(ownerDir)`

*Takes `ownerDir` (`string`); returns `string[]`.*

Delegates to `collectSolidityFiles(ownerDir) .filter((abs) => abs.endsWith(".sol")) .map((abs) => pat…`.

*Source: [solidity.ts:441–446](../../../../../packages/vibestack/src/targets/solidity.ts#L441-L446)*

### `typecheckSolidityOwner(req)`

*Takes `req` (`TypecheckRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Awaits `prepareFoundryStage(req.ownerDir, "types", "normal")`.
- Returns the prep if the prep is missing or `"ok" in prep`.
- Sets `{ forgeExe, fp, inputs }` to the prep.
- Calls `isFormatSkipped(req.owner.stages)`.
- Sets the kept to `inputs ? await entry(req.root, "types", req.dirPrefix, { format: "solidity-types-v3…`.
- When the kept exists and `recall<boolean>(req.memory, kept)`:
  - Calls `checkWagmiAbiSync(req.root, req.ownerDir)`.
  - Returns `{ ok: false, summary: "wagmi ABI output is out of sync with Foundry artifacts", detail: w…` when the wagmi's ok is missing, otherwise returns `{ ok: true, summary: "Solidity contracts pass policy lint and forge build", detail: "", c…`.
- Sets the user sol files to `collectUserSolidityFiles(req.ownerDir)` when the skip format is missing, otherwise an empty list.
- Runs `policyLintStageFailure(req.ownerDir, "solidity")` and `userSolFiles.length ? exec(forgeExe, ["fmt", "--check", ...…` and `exec( forgeExe, ["build", "--deny-warnings", "--sizes", "--…` concurrently.
- Returns the policy failure if the policy failure exists.
- When the fmt response exists and the fmt response's status is not 0 or `fmtRes.stopped`:
  - Calls ``${fmtRes.stdout}\n${fmtRes.stderr}`.trim()`.
  - Returns `{ ok: false, summary: "Solidity contracts failed forge fmt --check", detail: fmtRes.stopp…`.
- Calls ``${built.stdout}\n${built.stderr}`.trim()`.
- Returns `{ ok: false, summary: "Solidity contracts failed forge build", detail: built.stopped ? `$…` if the built's status is not 0 or `built.stopped`.
- Calls `checkWagmiAbiSync(req.root, req.ownerDir)`.
- Returns `{ ok: false, summary: "wagmi ABI output is out of sync with Foundry artifacts", detail: w…` if the wagmi's ok is missing.
- If the kept exists, calls `store(req.memory, kept, true)`.
- Returns `{ ok: true, summary: "Solidity contracts pass policy lint and forge build", detail: "", c…`.

*Source: [solidity.ts:448–534](../../../../../packages/vibestack/src/targets/solidity.ts#L448-L534)*

### `resolveSolBoundKey(ir, t)`

*Takes `ir` (`ModuleIR`) and `t` (`Json`); returns `string | undefined`.*

- Returns nothing (`undefined`) if the t is missing or the t is not an object.
- When the t is a const:
  - Finds the entry in the ir's typedefs whose name matches `t.name || d.base === t.name`.
  - Calls `(def?.base ?? String(t.name)).split("::").pop()`.
  - Returns the label if the label exists and `SOL_INT_BOUNDS[label]`.
  - If the def exists, delegates to `resolveSolBoundKey(ir, def.type)`.
- Calls `ir.types.numericKind(t)`.
- Returns whether the nk exists and `SOL_INT_BOUNDS[nk] ? nk : undefined`.

*Source: [solidity.ts:551–561](../../../../../packages/vibestack/src/targets/solidity.ts#L551-L561)*

### `resolveSolSpecial(ir, t)`

*Takes `ir` (`ModuleIR`) and `t` (`Json`); returns `"Address" | "Bytes" | "Bytes32" | undefined`.*

Returns nothing (`undefined`) if the t is missing or the t is not an object or the t is not a const, finds the entry in the ir's typedefs whose name matches `t.name || d.base === t.name`, calls `(def?.base ?? String(t.name)).split("::").pop()`, and returns the label when the label is "Address" or the label is "Bytes32" or the label is "Bytes", otherwise returns `def ? resolveSolSpecial(ir, def.type) : undefined`.

*Source: [solidity.ts:563–569](../../../../../packages/vibestack/src/targets/solidity.ts#L563-L569)*

### `toDeterministicAddress(raw)`

*Takes `raw`; returns `string`.*

Calls `String(raw ?? "")`, returns the s if `/^0x[0-9a-fA-F]{40}$/.test(s)`, calls `createHash("sha256").update(s).digest("hex").slice(0, 40)`, and returns ``0x${hex}``.

*Source: [solidity.ts:571–576](../../../../../packages/vibestack/src/targets/solidity.ts#L571-L576)*

### `toDeterministicBytes32(raw)`

*Takes `raw`; returns `string`.*

Sets the s to whether the raw is an object and the raw is set and `"digest" in raw ? String((raw as { diges…`, returns the s if `/^0x[0-9a-fA-F]{64}$/.test(s)`, calls `createHash("sha256").update(s).digest("hex")`, and returns ``0x${hex}``.

*Source: [solidity.ts:578–585](../../../../../packages/vibestack/src/targets/solidity.ts#L578-L585)*

### `toHexBytes(raw)`

*Takes `raw`; returns `string`.*

- When `Array.isArray(raw)`:
  - Calls `Buffer.from(raw.map((n) => Number(n) & 0xff))`.
  - Returns ``0x${buf.toString("hex")}``.
- Calls `String(raw ?? "")`.
- Returns the s when `/^0x[0-9a-fA-F]*$/.test(s)` and `s.length % 2` is 0, otherwise returns ``0x${Buffer.from(s, "utf8").toString("hex")}``.

*Source: [solidity.ts:587–595](../../../../../packages/vibestack/src/targets/solidity.ts#L587-L595)*

### `parseExactBigInt(raw, where)`

*Takes `raw` and `where` (`string`); returns `bigint`.*

- Returns the raw if the raw is a bigint.
- When the raw is a number:
  - Throws an error (`${where}: non-integer numeric value ${raw}`) if `!Number.isInteger(raw)`.
  - Delegates to `BigInt(raw)`.
- If the raw is a string and `/^-?\d+$/.test(raw.trim())`, delegates to `BigInt(raw.trim())`.
- Throws an error (`${where}: invalid integer value ${JSON.stringify(raw)}`).

*Source: [solidity.ts:597–607](../../../../../packages/vibestack/src/targets/solidity.ts#L597-L607)*

### `toJsonIntValue(val)`

*Takes `val` (`bigint`); returns `string | number`.*

Returns whether the value is at least `BigInt(Number.MIN_SAFE_INTEGER)` and the value is at most `BigInt(Number.MAX_SAFE_INTEGER) ? Number…`.

*Source: [solidity.ts:609–613](../../../../../packages/vibestack/src/targets/solidity.ts#L609-L613)*

### `extractMapEntries(raw)`

*Takes `raw`.*

Returns `[...raw.entries()]` if `raw instanceof Map`, if `Array.isArray(raw)`, delegates to `raw.map((item) => { if (Array.isArray(item) && item.length >= 2) return [item[0], item[…`, if the raw exists and the raw is an object, delegates to `Object.entries(raw as Record<string, unknown>)`, and returns an empty list.

*Source: [solidity.ts:615–630](../../../../../packages/vibestack/src/targets/solidity.ts#L615-L630)*

### `normalizeSolidityValue(ir, t0, raw, where)`

*Takes `ir` (`ModuleIR`), `t0` (`Json`), `raw`, and `where` (`string`).*

- Calls `resolveSolBoundKey(ir, t0)`.
- When the bound key exists:
  - Sets `[min, max]` to the entry for the bound key in SOL_INT_BOUNDS.
  - Calls `parseExactBigInt(raw, where)`.
  - Throws an error (`${where}: ${boundKey} value ${bi} out of bounds [${min}, ${max}]`) if the bi is below the minimum or the bi exceeds the maximum.
  - Delegates to `toJsonIntValue(bi)`.
- Calls `resolveSolSpecial(ir, t0)`.
- If the special is "Address", delegates to `toDeterministicAddress(raw)`.
- If the special is "Bytes32", delegates to `toDeterministicBytes32(raw)`.
- If the special is "Bytes", delegates to `toHexBytes(raw)`.
- Calls `ir.types.resolve(t0)`.
- If the resolved is a bool, delegates to `Boolean(raw)`.
- If the resolved is a str, delegates to `String(raw ?? "")`.
- When the resolved is a list or the resolved is a set:
  - Sets the array to the raw when `Array.isArray(raw)`, otherwise an empty list.
  - Delegates to `arr.map((item, idx) => normalizeSolidityValue(ir, resolved.elem, item, `${where}[${idx}…`.
- When the resolved is a fun:
  - Calls `extractMapEntries(raw)`.
  - Delegates to `entries.map(([k, v], idx) => ({ key: normalizeSolidityValue(ir, resolved.arg, k, `${whe…`.
- When the resolved is a sum:
  - Sets the decl to `ir.types.typedef(t0.name)` when the t0 is a const, otherwise `ir.types.named(t0, "sum")`.
  - Sets the sum to `ir.types.resolve(decl.type)` when the decl exists, otherwise the resolved.
  - Calls `ir.types.fields(sum)`.
  - Sets the tag string to the raw when the raw is a string, otherwise whether the raw exists and the raw is an object and `"tag" in raw ? St…`.
  - Finds the position in the variants whose field name matches the tag string.
  - Throws an error (`${where}: unknown enum variant ${JSON.stringify(tagStr)}`) if the ord is below 0.
  - Returns the ord if `!ir.types.tagged(sum)`.
  - Sets the variant to the entry for the ord in variants.
  - Sets the out to `{ tag: ord }`.
  - Calls `ir.types.payload(variant)`.
  - When the carried exists:
    - Sets the payload raw to whether the raw exists and the raw is an object and `"value" in raw ? (raw as { value: unknown }).valu…`.
    - Updates `out[toSolidityCamel(variant.fieldName)] = normalizeSolidityValue( ir, carried, payloadRaw, `${where}.…`.
  - Returns the out.
- When the resolved is a rec:
  - Sets the decl to `ir.types.typedef(t0.name)` when the t0 is a const, otherwise `ir.types.named(t0, "rec")`.
  - Sets the rec to `ir.types.resolve(decl.type)` when the decl exists, otherwise the resolved.
  - Sets the source to the raw when the raw exists and the raw is an object, otherwise an empty object.
  - Sets the out to an empty object.
  - Walks through each f in `ir.types.fields(rec)`:
    - Calls `ir.types.resolve(f.fieldType)`.
    - Calls `normalizeSolidityValue(ir, f.fieldType, src[f.fieldName], `${where}.${f.fieldName}`)`.
    - Updates `out[f.fieldName] = val`.
    - If the f resolved is a list or the f resolved is a set or the f resolved is a fun, updates `out[`${f.fieldName}__len`] = Array.isArray(val) ? val.length : 0`.
  - Returns the out.
- Returns the raw.

*Source: [solidity.ts:632–707](../../../../../packages/vibestack/src/targets/solidity.ts#L632-L707)*

### `normalizeSolidityReplayFixture(ir, traces)`

*Takes `ir` (`ModuleIR`) and `traces` (`readonly Step[][]`); returns `{ readonly stepCount: number; readonly steps: readonly NormalizedSolidityStep[]; readonly allEventsHaveArgs: boolean; }`.*

- Sets the transitions by name to `new Map(ir.roles.transitions.map((t) => [t.name, t]))`.
- Sets the steps to an empty list.
- Sets the all events have arguments to true.
- For let ti = 0; ti < traces.length; ti++:
  - Sets the trace to `traces[ti] ?? []`.
  - For let si = 0; si < trace.length; si++:
    - Sets the step to the entry for the si in trace.
    - Sets the ev to the step's event.
    - Calls `Boolean(ev?.type)`.
    - Sets the event type to ev?.type ?? ".
    - Sets the sender to the ev's by when `typeof ev?.by` is "string", otherwise "".
    - Sets the sender addr to `toDeterministicAddress(sender)` when the sender exists, otherwise the zero address (`ZERO_ADDRESS`).
    - Sets the arguments object to an empty object.
    - Sets the has arguments to false.
    - When the has event exists:
      - Looks up the event type in the transitions by name.
      - Sets the non sender to `transition?.params.filter((p) => p.name !== "by") ?? []`.
      - Sets the complete to `Boolean(transition) && nonSender.every((p) => Object.hasOwn(ev!, p.name))`.
      - When the complete exists:
        - Updates the has arguments to true.
        - Walks through each p in the non sender:
          - Calls `ir.types.resolve(p.type)`.
          - Calls `normalizeSolidityValue(ir, p.type, ev![p.name], `trace[${ti}][${si}].event.${p.name}`)`.
          - Updates `argsObj[p.name] = val`.
          - If the p resolved is a list or the p resolved is a set or the p resolved is a fun, updates `argsObj[`${p.name}__len`] = Array.isArray(val) ? val.length : 0`.
      - Otherwise:
        - Updates the all events have arguments to false.
    - Sets the state object to an empty object.
    - When `ir.roles.stateType` and the step's state is present:
      - Calls `ir.types.resolve(ir.roles.stateType)`.
      - Calls `normalizeSolidityValue(ir, ir.roles.stateType, step.state, `trace[${ti}][${si}].state`)`.
      - Updates the state object to whether the resolved is a rec and the normalized exists and `typeof normalized …`.
    - Appends `{ traceIndex: ti, stepIndex: si, hasEvent, eventType, sende…` to the steps.
- Returns `{ stepCount: steps.length, steps, allEventsHaveArgs }`.

*Source: [solidity.ts:711–759](../../../../../packages/vibestack/src/targets/solidity.ts#L711-L759)*

### `chunkSolidityReplaySteps(steps)`

*Takes `steps` (`readonly NormalizedSolidityStep[]`); returns `string[]`.*

- Returns an empty list if the steps' length is missing.
- Sets the by trace to whether `new Map<number, NormalizedSolidityStep[]>()`.
- Walks through each step in the steps:
  - Sets the list to `byTrace.get(step.traceIndex) ?? []`.
  - Appends the step to the list.
  - Saves its trace index in the by trace.
- Sets the payloads to an empty list.
- Sets the batch to an empty list.
- Walks through each trace steps in `byTrace.values()`:
  - Sets the candidate to `[...batch, ...traceSteps]`.
  - Calls `JSON.stringify({ stepCount: candidate.length, steps: candidate })`.
  - When the batch is non-empty and `Buffer.byteLength(encoded, "utf8")` exceeds the maximum replay environment bytes (`MAX_REPLAY_ENV_BYTES`):
    - Appends `JSON.stringify({ stepCount: batch.length, steps: batch })` to the payloads.
    - Updates the batch to `[...traceSteps]`.
  - Otherwise:
    - Updates the batch to the candidate.
- If the batch is non-empty, appends `JSON.stringify({ stepCount: batch.length, steps: batch })` to the payloads.
- Returns the payloads.

*Source: [solidity.ts:763–787](../../../../../packages/vibestack/src/targets/solidity.ts#L763-L787)*

### `findZeroArgReplayArtifact(ownerDir, pascalName)`

*Takes `ownerDir` (`string`) and `pascalName` (`string`); returns `string | undefined`.*

- Calls `path.join(ownerDir, "out", `${pascalName}.sol`, `${pascalName}.json`)`.
- Returns nothing (`undefined`) if `!fs.existsSync(artifactPath)`.
- Tries the following:
  - Calls `JSON.parse(fs.readFileSync(artifactPath, "utf8"))`.
  - Sets the abi to the parsed's abi when `Array.isArray(parsed.abi)`, otherwise an empty list.
  - Calls `abi.some((item) => item.type === "function" && item.name === "stateSnapshot")`.
  - Finds the entry in the abi whose type matches "constructor".
  - Sets the has ctor arguments to whether `Array.isArray(ctor?.inputs)` and the ctor's inputs is non-empty.
  - Sets the bytecode object to parsed.bytecode?.object ?? ".
  - Returns ``${pascalName}.sol:${pascalName}`` if the has snapshot exists and the has ctor arguments is missing and the bytecode object's length exceeds 2.
  On failure:
    - Returns nothing (`undefined`).
- Returns nothing (`undefined`).

*Source: [solidity.ts:789–809](../../../../../packages/vibestack/src/targets/solidity.ts#L789-L809)*

### `replaySolidityOwner(req)`

*Takes `req` (`ReplayRequest`); asynchronously returns `Promise<StageOutcome>`.*

- Returns `{ ok: false, summary: `no foundry.toml found in ${req.ownerDir}`, cacheable: false }` if `!fs.existsSync(path.join(req.ownerDir, "foundry.toml"))`.
- Calls `findBinary("forge", foundryExtraDirs())`.
- Returns `{ ok: false, summary: "forge is not installed", detail: "Install Foundry (https://book.ge…` if the forge exe is missing.
- Calls `toSolidityPascal(req.spec.name)`.
- Sets the custom harness direction to ``test/${pascalName}ReplayHarness.t.sol``.
- Sets the direction replay path to the custom harness direction when `fs.existsSync(path.join(req.ownerDir, customHarnessRel))`, otherwise ``test…`.
- Calls `path.join(req.ownerDir, relReplayPath)`.
- Returns `{ ok: false, summary: `missing generated Solidity replay harness at ${relReplayPath}`, ca…` if `!fs.existsSync(absReplayPath)`.
- Sets the fixture to nothing (`undefined`).
- Tries to updates the fixture to `normalizeSolidityReplayFixture(req.model.ir, req.traces)`; if that fails, returns `{ ok: false, summary: `Solidity replay fixture normalization failed for ${req.spec.name}`…`.
- Returns `{ ok: true, summary: `Foundry replay agrees with Quint on 0 traces`, cacheable: true }` if the fixture's step count is 0.
- Sets the replay artifact to whether `fixture.allEventsHaveArgs` and `relReplayPath.startsWith("test/gen/") ? findZeroArgRep…`.
- Calls `chunkSolidityReplaySteps(fixture.steps)`.
- Calls `digest(payloads.join("\n"))`.
- Awaits `fingerprintSolidity(req.ownerDir)`.
- Calls `solidityInputFingerprint(req.ownerDir, "tests", "normal")`.
- Calls `path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/")`.
- Sets the kept to `inputs ? await entry(req.root, "action", `solidity-replay:${relOwner}:${req.spec.na…`.
- Sets the ok summary to ``Foundry replay agrees with Quint on ${req.traces.length} traces``.
- Returns `{ ok: true, summary: `${okSummary} (cached)`, cacheable: true }` if the kept exists and `recall<boolean>(req.memory, kept)`.
- Sets the run chunk to `async (payload: string): Promise<StageOutcome | undefined> => { const r = await exe…`.
- Awaits `runChunk(payloads[0]!)`.
- Returns the first fail if the first fail exists.
- When the payloads' length exceeds 1:
  - Runs `payloads.slice(1).map((payload) => runChunk(payload))` concurrently.
  - Finds the entry in the rest fails `(f): f is StageOutcome => Boolean(f)`.
  - Returns the failed if the failed exists.
- If the kept exists, calls `store(req.memory, kept, true)`.
- Returns `{ ok: true, summary: okSummary, cacheable: true }`.

*Source: [solidity.ts:811–917](../../../../../packages/vibestack/src/targets/solidity.ts#L811-L917)*

### `verifyForgeDeployScript(ownerDir, forgeExe, signal?)`

*Takes `ownerDir` (`string`), `forgeExe` (`string`), and optional `signal` (`AbortSignal`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `path.join(ownerDir, "script", "Deploy.s.sol")`.
- Returns nothing (`undefined`) if `!fs.existsSync(scriptPath)`.
- Awaits `exec(forgeExe, ["script", "script/Deploy.s.sol", "--offline"], ownerDir, process.env, u…`.
- Returns nothing (`undefined`) if the r's status is 0 and the r's stopped is missing.
- Calls ``${r.stdout}\n${r.stderr}`.trim()`.
- Returns `{ ok: false, summary: "Foundry deploy script dry-run failed (script/Deploy.s.sol)", detai…`.

*Source: [solidity.ts:919–935](../../../../../packages/vibestack/src/targets/solidity.ts#L919-L935)*

### `forgeTestArgsForMode(mode)`

*Takes `mode` (`TestProfile`); returns `string[]`.*

Returns whether `["test", "--json", "--fuzz-runs", mode` is `"nightly" ? "2048" : "256"]`.

*Source: [solidity.ts:937–939](../../../../../packages/vibestack/src/targets/solidity.ts#L937-L939)*

### `testSolidityOwner(req)`

*Takes `req` (`TestRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Awaits `prepareFoundryStage(req.ownerDir, "tests", req.mode)`.
- Returns the prep if the prep is missing or `"ok" in prep`.
- Sets `{ forgeExe, fp, inputs }` to the prep.
- Sets the kept to whether the request's fresh is missing and `inputs ? await entry(req.root, "tests", req.dirPrefix, { format: "sol…`.
- Returns `{ ok: true, summary: "Foundry tests pass (cached)", detail: "", cacheable: true }` if the kept exists and `recall<boolean>(req.memory, kept)`.
- Awaits `exec(forgeExe, forgeTestArgsForMode(req.mode), req.ownerDir, process.env, undefined, re…`.
- Sets the ok to whether the r's status is 0 and the r's stopped is missing.
- Calls `parseForgeTestJson(r.stdout)`.
- When the ok is missing:
  - Sets the detail to `parsed.failures.join("\n")` when `parsed.failures.length`, otherwise ``${r.stdout}\n${r.stderr}`.tr…`.
  - Returns whether `{ ok: false, summary: `Foundry tests failed (${parsed.failed || 1} failed)`, detail, cach…`.
- Awaits `verifyForgeDeployScript(req.ownerDir, forgeExe, req.memory.actionSignal)`.
- Returns the deploy failure if the deploy failure exists.
- If the kept exists, calls `store(req.memory, kept, true)`.
- Returns `{ ok: true, summary: `Foundry tests pass (${parsed.passed} passed${parsed.skipped ? `, ${…`.

*Source: [solidity.ts:941–975](../../../../../packages/vibestack/src/targets/solidity.ts#L941-L975)*

### `parseSlitherJson(stdout)`

*Takes `stdout` (`string`); returns `SolidityAuditResult`.*

- Calls `stdout.trim()`.
- Calls `trimmed.indexOf("{")`.
- Returns `{ ok: false, tool: "slither", findings: [{ severity: "Error", check: "parse-error", descr…` if the start is below 0.
- Tries the following:
  - Calls `JSON.parse(trimmed.slice(start))`.
  - Returns `{ ok: false, tool: "slither", findings: [{ severity: "Error", check: "parse-error", descr…` if the parsed is missing or the parsed is not an object or the parsed's results is missing or the parsed's results is not an object.
  - Sets the detectors to the parsed's results detectors when `Array.isArray(parsed.results.detectors)`, otherwise an empty list.
  - Calls `detectors .filter((d) => d.impact === "High" || d.impact === "Medium") .map((d) => ({ s…`.
  - Returns whether `{ ok: findings.length` is `0, tool: "slither", findings }`.
  If `error (error)` occurs:
    - Returns `{ ok: false, tool: "slither", findings: [{ severity: "Error", check: "parse-error", descr…`.

*Source: [solidity.ts:977–1018](../../../../../packages/vibestack/src/targets/solidity.ts#L977-L1018)*

### `parseAderynJson(jsonText)`

*Takes `jsonText` (`string`); returns `SolidityAuditResult`.*

- Tries the following:
  - Calls `JSON.parse(jsonText)`.
  - Returns `{ ok: false, tool: "aderyn", findings: [{ severity: "Error", check: "parse-error", descri…` if the parsed is missing or the parsed is not an object or `Array.isArray(parsed)` or `!Array.isArray(parsed.high_issues?.issues)`.
  - Sets the raw issues to the parsed's high issues issues.
  - Calls `rawIssues.map((issue) => ({ severity: "High", check: String(issue.detector_name ?? issu…`.
  - Returns whether `{ ok: findings.length` is `0, tool: "aderyn", findings }`.
  If `error (error)` occurs:
    - Returns `{ ok: false, tool: "aderyn", findings: [{ severity: "Error", check: "parse-error", descri…`.

*Source: [solidity.ts:1020–1050](../../../../../packages/vibestack/src/targets/solidity.ts#L1020-L1050)*

### `runSolidityStaticAudit(req, tool)`

*Takes `req` (`VerifyRequest`) and `tool` (`"slither" | "aderyn"`); asynchronously returns `Promise<StageOutcome>`.*

- Calls `findBinary(tool, foundryExtraDirs())`.
- When the exe is missing:
  - Calls `Boolean(process.env.CI)`.
  - Sets the install cmd to "cargo install aderyn" when the tool is "aderyn", otherwise "pip install slither-analyzer".
  - Returns `{ ok: !strict, summary: strict ? `${tool} is not installed (required when running Solidit…`.
- Awaits `lookupSolidityVerifyCache( req, `solidity-verify-${tool}`, `solidity-verify-${tool}-v1`…`.
- Returns the cached if the cached exists.
- When the tool is "slither":
  - Awaits `exec( exe, [".", "--foundry-ignore-compile", "--exclude-dependencies", "--filter-paths"…`.
  - Calls `parseSlitherJson(r.stdout)`.
  - Returns `{ ok: false, summary: `Slither found ${parsed.findings.length} high/medium severity findi…` if the parsed's ok is missing.
  - When `r.stopped` or the r's status is not 0 and `!r.stdout.includes('"results"')`:
    - Calls ``${r.stdout}\n${r.stderr}`.trim()`.
    - Returns `{ ok: false, summary: "Slither static audit failed", detail: r.stopped ? `${r.stopped}\n$…`.
  - Sets the ok summary to "Slither static audit passed (0 high/medium findings)".
  - If the kept exists, calls `store(req.memory, kept, okSummary)`.
  - Returns `{ ok: true, summary: okSummary, detail: "", cacheable: true }`.
- Calls `cacheDirectory(req.root)`.
- Calls `fs.mkdirSync(cacheDir, { recursive: true })`.
- Calls `path.join(cacheDir, `aderyn-${digest(req.ownerDir).slice(0, 8)}.json`)`.
- Awaits `exec( exe, [".", "--src", "src", "--path-excludes", "gen/", "--skip-build", "--skip-clo…`.
- When `r.stopped` or the r's status is not 0 and `!fs.existsSync(reportPath)`:
  - Calls ``${r.stdout}\n${r.stderr}`.trim()`.
  - Returns `{ ok: false, summary: "Aderyn static audit failed", detail: r.stopped ? `${r.stopped}\n${…`.
- Sets the report text to `fs.readFileSync(reportPath, "utf8")` when `fs.existsSync(reportPath)`, otherwise "{}".
- Calls `parseAderynJson(reportText)`.
- Returns `{ ok: false, summary: `Aderyn found ${parsed.findings.length} high severity finding(s)`, …` if the parsed's ok is missing.
- Sets the ok summary to "Aderyn static audit passed (0 high findings)".
- If the kept exists, calls `store(req.memory, kept, okSummary)`.
- Returns `{ ok: true, summary: okSummary, detail: "", cacheable: true }`.

*Source: [solidity.ts:1052–1144](../../../../../packages/vibestack/src/targets/solidity.ts#L1052-L1144)*

### `lookupSolidityVerifyCache(req, keyName, format, isNightly, extra)`

*Takes `req` (`VerifyRequest`), `keyName` (`string`), `format` (`string`), `isNightly` (`boolean`), and `extra` (`Record<string, string>`); asynchronously returns `Promise<{ kept: Awaited<ReturnType<typeof entry>> | undefined; cached?: StageOutcome; }>`.*

- Awaits `fingerprintSolidity(req.ownerDir)`.
- Calls `solidityInputFingerprint(req.ownerDir, "tests", isNightly ? "nightly" : "normal")`.
- Sets the kept to `inputs ? await entry(req.root, "action", `${keyName}:${req.dirPrefix}`, { format, f…`.
- Sets the cached summary to whether `recall<string>(req.memory, kept)` when the kept exists, otherwise nothing (`undefined`).
- Returns `cachedSummary ? { kept, cached: { ok: true, summary: `${cachedSummary} (cached)`, detail:…`.

*Source: [solidity.ts:1146–1167](../../../../../packages/vibestack/src/targets/solidity.ts#L1146-L1167)*

### `runSolidityAuditSelection(req, selector)`

*Takes `req` (`VerifyRequest`) and `selector` (`string`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- If the selector is "slither" or the selector is "aderyn", delegates to `runSolidityStaticAudit(req, selector)`.
- Calls `Boolean(findBinary("aderyn", foundryExtraDirs()))`.
- Calls `Boolean(findBinary("slither", foundryExtraDirs()))`.
- Returns whether the selector is `"audit" ? runSolidityStaticAudit(req, "aderyn") : undefined` if the has aderyn is missing and the has slither is missing.
- Sets the tools to an empty list.
- If the has aderyn exists, appends "aderyn" to the tools.
- If the has slither exists, appends "slither" to the tools.
- Runs `tools.map((tool) => runSolidityStaticAudit(req, tool))` concurrently.
- Finds the entry in the outcomes where its ok is missing.
- Returns the failed when the failed exists, otherwise returns `{ ok: true, summary: outcomes.map((res) => res.summary).join("; "), detail: "", cacheable…`.

*Source: [solidity.ts:1169–1190](../../../../../packages/vibestack/src/targets/solidity.ts#L1169-L1190)*

### `runSymbolicSolidityVerify(req, verifyMode, isNightly)`

*Takes `req` (`VerifyRequest`), `verifyMode` (`"halmos" | "kontrol"`), and `isNightly` (`boolean`); asynchronously returns `Promise<StageOutcome>`.*

- When the verify mode is "kontrol":
  - Calls `findBinary("kontrol", foundryExtraDirs())`.
  - When the kontrol exe is missing:
    - Calls `Boolean(process.env.CI)`.
    - Returns `{ ok: !strict, summary: strict ? 'kontrol is not installed (required when verify is "kont…`.
  - Awaits `lookupSolidityVerifyCache( req, "solidity-verify-kontrol", "solidity-verify-kontrol-v1"…`.
  - Returns the cached if the cached exists.
  - Sets the arguments to `["prove", "--max-depth", "1000"]` when the is nightly exists, otherwise `["prove"]`.
  - Awaits `exec(kontrolExe, args, req.ownerDir, process.env, undefined, req.memory.actionSignal)`.
  - Calls ``${r.stdout}\n${r.stderr}`.trim()`.
  - Sets the ok to whether the r's status is 0 and the r's stopped is missing.
  - Sets the ok summary to ``Kontrol proofs verified${isNightly ? " (nightly)" : ""}``.
  - If the ok exists and the kept exists, calls `store(req.memory, kept, okSummary)`.
  - Returns `{ ok, summary: ok ? okSummary : "Kontrol verification failed", detail: ok ? "" : (r.stopp…`.
- Calls `findBinary("halmos", foundryExtraDirs())`.
- When the halmos exe is missing:
  - Calls `Boolean(process.env.CI)`.
  - Returns `{ ok: !strict, summary: strict ? 'halmos is not installed (required when verify is "halmo…`.
- Returns `{ ok: true, summary: "Halmos found no check_* harnesses", detail: "", cacheable: true, }` if `!hasHalmosTests(req.ownerDir)`.
- Sets the loop bound to "4" when the is nightly exists, otherwise "2".
- Awaits `lookupSolidityVerifyCache( req, "solidity-verify", "solidity-verify-halmos-v1", isNight…`.
- Returns the cached if the cached exists.
- Awaits `exec( halmosExe, ["--root", req.ownerDir, "--solver-timeout-assertion", "30000", "--loo…`.
- Calls ``${r.stdout}\n${r.stderr}`.trim()`.
- Calls `parseHalmosOutput(output)`.
- Sets the ok to whether the r's status is 0 and the r's stopped is missing and `parsed.ok`.
- When the ok is missing:
  - Sets the rule origins to whether `new Map<string, string>()`.
  - Walks through each model in `req.models.values()`:
    - Walks through each rule in `[...model.always, ...model.steps.map((s) => s.name)]`:
      - Calls `model.ir.origin(rule)`.
      - If the orig exists, updates `Stores `rule.toLowerCase()` → ``${model.source}, "${orig.rule}"`` in `ruleOrigins``.
  - Calls `parsed.counterexamples.map((cx) => { const ruleName = cx.test.replace(/^check_/, "").to…`.
  - Returns whether `{ ok: false, summary: `Halmos found ${parsed.failed || 1} counterexample(s)`, detail: cit…`.
- Sets the ok summary to ``Halmos verified ${parsed.passed} check(s) (loop bound ${loopBound})``.
- If the kept exists, calls `store(req.memory, kept, okSummary)`.
- Returns `{ ok: true, summary: okSummary, detail: "", cacheable: true, }`.

*Source: [solidity.ts:1192–1305](../../../../../packages/vibestack/src/targets/solidity.ts#L1192-L1305)*

### `verifySolidityOwner(req)`

*Takes `req` (`VerifyRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Sets the verify mode to the request's owner stages verify.
- Sets the audit mode to the request's owner stages audit.
- When the verify mode is "slither" or the verify mode is "aderyn" or the verify mode is "audit":
  - Returns nothing (`undefined`) if the audit mode is "skip".
  - Delegates to `runSolidityAuditSelection(req, verifyMode)`.
- When the verify mode is neither "halmos" nor "kontrol":
  - If the audit mode is not "skip" and the audit mode is present and `fs.existsSync(path.join(req.ownerDir, "src"))`, delegates to `runSolidityAuditSelection(req, auditMode)`.
  - Returns nothing (`undefined`).
- Sets the is nightly to whether `(req as VerifyRequest & { readonly mode?: TestProfile }).mode` is "nightly" or `proc…`.
- Sets the wants audit to whether the audit mode is not "skip" and the audit mode is present and `fs.existsSync(path.join(req.owne…`.
- Runs `runSymbolicSolidityVerify(req, verifyMode, isNightly)` and `wantsAudit ? runSolidityAuditSelection(req, auditMode) : Pr…` concurrently.
- Returns the symbolic response if the symbolic response's ok is missing.
- Returns the audit response if the audit response exists and the audit response's ok is missing.
- Returns `{ ok: true, summary: `${symbolicRes.summary}; ${auditRes.summary}`, detail: "", cacheable…` when the audit response exists, otherwise returns the symbolic response.

*Source: [solidity.ts:1307–1343](../../../../../packages/vibestack/src/targets/solidity.ts#L1307-L1343)*

### `solidityTarget`

*Returns `TargetBackend`.*

Sets the solidity target to `{ id: "solidity", label: "Solidity (Foundry)", mode: "contract-conformance", extens…`.

*Source: [solidity.ts:1345–1364](../../../../../packages/vibestack/src/targets/solidity.ts#L1345-L1364)*
