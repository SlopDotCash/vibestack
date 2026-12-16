# solidity.ts

*Source: [packages/vibestack/src/targets/solidity.ts](../../../../../packages/vibestack/src/targets/solidity.ts) · TypeScript · rev `b2006af34ebd`*

## Data Shapes & Contracts

### `ForgeTestSummary` *(Data Shape)* · [solidity.ts:40–45](../../../../../packages/vibestack/src/targets/solidity.ts#L40-L45)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **passed** | number | required, read-only |
| **failed** | number | required, read-only |
| **skipped** | number | required, read-only |
| **failures** | list of text | required, read-only |

### `HalmosResult` *(Data Shape)* · [solidity.ts:47–52](../../../../../packages/vibestack/src/targets/solidity.ts#L47-L52)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ok** | yes/no flag | required, read-only |
| **passed** | number | required, read-only |
| **failed** | number | required, read-only |
| **counterexamples** | list of `{ readonly test: string; readonly detail: string }` | required, read-only |

### `WagmiSyncResult` *(Data Shape)* · [solidity.ts:54–58](../../../../../packages/vibestack/src/targets/solidity.ts#L54-L58)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **checked** | yes/no flag | required, read-only |
| **ok** | yes/no flag | required, read-only |
| **message** | text | optional, read-only |

### `SolidityAuditFinding` *(Data Shape)* · [solidity.ts:60–64](../../../../../packages/vibestack/src/targets/solidity.ts#L60-L64)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **severity** | text | required, read-only |
| **check** | text | required, read-only |
| **description** | text | required, read-only |

### `SolidityAuditResult` *(Data Shape)* · [solidity.ts:66–70](../../../../../packages/vibestack/src/targets/solidity.ts#L66-L70)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ok** | yes/no flag | required, read-only |
| **tool** | "slither" or "aderyn" | required, read-only |
| **findings** | list of `SolidityAuditFinding` | required, read-only |

### `NormalizedSolidityStep` *(Data Shape)* · [solidity.ts:72–82](../../../../../packages/vibestack/src/targets/solidity.ts#L72-L82)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **traceIndex** | number | required, read-only |
| **stepIndex** | number | required, read-only |
| **hasEvent** | yes/no flag | required, read-only |
| **eventType** | text | required, read-only |
| **sender** | text | required, read-only |
| **senderAddr** | text | required, read-only |
| **hasArgs** | yes/no flag | required, read-only |
| **args** | map from text to any value | required, read-only |
| **state** | map from text to any value | required, read-only |

## Behavior

### `foundryExtraDirs()`

*Returns list of text.*

Returns `[ path.join(os.homedir(), ".foundry", "bin"), path.join(os.homedir(), ".cargo", "bin"), p…`.

*Source: [solidity.ts:86–93](../../../../../packages/vibestack/src/targets/solidity.ts#L86-L93)*

### `isSolidityFile(name)`

*Takes `name` (text); returns yes/no flag.*

Returns whether the name ends with ".sol" or the name is "foundry.toml" or the name is "remappings.txt" or the name is `…`.

*Source: [solidity.ts:95–96](../../../../../packages/vibestack/src/targets/solidity.ts#L95-L96)*

### `collectSolidityFiles(dir)`

*Takes `dir` (text); returns list of text.*

Delegates to `collectOwnerFiles(dir, SKIP_DIRS, isSolidityFile)`.

*Source: [solidity.ts:98–100](../../../../../packages/vibestack/src/targets/solidity.ts#L98-L100)*

### `solidityFastStamps(root, ownerDir, clock?)`

*Takes `root` (text), `ownerDir` (text), and optional `clock` (`{ maxCtimeMs: number }`); returns list of `[string, string]`.*

Delegates to `collectTargetFastStamps("solidity", ownerDir, root, clock)`.

*Source: [solidity.ts:102–104](../../../../../packages/vibestack/src/targets/solidity.ts#L102-L104)*

### `solidityInputFingerprint(ownerDir, kind, mode)`

*Takes `ownerDir` (text), `kind` ("types", "tests", or "driver"), and `mode` (`TestProfile`); returns optional text.*

Delegates to `computeOwnerFingerprint(ownerDir, collectSolidityFiles(ownerDir), "solidity-v1", kind, …`.

*Source: [solidity.ts:106–108](../../../../../packages/vibestack/src/targets/solidity.ts#L106-L108)*

### `toolVersion(name, args, cwd)`

*Takes `name` (text), `args` (list of text), and `cwd` (text); asynchronously returns optional text.*

Delegates to `probeToolVersion(findBinary(name, foundryExtraDirs()), args, cwd)`.

*Source: [solidity.ts:110–112](../../../../../packages/vibestack/src/targets/solidity.ts#L110-L112)*

### `fingerprintSolidity(ownerDir)`

*Takes `ownerDir` (text); asynchronously returns `TargetFingerprint`.*

```mermaid
flowchart TD
    s1(["fingerprintSolidity"])
    s2["Set working directory"]
    s1 --> s2
    s3["concurrent"]
    s2 --> s3
    s4["Set extra"]
    s3 --> s4
    s5{"the halmos ver exists?"}
    s4 --> s5
    s6["extra.halmos = halmosVer"]
    s5 -- "Yes" --> s6
    s7{"the kontrol ver exists?"}
    s5 --> s7
    s8["extra.kontrol = kontrolVer"]
    s7 -- "Yes" --> s8
    s9{"the slither ver exists?"}
    s7 --> s9
    s10["extra.slither = slitherVer"]
    s9 -- "Yes" --> s10
    s11{"the aderyn ver exists?"}
    s9 --> s11
    s12["extra.aderyn = aderynVer"]
    s11 -- "Yes" --> s12
    s13["For each manifest in [foundry.toml, remapping…"]
    s11 --> s13
    s14(["Return { id: solidity, version: forgeVer ?…"])
    s13 --> s14
```

- Sets the working directory to the owner directory when `fs.existsSync(ownerDir)`, otherwise `process.cwd()`.
- Runs `toolVersion("forge", ["--version"], cwd)` and `toolVersion("halmos", ["--version"], cwd)` and `toolVersion("kontrol", ["--version"], cwd)` and `toolVersion("slither", ["--version"], cwd)` and `toolVersion("aderyn", ["--version"], cwd)` concurrently.
- Sets the extra to an empty object.
- If the halmos ver exists, updates `extra.halmos = halmosVer`.
- If the kontrol ver exists, updates `extra.kontrol = kontrolVer`.
- If the slither ver exists, updates `extra.slither = slitherVer`.
- If the aderyn ver exists, updates `extra.aderyn = aderynVer`.
- Walks through each manifest in `["foundry.toml", "remappings.txt", ".gitmodules"]`:
  - Builds a temporary path alongside the destination.
  - If `fs.existsSync(full)`, updates `extra[manifest] = fileDigestIfExists(full)`.
- Returns an object containing `id`, `version`, and `extra`.

*Source: [solidity.ts:114–137](../../../../../packages/vibestack/src/targets/solidity.ts#L114-L137)*

### `findWagmiConfigs(root)`

*Takes `root` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["findWagmiConfigs"])
    s2["Set found"]
    s1 --> s2
    s3["Set names"]
    s2 --> s3
    s4["Set scanDir(dir, depth)"]
    s3 --> s4
    s5["scanDir(root, 0)"]
    s4 --> s5
    s6(["Return found"])
    s5 --> s6
```

- Sets the found to an empty list.
- Sets the names to `["wagmi.config.ts", "wagmi.config.js", "wagmi.config.mjs"]`.
- Helper **`scanDir(dir, depth)`:**
  - Returns if `!fs.existsSync(dir)` or the depth exceeds 2.
  - Walks through each name in the names:
    - Builds a temporary path alongside the destination.
    - If `fs.existsSync(candidate)`, appends the candidate to the found.
  - Returns if the depth is 2.
  - Walks through each item in `fs.readdirSync(dir, { withFileTypes: true })`:
    - If `item.isDirectory()` or the skip dirs (`SKIP_DIRS`) already contains its name or its name starts with ".", calls `scanDir(path.join(dir, item.name), depth + 1)`.
- Calls `scanDir(root, 0)`.
- Returns the found.

*Source: [solidity.ts:139–156](../../../../../packages/vibestack/src/targets/solidity.ts#L139-L156)*

### `canonicalizeAbiParam(param)`

*Takes `param` (map from text to any value); returns text.*

- Calls `String(param.type ?? "")`.
- When the parameter's components is an array and the parameter's components is non-empty:
  - Joins `param.components
      .filter((c): c is Record<string, unknown> => typeof c === "object" && c !== null)
      .map(canonicalizeAbiParam)` with ",".
  - Returns ``${base}(${inner})``.
- Returns the base.

*Source: [solidity.ts:158–168](../../../../../packages/vibestack/src/targets/solidity.ts#L158-L168)*

### `canonicalizeAbiEntries(abi)`

*Takes `abi`; returns list of `{ key: string; entry: Record<string, unknown>; }`.*

Returns an empty list if the abi is not an array, then sorts `abi
    .filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null)
    .map((item) => {
      const type = String(item.type ?? "");
      const name = String(item.name ?? "");
      const inputs = Array.isArray(item.inputs)
        ? item.inputs
          .filter((inp): inp is Record<string, unknown> => typeof inp === "object" && inp !== null)
          .map(canonicalizeAbiParam)
        : [];
      const outputs = Array.isArray(item.outputs)
        ? item.outputs
          .filter((out): out is Record<string, unknown> => typeof out === "object" && out !== null)
          .map(canonicalizeAbiParam)
        : [];
      const key = `${type}:${name}(${inputs.join(",")})${outputs.length ? `->(${outputs.join(",")})` : ""}`;
      return {
        key,
        entry: { type, name, inputs, ...(outputs.length ? { outputs } : {}) },
      };
    })`.

*Source: [solidity.ts:170–194](../../../../../packages/vibestack/src/targets/solidity.ts#L170-L194)*

### `canonicalizeAbi(abi)`

*Takes `abi`; returns text.*

Serializes `canonicalizeAbiEntries(abi).map((e) => e.entry)` to JSON.

*Source: [solidity.ts:196–198](../../../../../packages/vibestack/src/targets/solidity.ts#L196-L198)*

### `tsExprToValue(ts, node)`

*Takes `ts` (same type as `TS`) and `node` (`TS.Expression`).*

```mermaid
flowchart TD
    s1(["tsExprToValue"])
    s2{"the node is an as expression or the node is…?"}
    s1 --> s2
    s3["tsExprToValue(ts, node.expression)"]
    s2 -- "Yes" --> s3
    s4{"the node is string literal or the node is a…?"}
    s2 --> s4
    s5["Return node.text"]
    s4 -- "Yes" --> s5
    s6{"the node is numeric literal?"}
    s4 --> s6
    s7["Number(node.text)"]
    s6 -- "Yes" --> s7
    s8{"the node's kind is the ts's syntax kind tru…?"}
    s6 --> s8
    s9["Return true"]
    s8 -- "Yes" --> s9
    s10{"the node's kind is the ts's syntax kind fal…?"}
    s8 --> s10
    s11["Return false"]
    s10 -- "Yes" --> s11
    s12{"the node's kind is the ts's syntax kind nul…?"}
    s10 --> s12
    s13["Return null"]
    s12 -- "Yes" --> s13
    s14{"the node is an array literal expression?"}
    s12 --> s14
    s15["Maps each item of node.elements ((el) = (ts…"]
    s14 -- "Yes" --> s15
    s16{"the node is an object literal expression?"}
    s14 --> s16
    s17["Handle branch"]
    s16 -- "Yes" --> s17
    s18(["Return undefined"])
    s16 --> s18
```

- If the node is an as expression or the node is a satisfies expression or the node is parenthesized expression, delegates to `tsExprToValue(ts, node.expression)`.
- Returns the node's text if the node is string literal or the node is a no substitution template literal.
- If the node is numeric literal, parses the node's text as a number.
- Returns true if the node's kind is the ts's syntax kind true keyword.
- Returns false if the node's kind is the ts's syntax kind false keyword.
- Returns nothing (`null`) if the node's kind is the ts's syntax kind null keyword.
- If the node is an array literal expression, transforms each item of the node's elements.
- When the node is an object literal expression:
  - Sets the out to an empty object.
  - Walks through each property in the node's properties:
    - When the property is a property assignment:
      - Sets the key to nothing (`undefined`).
      - If its name is an identifier or its name is string literal or its name is numeric literal, updates the key to its name text.
      - If the key is present, updates `out[key] = tsExprToValue(ts, prop.initializer)`.
  - Returns the out.
- Returns nothing (`undefined`).

*Source: [solidity.ts:200–225](../../../../../packages/vibestack/src/targets/solidity.ts#L200-L225)*

### `extractAbisFromTs(source)`

*Takes `source` (text); returns list of list of any value.*

- Calls `tsApi()`.
- Calls `ts.createSourceFile("wagmi.ts", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)`.
- Sets the found to an empty list.
- Helper **`visit(node)`:**
  - When the node is variable declaration and `node.initializer`:
    - Calls `tsExprToValue(ts, node.initializer)`.
    - When the value is an array and `val.some((item) => typeof item === "object" && item !== null && "type" in item)`:
      - Appends the value to the found.
      - Returns.
  - Calls `ts.forEachChild(node, visit)`.
- Calls `visit(sf)`.
- Returns the found.

*Source: [solidity.ts:227–243](../../../../../packages/vibestack/src/targets/solidity.ts#L227-L243)*

### `hasUserSolidityContracts(ownerDir)`

*Takes `ownerDir` (text); returns yes/no flag.*

Builds a temporary path alongside the destination, returns false if `!fs.existsSync(srcDir)`, and checks whether any item in `collectSolidityFiles(srcDir)` satisfies `{ if (!abs.endsWith(".sol")) return false; const r…`.

*Source: [solidity.ts:245–253](../../../../../packages/vibestack/src/targets/solidity.ts#L245-L253)*

### `extractWagmiOutputs(configText)`

*Takes `configText` (text); returns list of text.*

- Sets the outputs to an empty list.
- For each `match` in `configText.matchAll(/\bout\s*:\s*["'`]([^"'`]+)["'`]/g)`:
  - Trims whitespace from `match[1]`.
  - If the value exists, appends the value to the outputs.
- Returns `outputs.length ? [...new Set(outputs)] : ["src/gen/wagmi.ts"]`.

*Source: [solidity.ts:255–262](../../../../../packages/vibestack/src/targets/solidity.ts#L255-L262)*

### `checkWagmiAbiSync(root, ownerDir)`

*Takes `root` (text) and `ownerDir` (text); returns `WagmiSyncResult`.*

- Calls `findWagmiConfigs(root)`.
- Returns `{ checked: false, ok: true }` if the configs' length is missing.
- Builds a temporary path alongside the destination.
- If `!fs.existsSync(outDir)`, returns an object containing `checked`, `ok`, and `message` when the owner directory has user solidity contracts, otherwise returns `{ checked: false, ok: true }`.
- Sets the abi files to an empty list.
- Helper **`walkOut(dir)`:**
  - Walks through each item in `fs.readdirSync(dir, { withFileTypes: true })`:
    - Builds a temporary path alongside the destination.
    - When `item.isDirectory()`:
      - Calls `walkOut(full)`.
    - Otherwise:
      - When `item.isFile()` and its name ends with ".abi.json":
        - Tries the following:
          - Parses `fs.readFileSync(full, "utf8")` as JSON.
          - If the parsed is an array, appends an object containing `name` and `abi` to the abi files.
          On failure:
            - Skips to the next iteration.
- Calls `walkOut(outDir)`.
- If the abi files' length is missing, returns an object containing `checked`, `ok`, and `message` when the owner directory has user solidity contracts, otherwise returns `{ checked: false, ok: true }`.
- Walks through each config file in the configs:
  - Gets the parent directory of `configFile`.
  - Reads file `configFile`.
  - Walks through each out direction in `extractWagmiOutputs(configText)`:
    - Resolves path from `configDir` / `outRel`.
    - Returns an object containing `checked`, `ok`, and `message` if `!fs.existsSync(wagmiOut)`.
    - Reads file `wagmiOut`.
    - Calls `extractAbisFromTs(generatedText)`.
    - Sets the canonical generated abis to `new Set(extractedAbis.map((arr) => canonicalizeAbi(arr)))`.
    - Sets the all generated keys to `new Set(extractedAbis.flatMap((arr) => canonicalizeAbiEntries(arr).map((e) => e.key…`.
    - Walks through each artifact in the abi files:
      - Calls `canonicalizeAbi(artifact.abi)`.
      - When the expected canon exists or the expected canon is "[]":
        - When `!(canonicalGeneratedAbis.has(expectedCanon))`:
          - Calls `canonicalizeAbiEntries(artifact.abi)`.
          - Finds the entry in the expected entries where the all generated keys does not contain its key.
          - Returns an object containing `checked`, `ok`, and `message`.
- Returns `{ checked: true, ok: true }`.

*Source: [solidity.ts:264–345](../../../../../packages/vibestack/src/targets/solidity.ts#L264-L345)*

### `parseForgeTestJson(stdout)`

*Takes `stdout` (text); returns `ForgeTestSummary`.*

```mermaid
flowchart TD
    s1(["parseForgeTestJson"])
    s2["stdout.trim().split(\n).reverse()"]
    s1 --> s2
    s3["For each line in lines"]
    s2 --> s3
    s4(["Return { passed: 0, failed: 0, skipped: 0,…"])
    s3 --> s4
```

- Calls `stdout.trim().split("\n").reverse()`.
- Walks through each line in the lines:
  - Trims whitespace from `line`.
  - When the trimmed starts with "{":
    - Tries the following:
      - Parses `trimmed` as JSON.
      - Sets the passed to 0.
      - Sets the failed to 0.
      - Sets the skipped to 0.
      - Sets the failures to an empty list.
      - Walks through each entry (`suite` and `body`) in `Object.entries(parsed)`:
        - Sets the results to `body?.test_results`.
        - When the results exists or the results is not an object:
          - Walks through each entry (`testName` and `res`) in `Object.entries(results)`:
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
- Returns an object containing `passed`, `failed`, `skipped`, and `failures`.

*Source: [solidity.ts:347–379](../../../../../packages/vibestack/src/targets/solidity.ts#L347-L379)*

### `parseHalmosOutput(output)`

*Takes `output` (text); returns `HalmosResult`.*

```mermaid
flowchart TD
    s1(["parseHalmosOutput"])
    s2["Set passed"]
    s1 --> s2
    s3["Set failed"]
    s2 --> s3
    s4["Set counterexamples"]
    s3 --> s4
    s5["Splits output on \n"]
    s4 --> s5
    s6["For let i = 0; i lines.length; i++"]
    s5 --> s6
    s7(["Return { ok: failed === 0, passed, failed,…"])
    s6 --> s7
```

- Sets the passed to 0.
- Sets the failed to 0.
- Sets the counterexamples to an empty list.
- Splits `output` on "\n".
- For let i = 0; i < lines.length; i++:
  - Sets the line to the entry for `i` in lines.
  - When `/\[PASS\]/.test(line)`:
    - Increments the passed.
  - Otherwise:
    - When `/\[FAIL\]/.test(line)`:
      - Increments the failed.
      - Calls `line.match(/\[FAIL\]\s+([^\s(]+)/)`.
      - Sets the test to testMatch?.[1] ?? "check.
      - Sets the detail lines to `[line.trim()]`.
      - While `i + 1` is below the lines' length and `/^\s+(?:Counterexample|p_|├|└|│)/.t…`:
        - Increments `i`.
        - Appends `lines[i].trim()` to the detail lines.
      - Appends `{ test, detail: detailLines.join("\n") }` to the counterexamples.
- Returns an object containing `ok`, `passed`, and `counterexamples`.

*Source: [solidity.ts:381–403](../../../../../packages/vibestack/src/targets/solidity.ts#L381-L403)*

### `hasHalmosTests(ownerDir)`

*Takes `ownerDir` (text); returns yes/no flag.*

Builds a temporary path alongside the destination, returns false if `!fs.existsSync(testDir)`, calls `collectSolidityFiles(testDir)`, and checks whether any item in the files satisfies `{ if (file.endsWith(".halmos.t.sol")) return true…`.

*Source: [solidity.ts:405–417](../../../../../packages/vibestack/src/targets/solidity.ts#L405-L417)*

### `prepareFoundryStage(ownerDir, kind, mode)`

*Takes `ownerDir` (text), `kind` ("types" or "tests"), and `mode` (`TestProfile`); asynchronously returns `StageOutcome | { forgeExe: string; fp: TargetFingerprint; inputs: string | undefined; } | undefined`.*

Returns nothing (`undefined`) if `!fs.existsSync(path.join(ownerDir, "foundry.toml"))`, calls `findBinary("forge", foundryExtraDirs())`, and returns an object containing `ok`, `summary`, and `detail` when the forge exe is missing, otherwise returns an object containing `forgeExe` and `inputs`.

*Source: [solidity.ts:419–439](../../../../../packages/vibestack/src/targets/solidity.ts#L419-L439)*

### `collectUserSolidityFiles(ownerDir)`

*Takes `ownerDir` (text); returns list of text.*

Filters `collectSolidityFiles(ownerDir)
    .filter((abs) => abs.endsWith(".sol"))
    .map((abs) => path.relative(ownerDir, abs).replaceAll(path.sep, "/"))` to items where `!/^(?:(?:src|test)\/)?gen\//.test(rel)`.

*Source: [solidity.ts:441–446](../../../../../packages/vibestack/src/targets/solidity.ts#L441-L446)*

### `typecheckSolidityOwner(req)`

*Takes `req` (`TypecheckRequest`); asynchronously returns optional `StageOutcome`.*

```mermaid
flowchart TD
    s1(["typecheckSolidityOwner"])
    s2["prepareFoundryStage(req.ownerDir, types, norm…"]
    s1 --> s2
    s3{"the prep is missing or ok in prep?"}
    s2 --> s3
    s4["Return prep"]
    s3 -- "Yes" --> s4
    s5["Set { forgeExe, fp, inputs }"]
    s3 --> s5
    s6["isFormatSkipped(req.owner.stages)"]
    s5 --> s6
    s7["Set kept"]
    s6 --> s7
    s8{"the kept exists and recallboolean(req.memor…?"}
    s7 --> s8
    s9["checkWagmiAbiSync(req.root, req.ownerDir)"]
    s8 -- "Yes" --> s9
    s10["Set user sol files"]
    s8 --> s10
    s11["concurrent"]
    s10 --> s11
    s12{"the policy failure exists?"}
    s11 --> s12
    s13["Return policyFailure"]
    s12 -- "Yes" --> s13
    s14{"the fmt response exists and the fmt respons…?"}
    s12 --> s14
    s15["Trims whitespace from ${fmtRes.stdout}\n${f…"]
    s14 -- "Yes" --> s15
    s16["Trims whitespace from ${built.stdout}\n${buil…"]
    s14 --> s16
    s17{"the built's status is not 0 or built.stopped?"}
    s16 --> s17
    s18["Return { ok: false, summary: Solidity contr…"]
    s17 -- "Yes" --> s18
    s19["checkWagmiAbiSync(req.root, req.ownerDir)"]
    s17 --> s19
    s20{"the wagmi's ok is missing?"}
    s19 --> s20
    s21["Return { ok: false, summary: wagmi ABI outp…"]
    s20 -- "Yes" --> s21
    s22{"the kept exists?"}
    s20 --> s22
    s23["store(req.memory, kept, true)"]
    s22 -- "Yes" --> s23
    s24(["Return { ok: true, summary: Solidity contr…"])
    s22 --> s24
```

- Awaits `prepareFoundryStage(req.ownerDir, "types", "normal")`.
- Returns the prep if the prep is missing or `"ok" in prep`.
- Sets `{ forgeExe, fp, inputs }` to the prep.
- Calls `isFormatSkipped(req.owner.stages)`.
- Sets the kept to `inputs ? await entry(req.root, "types", req.dirPrefix, { format: "solidity-types-v3…`.
- When the kept exists and `recall<boolean>(req.memory, kept)`:
  - Calls `checkWagmiAbiSync(req.root, req.ownerDir)`.
  - Returns an object containing `ok`, `summary`, and `detail` when the wagmi's ok is missing, otherwise returns an object containing `ok`, `summary`, and `detail`.
- Sets the user sol files to `collectUserSolidityFiles(req.ownerDir)` when the skip format is missing, otherwise an empty list.
- Runs `policyLintStageFailure(req.ownerDir, "solidity")` and `userSolFiles.length ? exec(forgeExe, ["fmt", "--check", ...…` and `exec( forgeExe, ["build", "--deny-warnings", "--sizes", "--…` concurrently.
- Returns the policy failure if the policy failure exists.
- When the fmt response exists and the fmt response's status is not 0 or `fmtRes.stopped`:
  - Trims whitespace from ``${fmtRes.stdout}\n${fmtRes.stderr}``.
  - Returns an object containing `ok`, `summary`, and `detail`.
- Trims whitespace from ``${built.stdout}\n${built.stderr}``.
- Returns an object containing `ok`, `summary`, and `detail` if the built's status is not 0 or `built.stopped`.
- Calls `checkWagmiAbiSync(req.root, req.ownerDir)`.
- Returns an object containing `ok`, `summary`, and `detail` if the wagmi's ok is missing.
- If the kept exists, calls `store(req.memory, kept, true)`.
- Returns an object containing `ok`, `summary`, and `detail`.

*Source: [solidity.ts:448–534](../../../../../packages/vibestack/src/targets/solidity.ts#L448-L534)*

### `SOL_INT_BOUNDS`

| Key | Value |
| :--- | :--- |
| `U8` | [0n, (1n << 8n) - 1n] |
| `I8` | [-(1n << 7n), (1n << 7n) - 1n] |
| `U16` | [0n, (1n << 16n) - 1n] |
| `I16` | [-(1n << 15n), (1n << 15n) - 1n] |
| `U32` | [0n, (1n << 32n) - 1n] |
| `I32` | [-(1n << 31n), (1n << 31n) - 1n] |
| `U64` | [0n, (1n << 64n) - 1n] |
| `I64` | [-(1n << 63n), (1n << 63n) - 1n] |
| `U128` | [0n, (1n << 128n) - 1n] |
| `I128` | [-(1n << 127n), (1n << 127n) - 1n] |
| `U256` | [0n, (1n << 256n) - 1n] |
| `I256` | [-(1n << 255n), (1n << 255n) - 1n] |

*Source: [solidity.ts:536–549](../../../../../packages/vibestack/src/targets/solidity.ts#L536-L549)*

### `resolveSolBoundKey(ir, t)`

*Takes `ir` (`ModuleIR`) and `t` (`Json`); returns optional text.*

```mermaid
flowchart TD
    s1(["resolveSolBoundKey"])
    s2{"t is missing or t is not an object?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4{"t is a const?"}
    s2 --> s4
    s5["Finds the matching item in ir.typedefs ((d)…"]
    s4 -- "Yes" --> s5
    s6["ir.types.numericKind(t)"]
    s4 --> s6
    s7(["Return nk && SOL_INT_BOUNDS[nk] ? nk : und…"])
    s6 --> s7
```

- Returns nothing (`undefined`) if `t` is missing or `t` is not an object.
- When `t` is a const:
  - Finds the entry in the ir's typedefs whose name matches `t.name || d.base === t.name`.
  - Calls `(def?.base ?? String(t.name)).split("::").pop()`.
  - Returns the label if the label exists and `SOL_INT_BOUNDS[label]`.
  - If the def exists, delegates to `resolveSolBoundKey(ir, def.type)`.
- Calls `ir.types.numericKind(t)`.
- Returns whether the nk exists and `SOL_INT_BOUNDS[nk] ? nk : undefined`.

*Source: [solidity.ts:551–561](../../../../../packages/vibestack/src/targets/solidity.ts#L551-L561)*

### `resolveSolSpecial(ir, t)`

*Takes `ir` (`ModuleIR`) and `t` (`Json`); returns "Address", "Bytes", or "Bytes32".*

Returns nothing (`undefined`) if `t` is missing or `t` is not an object or `t` is not a const, finds the entry in the ir's typedefs whose name matches `t.name || d.base === t.name`, calls `(def?.base ?? String(t.name)).split("::").pop()`, and returns the label when the label is "Address" or the label is "Bytes32" or the label is "Bytes", otherwise returns `def ? resolveSolSpecial(ir, def.type) : undefined`.

*Source: [solidity.ts:563–569](../../../../../packages/vibestack/src/targets/solidity.ts#L563-L569)*

### `toDeterministicAddress(raw)`

*Takes `raw`; returns text.*

Calls `String(raw ?? "")`, returns `s` if `/^0x[0-9a-fA-F]{40}$/.test(s)`, calls `createHash("sha256").update(s).digest("hex").slice(0, 40)`, and returns ``0x${hex}``.

*Source: [solidity.ts:571–576](../../../../../packages/vibestack/src/targets/solidity.ts#L571-L576)*

### `toDeterministicBytes32(raw)`

*Takes `raw`; returns text.*

Sets `s` to whether the raw is an object and the raw is set and `"digest" in raw ? String((raw as { diges…`, returns `s` if `/^0x[0-9a-fA-F]{64}$/.test(s)`, calls `createHash("sha256").update(s).digest("hex")`, and returns ``0x${hex}``.

*Source: [solidity.ts:578–585](../../../../../packages/vibestack/src/targets/solidity.ts#L578-L585)*

### `toHexBytes(raw)`

*Takes `raw`; returns text.*

- When the raw is an array:
  - Calls `Buffer.from(raw.map((n) => Number(n) & 0xff))`.
  - Returns ``0x${buf.toString("hex")}``.
- Calls `String(raw ?? "")`.
- Returns `s` when `/^0x[0-9a-fA-F]*$/.test(s)` and `s.length % 2` is 0, otherwise returns ``0x${Buffer.from(s, "utf8").toString("hex")}``.

*Source: [solidity.ts:587–595](../../../../../packages/vibestack/src/targets/solidity.ts#L587-L595)*

### `parseExactBigInt(raw, where)`

*Takes `raw` and `where` (text); returns `bigint`.*

```mermaid
flowchart TD
    s1(["parseExactBigInt"])
    s2{"the raw is a bigint?"}
    s1 --> s2
    s3["Return raw"]
    s2 -- "Yes" --> s3
    s4{"the raw is a number?"}
    s2 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6{"the raw is a string and /^-?\d+$/.test(raw.…?"}
    s4 --> s6
    s7["BigInt(raw.trim())"]
    s6 -- "Yes" --> s7
    s8["Fail: an error (${where}: invalid integer value…"]
    s6 --> s8
```

- Returns the raw if the raw is a bigint.
- When the raw is a number:
  - Throws an error (`${where}: non-integer numeric value ${raw}`) if the raw is not an integer.
  - Delegates to `BigInt(raw)`.
- If the raw is a string and `/^-?\d+$/.test(raw.trim())`, delegates to `BigInt(raw.trim())`.
- Throws an error (`${where}: invalid integer value ${JSON.stringify(raw)}`).

*Source: [solidity.ts:597–607](../../../../../packages/vibestack/src/targets/solidity.ts#L597-L607)*

### `toJsonIntValue(val)`

*Takes `val` (`bigint`); returns text or number.*

Returns whether the value is at least `BigInt(Number.MIN_SAFE_INTEGER)` and the value is at most `BigInt(Number.MAX_SAFE_INTEGER) ? Number…`.

*Source: [solidity.ts:609–613](../../../../../packages/vibestack/src/targets/solidity.ts#L609-L613)*

### `extractMapEntries(raw)`

*Takes `raw`.*

```mermaid
flowchart TD
    s1(["extractMapEntries"])
    s2{"raw instanceof Map?"}
    s1 --> s2
    s3["Return [...raw.entries()]"]
    s2 -- "Yes" --> s3
    s4{"the raw is an array?"}
    s2 --> s4
    s5["Maps each item of raw ((item) = { if (Array…"]
    s4 -- "Yes" --> s5
    s6{"the raw exists and the raw is an object?"}
    s4 --> s6
    s7["Lists the entries of raw as Recordstring, u…"]
    s6 -- "Yes" --> s7
    s8(["Return []"])
    s6 --> s8
```

Returns `[...raw.entries()]` if `raw instanceof Map`, if the raw is an array, transforms each item of the raw, if the raw exists and the raw is an object, lists the entries of `raw as Record<string, unknown>`, and returns an empty list.

*Source: [solidity.ts:615–630](../../../../../packages/vibestack/src/targets/solidity.ts#L615-L630)*

### `normalizeSolidityValue(ir, t0, raw, where)`

*Takes `ir` (`ModuleIR`), `t0` (`Json`), `raw`, and `where` (text).*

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
  - Sets the array to the raw when the raw is an array, otherwise an empty list.
  - Transforms each item of the array.
- When the resolved is a fun:
  - Calls `extractMapEntries(raw)`.
  - Transforms each item of the entries.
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
  - Walks through each `f` in `ir.types.fields(rec)`:
    - Calls `ir.types.resolve(f.fieldType)`.
    - Calls `normalizeSolidityValue(ir, f.fieldType, src[f.fieldName], `${where}.${f.fieldName}`)`.
    - Updates `out[f.fieldName] = val`.
    - If the f resolved is a list or the f resolved is a set or the f resolved is a fun, updates `out[`${f.fieldName}__len`] = Array.isArray(val) ? val.length : 0`.
  - Returns the out.
- Returns the raw.

*Source: [solidity.ts:632–707](../../../../../packages/vibestack/src/targets/solidity.ts#L632-L707)*

### `normalizeSolidityReplayFixture(ir, traces)`

*Takes `ir` (`ModuleIR`) and `traces` (list of list of `Step`); returns `{ readonly stepCount: number; readonly steps: readonly NormalizedSolidityStep[]; readonly allEventsHaveArgs: boolean; }`.*

```mermaid
flowchart TD
    s1(["normalizeSolidityReplayFixture"])
    s2["Set transitions by name"]
    s1 --> s2
    s3["Set steps"]
    s2 --> s3
    s4["Set all events have arguments"]
    s3 --> s4
    s5["For let ti = 0; ti traces.length; ti++"]
    s4 --> s5
    s6(["Return { stepCount: steps.length, steps, a…"])
    s5 --> s6
```

- Sets the transitions by name to `new Map(ir.roles.transitions.map((t) => [t.name, t]))`.
- Sets the steps to an empty list.
- Sets the all events have arguments to true.
- For let ti = 0; ti < traces.length; ti++:
  - Sets the trace to the entry for the ti in traces (falling back to an empty list).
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
      - Sets the non sender to `transition?.params.filter((p) => p.name !== "by")` (falling back to an empty list).
      - Sets the complete to `Boolean(transition) && nonSender.every((p) => Object.hasOwn(ev!, p.name))`.
      - When the complete exists:
        - Updates the has arguments to true.
        - Walks through each `p` in the non sender:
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
    - Appends an object containing `traceIndex`, `stepIndex`, and `hasEvent` to the steps.
- Returns an object containing `stepCount` and `steps`.

*Source: [solidity.ts:711–759](../../../../../packages/vibestack/src/targets/solidity.ts#L711-L759)*

### `chunkSolidityReplaySteps(steps)`

*Takes `steps` (list of `NormalizedSolidityStep`); returns list of text.*

```mermaid
flowchart TD
    s1(["chunkSolidityReplaySteps"])
    s2{"the steps' length is missing?"}
    s1 --> s2
    s3["Return []"]
    s2 -- "Yes" --> s3
    s4["Set by trace"]
    s2 --> s4
    s5["For each step in steps"]
    s4 --> s5
    s6["Set payloads"]
    s5 --> s6
    s7["Set batch"]
    s6 --> s7
    s8["For each traceSteps in byTrace.values()"]
    s7 --> s8
    s9{"the batch is non-empty?"}
    s8 --> s9
    s10["Appends JSON.stringify({ stepCount: batch.l…"]
    s9 -- "Yes" --> s10
    s11(["Return payloads"])
    s9 --> s11
```

- Returns an empty list if the steps' length is missing.
- Sets the by trace to `new Map<number, NormalizedSolidityStep[]>()`.
- Walks through each step in the steps:
  - Sets the list to `byTrace.get(step.traceIndex)` (falling back to an empty list).
  - Appends the step to the list.
  - Saves its trace index in the by trace.
- Sets the payloads to an empty list.
- Sets the batch to an empty list.
- Walks through each trace steps in `byTrace.values()`:
  - Sets the candidate to `[...batch, ...traceSteps]`.
  - Serializes `{ stepCount: candidate.length, steps: candidate }` to JSON.
  - When the batch is non-empty and `Buffer.byteLength(encoded, "utf8")` exceeds the maximum replay environment bytes (`MAX_REPLAY_ENV_BYTES`):
    - Appends `JSON.stringify({ stepCount: batch.length, steps: batch })` to the payloads.
    - Updates the batch to `[...traceSteps]`.
  - Otherwise:
    - Updates the batch to the candidate.
- If the batch is non-empty, appends `JSON.stringify({ stepCount: batch.length, steps: batch })` to the payloads.
- Returns the payloads.

*Source: [solidity.ts:763–787](../../../../../packages/vibestack/src/targets/solidity.ts#L763-L787)*

### `findZeroArgReplayArtifact(ownerDir, pascalName)`

*Takes `ownerDir` (text) and `pascalName` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["findZeroArgReplayArtifact"])
    s2["Builds path from ownerDir / out / ${pascalNam…"]
    s1 --> s2
    s3{"!fs.existsSync(artifactPath)?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["Protected scope + error handlers"]
    s3 --> s5
    s6(["Return undefined"])
    s5 --> s6
```

- Builds a temporary path alongside the destination.
- Returns nothing (`undefined`) if `!fs.existsSync(artifactPath)`.
- Tries the following:
  - Parses `fs.readFileSync(artifactPath, "utf8")` as JSON.
  - Sets the abi to the parsed's abi when the parsed's abi is an array, otherwise an empty list.
  - Checks whether any item in the abi has type matches `"function" && item.name === "stateS…`.
  - Finds the entry in the abi whose type matches "constructor".
  - Sets the has ctor arguments to whether the ctor's inputs is an array and the ctor's inputs is non-empty.
  - Sets the bytecode object to parsed.bytecode?.object ?? ".
  - Returns ``${pascalName}.sol:${pascalName}`` if the has snapshot exists and the has ctor arguments is missing and the bytecode object's length exceeds 2.
  On failure:
    - Returns nothing (`undefined`).
- Returns nothing (`undefined`).

*Source: [solidity.ts:789–809](../../../../../packages/vibestack/src/targets/solidity.ts#L789-L809)*

### `replaySolidityOwner(req)`

*Takes `req` (`ReplayRequest`); asynchronously returns `StageOutcome`.*

```mermaid
flowchart TD
    s1(["replaySolidityOwner"])
    s2{"!fs.existsSync(path.join(req.ownerDir, foun…?"}
    s1 --> s2
    s3["Return { ok: false, summary: no foundry.tom…"]
    s2 -- "Yes" --> s3
    s4["findBinary(forge, foundryExtraDirs())"]
    s2 --> s4
    s5{"the forge exe is missing?"}
    s4 --> s5
    s6["Return { ok: false, summary: forge is not i…"]
    s5 -- "Yes" --> s6
    s7["toSolidityPascal(req.spec.name)"]
    s5 --> s7
    s8["Set custom harness direction"]
    s7 --> s8
    s9["Set direction replay path"]
    s8 --> s9
    s10["Builds path from req.ownerDir / relReplayPath"]
    s9 --> s10
    s11{"!fs.existsSync(absReplayPath)?"}
    s10 --> s11
    s12["Return { ok: false, summary: missing genera…"]
    s11 -- "Yes" --> s12
    s13["Set fixture"]
    s11 --> s13
    s14["Protected scope + error handlers"]
    s13 --> s14
    s15{"the fixture's step count is 0?"}
    s14 --> s15
    s16["Return { ok: true, summary: Foundry replay …"]
    s15 -- "Yes" --> s16
    s17["Set replay artifact"]
    s15 --> s17
    s18["chunkSolidityReplaySteps(fixture.steps)"]
    s17 --> s18
    s19["digest(payloads.join(\n))"]
    s18 --> s19
    s20["fingerprintSolidity(req.ownerDir)"]
    s19 --> s20
    s21["solidityInputFingerprint(req.ownerDir, tests,…"]
    s20 --> s21
    s22["path.relative(req.root, req.ownerDir).replace…"]
    s21 --> s22
    s23["Set kept"]
    s22 --> s23
    s24["Set ok summary"]
    s23 --> s24
    s25{"the kept exists and recallboolean(req.memor…?"}
    s24 --> s25
    s26["Return { ok: true, summary: ${okSummary} (c…"]
    s25 -- "Yes" --> s26
```

- Returns an object containing `ok`, `summary`, and `cacheable` if `!fs.existsSync(path.join(req.ownerDir, "foundry.toml"))`.
- Calls `findBinary("forge", foundryExtraDirs())`.
- Returns an object containing `ok`, `summary`, and `detail` if the forge exe is missing.
- Calls `toSolidityPascal(req.spec.name)`.
- Sets the custom harness direction to ``test/${pascalName}ReplayHarness.t.sol``.
- Sets the direction replay path to the custom harness direction when `fs.existsSync(path.join(req.ownerDir, customHarnessRel))`, otherwise ``test…`.
- Builds a temporary path alongside the destination.
- Returns an object containing `ok`, `summary`, and `relReplayPath` if `!fs.existsSync(absReplayPath)`.
- Sets the fixture to nothing (`undefined`).
- Tries to updates the fixture to `normalizeSolidityReplayFixture(req.model.ir, req.traces)`; if that fails, returns an object containing `ok` and `summary`.
- Returns an object containing `ok`, `summary`, and `cacheable` if the fixture's step count is 0.
- Sets the replay artifact to whether `fixture.allEventsHaveArgs` and `relReplayPath.startsWith("test/gen/") ? findZeroArgRep…`.
- Calls `chunkSolidityReplaySteps(fixture.steps)`.
- Calls `digest(payloads.join("\n"))`.
- Awaits `fingerprintSolidity(req.ownerDir)`.
- Calls `solidityInputFingerprint(req.ownerDir, "tests", "normal")`.
- Calls `path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/")`.
- Sets the kept to `inputs ? await entry(req.root, "action", `solidity-replay:${relOwner}:${req.spec.na…`.
- Sets the ok summary to ``Foundry replay agrees with Quint on ${req.traces.length} traces``.
- Returns an object containing `ok`, `summary`, `okSummary`, and `cacheable` if the kept exists and `recall<boolean>(req.memory, kept)`.
- Helper **`runChunk(payload)`:**
  - Awaits `exec( forgeExe, ["test", "--match-path", relReplayPath, "--json"], req.ownerDir, { ...p…`.
  - Calls `parseForgeTestJson(r.stdout)`.
  - Sets the ok to whether the r's status is 0 and the r's stopped is missing and the parsed's failed is 0 and the parsed's passed exceeds 0.
  - When the ok is missing:
    - Sets the detail to `parsed.failures.join("\n")` when `parsed.failures.length`, otherwise ``${r.stdout}\n${r.stderr}`.tr…`.
    - Returns an object containing `ok`, `summary`, and `detail`.
  - Returns nothing (`undefined`).
- Awaits `runChunk(payloads[0]!)`.
- Returns the first fail if the first fail exists.
- When the payloads' length exceeds 1:
  - Runs `payloads.slice(1).map((payload) => runChunk(payload))` concurrently.
  - Finds the entry in the rest fails `(f): f is StageOutcome => Boolean(f)`.
  - Returns the failed if the failed exists.
- If the kept exists, calls `store(req.memory, kept, true)`.
- Returns an object containing `ok`, `summary`, and `cacheable`.

*Source: [solidity.ts:811–917](../../../../../packages/vibestack/src/targets/solidity.ts#L811-L917)*

### `verifyForgeDeployScript(ownerDir, forgeExe, signal?)`

*Takes `ownerDir` (text), `forgeExe` (text), and optional `signal` (`AbortSignal`); asynchronously returns optional `StageOutcome`.*

- Builds a temporary path alongside the destination.
- Returns nothing (`undefined`) if `!fs.existsSync(scriptPath)`.
- Awaits `exec(forgeExe, ["script", "script/Deploy.s.sol", "--offline"], ownerDir, process.env, u…`.
- Returns nothing (`undefined`) if the r's status is 0 and the r's stopped is missing.
- Trims whitespace from ``${r.stdout}\n${r.stderr}``.
- Returns an object containing `ok` and `summary`.

*Source: [solidity.ts:919–935](../../../../../packages/vibestack/src/targets/solidity.ts#L919-L935)*

### `forgeTestArgsForMode(mode)`

*Takes `mode` (`TestProfile`); returns list of text.*

Returns `["test", "--json", "--fuzz-runs", mode === "nightly" ? "2048" : "256"]`.

*Source: [solidity.ts:937–939](../../../../../packages/vibestack/src/targets/solidity.ts#L937-L939)*

### `testSolidityOwner(req)`

*Takes `req` (`TestRequest`); asynchronously returns optional `StageOutcome`.*

```mermaid
flowchart TD
    s1(["testSolidityOwner"])
    s2["prepareFoundryStage(req.ownerDir, tests, req.…"]
    s1 --> s2
    s3{"the prep is missing or ok in prep?"}
    s2 --> s3
    s4["Return prep"]
    s3 -- "Yes" --> s4
    s5["Set { forgeExe, fp, inputs }"]
    s3 --> s5
    s6["Set kept"]
    s5 --> s6
    s7{"the kept exists and recallboolean(req.memor…?"}
    s6 --> s7
    s8["Return { ok: true, summary: Foundry tests p…"]
    s7 -- "Yes" --> s8
    s9["exec(forgeExe, forgeTestArgsForMode(req.mode)…"]
    s7 --> s9
    s10["Set ok"]
    s9 --> s10
    s11["parseForgeTestJson(r.stdout)"]
    s10 --> s11
    s12{"the ok is missing?"}
    s11 --> s12
    s13["Handle branch"]
    s12 -- "Yes" --> s13
    s14["verifyForgeDeployScript(req.ownerDir, forgeEx…"]
    s12 --> s14
    s15{"the deploy failure exists?"}
    s14 --> s15
    s16["Return deployFailure"]
    s15 -- "Yes" --> s16
    s17{"the kept exists?"}
    s15 --> s17
    s18["store(req.memory, kept, true)"]
    s17 -- "Yes" --> s18
    s19(["Return { ok: true, summary: Foundry tests …"])
    s17 --> s19
```

- Awaits `prepareFoundryStage(req.ownerDir, "tests", req.mode)`.
- Returns the prep if the prep is missing or `"ok" in prep`.
- Sets `{ forgeExe, fp, inputs }` to the prep.
- Sets the kept to whether the request's fresh is missing and `inputs ? await entry(req.root, "tests", req.dirPrefix, { format: "sol…`.
- Returns an object containing `ok`, `summary`, `detail`, and `cacheable` if the kept exists and `recall<boolean>(req.memory, kept)`.
- Awaits `exec(forgeExe, forgeTestArgsForMode(req.mode), req.ownerDir, process.env, undefined, re…`.
- Sets the ok to whether the r's status is 0 and the r's stopped is missing.
- Calls `parseForgeTestJson(r.stdout)`.
- When the ok is missing:
  - Sets the detail to `parsed.failures.join("\n")` when `parsed.failures.length`, otherwise ``${r.stdout}\n${r.stderr}`.tr…`.
  - Returns an object containing `ok`, `summary`, and `detail`.
- Awaits `verifyForgeDeployScript(req.ownerDir, forgeExe, req.memory.actionSignal)`.
- Returns the deploy failure if the deploy failure exists.
- If the kept exists, calls `store(req.memory, kept, true)`.
- Returns an object containing `ok` and `summary`.

*Source: [solidity.ts:941–975](../../../../../packages/vibestack/src/targets/solidity.ts#L941-L975)*

### `parseSlitherJson(stdout)`

*Takes `stdout` (text); returns `SolidityAuditResult`.*

```mermaid
flowchart TD
    s1(["parseSlitherJson"])
    s2["Trims whitespace from stdout"]
    s1 --> s2
    s3["trimmed.indexOf({)"]
    s2 --> s3
    s4{"the start is below 0?"}
    s3 --> s4
    s5["Return { ok: false, tool: slither, findings…"]
    s4 -- "Yes" --> s5
    s6["Protected scope + error handlers"]
    s4 --> s6
```

- Trims whitespace from `stdout`.
- Calls `trimmed.indexOf("{")`.
- Returns an object containing `ok`, `tool`, `findings`, `severity`, and `check` if the start is below 0.
- Tries the following:
  - Parses `trimmed.slice(start)` as JSON.
  - Returns an object containing `ok`, `tool`, `findings`, `severity`, and `check` if the parsed is missing or the parsed is not an object or the parsed's results is missing or the parsed's results is not an object.
  - Sets the detectors to the parsed's results detectors when the parsed's results detectors is an array, otherwise an empty list.
  - Transforms each item of `detectors
      .filter((d) => d.impact === "High" || d.impact === "Medium")`.
  - Returns an object containing `ok`, `tool`, and `findings`.
  If `error (error)` occurs:
    - Returns an object containing `ok`, `tool`, `findings`, `severity`, and `check`.

*Source: [solidity.ts:977–1018](../../../../../packages/vibestack/src/targets/solidity.ts#L977-L1018)*

### `parseAderynJson(jsonText)`

*Takes `jsonText` (text); returns `SolidityAuditResult`.*

- Tries the following:
  - Parses `jsonText` as JSON.
  - Returns an object containing `ok`, `tool`, `findings`, `severity`, and `check` if the parsed is missing or the parsed is not an object or the parsed is an array or the parsed's high issues issues is not an array.
  - Sets the raw issues to the parsed's high issues issues.
  - Transforms each item of the raw issues.
  - Returns an object containing `ok`, `tool`, and `findings`.
  If `error (error)` occurs:
    - Returns an object containing `ok`, `tool`, `findings`, `severity`, and `check`.

*Source: [solidity.ts:1020–1050](../../../../../packages/vibestack/src/targets/solidity.ts#L1020-L1050)*

### `runSolidityStaticAudit(req, tool)`

*Takes `req` (`VerifyRequest`) and `tool` ("slither" or "aderyn"); asynchronously returns `StageOutcome`.*

```mermaid
flowchart TD
    s1(["runSolidityStaticAudit"])
    s2["findBinary(tool, foundryExtraDirs())"]
    s1 --> s2
    s3{"the exe is missing?"}
    s2 --> s3
    s4["Boolean(process.env.CI)"]
    s3 -- "Yes" --> s4
    s5["lookupSolidityVerifyCache( req, solidity-veri…"]
    s3 --> s5
    s6{"the cached exists?"}
    s5 --> s6
    s7["Return cached"]
    s6 -- "Yes" --> s7
    s8{"the tool is slither?"}
    s6 --> s8
    s9["exec( exe, [., --foundry-ignore-compile, --…"]
    s8 -- "Yes" --> s9
    s10["cacheDirectory(req.root)"]
    s8 --> s10
    s11["Creates directory cacheDir"]
    s10 --> s11
    s12["Builds path from cacheDir / aderyn-${digest(r…"]
    s11 --> s12
    s13["exec( exe, [., --src, src, --path-excludes, g…"]
    s12 --> s13
    s14{"r.stopped or the r's status is not 0 and !f…?"}
    s13 --> s14
    s15["Trims whitespace from ${r.stdout}\n${r.stde…"]
    s14 -- "Yes" --> s15
    s16["Set report text"]
    s14 --> s16
    s17["parseAderynJson(reportText)"]
    s16 --> s17
    s18{"the parsed's ok is missing?"}
    s17 --> s18
    s19["Return { ok: false, summary: Aderyn found $…"]
    s18 -- "Yes" --> s19
    s20["Set ok summary"]
    s18 --> s20
    s21{"the kept exists?"}
    s20 --> s21
    s22["store(req.memory, kept, okSummary)"]
    s21 -- "Yes" --> s22
    s23(["Return { ok: true, summary: okSummary, det…"])
    s21 --> s23
```

- Calls `findBinary(tool, foundryExtraDirs())`.
- When the exe is missing:
  - Calls `Boolean(process.env.CI)`.
  - Sets the install cmd to "cargo install aderyn" when the tool is "aderyn", otherwise "pip install slither-analyzer".
  - Returns an object containing `ok`, `summary`, and `tool`.
- Awaits `lookupSolidityVerifyCache( req, `solidity-verify-${tool}`, `solidity-verify-${tool}-v1`…`.
- Returns the cached if the cached exists.
- When the tool is "slither":
  - Awaits `exec( exe, [".", "--foundry-ignore-compile", "--exclude-dependencies", "--filter-paths"…`.
  - Calls `parseSlitherJson(r.stdout)`.
  - Returns an object containing `ok` and `summary` if the parsed's ok is missing.
  - When `r.stopped` or the r's status is not 0 and `!r.stdout.includes('"results"')`:
    - Trims whitespace from ``${r.stdout}\n${r.stderr}``.
    - Returns an object containing `ok`, `summary`, and `detail`.
  - Sets the ok summary to "Slither static audit passed (0 high/medium findings)".
  - If the kept exists, calls `store(req.memory, kept, okSummary)`.
  - Returns an object containing `ok`, `summary`, `detail`, and `cacheable`.
- Calls `cacheDirectory(req.root)`.
- Creates directory `cacheDir`.
- Builds a temporary path alongside the destination.
- Awaits `exec( exe, [".", "--src", "src", "--path-excludes", "gen/", "--skip-build", "--skip-clo…`.
- When `r.stopped` or the r's status is not 0 and `!fs.existsSync(reportPath)`:
  - Trims whitespace from ``${r.stdout}\n${r.stderr}``.
  - Returns an object containing `ok`, `summary`, and `detail`.
- Sets the report text to `fs.readFileSync(reportPath, "utf8")` when `fs.existsSync(reportPath)`, otherwise "{}".
- Calls `parseAderynJson(reportText)`.
- Returns an object containing `ok` and `summary` if the parsed's ok is missing.
- Sets the ok summary to "Aderyn static audit passed (0 high findings)".
- If the kept exists, calls `store(req.memory, kept, okSummary)`.
- Returns an object containing `ok`, `summary`, `detail`, and `cacheable`.

*Source: [solidity.ts:1052–1144](../../../../../packages/vibestack/src/targets/solidity.ts#L1052-L1144)*

### `lookupSolidityVerifyCache(req, keyName, format, isNightly, extra)`

*Takes `req` (`VerifyRequest`), `keyName` (text), `format` (text), `isNightly` (yes/no flag), and `extra` (map from text to text); asynchronously returns `{ kept: Awaited<ReturnType<typeof entry>> | undefined; cached?: StageOutcome; }`.*

- Awaits `fingerprintSolidity(req.ownerDir)`.
- Calls `solidityInputFingerprint(req.ownerDir, "tests", isNightly ? "nightly" : "normal")`.
- Sets the kept to `inputs ? await entry(req.root, "action", `${keyName}:${req.dirPrefix}`, { format, f…`.
- Sets the cached summary to `recall<string>(req.memory, kept)` when the kept exists, otherwise nothing (`undefined`).
- Returns `cachedSummary ? { kept, cached: { ok: true, summary: `${cachedSummary} (cached)`, detail:…`.

*Source: [solidity.ts:1146–1167](../../../../../packages/vibestack/src/targets/solidity.ts#L1146-L1167)*

### `runSolidityAuditSelection(req, selector)`

*Takes `req` (`VerifyRequest`) and `selector` (text); asynchronously returns optional `StageOutcome`.*

```mermaid
flowchart TD
    s1(["runSolidityAuditSelection"])
    s2{"the selector is slither or the selector is …?"}
    s1 --> s2
    s3["runSolidityStaticAudit(req, selector)"]
    s2 -- "Yes" --> s3
    s4["Boolean(findBinary(aderyn, foundryExtraDirs()…"]
    s2 --> s4
    s5["Boolean(findBinary(slither, foundryExtraDirs(…"]
    s4 --> s5
    s6{"the has aderyn is missing and the has slith…?"}
    s5 --> s6
    s7["Return selector === audit ? runSolidityStat…"]
    s6 -- "Yes" --> s7
    s8["Set tools"]
    s6 --> s8
    s9{"the has aderyn exists?"}
    s8 --> s9
    s10["Appends aderyn to tools"]
    s9 -- "Yes" --> s10
    s11{"the has slither exists?"}
    s9 --> s11
    s12["Appends slither to tools"]
    s11 -- "Yes" --> s12
    s13["concurrent"]
    s11 --> s13
    s14["Finds the matching item in outcomes ((res) = …"]
    s13 --> s14
    s15{"the failed exists?"}
    s14 --> s15
    s16["Return failed"]
    s15 -- "Yes" --> s16
    s17(["Return { ok: true, summary: outcomes.map((…"])
    s15 --> s17
```

- If the selector is "slither" or the selector is "aderyn", delegates to `runSolidityStaticAudit(req, selector)`.
- Calls `Boolean(findBinary("aderyn", foundryExtraDirs()))`.
- Calls `Boolean(findBinary("slither", foundryExtraDirs()))`.
- Returns whether the selector is `"audit" ? runSolidityStaticAudit(req, "aderyn") : undefined` if the has aderyn is missing and the has slither is missing.
- Sets the tools to an empty list.
- If the has aderyn exists, appends "aderyn" to the tools.
- If the has slither exists, appends "slither" to the tools.
- Runs `tools.map((tool) => runSolidityStaticAudit(req, tool))` concurrently.
- Finds the entry in the outcomes where its ok is missing.
- Returns the failed when the failed exists, otherwise returns an object containing `ok`, `summary`, and `detail`.

*Source: [solidity.ts:1169–1190](../../../../../packages/vibestack/src/targets/solidity.ts#L1169-L1190)*

### `runSymbolicSolidityVerify(req, verifyMode, isNightly)`

*Takes `req` (`VerifyRequest`), `verifyMode` ("halmos" or "kontrol"), and `isNightly` (yes/no flag); asynchronously returns `StageOutcome`.*

```mermaid
flowchart TD
    s1(["runSymbolicSolidityVerify"])
    s2{"the verify mode is kontrol?"}
    s1 --> s2
    s3["findBinary(kontrol, foundryExtraDirs())"]
    s2 -- "Yes" --> s3
    s4["findBinary(halmos, foundryExtraDirs())"]
    s2 --> s4
    s5{"the halmos exe is missing?"}
    s4 --> s5
    s6["Boolean(process.env.CI)"]
    s5 -- "Yes" --> s6
    s7{"the request's owner directory does not have…?"}
    s5 --> s7
    s8["Return { ok: true, summary: Halmos found no…"]
    s7 -- "Yes" --> s8
    s9["Set loop bound"]
    s7 --> s9
    s10["lookupSolidityVerifyCache( req, solidity-veri…"]
    s9 --> s10
    s11{"the cached exists?"}
    s10 --> s11
    s12["Return cached"]
    s11 -- "Yes" --> s12
    s13["exec( halmosExe, [--root, req.ownerDir, --sol…"]
    s11 --> s13
    s14["Trims whitespace from ${r.stdout}\n${r.stderr}"]
    s13 --> s14
    s15["parseHalmosOutput(output)"]
    s14 --> s15
    s16["Set ok"]
    s15 --> s16
    s17{"the ok is missing?"}
    s16 --> s17
    s18["Handle branch"]
    s17 -- "Yes" --> s18
    s19["Set ok summary"]
    s17 --> s19
    s20{"the kept exists?"}
    s19 --> s20
    s21["store(req.memory, kept, okSummary)"]
    s20 -- "Yes" --> s21
    s22(["Return { ok: true, summary: okSummary, det…"])
    s20 --> s22
```

- When the verify mode is "kontrol":
  - Calls `findBinary("kontrol", foundryExtraDirs())`.
  - When the kontrol exe is missing:
    - Calls `Boolean(process.env.CI)`.
    - Returns an object containing `ok` and `summary`.
  - Awaits `lookupSolidityVerifyCache( req, "solidity-verify-kontrol", "solidity-verify-kontrol-v1"…`.
  - Returns the cached if the cached exists.
  - Sets the arguments to `["prove", "--max-depth", "1000"]` when the is nightly exists, otherwise `["prove"]`.
  - Awaits `exec(kontrolExe, args, req.ownerDir, process.env, undefined, req.memory.actionSignal)`.
  - Trims whitespace from ``${r.stdout}\n${r.stderr}``.
  - Sets the ok to whether the r's status is 0 and the r's stopped is missing.
  - Sets the ok summary to ``Kontrol proofs verified${isNightly ? " (nightly)" : ""}``.
  - If the ok exists and the kept exists, calls `store(req.memory, kept, okSummary)`.
  - Returns an object containing `ok` and `detail`.
- Calls `findBinary("halmos", foundryExtraDirs())`.
- When the halmos exe is missing:
  - Calls `Boolean(process.env.CI)`.
  - Returns an object containing `ok` and `summary`.
- Returns an object containing `ok`, `summary`, `detail`, and `cacheable` if the request's owner directory does not have halmos tests.
- Sets the loop bound to "4" when the is nightly exists, otherwise "2".
- Awaits `lookupSolidityVerifyCache( req, "solidity-verify", "solidity-verify-halmos-v1", isNight…`.
- Returns the cached if the cached exists.
- Awaits `exec( halmosExe, ["--root", req.ownerDir, "--solver-timeout-assertion", "30000", "--loo…`.
- Trims whitespace from ``${r.stdout}\n${r.stderr}``.
- Calls `parseHalmosOutput(output)`.
- Sets the ok to whether the r's status is 0 and the r's stopped is missing and `parsed.ok`.
- When the ok is missing:
  - Sets the rule origins to `new Map<string, string>()`.
  - Walks through each model in `req.models.values()`:
    - Walks through each rule in `[...model.always, ...model.steps.map((s) => s.name)]`:
      - Calls `model.ir.origin(rule)`.
      - If the orig exists, updates `Stores `rule.toLowerCase()` → ``${model.source}, "${orig.rule}"`` in `ruleOrigins``.
  - Transforms each item of the parsed's counterexamples.
  - Returns an object containing `ok`, `summary`, and `detail`.
- Sets the ok summary to ``Halmos verified ${parsed.passed} check(s) (loop bound ${loopBound})``.
- If the kept exists, calls `store(req.memory, kept, okSummary)`.
- Returns an object containing `ok`, `summary`, `detail`, and `cacheable`.

*Source: [solidity.ts:1192–1305](../../../../../packages/vibestack/src/targets/solidity.ts#L1192-L1305)*

### `verifySolidityOwner(req)`

*Takes `req` (`VerifyRequest`); asynchronously returns optional `StageOutcome`.*

```mermaid
flowchart TD
    s1(["verifySolidityOwner"])
    s2["Set verify mode"]
    s1 --> s2
    s3["Set audit mode"]
    s2 --> s3
    s4{"the verify mode is slither or the verify mo…?"}
    s3 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6{"the verify mode is neither halmos nor kontr…?"}
    s4 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8["Set is nightly"]
    s6 --> s8
    s9["Set wants audit"]
    s8 --> s9
    s10["concurrent"]
    s9 --> s10
    s11{"the symbolic response's ok is missing?"}
    s10 --> s11
    s12["Return symbolicRes"]
    s11 -- "Yes" --> s12
    s13{"the audit response exists and the audit res…?"}
    s11 --> s13
    s14["Return auditRes"]
    s13 -- "Yes" --> s14
    s15{"the audit response exists?"}
    s13 --> s15
    s16["Return { ok: true, summary: ${symbolicRes.s…"]
    s15 -- "Yes" --> s16
    s17(["Return symbolicRes"])
    s15 --> s17
```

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
- Returns an object containing `ok`, `summary`, and `detail` when the audit response exists, otherwise returns the symbolic response.

*Source: [solidity.ts:1307–1343](../../../../../packages/vibestack/src/targets/solidity.ts#L1307-L1343)*

### `solidityTarget`

*Returns `TargetBackend`.*

Sets the solidity target to an object containing `id`, `label`, and `mode`.

*Source: [solidity.ts:1345–1364](../../../../../packages/vibestack/src/targets/solidity.ts#L1345-L1364)*
