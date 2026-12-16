# simulator.ts

*Source: [packages/vibestack/src/simulator.ts](../../../../packages/vibestack/src/simulator.ts) · TypeScript · rev `2018b1afdaf7`*

## Overview

```mermaid
flowchart LR
    typecheck["typecheck"]
    loadParser["loadParser"]
    compile["compile"]
    compiledAs["compiledAs"]
    TABLE["TABLE"]
    evaluate["evaluate"]
    VALUES["VALUES"]
    normalizeItf["normalizeItf"]
    bigIntText["bigIntText"]
    run["run"]
    readTableBuffer["readTableBuffer"]
    answer["answer"]
    expandOutItf["expandOutItf"]
    typecheck --> loadParser
    compile --> loadParser
    compile --> typecheck
    compile --> compiledAs
    compile --> TABLE
    evaluate --> loadParser
    evaluate --> VALUES
    normalizeItf --> bigIntText
    run --> TABLE
    run --> readTableBuffer
    run --> answer
    run --> normalizeItf
    run --> expandOutItf
    answer --> typecheck
    answer --> compile
    answer --> evaluate
    answer --> run
```

## Data Shapes & Contracts

### `Job` *(Data Shape)* · [simulator.ts:17](../../../../packages/vibestack/src/simulator.ts#L17)

What a job is asked of this process (run.ts, `serve`): a command and its arguments, in a directory that holds its files.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **cwd** | text | required |
| **args** | list of text | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Said`** | type | What this process says while it runs: that it is ready, what a job writes, and how the job ended. (`{ ready: true } \| { stream: "stdout" \| "stderr"; chunk: string } \| { status: number; retire?: true }`) | [simulator.ts:19](../../../../packages/vibestack/src/simulator.ts#L19) |

## Behavior

### `TABLE`

*Returns `"table.json"`.*

Sets the table (`TABLE`) to "table.json".

*Source: [simulator.ts:13](../../../../packages/vibestack/src/simulator.ts#L13)*

### `compiledAs(name)`

*Takes `name` (text); returns text.*

Returns ``${name}.expr.json``.

*Source: [simulator.ts:14](../../../../packages/vibestack/src/simulator.ts#L14)*

### `UNSERIALIZABLE`

*Returns same type as `UNSERIALIZABLE`.*

Calls `Symbol("unserializable")`.

*Source: [simulator.ts:27](../../../../packages/vibestack/src/simulator.ts#L27)*

### `readTableBuffer(file)`

*Takes `file` (text); returns `Buffer`.*

```mermaid
flowchart TD
    s1(["readTableBuffer"])
    s2["fs.statSync(file, { bigint: true })"]
    s1 --> s2
    s3["Set key"]
    s2 --> s3
    s4["tableCache.get(key)"]
    s3 --> s4
    s5{"the hit exists?"}
    s4 --> s5
    s6["Removes key from tableCache"]
    s5 -- "Yes" --> s6
    s7["Reads file file"]
    s5 --> s7
    s8{"the buf's length is at most the table cache…?"}
    s7 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
    s10(["Return buf"])
    s8 --> s10
```

- Calls `fs.statSync(file, { bigint: true })`.
- Sets the key to ``${stat.dev}:${stat.ino}:${stat.size}:${stat.mtimeNs}:${stat.ctimeNs}``.
- Looks up the key in the table cache.
- When the hit exists:
  - Removes the key from the table cache.
  - Saves the key in the table cache.
  - Returns the hit.
- Reads file `file`.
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

*Returns function returning `Promise<{ load: typeof CliCommands.load; parse: typeof CliCommands.parse; typecheck: typeof CliCommands.typecheck; toExpr: typeof CliHelpers.toExpr; writeOutputToJson: typeo…`.*

Calls `(() => { let pending: Promise<{ load: typeof CliCommands.load; parse: typeof CliCommand…`.

*Source: [simulator.ts:55–79](../../../../packages/vibestack/src/simulator.ts#L55-L79)*

### `loadJsonBig`

*Returns function returning async any value.*

Calls `(() => { let pending: Promise<typeof JsonHelper.parseJsonBig> | undefined; return () =>…`.

*Source: [simulator.ts:81–84](../../../../packages/vibestack/src/simulator.ts#L81-L84)*

### `getEvaluatorPath`

*Returns function returning async text.*

Calls `(() => { let binaryManager: Promise<typeof BinaryManager> | undefined; let cachedPath: …`.

*Source: [simulator.ts:86–96](../../../../packages/vibestack/src/simulator.ts#L86-L96)*

### `typecheck(input, out)`

`quint typecheck --out <out> <input>`: the IR, or the errors, written where the CLI writes them.

*Takes `input` (text) and `out` (text); asynchronously returns `1` or `0`.*

Awaits `loadParser()`, awaits `(await (await quint.load({ input, out })).asyncChain(quint.parse)).asyncChain(quint.typ…`, calls `quint.writeOutputToJson(out, typed.isRight() ? typed.value : typed.value.stage)`, and returns `typed.isRight() ? 0 : 1`.

*Source: [simulator.ts:99–104](../../../../packages/vibestack/src/simulator.ts#L99-L104)*

### `compile(input, main)`

*Takes `input` (text) and `main` (text); asynchronously returns number.*

- Awaits `loadParser()`.
- Calls `(await quint.typecheck((await quint.parse((await quint.load({ input, main })).unwrap())…`.
- Sets the names to `typed.modules.find((m) => m.name === main)?.declarations.flatMap((d) => (d.kind ===…`.
- Walks through each name in the names:
  - Writes file `compiledAs(name)`.
- Writes file `TABLE`.
- Returns 0.

*Source: [simulator.ts:106–114](../../../../packages/vibestack/src/simulator.ts#L106-L114)*

### `VALUES`

The file an `evaluate` writes: one state, whose fields are the values asked for.

*Returns `"values.itf.json"`.*

Sets the values (`VALUES`) to "values.itf.json".

*Source: [simulator.ts:117](../../../../packages/vibestack/src/simulator.ts#L117)*

### `evaluate(input, main, out)`

`evaluate <input> --main <module> --out <ir>`: the IR of a typecheck, or its errors, where a typecheck writes them; and, where there is no error, the value of every `pure val` of the module named `eval_…`, as one state of a trace. Quint evaluates them here, in this process: nothing is simulated.

*Takes `input` (text), `main` (text), and `out` (text); asynchronously returns `1` or `0` or `2`.*

```mermaid
flowchart TD
    s1(["evaluate"])
    s2["loadParser()"]
    s1 --> s2
    s3["(await (await quint.load({ input, main, out }…"]
    s2 --> s3
    s4["quint.writeOutputToJson(out, typed.isRight() …"]
    s3 --> s4
    s5{"typed.isLeft()?"}
    s4 --> s5
    s6["Return 1"]
    s5 -- "Yes" --> s6
    s7["Set names"]
    s5 --> s7
    s8["concurrent"]
    s7 --> s8
    s9["newRng(1n)"]
    s8 --> s9
    s10["Set evaluator"]
    s9 --> s10
    s11["quint.toExpr(typed.value, { ${names.map((name…"]
    s10 --> s11
    s12["evaluator.evaluate(asked)"]
    s11 --> s12
    s13{"state.isLeft()?"}
    s12 --> s13
    s14["Handle branch"]
    s13 -- "Yes" --> s14
    s15["toItf(names, [state.value])"]
    s13 --> s15
    s16{"trace.isLeft()?"}
    s15 --> s16
    s17["console.error(error: ${trace.value})"]
    s16 -- "Yes" --> s17
    s18["Set record"]
    s16 --> s18
    s19{"the record is not an app or the record's op…?"}
    s18 --> s19
    s20["Fail: an error (Quint did not return the re…"]
    s19 -- "Yes" --> s20
    s21["Set literals"]
    s19 --> s21
    s22["For let i = 0; i record.args.length; i += 2"]
    s21 --> s22
    s23["Writes file VALUES"]
    s22 --> s23
    s24(["Return 0"])
    s23 --> s24
```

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
- Writes file `VALUES`.
- Returns 0.

*Source: [simulator.ts:124–164](../../../../packages/vibestack/src/simulator.ts#L124-L164)*

### `expandOutItf(template, index, autoAppend)`

*Takes `template` (text), `index` (number), and `autoAppend` (yes/no flag); returns text.*

- If `template.includes("{seq}")`, delegates to `template.replaceAll("{seq}", String(index))`.
- When the auto append exists:
  - Splits `template` on ".".
  - Updates `parts[0] += `${index}``.
  - Joins `parts` with ".".
- Returns the template.

*Source: [simulator.ts:166–174](../../../../packages/vibestack/src/simulator.ts#L166-L174)*

### `bigIntText(value)`

*Takes `value`; returns optional text.*

```mermaid
flowchart TD
    s1(["bigIntText"])
    s2{"the value is a bigint?"}
    s1 --> s2
    s3["value.toString()"]
    s2 -- "Yes" --> s3
    s4{"the value is a number?"}
    s2 --> s4
    s5["Return ${BigInt(value)}"]
    s4 -- "Yes" --> s5
    s6{"the value is a string?"}
    s4 --> s6
    s7["Return ${BigInt(value)}"]
    s6 -- "Yes" --> s7
    s8{"the value is set and the value is an object?"}
    s6 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
    s10(["Return undefined"])
    s8 --> s10
```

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
- When the value is an array:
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
      - Returns the unserializable (`UNSERIALIZABLE`) if `k` is the unserializable (`UNSERIALIZABLE`) or `v` is the unserializable (`UNSERIALIZABLE`).
      - Updates `out[i] = [k, v]`.
    - Returns `{ "#map": out }`.
  - Lists the keys of `obj`.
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
    - Sets `k` to the entry for `i` in keys.
    - When `k` is not "#meta" or `k` starts with "__":
      - Calls `normalizeItf(obj[k])`.
      - Returns the unserializable (`UNSERIALIZABLE`) if `v` is the unserializable (`UNSERIALIZABLE`).
      - Updates `out[k] = v`.
  - Returns the out.
- Throws an error (`internal error: unhandled ITF value ${String(value)}`).

*Source: [simulator.ts:189–264](../../../../packages/vibestack/src/simulator.ts#L189-L264)*

### `run(input, o)`

What `quint run` does with the compiled harness: Quint's evaluator is given the table and expressions as compile wrote them, in the input Quint's own wrapper writes, and the traces it finds are written as `quint run --out-itf` writes them.

*Takes `input` (text) and `o` (`{ main: string; step: string; invariant: string; samples: n…`); asynchronously returns `1` or `0` or `2`.*

- Helper **`text(file)`** — Reads file `file`.
- Calls `readTableBuffer(TABLE)`.
- Sets the prefix to ``{"parsed":{"modules":[],"table":``.
- Sets the suffix to ``,"main":${JSON.stringify(o.main)},"init":${text(compiledAs("init"))},"step":${text…`.
- Sets the evaluator to `evaluating = spawn(await getEvaluatorPath(), ["simulate-from-stdin"], { stdio: ["pi…`.
- Helper **`evaluator.stdin!.on("error")`** — 
- Calls `evaluator.stdin!.write(prefix)`.
- Calls `evaluator.stdin!.write(tableBuf)`.
- Calls `evaluator.stdin!.end(suffix)`.
- Sets the stdout chunks to an empty list.
- Sets the stdout bytes to 0.
- Sets the stdout overflow to false.
- Helper **`evaluator.stdout!.on("data")`:**
  - Updates `stdoutBytes += chunk.length`.
  - When the stdout bytes exceeds the maximum evaluator stdout bytes (`MAX_EVALUATOR_STDOUT_BYTES`):
    - When the stdout overflow is missing:
      - Updates the stdout overflow to true.
      - Calls `evaluator.kill("SIGKILL")`.
    - Returns.
  - Appends the chunk to the stdout chunks.
- Sets the stderr chunks to an empty list.
- Sets the stderr bytes to 0.
- Helper **`evaluator.stderr!.on("data")`:**
  - Returns if the stderr bytes is at least the maximum evaluator stderr bytes (`MAX_EVALUATOR_STDERR_BYTES`).
  - Calls `chunk.subarray(0, MAX_EVALUATOR_STDERR_BYTES - stderrBytes)`.
  - Appends the keep to the stderr chunks.
  - Updates `stderrBytes += keep.length`.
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
  - When the first normalized is not the unserializable (`UNSERIALIZABLE`) and the first normalized is set and the first normalized is an object and the first normalized is not an array:
    - Lists the keys of `firstNormalized`.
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
        - Sets the norm to the first normalized when the index is 0 and `i` is 0, otherwise `normalizeItf(rawStates[i])`.
        - When the norm is the unserializable (`UNSERIALIZABLE`) or the norm is not set or the norm is not an object or the norm is an array:
          - Calls `console.error(`ITF conversion failed on ${index}: Unexpected expression`)`.
          - Updates the ok to false.
          - Exits the loop.
        - Appends `{ "#meta": { index: i }, ...(norm as Record<string, unknown…` to the states.
      - When the ok exists:
        - Sets the payload to `{ "#meta": { format: "ITF", "format-description": "https://apalache-mc.org/docs/adr…`.
        - When the bundle mode exists:
          - Appends the payload to the bundled payloads.
        - Otherwise:
          - Calls `expandOutItf(o.itf, index, o.traces > 1)`.
          - Writes file `path.resolve(cwd, filename)`.
    - If the bundle mode exists and the bundled payloads is non-empty, writes file `path.resolve(cwd, o.itf)`.
- If the result's status is "violation", calls `console.error("error: Invariant violated")`.
- Returns whether `result.status === "ok" ? 0 : result.status === "violation" ? 1 : 2`.

*Source: [simulator.ts:272–387](../../../../packages/vibestack/src/simulator.ts#L272-L387)*

### `answer(args)`

*Takes `args` (list of text); asynchronously returns number.*

```mermaid
flowchart TD
    s1(["answer"])
    s2["Set text"]
    s1 --> s2
    s3["parseArgs({ args, allowPositionals: true, opt…"]
    s2 --> s3
    s4{"the command is typecheck?"}
    s3 --> s4
    s5["typecheck(input, values.out)"]
    s4 -- "Yes" --> s5
    s6{"the command is compile?"}
    s4 --> s6
    s7["compile(input, values.main)"]
    s6 -- "Yes" --> s7
    s8{"the command is evaluate?"}
    s6 --> s8
    s9["evaluate(input, values.main, values.out)"]
    s8 -- "Yes" --> s9
    s10["run(input, { main: values.main, step: values.…"]
    s8 --> s10
```

- Sets the text to a `"string"` record with `default`.
- Calls `parseArgs({ args, allowPositionals: true, options: { out: text, main: text, step: text,…`.
- If the command is "typecheck", delegates to `typecheck(input, values.out)` (`quint typecheck --out <out> <input>`: the IR, or the errors, written where the CLI writes them.).
- If the command is "compile", delegates to `compile(input, values.main)`.
- If the command is "evaluate", delegates to `evaluate(input, values.main, values.out)` (`evaluate <input> --main <module> --out <ir>`: the IR of a typecheck, or its errors, where a typecheck writes them; and, where there is no error, the value of every `pure val` of the module named `eval_…`, as one state of a trace. Quint evaluates them here, in this process: nothing is simulated.).
- Delegates to `run(input, { main: values.main, step: values.step, invariant: values.invariant, samples…` (What `quint run` does with the compiled harness: Quint's evaluator is given the table and expressions as compile wrote them, in the input Quint's own wrapper writes, and the traces it finds are written as `quint run --out-itf` writes them.).

*Source: [simulator.ts:389–396](../../../../packages/vibestack/src/simulator.ts#L389-L396)*

### `(module top-level)`

- When `import.meta.main`:
  - Helper **`say(said)`** — Delegates to `process.send!(said)`.
  - Walks through each stream in `["stdout", "stderr"] as const`:
    - Updates `process[stream].write = (chunk: string | Uint8Array, ...rest: unknown[]) => { say({…`.
  - Helper **`process.once("disconnect")`** — Calls `evaluating?.kill("SIGKILL")`, then calls `process.exit()`.
  - Calls `process.cwd()`.
  - Helper **`process.on("message")`:**
    - Sets the status to nothing (`undefined`).
    - Tries the following:
      - Calls `process.chdir(cwd)`.
      - Updates the status to `await answer(args)`.
      If `error (error)` occurs:
        - Calls `console.error(error instanceof Error ? error.stack : String(error))`.
        - Updates the status to 1.
      Always afterwards: calls `process.chdir(home)`.
    - Calls `say({ status })`.
  - Calls `say({ ready: true })`.

*Source: [simulator.ts:398–427](../../../../packages/vibestack/src/simulator.ts#L398-L427)*
