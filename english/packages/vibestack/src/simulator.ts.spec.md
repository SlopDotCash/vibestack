# Module Specification: `simulator.ts`

- **Source:** `packages/vibestack/src/simulator.ts` (TypeScript, rev `2018b1afdaf7`)
- **Coverage:** 26 explained · 1 partial · 1 opaque (28 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Job` | `cwd: string`, `args: string[]` — *Intent: What a job is asked of this process (run.ts, `serve`): a command and its arguments, in a directory that holds its files.* | `simulator.ts:L17` |
| export type | `Said` | { ready: true } \| { stream: "stdout" \| "stderr"; chunk: string } \| { status: number; retire?: true } — *Intent: What this process says while it runs: that it is ready, what a job writes, and how the job ended.* | `simulator.ts:L19` |

## Behaviors

### `TABLE` (exported value)

- **Contract (declared/inferred):** Returns `"table.json"`

**Execution sequence:**
1. Sets `TABLE` to `"table.json"`.

<details>
<summary>Details & Provenance (`simulator.ts:L13`, status: explained)</summary>

- Raw return type: `"table.json"`
- Source span: `packages/vibestack/src/simulator.ts:13-13` (offsets `716..750`, hash `3fffcd1191ce`)

</details>

### `compiledAs` (exported function)

- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${name}.expr.json``.

<details>
<summary>Details & Provenance (`simulator.ts:L14`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/simulator.ts:14-14` (offsets `751..815`, hash `cb9cb6ee880c`)

</details>

### `UNSERIALIZABLE` (value)

- **Contract (declared/inferred):** Returns `typeof UNSERIALIZABLE`

**Execution sequence:**
1. Stores as `UNSERIALIZABLE`: Calls `Symbol("unserializable")`.

<details>
<summary>Details & Provenance (`simulator.ts:L27`, status: explained)</summary>

- Raw return type: `typeof UNSERIALIZABLE`
- Source span: `packages/vibestack/src/simulator.ts:27-27` (offsets `1575..1623`, hash `dfcfeca74eb8`)

</details>

### `readTableBuffer` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `Buffer`

**Execution sequence:**
1. Stores as `stat`: Calls `fs.statSync(file, { bigint: true })`.
2. Sets `key` to ``${stat.dev}:${stat.ino}:${stat.size}:${stat.mtimeNs}:${stat.ctimeNs}``.
3. Stores as `hit`: Calls `tableCache.get(key)`.
4. **If** `hit`:
   1. Mutates state: Removes `key` from `tableCache`.
   2. Mutates state: Stores `key` → `hit` in `tableCache`.
   3. Returns `hit`.
5. Stores as `buf`: Calls `fs.readFileSync(file)`.
6. **If** `buf.length <= TABLE_CACHE_MAX_BYTES`:
   1. **Loops (while)** over `tableCache.size >= TABLE_CACHE_MAX_ENTRIES || tableCacheByt…`:
      1. Sets `oldest` to `tableCache.keys().next().value`.
      2. **If** `oldest === undefined`:
         1. **[Opaque expression]** `break;` (`simulator.ts:L45`).
      3. Mutates state: tableCacheBytes -= tableCache.get(oldest)!.length.
      4. Mutates state: Removes `oldest` from `tableCache`.
   2. Mutates state: Stores `key` → `buf` in `tableCache`.
   3. Mutates state: tableCacheBytes += buf.length.
7. Returns `buf`.

<details>
<summary>Details & Provenance (`simulator.ts:L32-L53`, status: explained)</summary>

- Raw return type: `Buffer`
- Source span: `packages/vibestack/src/simulator.ts:32-53` (offsets `1697..2477`, hash `cf72b80833cd`)

</details>

### `loadParser` (value)

- **Contract (declared/inferred):** Returns `() => Promise<{ load: typeof CliCommands.load; parse: typeof CliCommands.parse; typecheck: typeof CliCommands.typecheck; toExpr: typeof CliHelpers.toExpr; writeOutputToJson: typeo…`

**Execution sequence:**
1. Stores as `loadParser`: Calls `(() => { let pending: Promise<{ load: typeof CliCommands.load; parse: typeof CliCommand…`.

<details>
<summary>Details & Provenance (`simulator.ts:L55-L79`, status: explained)</summary>

- Raw return type: `() => Promise<{ load: typeof CliCommands.load; parse: typeof CliCommands.parse; typecheck: typeof CliCommands.typecheck; toExpr: typeof CliHelpers.toExpr; writeOutputToJson: typeo…`
- Source span: `packages/vibestack/src/simulator.ts:55-79` (offsets `2479..3723`, hash `9b172e14b17b`)

</details>

### `loadJsonBig` (value)

- **Contract (declared/inferred):** Returns `() => Promise<any>`

**Execution sequence:**
1. Stores as `loadJsonBig`: Calls `(() => { let pending: Promise<typeof JsonHelper.parseJsonBig> | undefined; return () =>…`.

<details>
<summary>Details & Provenance (`simulator.ts:L81-L84`, status: explained)</summary>

- Raw return type: `() => Promise<any>`
- Source span: `packages/vibestack/src/simulator.ts:81-84` (offsets `3725..3939`, hash `6001786875ee`)

</details>

### `getEvaluatorPath` (value)

- **Contract (declared/inferred):** Returns `() => Promise<string>`

**Execution sequence:**
1. Stores as `getEvaluatorPath`: Calls `(() => { let binaryManager: Promise<typeof BinaryManager> | undefined; let cachedPath: …`.

<details>
<summary>Details & Provenance (`simulator.ts:L86-L96`, status: explained)</summary>

- Raw return type: `() => Promise<string>`
- Source span: `packages/vibestack/src/simulator.ts:86-96` (offsets `3941..4405`, hash `0bca2d8aa41d`)

</details>

### `typecheck` (function)

- **Author intent (jsdoc):** `quint typecheck --out <out> <input>`: the IR, or the errors, written where the CLI writes them.
- **Inputs:** `input: string`, `out: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<1 | 0>`

**Execution sequence:**
1. Stores as `quint`: Awaits `loadParser()`.
2. Stores as `typed`: Awaits `(await (await quint.load({ input, out })).asyncChain(quint.parse)).asyncChain(quint.typ…`.
3. Calls `quint.writeOutputToJson(out, typed.isRight() ? typed.value : typed.value.stage)`.
4. Returns `typed.isRight() ? 0 : 1`.

<details>
<summary>Details & Provenance (`simulator.ts:L99-L104`, status: explained)</summary>

- Raw return type: `Promise<1 | 0>`
- Source span: `packages/vibestack/src/simulator.ts:99-104` (offsets `4511..4838`, hash `acee40fc364a`)

</details>

### `compile` (function)

- **Inputs:** `input: string`, `main: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `quint`: Awaits `loadParser()`.
2. Stores as `typed`: Calls `(await quint.typecheck((await quint.parse((await quint.load({ input, main })).unwrap())…`.
3. Sets `names` to `typed.modules.find((m) => m.name === main)?.declarations.flatMap((d) => (d.kind ===…`.
4. **Loops (for-of)** over `const name of names`:
   1. Calls `fs.writeFileSync(compiledAs(name), quint.json.stringify(quint.toExpr(typed, name).unwra…`.
5. Calls `fs.writeFileSync(TABLE, quint.json.stringify(typed.resolver.table, quint.bigintCheckerR…`.
6. Returns `0`.

<details>
<summary>Details & Provenance (`simulator.ts:L106-L114`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/simulator.ts:106-114` (offsets `4840..5544`, hash `e96ebc38bf4e`)

</details>

### `VALUES` (exported value)

- **Author intent (jsdoc):** The file an `evaluate` writes: one state, whose fields are the values asked for.
- **Contract (declared/inferred):** Returns `"values.itf.json"`

**Execution sequence:**
1. Sets `VALUES` to `"values.itf.json"`.

<details>
<summary>Details & Provenance (`simulator.ts:L117`, status: explained)</summary>

- Raw return type: `"values.itf.json"`
- Source span: `packages/vibestack/src/simulator.ts:117-117` (offsets `5634..5674`, hash `12611f42ee83`)

</details>

### `evaluate` (function)

- **Author intent (jsdoc):** `evaluate <input> --main <module> --out <ir>`: the IR of a typecheck, or its errors, where a typecheck writes them; and, where there is no error, the value of every `pure val` of the module named `eval_…`, as one state of a trace. Quint evaluates them here, in this process: nothing is simulated.
- **Inputs:** `input: string`, `main: string`, `out: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<1 | 0 | 2>`

**Execution sequence:**
1. Stores as `quint`: Awaits `loadParser()`.
2. Stores as `typed`: Awaits `(await (await quint.load({ input, main, out })).asyncChain(quint.parse)).asyncChain(qui…`.
3. Calls `quint.writeOutputToJson(out, typed.isRight() ? typed.value : typed.value.stage)`.
4. **If** `typed.isLeft()`:
   1. Returns `1`.
5. Sets `names` to `typed.value.modules.find((m) => m.name === main)?.declarations.flatMap((d) => (d.ki…`.
6. Stores as `[{ Evaluator }, { newTraceRecorder }, {…`: **Runs concurrently**: `import("@informalsystems/quint/dist/src/runtime/impl/evalua…`, `import("@informalsystems/quint/dist/src/runtime/trace.js")`, `import("@informalsystems/quint/dist/src/rng.js")`, `import("@informalsystems/quint/dist/src/itf.js")`, `import("@informalsystems/quint/dist/src/ir/IRprinting.js")`
7. Stores as `rng`: Calls `newRng(1n)`.
8. Sets `evaluator` to `new Evaluator(typed.value.resolver.table, newTraceRecorder(0, rng, 1), rng)`.
9. Stores as `asked`: Calls `quint.toExpr(typed.value, `{ ${names.map((name) => `${name}: ${name}`).join(", ")} }`).…`.
10. Stores as `state`: Calls `evaluator.evaluate(asked)`.
11. **If** `state.isLeft()`:
   1. **Loops (for-of)** over `const name of names`:
      1. Stores as `one`: Calls `evaluator.evaluate(quint.toExpr(typed.value, name).unwrap())`.
      2. **If** `one.isLeft()`:
         1. Calls `console.error(`error: ${name}: ${one.value.message ?? one.value.code}`)`.
   2. Returns `2`.
12. Stores as `trace`: Calls `toItf(names, [state.value])`.
13. **If** `trace.isLeft()`:
   1. Calls `console.error(`error: ${trace.value}`)`.
   2. Returns `2`.
14. Sets `record` to `state.value`.
15. **If** `record.kind !== "app" || record.opcode !== "Rec"`:
   1. **Throws** `new Error("Quint did not return the requested record")`.
16. Sets `literals` to `{}`.
17. **Loops (for)** over `let i = 0; i < record.args.length; i += 2`:
   1. Sets `field` to `record.args[i]`.
   2. **If** `field.kind !== "str"`:
      1. **Throws** `new Error("Quint returned an unnamed result")`.
   3. Mutates state: literals[field.value] = expressionToString(record.args[i + 1]).
18. Calls `fs.writeFileSync(VALUES, quint.json.stringify({ ...trace.value, literals }, quint.bigin…`.
19. Returns `0`.

<details>
<summary>Details & Provenance (`simulator.ts:L124-L164`, status: explained)</summary>

- Raw return type: `Promise<1 | 0 | 2>`
- Source span: `packages/vibestack/src/simulator.ts:124-164` (offsets `5990..8283`, hash `cb9f52231ce0`)

</details>

### `expandOutItf` (function)

- **Inputs:** `template: string`, `index: number`, `autoAppend: boolean`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `template.includes("{seq}")`:
   1. Returns result of: Calls `template.replaceAll("{seq}", String(index))`.
2. **If** `autoAppend`:
   1. Stores as `parts`: Calls `template.split(".")`.
   2. Mutates state: parts[0] += `${index}`.
   3. Returns result of: Calls `parts.join(".")`.
3. Returns `template`.

<details>
<summary>Details & Provenance (`simulator.ts:L166-L174`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/simulator.ts:166-174` (offsets `8285..8596`, hash `dfb194edab1e`)

</details>

### `bigIntText` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `typeof value === "bigint"`:
   1. Returns result of: Calls `value.toString()`.
2. **If** `typeof value === "number"`:
   1. Returns ``${BigInt(value)}``.
3. **If** `typeof value === "string"`:
   1. Returns ``${BigInt(value)}``.
4. **If** `value !== null && typeof value === "object"`:
   1. Sets `bn` to `value`.
   2. **If** `(bn._isBigNumber === true || bn.isBigNumber === true) && typeof bn.toFixed === …`:
      1. Returns ``${BigInt(bn.toFixed(0))}``.
5. Returns `undefined`.

<details>
<summary>Details & Provenance (`simulator.ts:L176-L187`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/simulator.ts:176-187` (offsets `8598..9255`, hash `44d46b9cd20c`)

</details>

### `normalizeItf` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. **If** `typeof value === "boolean" || typeof value === "string"`:
   1. Returns `value`.
2. **If** `typeof value === "number" || typeof value === "bigint"`:
   1. Returns `{ "#bigint": `${BigInt(value)}` }`.
3. **If** `Array.isArray(value)`:
   1. Sets `out` to `new Array(value.length)`.
   2. **Loops (for)** over `let i = 0; i < value.length; i++`:
      1. Stores as `item`: Calls `normalizeItf(value[i])`.
      2. **If** `item === UNSERIALIZABLE`:
         1. Returns `UNSERIALIZABLE`.
      3. Mutates state: out[i] = item.
   3. Returns `out`.
4. **If** `value !== null && typeof value === "object"`:
   1. Stores as `bareBig`: Calls `bigIntText(value)`.
   2. **If** `bareBig !== undefined`:
      1. Returns `{ "#bigint": bareBig }`.
   3. Sets `obj` to `value`.
   4. **If** `obj["#bigint"] !== undefined`:
      1. Stores as `text`: Calls `bigIntText(obj["#bigint"])`.
      2. **If** `text === undefined`:
         1. **Throws** `new Error(`internal error: unhandled ITF #bigint ${String(obj["#bigint"])}`)`.
      3. Returns `{ "#bigint": text }`.
   5. **If** `obj["#tup"] !== undefined`:
      1. Sets `tup` to `obj["#tup"]`.
      2. Sets `out` to `new Array(tup.length)`.
      3. **Loops (for)** over `let i = 0; i < tup.length; i++`:
         1. Stores as `item`: Calls `normalizeItf(tup[i])`.
         2. **If** `item === UNSERIALIZABLE`:
            1. Returns `UNSERIALIZABLE`.
         3. Mutates state: out[i] = item.
      4. Returns `{ "#tup": out }`.
   6. **If** `obj["#set"] !== undefined`:
      1. Sets `set` to `obj["#set"]`.
      2. Sets `out` to `new Array(set.length)`.
      3. **Loops (for)** over `let i = 0; i < set.length; i++`:
         1. Stores as `item`: Calls `normalizeItf(set[i])`.
         2. **If** `item === UNSERIALIZABLE`:
            1. Returns `UNSERIALIZABLE`.
         3. Mutates state: out[i] = item.
      4. Returns `{ "#set": out }`.
   7. **If** `obj["#unserializable"] !== undefined`:
      1. Returns `UNSERIALIZABLE`.
   8. **If** `obj["#map"] !== undefined`:
      1. Sets `pairs` to `obj["#map"]`.
      2. Sets `out` to `new Array(pairs.length)`.
      3. **Loops (for)** over `let i = 0; i < pairs.length; i++`:
         1. Stores as `k`: Calls `normalizeItf(pairs[i][0])`.
         2. Stores as `v`: Calls `normalizeItf(pairs[i][1])`.
         3. **If** `k === UNSERIALIZABLE || v === UNSERIALIZABLE`:
            1. Returns `UNSERIALIZABLE`.
         4. Mutates state: out[i] = [k, v].
      4. Returns `{ "#map": out }`.
   9. Stores as `keys`: Calls `Object.keys(obj)`.
   10. **If** `keys.length === 1 && obj.tag !== undefined`:
      1. **If** `obj.tag === "UNIT"`:
         1. Returns `{ "#tup": [] }`.
      2. Stores as `tag`: Calls `normalizeItf(obj.tag)`.
      3. Returns `tag === UNSERIALIZABLE ? UNSERIALIZABLE : { tag }`.
   11. **If** `keys.length === 2 && obj.tag !== undefined && obj.value !== undefined`:
      1. Stores as `tag`: Calls `normalizeItf(obj.tag)`.
      2. Stores as `val`: Calls `normalizeItf(obj.value)`.
      3. Returns `tag === UNSERIALIZABLE || val === UNSERIALIZABLE ? UNSERIALIZABLE : { tag, value: val }`.
   12. Sets `out` to `{}`.
   13. **Loops (for)** over `let i = 0; i < keys.length; i++`:
      1. Sets `k` to `keys[i]`.
      2. **If** `k === "#meta" || k.startsWith("__")`:
         1. **[Opaque expression]** `continue;` (`simulator.ts:L256`).
      3. Stores as `v`: Calls `normalizeItf(obj[k])`.
      4. **If** `v === UNSERIALIZABLE`:
         1. Returns `UNSERIALIZABLE`.
      5. Mutates state: out[k] = v.
   14. Returns `out`.
5. **Throws** `new Error(`internal error: unhandled ITF value ${String(value)}`)`.

<details>
<summary>Details & Provenance (`simulator.ts:L189-L264`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/vibestack/src/simulator.ts:189-264` (offsets `9257..12273`, hash `33245fa7f006`)

</details>

### `run` (function)

- **Author intent (jsdoc):** What `quint run` does with the compiled harness: Quint's evaluator is given the table and expressions as compile wrote them, in the input Quint's own wrapper writes, and the traces it finds are written as `quint run --out-itf` writes them.
- **Inputs:** `input: string`, `o: { main: string; step: string; invariant: string…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<1 | 0 | 2>`

**Execution sequence:**
1. Sets `text` to `(file: string) => fs.readFileSync(file, "utf8")`.
2. Stores as `tableBuf`: Calls `readTableBuffer(TABLE)`.
3. Sets `prefix` to ``{"parsed":{"modules":[],"table":``.
4. Sets `suffix` to ``,"main":${JSON.stringify(o.main)},"init":${text(compiledAs("init"))},"step":${text…`.
5. Sets `evaluator` to `evaluating = spawn(await getEvaluatorPath(), ["simulate-from-stdin"], { stdio: ["pi…`.
6. Calls `evaluator.stdin!.on("error", () => {})`.
7. Calls `evaluator.stdin!.write(prefix)`.
8. Calls `evaluator.stdin!.write(tableBuf)`.
9. Calls `evaluator.stdin!.end(suffix)`.
10. Sets `stdoutChunks` to `[]`.
11. Sets `stdoutBytes` to `0`.
12. Sets `stdoutOverflow` to `false`.
13. Calls `evaluator.stdout!.on("data", (chunk: Buffer) => { stdoutBytes += chunk.length; if (stdo…`.
14. Sets `stderrChunks` to `[]`.
15. Sets `stderrBytes` to `0`.
16. Calls `evaluator.stderr!.on("data", (chunk: Buffer) => { if (stderrBytes >= MAX_EVALUATOR_STDE…`.
17. Sets `[code, killed]` to `new Promise<[number | null, NodeJS.Signals | null]>((settle) => { evaluator.once("e…`.
18. Mutates state: evaluating = undefined.
19. **If** `stdoutOverflow`:
   1. Calls `console.error(`error: Quint evaluator output exceeded ${MAX_EVALUATOR_STDOUT_BYTES} byt…`.
   2. Returns `2`.
20. Sets `answer` to `""`.
21. Sets `fullStdout` to `stdoutChunks.length === 1 ? stdoutChunks[0].toString("utf8") : Buffer.concat(stdout…`.
22. **Loops (for)** over `let start = 0; start < fullStdout.length; `:
   1. Stores as `nl`: Calls `fullStdout.indexOf("\n", start)`.
   2. Sets `end` to `nl < 0 ? fullStdout.length : nl`.
   3. Sets `lineEnd` to `end > start && fullStdout.charCodeAt(end - 1) === 13 ? end - 1 : end`.
   4. Sets `firstNonSpace` to `start`.
   5. **Loops (while)** over `firstNonSpace < lineEnd && fullStdout.charCodeAt(firstNonSp…`:
      1. Mutates state: Increments `firstNonSpace`.
   6. **If** `firstNonSpace < lineEnd && fullStdout.charCodeAt(firstNonSpace) === 123`:
      1. Mutates state: answer = fullStdout.slice(start, lineEnd).
      **Otherwise:**
         1. **If** `lineEnd > start || nl >= 0`:
            1. Calls `console.log(fullStdout.slice(start, lineEnd))`.
   7. **If** `nl < 0`:
      1. **[Opaque expression]** `break;` (`simulator.ts:L326`).
   8. Mutates state: start = nl + 1.
23. **If** `code !== 0 || killed`:
   1. **If** `stderrChunks.length`:
      1. Calls `console.error(Buffer.concat(stderrChunks).toString("utf8").trimEnd())`.
   2. Returns `2`.
24. Sets `result` to `NEEDS_JSON_BIG.test(answer) ? (await loadJsonBig())(answer) : JSON.parse(answer)`.
25. Sets `bestTraces` to `result.bestTraces`.
26. Sets `first` to `bestTraces[0]?.states.states[0]`.
27. **If** `first && o.itf`:
   1. Stores as `firstNormalized`: Calls `normalizeItf(first)`.
   2. **If** `firstNormalized !== UNSERIALIZABLE && firstNormalized !== null && typeof firstN…`:
      1. Stores as `baseVars`: Calls `Object.keys(firstNormalized)`.
      2. Sets `vars` to `o.mbt ? [...baseVars, "mbt::actionTaken", "mbt::nondetPicks"] : baseVars`.
      3. Stores as `cwd`: Calls `process.cwd()`.
      4. Sets `description` to ``Created by Quint on ${new Date().toString()}``.
      5. Stores as `timestamp`: Calls `Date.now()`.
      6. Stores as `bundleMode`: Calls `o.itf.endsWith("bundle.itf.json")`.
      7. Sets `bundledPayloads` to `[]`.
      8. **Loops (for)** over `let index = 0; index < bestTraces.length; index++`:
         1. Sets `trace` to `bestTraces[index]`.
         2. Sets `rawStates` to `trace.states.states`.
         3. Sets `states` to `[]`.
         4. Sets `ok` to `true`.
         5. **Loops (for)** over `let i = 0; i < rawStates.length; i++`:
            1. Sets `norm` to `index === 0 && i === 0 ? firstNormalized : normalizeItf(rawStates[i])`.
            2. **If** `norm === UNSERIALIZABLE || norm === null || typeof norm !== "object" || Array.i…`:
               1. Calls `console.error(`ITF conversion failed on ${index}: Unexpected expression`)`.
               2. Mutates state: ok = false.
               3. **[Opaque expression]** `break;` (`simulator.ts:L356`).
            3. Calls `states.push({ "#meta": { index: i }, ...(norm as Record<string, unknown>) })`.
         6. **If** `!ok`:
            1. **[Opaque expression]** `continue;` (`simulator.ts:L360`).
         7. Sets `payload` to `{ "#meta": { format: "ITF", "format-description": "https://apalache-mc.org/docs/adr…`.
         8. **If** `bundleMode`:
            1. Calls `bundledPayloads.push(payload)`.
            **Otherwise:**
               1. Stores as `filename`: Calls `expandOutItf(o.itf, index, o.traces > 1)`.
               2. Calls `fs.writeFileSync(path.resolve(cwd, filename), JSON.stringify(payload))`.
      9. **If** `bundleMode && bundledPayloads.length > 0`:
         1. Calls `fs.writeFileSync(path.resolve(cwd, o.itf), JSON.stringify(bundledPayloads))`.
28. **If** `result.status === "violation"`:
   1. Calls `console.error("error: Invariant violated")`.
29. Returns `result.status === "ok" ? 0 : result.status === "violation" ? 1 : 2`.

<details>
<summary>Details & Provenance (`simulator.ts:L272-L387`, status: explained)</summary>

- Raw return type: `Promise<1 | 0 | 2>`
- Source span: `packages/vibestack/src/simulator.ts:272-387` (offsets `12572..18176`, hash `021501feb863`)

</details>

### `answer` (function)

- **Inputs:** `args: string[]`
- **Contract (declared/inferred):** Returns `Promise<number>`

**Execution sequence:**
1. Sets `text` to `{ type: "string", default: "" }`.
2. Stores as `{ positionals: [command, input], values…`: Calls `parseArgs({ args, allowPositionals: true, options: { out: text, main: text, step: text,…`.
3. **If** `command === "typecheck"`:
   1. Returns result of: Calls `typecheck(input, values.out)`. *(callee intent: `quint typecheck --out <out> <input>`: the IR, or the errors, written where the CLI writes them.)*
4. **If** `command === "compile"`:
   1. Returns result of: Calls `compile(input, values.main)`.
5. **If** `command === "evaluate"`:
   1. Returns result of: Calls `evaluate(input, values.main, values.out)`. *(callee intent: `evaluate <input> --main <module> --out <ir>`: the IR of a typecheck, or its errors, where a typecheck writes them; and, where there is no error, the value of every `pure val` of the module named `eval_…`, as one state of a trace. Quint evaluates them here, in this process: nothing is simulated.)*
6. Returns result of: Calls `run(input, { main: values.main, step: values.step, invariant: values.invariant, samples…`. *(callee intent: What `quint run` does with the compiled harness: Quint's evaluator is given the table and expressions as compile wrote them, in the input Quint's own wrapper writes, and the traces it finds are written as `quint run --out-itf` writes them.)*

<details>
<summary>Details & Provenance (`simulator.ts:L389-L396`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/simulator.ts:389-396` (offsets `18178..19102`, hash `b78a961746b4`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (import.meta.main) { const say = (said: Said) => process.send!(said); for (const stream of ["std…` (`simulator.ts:L398-L427`).

<details>
<summary>Details & Provenance (`simulator.ts:L398-L427`, status: opaque)</summary>

- Source span: `packages/vibestack/src/simulator.ts:398-427` (offsets `19104..20045`, hash `53093b131efe`)

</details>
