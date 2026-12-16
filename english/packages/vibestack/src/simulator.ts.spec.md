# simulator.ts

*Source: [packages/vibestack/src/simulator.ts](../../../../packages/vibestack/src/simulator.ts) · TypeScript · rev `2018b1afdaf7`*

## Types & Contracts

- **`Job`** *(interface)* — What a job is asked of this process (run.ts, `serve`): a command and its arguments, in a directory that holds its files. (`cwd: string`, `args: string[]`) · [simulator.ts:17](../../../../packages/vibestack/src/simulator.ts#L17)
- **`Said`** *(type)* — What this process says while it runs: that it is ready, what a job writes, and how the job ended. ({ ready: true } | { stream: "stdout" | "stderr"; chunk: string } | { status: number; retire?: true }) · [simulator.ts:19](../../../../packages/vibestack/src/simulator.ts#L19)

## Behavior

### `TABLE`

*Returns `"table.json"`.*

Sets the table (`TABLE`) to "table.json".

*Source: [simulator.ts:13](../../../../packages/vibestack/src/simulator.ts#L13)*

### `compiledAs(name)`

*Takes `name` (`string`); returns `string`.*

Returns ``${name}.expr.json``.

*Source: [simulator.ts:14](../../../../packages/vibestack/src/simulator.ts#L14)*

### `UNSERIALIZABLE`

*Returns `typeof UNSERIALIZABLE`.*

Calls `Symbol("unserializable")`.

*Source: [simulator.ts:27](../../../../packages/vibestack/src/simulator.ts#L27)*

### `readTableBuffer(file)`

*Takes `file` (`string`); returns `Buffer`.*

- Calls `fs.statSync(file, { bigint: true })`.
- Sets the key to ``${stat.dev}:${stat.ino}:${stat.size}:${stat.mtimeNs}:${stat.ctimeNs}``.
- Looks up the key in the table cache.
- When the hit exists:
  - Removes the key from the table cache.
  - Saves the key in the table cache.
  - Returns the hit.
- Calls `fs.readFileSync(file)`.
- When the buf's length is at most the table cache maximum bytes (`TABLE_CACHE_MAX_BYTES`):
  - While the table cache's size is at least the table cache maximum entries (`TABLE_CACHE_MAX_ENTRIES`) or `tableCacheByt…`:
    - Sets the oldest to `tableCache.keys().next().value`.
    - If the oldest is missing, exits the loop.
    - Updates `tableCacheBytes -= tableCache.get(oldest)!.length`.
    - Removes the oldest from the table cache.
  - Saves the key in the table cache.
  - Updates `tableCacheBytes += buf.length`.
- Returns the buf.

*Source: [simulator.ts:32–53](../../../../packages/vibestack/src/simulator.ts#L32-L53)*

### `loadParser`

*Returns `() => Promise<{ load: typeof CliCommands.load; parse: typeof CliCommands.parse; typecheck: typeof CliCommands.typecheck; toExpr: typeof CliHelpers.toExpr; writeOutputToJson: typeo…`.*

Calls `(() => { let pending: Promise<{ load: typeof CliCommands.load; parse: typeof CliCommand…`.

*Source: [simulator.ts:55–79](../../../../packages/vibestack/src/simulator.ts#L55-L79)*

### `loadJsonBig`

*Returns `() => Promise<any>`.*

Calls `(() => { let pending: Promise<typeof JsonHelper.parseJsonBig> | undefined; return () =>…`.

*Source: [simulator.ts:81–84](../../../../packages/vibestack/src/simulator.ts#L81-L84)*

### `getEvaluatorPath`

*Returns `() => Promise<string>`.*

Calls `(() => { let binaryManager: Promise<typeof BinaryManager> | undefined; let cachedPath: …`.

*Source: [simulator.ts:86–96](../../../../packages/vibestack/src/simulator.ts#L86-L96)*

### `typecheck(input, out)`

`quint typecheck --out <out> <input>`: the IR, or the errors, written where the CLI writes them.

*Takes `input` (`string`) and `out` (`string`); asynchronously returns `Promise<1 | 0>`.*

Awaits `loadParser()`, awaits `(await (await quint.load({ input, out })).asyncChain(quint.parse)).asyncChain(quint.typ…`, calls `quint.writeOutputToJson(out, typed.isRight() ? typed.value : typed.value.stage)`, and returns `typed.isRight() ? 0 : 1`.

*Source: [simulator.ts:99–104](../../../../packages/vibestack/src/simulator.ts#L99-L104)*

### `compile(input, main)`

*Takes `input` (`string`) and `main` (`string`); asynchronously returns `Promise<number>`.*

- Awaits `loadParser()`.
- Calls `(await quint.typecheck((await quint.parse((await quint.load({ input, main })).unwrap())…`.
- Sets the names to `typed.modules.find((m) => m.name === main)?.declarations.flatMap((d) => (d.kind ===…`.
- Walks through each name in the names:
  - Calls `fs.writeFileSync(compiledAs(name), quint.json.stringify(quint.toExpr(typed, name).unwra…`.
- Calls `fs.writeFileSync(TABLE, quint.json.stringify(typed.resolver.table, quint.bigintCheckerR…`.
- Returns 0.

*Source: [simulator.ts:106–114](../../../../packages/vibestack/src/simulator.ts#L106-L114)*

### `VALUES`

The file an `evaluate` writes: one state, whose fields are the values asked for.

*Returns `"values.itf.json"`.*

Sets the values (`VALUES`) to "values.itf.json".

*Source: [simulator.ts:117](../../../../packages/vibestack/src/simulator.ts#L117)*

### `evaluate(input, main, out)`

`evaluate <input> --main <module> --out <ir>`: the IR of a typecheck, or its errors, where a typecheck writes them; and, where there is no error, the value of every `pure val` of the module named `eval_…`, as one state of a trace. Quint evaluates them here, in this process: nothing is simulated.

*Takes `input` (`string`), `main` (`string`), and `out` (`string`); asynchronously returns `Promise<1 | 0 | 2>`.*

- Awaits `loadParser()`.
- Awaits `(await (await quint.load({ input, main, out })).asyncChain(quint.parse)).asyncChain(qui…`.
- Calls `quint.writeOutputToJson(out, typed.isRight() ? typed.value : typed.value.stage)`.
- Returns 1 if `typed.isLeft()`.
- Sets the names to `typed.value.modules.find((m) => m.name === main)?.declarations.flatMap((d) => (d.ki…`.
- Runs `import("@informalsystems/quint/dist/src/runtime/impl/evalua…` and `import("@informalsystems/quint/dist/src/runtime/trace.js")` and `import("@informalsystems/quint/dist/src/rng.js")` and `import("@informalsystems/quint/dist/src/itf.js")` and `import("@informalsystems/quint/dist/src/ir/IRprinting.js")` concurrently.
- Calls `newRng(1n)`.
- Sets the evaluator to `new Evaluator(typed.value.resolver.table, newTraceRecorder(0, rng, 1), rng)`.
- Calls `quint.toExpr(typed.value, `{ ${names.map((name) => `${name}: ${name}`).join(", ")} }`).…`.
- Calls `evaluator.evaluate(asked)`.
- When `state.isLeft()`:
  - Walks through each name in the names:
    - Calls `evaluator.evaluate(quint.toExpr(typed.value, name).unwrap())`.
    - If `one.isLeft()`, calls `console.error(`error: ${name}: ${one.value.message ?? one.value.code}`)`.
  - Returns 2.
- Calls `toItf(names, [state.value])`.
- When `trace.isLeft()`:
  - Calls `console.error(`error: ${trace.value}`)`.
  - Returns 2.
- Sets the record to the state's value.
- Throws an error ("Quint did not return the requested record") if the record is not an app or the record's opcode is not "Rec".
- Sets the literals to an empty object.
- For let i = 0; i < record.args.length; i += 2:
  - Sets the field to `record.args[i]`.
  - Throws an error ("Quint returned an unnamed result") if the field is not a str.
  - Updates `literals[field.value] = expressionToString(record.args[i + 1])`.
- Calls `fs.writeFileSync(VALUES, quint.json.stringify({ ...trace.value, literals }, quint.bigin…`.
- Returns 0.

*Source: [simulator.ts:124–164](../../../../packages/vibestack/src/simulator.ts#L124-L164)*

### `expandOutItf(template, index, autoAppend)`

*Takes `template` (`string`), `index` (`number`), and `autoAppend` (`boolean`); returns `string`.*

- If `template.includes("{seq}")`, delegates to `template.replaceAll("{seq}", String(index))`.
- When the auto append exists:
  - Calls `template.split(".")`.
  - Updates `parts[0] += `${index}``.
  - Delegates to `parts.join(".")`.
- Returns the template.

*Source: [simulator.ts:166–174](../../../../packages/vibestack/src/simulator.ts#L166-L174)*

### `bigIntText(value)`

*Takes `value`; returns `string | undefined`.*

- If the value is a bigint, delegates to `value.toString()`.
- Returns ``${BigInt(value)}`` if the value is a number.
- Returns ``${BigInt(value)}`` if the value is a string.
- When the value is set and the value is an object:
  - Sets the bn to the value.
  - Returns ``${BigInt(bn.toFixed(0))}`` if the bn's is big number is true or the bn's is big number is true and the bn's to fixed is a function and `(typeof bn.isInteger` is not `"function" || bn.isIn…`.
- Returns nothing (`undefined`).

*Source: [simulator.ts:176–187](../../../../packages/vibestack/src/simulator.ts#L176-L187)*

### `normalizeItf(value)`

*Takes `value`.*

- Returns the value if the value is a boolean or the value is a string.
- Returns `{ "#bigint": `${BigInt(value)}` }` if the value is a number or the value is a bigint.
- When `Array.isArray(value)`:
  - Sets the out to `new Array(value.length)`.
  - For let i = 0; i < value.length; i++:
    - Calls `normalizeItf(value[i])`.
    - Returns the unserializable (`UNSERIALIZABLE`) if the item is the unserializable (`UNSERIALIZABLE`).
    - Updates `out[i] = item`.
  - Returns the out.
- When the value is set and the value is an object:
  - Calls `bigIntText(value)`.
  - Returns `{ "#bigint": bareBig }` if the bare big is present.
  - Sets the object to the value.
  - When `obj["#bigint"]` is not undefined:
    - Calls `bigIntText(obj["#bigint"])`.
    - Throws an error (`internal error: unhandled ITF #bigint ${String(obj["#bigint"])}`) if the text is missing.
    - Returns `{ "#bigint": text }`.
  - When `obj["#tup"]` is not undefined:
    - Sets the tup to `obj["#tup"]`.
    - Sets the out to `new Array(tup.length)`.
    - For let i = 0; i < tup.length; i++:
      - Calls `normalizeItf(tup[i])`.
      - Returns the unserializable (`UNSERIALIZABLE`) if the item is the unserializable (`UNSERIALIZABLE`).
      - Updates `out[i] = item`.
    - Returns `{ "#tup": out }`.
  - When `obj["#set"]` is not undefined:
    - Sets the set to `obj["#set"]`.
    - Sets the out to `new Array(set.length)`.
    - For let i = 0; i < set.length; i++:
      - Calls `normalizeItf(set[i])`.
      - Returns the unserializable (`UNSERIALIZABLE`) if the item is the unserializable (`UNSERIALIZABLE`).
      - Updates `out[i] = item`.
    - Returns `{ "#set": out }`.
  - Returns the unserializable (`UNSERIALIZABLE`) if `obj["#unserializable"]` is not undefined.
  - When `obj["#map"]` is not undefined:
    - Sets the pairs to `obj["#map"]`.
    - Sets the out to `new Array(pairs.length)`.
    - For let i = 0; i < pairs.length; i++:
      - Calls `normalizeItf(pairs[i][0])`.
      - Calls `normalizeItf(pairs[i][1])`.
      - Returns the unserializable (`UNSERIALIZABLE`) if the k is the unserializable (`UNSERIALIZABLE`) or the v is the unserializable (`UNSERIALIZABLE`).
      - Updates `out[i] = [k, v]`.
    - Returns `{ "#map": out }`.
  - Calls `Object.keys(obj)`.
  - When the keys' length is 1 and the object's tag is present:
    - Returns `{ "#tup": [] }` if the object's tag is "UNIT".
    - Calls `normalizeItf(obj.tag)`.
    - Returns whether the tag is `UNSERIALIZABLE ? UNSERIALIZABLE : { tag }`.
  - When the keys' length is 2 and the object's tag is present and the object's value is present:
    - Calls `normalizeItf(obj.tag)`.
    - Calls `normalizeItf(obj.value)`.
    - Returns whether the tag is the unserializable (`UNSERIALIZABLE`) or the value is `UNSERIALIZABLE ? UNSERIALIZABLE : { tag, value: val }`.
  - Sets the out to an empty object.
  - For let i = 0; i < keys.length; i++:
    - Sets the k to the entry for the i in keys.
    - When the k is not "#meta" or the k starts with "__":
      - Calls `normalizeItf(obj[k])`.
      - Returns the unserializable (`UNSERIALIZABLE`) if the v is the unserializable (`UNSERIALIZABLE`).
      - Updates `out[k] = v`.
  - Returns the out.
- Throws an error (`internal error: unhandled ITF value ${String(value)}`).

*Source: [simulator.ts:189–264](../../../../packages/vibestack/src/simulator.ts#L189-L264)*

### `run(input, o)`

What `quint run` does with the compiled harness: Quint's evaluator is given the table and expressions as compile wrote them, in the input Quint's own wrapper writes, and the traces it finds are written as `quint run --out-itf` writes them.

*Takes `input` (`string`) and `o` (`{ main: string; step: string; invariant: string; samples: n…`); asynchronously returns `Promise<1 | 0 | 2>`.*

- Sets the text to `(file: string) => fs.readFileSync(file, "utf8")`.
- Calls `readTableBuffer(TABLE)`.
- Sets the prefix to ``{"parsed":{"modules":[],"table":``.
- Sets the suffix to ``,"main":${JSON.stringify(o.main)},"init":${text(compiledAs("init"))},"step":${text…`.
- Sets the evaluator to `evaluating = spawn(await getEvaluatorPath(), ["simulate-from-stdin"], { stdio: ["pi…`.
- Calls `evaluator.stdin!.on("error", () => {})`.
- Calls `evaluator.stdin!.write(prefix)`.
- Calls `evaluator.stdin!.write(tableBuf)`.
- Calls `evaluator.stdin!.end(suffix)`.
- Sets the stdout chunks to an empty list.
- Sets the stdout bytes to 0.
- Sets the stdout overflow to false.
- Calls `evaluator.stdout!.on("data", (chunk: Buffer) => { stdoutBytes += chunk.length; if (stdo…`.
- Sets the stderr chunks to an empty list.
- Sets the stderr bytes to 0.
- Calls `evaluator.stderr!.on("data", (chunk: Buffer) => { if (stderrBytes >= MAX_EVALUATOR_STDE…`.
- Sets `[code, killed]` to `new Promise<[number | null, NodeJS.Signals | null]>((settle) => { evaluator.once("e…`.
- Updates the evaluating to nothing (`undefined`).
- When the stdout overflow exists:
  - Calls `console.error(`error: Quint evaluator output exceeded ${MAX_EVALUATOR_STDOUT_BYTES} byt…`.
  - Returns 2.
- Sets the answer to "".
- Sets the full stdout to `stdoutChunks[0].toString("utf8")` when the stdout chunks' length is 1, otherwise `Buffer.concat(stdout…`.
- For let start = 0; start < fullStdout.length; :
  - Calls `fullStdout.indexOf("\n", start)`.
  - Sets the end to the full stdout's length when the nl is below 0, otherwise the nl.
  - Sets the line end to `end - 1` when the end exceeds the start and `fullStdout.charCodeAt(end - 1)` is 13, otherwise the end.
  - Sets the first non space to the start.
  - While the first non space is below the line end and `fullStdout.charCodeAt(firstNonSp…`:
    - Increments the first non space.
  - When the first non space is below the line end and `fullStdout.charCodeAt(firstNonSpace)` is 123:
    - Updates the answer to `fullStdout.slice(start, lineEnd)`.
  - Otherwise:
    - If the line end exceeds the start or the nl is at least 0, calls `console.log(fullStdout.slice(start, lineEnd))`.
  - If the nl is below 0, exits the loop.
  - Updates the start to `nl + 1`.
- When the code is not 0 or the killed exists:
  - If `stderrChunks.length`, calls `console.error(Buffer.concat(stderrChunks).toString("utf8").trimEnd())`.
  - Returns 2.
- Sets the result to `(await loadJsonBig())(answer)` when `NEEDS_JSON_BIG.test(answer)`, otherwise `JSON.parse(answer)`.
- Sets the best traces to the result's best traces.
- Sets the first to `bestTraces[0]?.states.states[0]`.
- When the first exists and `o.itf`:
  - Calls `normalizeItf(first)`.
  - When the first normalized is not the unserializable (`UNSERIALIZABLE`) and the first normalized is set and the first normalized is an object and `!Array.isArray(firstNormalized)`:
    - Calls `Object.keys(firstNormalized)`.
    - Sets the vars to `[...baseVars, "mbt::actionTaken", "mbt::nondetPicks"]` when `o.mbt`, otherwise the base vars.
    - Calls `process.cwd()`.
    - Sets the description to ``Created by Quint on ${new Date().toString()}``.
    - Calls `Date.now()`.
    - Calls `o.itf.endsWith("bundle.itf.json")`.
    - Sets the bundled payloads to an empty list.
    - For let index = 0; index < bestTraces.length; index++:
      - Sets the trace to the entry for the index in bestTraces.
      - Sets the raw states to the trace's states states.
      - Sets the states to an empty list.
      - Sets the ok to true.
      - For let i = 0; i < rawStates.length; i++:
        - Sets the norm to the first normalized when the index is 0 and the i is 0, otherwise `normalizeItf(rawStates[i])`.
        - When the norm is the unserializable (`UNSERIALIZABLE`) or the norm is not set or the norm is not an object or `Array.isArray(norm)`:
          - Calls `console.error(`ITF conversion failed on ${index}: Unexpected expression`)`.
          - Updates the ok to false.
          - Exits the loop.
        - Appends whether `{ "#meta": { index: i }, ...(norm as Record` is below `string, unknown…` to the states.
      - When the ok exists:
        - Sets the payload to `{ "#meta": { format: "ITF", "format-description": "https://apalache-mc.org/docs/adr…`.
        - When the bundle mode exists:
          - Appends the payload to the bundled payloads.
        - Otherwise:
          - Calls `expandOutItf(o.itf, index, o.traces > 1)`.
          - Calls `fs.writeFileSync(path.resolve(cwd, filename), JSON.stringify(payload))`.
    - If the bundle mode exists and the bundled payloads is non-empty, calls `fs.writeFileSync(path.resolve(cwd, o.itf), JSON.stringify(bundledPayloads))`.
- If the result's status is "violation", calls `console.error("error: Invariant violated")`.
- Returns whether `result.status === "ok" ? 0 : result.status === "violation" ? 1 : 2`.

*Source: [simulator.ts:272–387](../../../../packages/vibestack/src/simulator.ts#L272-L387)*

### `answer(args)`

*Takes `args` (`string[]`); returns `Promise<number>`.*

- Sets the text to `{ type: "string", default: "" }`.
- Calls `parseArgs({ args, allowPositionals: true, options: { out: text, main: text, step: text,…`.
- If the command is "typecheck", delegates to `typecheck(input, values.out)` (`quint typecheck --out <out> <input>`: the IR, or the errors, written where the CLI writes them.).
- If the command is "compile", delegates to `compile(input, values.main)`.
- If the command is "evaluate", delegates to `evaluate(input, values.main, values.out)` (`evaluate <input> --main <module> --out <ir>`: the IR of a typecheck, or its errors, where a typecheck writes them; and, where there is no error, the value of every `pure val` of the module named `eval_…`, as one state of a trace. Quint evaluates them here, in this process: nothing is simulated.).
- Delegates to `run(input, { main: values.main, step: values.step, invariant: values.invariant, samples…` (What `quint run` does with the compiled harness: Quint's evaluator is given the table and expressions as compile wrote them, in the input Quint's own wrapper writes, and the traces it finds are written as `quint run --out-itf` writes them.).

*Source: [simulator.ts:389–396](../../../../packages/vibestack/src/simulator.ts#L389-L396)*

### `(IfStatement)()`

Reads `if (import.meta.main) { const say = (said: Said) => process.send!(said); for (const stream of ["std…`.

*Source: [simulator.ts:398–427](../../../../packages/vibestack/src/simulator.ts#L398-L427)*
