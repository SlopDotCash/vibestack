# simulator.ts

*Source: [packages/vibestack/src/simulator.ts](../../../../packages/vibestack/src/simulator.ts) · TypeScript · rev `2018b1afdaf7`*

## Types & Contracts

- **`Job`** *(interface)* — What a job is asked of this process (run.ts, `serve`): a command and its arguments, in a directory that holds its files. (`cwd: string`, `args: string[]`) · [simulator.ts:17](../../../../packages/vibestack/src/simulator.ts#L17)
- **`Said`** *(type)* — What this process says while it runs: that it is ready, what a job writes, and how the job ended. ({ ready: true } | { stream: "stdout" | "stderr"; chunk: string } | { status: number; retire?: true }) · [simulator.ts:19](../../../../packages/vibestack/src/simulator.ts#L19)

## Behavior

### `TABLE`

*Returns `"table.json"`.*

Sets `TABLE` to `"table.json"`.

*Source: [simulator.ts:13](../../../../packages/vibestack/src/simulator.ts#L13)*

### `compiledAs(name)`

*Takes `name` (`string`); returns `string`.*

Returns ``${name}.expr.json``.

*Source: [simulator.ts:14](../../../../packages/vibestack/src/simulator.ts#L14)*

### `UNSERIALIZABLE`

*Returns `typeof UNSERIALIZABLE`.*

Calls `Symbol("unserializable")` (as `UNSERIALIZABLE`).

*Source: [simulator.ts:27](../../../../packages/vibestack/src/simulator.ts#L27)*

### `readTableBuffer(file)`

*Takes `file` (`string`); returns `Buffer`.*

- Calls `fs.statSync(file, { bigint: true })` (as `stat`).
- Sets `key` to ``${stat.dev}:${stat.ino}:${stat.size}:${stat.mtimeNs}:${stat.ctimeNs}``.
- Calls `tableCache.get(key)` (as `hit`).
- **If** `hit`:
  - Removes `key` from `tableCache`.
  - Saves `key` in `tableCache`.
  - Returns `hit`.
- Calls `fs.readFileSync(file)` (as `buf`).
- **If** `buf.length` is at most `TABLE_CACHE_MAX_BYTES`:
  - **For tableCache.size >= TABLE_CACHE_MAX_ENTRIES || tableCacheByt…:**
    - Sets `oldest` to `tableCache.keys().next().value`.
    - If `oldest` is missing, exits the loop.
    - Updates `tableCacheBytes -= tableCache.get(oldest)!.length`.
    - Removes `oldest` from `tableCache`.
  - Saves `key` in `tableCache`.
  - Updates `tableCacheBytes += buf.length`.
- Returns `buf`.

*Source: [simulator.ts:32–53](../../../../packages/vibestack/src/simulator.ts#L32-L53)*

### `loadParser`

*Returns `() => Promise<{ load: typeof CliCommands.load; parse: typeof CliCommands.parse; typecheck: typeof CliCommands.typecheck; toExpr: typeof CliHelpers.toExpr; writeOutputToJson: typeo…`.*

Calls `(() => { let pending: Promise<{ load: typeof CliCommands.load; parse: typeof CliCommand…` (as `loadParser`).

*Source: [simulator.ts:55–79](../../../../packages/vibestack/src/simulator.ts#L55-L79)*

### `loadJsonBig`

*Returns `() => Promise<any>`.*

Calls `(() => { let pending: Promise<typeof JsonHelper.parseJsonBig> | undefined; return () =>…` (as `loadJsonBig`).

*Source: [simulator.ts:81–84](../../../../packages/vibestack/src/simulator.ts#L81-L84)*

### `getEvaluatorPath`

*Returns `() => Promise<string>`.*

Calls `(() => { let binaryManager: Promise<typeof BinaryManager> | undefined; let cachedPath: …` (as `getEvaluatorPath`).

*Source: [simulator.ts:86–96](../../../../packages/vibestack/src/simulator.ts#L86-L96)*

### `typecheck(input, out)`

`quint typecheck --out <out> <input>`: the IR, or the errors, written where the CLI writes them.

*Takes `input` (`string`) and `out` (`string`); asynchronously returns `Promise<1 | 0>`.*

Awaits `loadParser()` (as `quint`), awaits `(await (await quint.load({ input, out })).asyncChain(quint.parse)).asyncChain(quint.typ…` (as `typed`), calls `quint.writeOutputToJson(out, typed.isRight() ? typed.value : typed.value.stage)`, and returns `typed.isRight() ? 0 : 1`.

*Source: [simulator.ts:99–104](../../../../packages/vibestack/src/simulator.ts#L99-L104)*

### `compile(input, main)`

*Takes `input` (`string`) and `main` (`string`); asynchronously returns `Promise<number>`.*

- Awaits `loadParser()` (as `quint`).
- Calls `(await quint.typecheck((await quint.parse((await quint.load({ input, main })).unwrap())…` (as `typed`).
- Sets `names` to `typed.modules.find((m) => m.name === main)?.declarations.flatMap((d) => (d.kind ===…`.
- **For each `name` in `names`:**
  - Calls `fs.writeFileSync(compiledAs(name), quint.json.stringify(quint.toExpr(typed, name).unwra…`.
- Calls `fs.writeFileSync(TABLE, quint.json.stringify(typed.resolver.table, quint.bigintCheckerR…`.
- Returns `0`.

*Source: [simulator.ts:106–114](../../../../packages/vibestack/src/simulator.ts#L106-L114)*

### `VALUES`

The file an `evaluate` writes: one state, whose fields are the values asked for.

*Returns `"values.itf.json"`.*

Sets `VALUES` to `"values.itf.json"`.

*Source: [simulator.ts:117](../../../../packages/vibestack/src/simulator.ts#L117)*

### `evaluate(input, main, out)`

`evaluate <input> --main <module> --out <ir>`: the IR of a typecheck, or its errors, where a typecheck writes them; and, where there is no error, the value of every `pure val` of the module named `eval_…`, as one state of a trace. Quint evaluates them here, in this process: nothing is simulated.

*Takes `input` (`string`), `main` (`string`), and `out` (`string`); asynchronously returns `Promise<1 | 0 | 2>`.*

- Awaits `loadParser()` (as `quint`).
- Awaits `(await (await quint.load({ input, main, out })).asyncChain(quint.parse)).asyncChain(qui…` (as `typed`).
- Calls `quint.writeOutputToJson(out, typed.isRight() ? typed.value : typed.value.stage)`.
- Returns `1` if `typed.isLeft()`.
- Sets `names` to `typed.value.modules.find((m) => m.name === main)?.declarations.flatMap((d) => (d.ki…`.
- Runs `import("@informalsystems/quint/dist/src/runtime/impl/evalua…` and `import("@informalsystems/quint/dist/src/runtime/trace.js")` and `import("@informalsystems/quint/dist/src/rng.js")` and `import("@informalsystems/quint/dist/src/itf.js")` and `import("@informalsystems/quint/dist/src/ir/IRprinting.js")` concurrently (as `[{ Evaluator }, { newTraceRecorder }, {…`).
- Calls `newRng(1n)` (as `rng`).
- Sets `evaluator` to `new Evaluator(typed.value.resolver.table, newTraceRecorder(0, rng, 1), rng)`.
- Calls `quint.toExpr(typed.value, `{ ${names.map((name) => `${name}: ${name}`).join(", ")} }`).…` (as `asked`).
- Calls `evaluator.evaluate(asked)` (as `state`).
- **If** `state.isLeft()`:
  - **For each `name` in `names`:**
    - Calls `evaluator.evaluate(quint.toExpr(typed.value, name).unwrap())` (as `one`).
    - If `one.isLeft()`, calls `console.error(`error: ${name}: ${one.value.message ?? one.value.code}`)`.
  - Returns `2`.
- Calls `toItf(names, [state.value])` (as `trace`).
- **If** `trace.isLeft()`:
  - Calls `console.error(`error: ${trace.value}`)`.
  - Returns `2`.
- Sets `record` to `state.value`.
- Throws `Error` if `record.kind` is not "app" or `record.opcode` is not "Rec".
- Sets `literals` to `{}`.
- **For let i = 0; i < record.args.length; i += 2:**
  - Sets `field` to `record.args[i]`.
  - Throws `Error` (`"Quint returned an unnamed result"`) if `field.kind` is not "str".
  - Updates `literals[field.value] = expressionToString(record.args[i + 1])`.
- Calls `fs.writeFileSync(VALUES, quint.json.stringify({ ...trace.value, literals }, quint.bigin…`.
- Returns `0`.

*Source: [simulator.ts:124–164](../../../../packages/vibestack/src/simulator.ts#L124-L164)*

### `expandOutItf(template, index, autoAppend)`

*Takes `template` (`string`), `index` (`number`), and `autoAppend` (`boolean`); returns `string`.*

- If `template.includes("{seq}")`, returns the result of `template.replaceAll("{seq}", String(index))`.
- **If** `autoAppend`:
  - Calls `template.split(".")` (as `parts`).
  - Updates `parts[0] += `${index}``.
  - Returns the result of `parts.join(".")`.
- Returns `template`.

*Source: [simulator.ts:166–174](../../../../packages/vibestack/src/simulator.ts#L166-L174)*

### `bigIntText(value)`

*Takes `value`; returns `string | undefined`.*

- If `value` is a bigint, returns the result of `value.toString()`.
- Returns ``${BigInt(value)}`` if `value` is a number.
- Returns ``${BigInt(value)}`` if `value` is a string.
- **If** `value` is not null and `value` is an object:
  - Sets `bn` to `value`.
  - Returns ``${BigInt(bn.toFixed(0))}`` if `bn._isBigNumber` is `true` or `bn.isBigNumber` is `true` and `bn.toFixed` is a function and `(typeof bn.isInteger` is not `"function" || bn.isIn…`.
- Returns `undefined`.

*Source: [simulator.ts:176–187](../../../../packages/vibestack/src/simulator.ts#L176-L187)*

### `normalizeItf(value)`

*Takes `value`.*

- Returns `value` if `value` is a boolean or `value` is a string.
- Returns `{ "#bigint": `${BigInt(value)}` }` if `value` is a number or `value` is a bigint.
- **If** `Array.isArray(value)`:
  - Sets `out` to `new Array(value.length)`.
  - **For let i = 0; i < value.length; i++:**
    - Calls `normalizeItf(value[i])` (as `item`).
    - Returns `UNSERIALIZABLE` if `item` is `UNSERIALIZABLE`.
    - Updates `out[i] = item`.
  - Returns `out`.
- **If** `value` is not null and `value` is an object:
  - Calls `bigIntText(value)` (as `bareBig`).
  - Returns `{ "#bigint": bareBig }` if `bareBig` is present.
  - Sets `obj` to `value`.
  - **If** `obj["#bigint"]` is not `undefined`:
    - Calls `bigIntText(obj["#bigint"])` (as `text`).
    - Throws `Error` if `text` is missing.
    - Returns `{ "#bigint": text }`.
  - **If** `obj["#tup"]` is not `undefined`:
    - Sets `tup` to `obj["#tup"]`.
    - Sets `out` to `new Array(tup.length)`.
    - **For let i = 0; i < tup.length; i++:**
      - Calls `normalizeItf(tup[i])` (as `item`).
      - Returns `UNSERIALIZABLE` if `item` is `UNSERIALIZABLE`.
      - Updates `out[i] = item`.
    - Returns `{ "#tup": out }`.
  - **If** `obj["#set"]` is not `undefined`:
    - Sets `set` to `obj["#set"]`.
    - Sets `out` to `new Array(set.length)`.
    - **For let i = 0; i < set.length; i++:**
      - Calls `normalizeItf(set[i])` (as `item`).
      - Returns `UNSERIALIZABLE` if `item` is `UNSERIALIZABLE`.
      - Updates `out[i] = item`.
    - Returns `{ "#set": out }`.
  - Returns `UNSERIALIZABLE` if `obj["#unserializable"]` is not `undefined`.
  - **If** `obj["#map"]` is not `undefined`:
    - Sets `pairs` to `obj["#map"]`.
    - Sets `out` to `new Array(pairs.length)`.
    - **For let i = 0; i < pairs.length; i++:**
      - Calls `normalizeItf(pairs[i][0])` (as `k`).
      - Calls `normalizeItf(pairs[i][1])` (as `v`).
      - Returns `UNSERIALIZABLE` if `k` is `UNSERIALIZABLE` or `v` is `UNSERIALIZABLE`.
      - Updates `out[i] = [k, v]`.
    - Returns `{ "#map": out }`.
  - Calls `Object.keys(obj)` (as `keys`).
  - **If** `keys.length` is `1` and `obj.tag` is present:
    - Returns `{ "#tup": [] }` if `obj.tag` is "UNIT".
    - Calls `normalizeItf(obj.tag)` (as `tag`).
    - Returns `tag === UNSERIALIZABLE ? UNSERIALIZABLE : { tag }`.
  - **If** `keys.length` is `2` and `obj.tag` is present and `obj.value` is present:
    - Calls `normalizeItf(obj.tag)` (as `tag`).
    - Calls `normalizeItf(obj.value)` (as `val`).
    - Returns `tag === UNSERIALIZABLE || val === UNSERIALIZABLE ? UNSERIALIZABLE : { tag, value: val }`.
  - Sets `out` to `{}`.
  - **For let i = 0; i < keys.length; i++:**
    - Sets `k` to `keys[i]`.
    - If `k` is "#meta" or `k` starts with `"__"`, skips to the next iteration.
    - Calls `normalizeItf(obj[k])` (as `v`).
    - Returns `UNSERIALIZABLE` if `v` is `UNSERIALIZABLE`.
    - Updates `out[k] = v`.
  - Returns `out`.
- Throws `Error`.

*Source: [simulator.ts:189–264](../../../../packages/vibestack/src/simulator.ts#L189-L264)*

### `run(input, o)`

What `quint run` does with the compiled harness: Quint's evaluator is given the table and expressions as compile wrote them, in the input Quint's own wrapper writes, and the traces it finds are written as `quint run --out-itf` writes them.

*Takes `input` (`string`) and `o` (`{ main: string; step: string; invariant: string; samples: n…`); asynchronously returns `Promise<1 | 0 | 2>`.*

- Sets `text` to `(file: string) => fs.readFileSync(file, "utf8")`.
- Calls `readTableBuffer(TABLE)` (as `tableBuf`).
- Sets `prefix` to ``{"parsed":{"modules":[],"table":``.
- Sets `suffix` to ``,"main":${JSON.stringify(o.main)},"init":${text(compiledAs("init"))},"step":${text…`.
- Sets `evaluator` to `evaluating = spawn(await getEvaluatorPath(), ["simulate-from-stdin"], { stdio: ["pi…`.
- Calls `evaluator.stdin!.on("error", () => {})`.
- Calls `evaluator.stdin!.write(prefix)`.
- Calls `evaluator.stdin!.write(tableBuf)`.
- Calls `evaluator.stdin!.end(suffix)`.
- Sets `stdoutChunks` to `[]`.
- Sets `stdoutBytes` to `0`.
- Sets `stdoutOverflow` to `false`.
- Calls `evaluator.stdout!.on("data", (chunk: Buffer) => { stdoutBytes += chunk.length; if (stdo…`.
- Sets `stderrChunks` to `[]`.
- Sets `stderrBytes` to `0`.
- Calls `evaluator.stderr!.on("data", (chunk: Buffer) => { if (stderrBytes >= MAX_EVALUATOR_STDE…`.
- Sets `[code, killed]` to `new Promise<[number | null, NodeJS.Signals | null]>((settle) => { evaluator.once("e…`.
- Updates `evaluating = undefined`.
- **If** `stdoutOverflow`:
  - Calls `console.error(`error: Quint evaluator output exceeded ${MAX_EVALUATOR_STDOUT_BYTES} byt…`.
  - Returns `2`.
- Sets `answer` to `""`.
- Sets `fullStdout` to `stdoutChunks[0].toString("utf8")` when `stdoutChunks.length` is `1`, otherwise `Buffer.concat(stdout…`.
- **For let start = 0; start < fullStdout.length; :**
  - Calls `fullStdout.indexOf("\n", start)` (as `nl`).
  - Sets `end` to `fullStdout.length` when `nl` is below `0`, otherwise `nl`.
  - Sets `lineEnd` to `end - 1` when `end` exceeds `start` and `fullStdout.charCodeAt(end - 1)` is `13`, otherwise `end`.
  - Sets `firstNonSpace` to `start`.
  - **For firstNonSpace < lineEnd && fullStdout.charCodeAt(firstNonSp…:**
    - Increments `firstNonSpace`.
  - **If** `firstNonSpace` is below `lineEnd` and `fullStdout.charCodeAt(firstNonSpace)` is `123`:
    - Updates `answer = fullStdout.slice(start, lineEnd)`.
  - **Otherwise:**
    - If `lineEnd` exceeds `start` or `nl` is at least `0`, calls `console.log(fullStdout.slice(start, lineEnd))`.
  - If `nl` is below `0`, exits the loop.
  - Updates `start = nl + 1`.
- **If** `code` is not `0` or `killed`:
  - If `stderrChunks.length`, calls `console.error(Buffer.concat(stderrChunks).toString("utf8").trimEnd())`.
  - Returns `2`.
- Sets `result` to `(await loadJsonBig())(answer)` when `NEEDS_JSON_BIG.test(answer)`, otherwise `JSON.parse(answer)`.
- Sets `bestTraces` to `result.bestTraces`.
- Sets `first` to `bestTraces[0]?.states.states[0]`.
- **If** `first` and `o.itf`:
  - Calls `normalizeItf(first)` (as `firstNormalized`).
  - **If** `firstNormalized` is not `UNSERIALIZABLE` and `firstNormalized` is not null and `firstNormalized` is an object and `!Array.isArray(firstNormalized)`:
    - Calls `Object.keys(firstNormalized)` (as `baseVars`).
    - Sets `vars` to `[...baseVars, "mbt::actionTaken", "mbt::nondetPicks"]` when `o.mbt`, otherwise `baseVars`.
    - Calls `process.cwd()` (as `cwd`).
    - Sets `description` to ``Created by Quint on ${new Date().toString()}``.
    - Calls `Date.now()` (as `timestamp`).
    - Calls `o.itf.endsWith("bundle.itf.json")` (as `bundleMode`).
    - Sets `bundledPayloads` to `[]`.
    - **For let index = 0; index < bestTraces.length; index++:**
      - Sets `trace` to `bestTraces[index]`.
      - Sets `rawStates` to `trace.states.states`.
      - Sets `states` to `[]`.
      - Sets `ok` to `true`.
      - **For let i = 0; i < rawStates.length; i++:**
        - Sets `norm` to `firstNormalized` when `index` is `0` and `i` is `0`, otherwise `normalizeItf(rawStates[i])`.
        - **If** `norm` is `UNSERIALIZABLE` or `norm` is null or `norm` is not an object or `Array.isArray(norm)`:
          - Calls `console.error(`ITF conversion failed on ${index}: Unexpected expression`)`.
          - Updates `ok = false`.
          - Exits the loop.
        - Appends `{ "#meta": { index: i }, ...(norm as Record<string, unknown…` to `states`.
      - If `ok` is missing or false, skips to the next iteration.
      - Sets `payload` to `{ "#meta": { format: "ITF", "format-description": "https://apalache-mc.org/docs/adr…`.
      - **If** `bundleMode`:
        - Appends `payload` to `bundledPayloads`.
      - **Otherwise:**
        - Calls `expandOutItf(o.itf, index, o.traces > 1)` (as `filename`).
        - Calls `fs.writeFileSync(path.resolve(cwd, filename), JSON.stringify(payload))`.
    - If `bundleMode` and `bundledPayloads` is non-empty, calls `fs.writeFileSync(path.resolve(cwd, o.itf), JSON.stringify(bundledPayloads))`.
- If `result.status` is "violation", calls `console.error("error: Invariant violated")`.
- Returns `result.status === "ok" ? 0 : result.status === "violation" ? 1 : 2`.

*Source: [simulator.ts:272–387](../../../../packages/vibestack/src/simulator.ts#L272-L387)*

### `answer(args)`

*Takes `args` (`string[]`); returns `Promise<number>`.*

- Sets `text` to `{ type: "string", default: "" }`.
- Calls `parseArgs({ args, allowPositionals: true, options: { out: text, main: text, step: text,…` (as `{ positionals: [command, input], values…`).
- If `command` is "typecheck", returns the result of `typecheck(input, values.out)` — `quint typecheck --out <out> <input>`: the IR, or the errors, written where the CLI writes them..
- If `command` is "compile", returns the result of `compile(input, values.main)`.
- If `command` is "evaluate", returns the result of `evaluate(input, values.main, values.out)` — `evaluate <input> --main <module> --out <ir>`: the IR of a typecheck, or its errors, where a typecheck writes them; and, where there is no error, the value of every `pure val` of the module named `eval_…`, as one state of a trace. Quint evaluates them here, in this process: nothing is simulated..
- Returns the result of `run(input, { main: values.main, step: values.step, invariant: values.invariant, samples…` — What `quint run` does with the compiled harness: Quint's evaluator is given the table and expressions as compile wrote them, in the input Quint's own wrapper writes, and the traces it finds are written as `quint run --out-itf` writes them..

*Source: [simulator.ts:389–396](../../../../packages/vibestack/src/simulator.ts#L389-L396)*

### `(IfStatement)()`

Reads `if (import.meta.main) { const say = (said: Said) => process.send!(said); for (const stream of ["std…`.

*Source: [simulator.ts:398–427](../../../../packages/vibestack/src/simulator.ts#L398-L427)*
