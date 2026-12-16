# conform-worker.ts

*Source: [packages/vibestack/src/conform-worker.ts](../../../../packages/vibestack/src/conform-worker.ts) · TypeScript · rev `c1a83b57a1c9`*

## Behavior

### `decimalInt(_key, value)`

*Takes `_key` (`string`) and `value`.*

Returns whether `typeof value` is `"bigint" ? value.toString() : value`.

*Source: [conform-worker.ts:11](../../../../packages/vibestack/src/conform-worker.ts#L11)*

### `problemText(text)`

*Takes `text` (`string`); returns `string`.*

Returns text.trim() ? text : "the driver failed without an error message.

*Source: [conform-worker.ts:13–15](../../../../packages/vibestack/src/conform-worker.ts#L13-L15)*

### `errorDetail(value)`

*Takes `value`; returns `string`.*

- Returns the value if the value is a string.
- If the value is a number or the value is a boolean, delegates to `String(value)`.
- Tries the following:
  - Calls `JSON.stringify(value, decimalInt)`.
  - Returns whether the text exists and the text's length is at most `160 ? text : `${(text ?? String(value)).slice(0, 157)}...``.
  On failure:
    - Delegates to `String(value)`.

*Source: [conform-worker.ts:17–26](../../../../packages/vibestack/src/conform-worker.ts#L17-L26)*

### `errorText(error)`

*Takes `error`; returns `string`.*

- When `error instanceof Error`:
  - Returns the error's message if `error.message.trim()`.
  - Sets the tag to _tag" in error && typeof error._tag === "string" && error._tag.trim() ? error._tag….
  - Sets the label to whether the tag exists or `error.name` and the error's name is not "Error" ? error.name : "".
  - Returns "" if the label is missing.
  - Calls `Object.entries(error) .filter(([key, value]) => key !== "_tag" && key !== "message" && …`.
  - Returns `details ? `${label}: ${details}` : label`.
- Delegates to `String(error)`.

*Source: [conform-worker.ts:28–42](../../../../packages/vibestack/src/conform-worker.ts#L28-L42)*

### `main(name, foundInput, mode)`

*Takes `name` (`string`), `foundInput` (`string`), and `mode` (`TestProfile`); asynchronously returns `Promise<string>`.*

- Calls `process.cwd()`.
- Sets the saved to ``${COUNTEREXAMPLES}/${name}``.
- Sets the found to `deserialize(fs.readFileSync(0))` when the found input is "-", otherwise `JSON.parse(fs.readFileSync(f…`.
- Awaits `import(pathToFileURL(path.join(root, "gen", `${name}.ts`)).href)`.
- Awaits `import(pathToFileURL(path.join(root, DRIVERS, `${name}.ts`)).href)`.
- Throws an error if the driver is missing.
- Calls `profile(mode)`.
- Calls `Math.min(options.walks ?? Infinity, runs)`.
- Tries the following:
  - Calls `path.join(root, saved)`.
  - Sets the files to `fs.existsSync(savedDir) ? fs.readdirSync(savedDir).filter((f) => f.endsWith(".json"…`.
  - Walks through each file in the files:
    - Awaits `replay(oracle, found, driver, JSON.parse(fs.readFileSync(path.join(savedDir, file), "ut…`.
  - Awaits `check(oracle, found, driver, { ...options, seed, walks })`.
  - Calls `[ [files.length, "saved counterexamples"], [plans, plans === 1 ? "model path" : "model …`.
  - Sets the cov to `coverage.total ? `(${coverage.accepted.length}/${coverage.total} transitions accept…`.
  - Returns [parts.join(", "), cov].filter(Boolean).join(" ") || "driver comparisons.
  If `error (error)` occurs:
    - Throws `error` if `!(error instanceof ConformanceError)` or the error's origin is "replay".
    - Sets the file to ``${saved}/${createHash("sha256").update(JSON.stringify(error.trace, decimalInt)).di…`.
    - Calls `fs.mkdirSync(path.join(root, saved), { recursive: true })`.
    - Calls `fs.writeFileSync(path.join(root, file), `${JSON.stringify({ origin: error.origin, seed,…`.
    - Throws an error.
  Always afterwards:
    - When `typeof driver[Symbol.asyncDispose]` is "function":
      - Awaits `driver[Symbol.asyncDispose]()`.
    - Otherwise:
      - If `typeof driver[Symbol.dispose]` is "function", calls `driver[Symbol.dispose]()`.

*Source: [conform-worker.ts:44–79](../../../../packages/vibestack/src/conform-worker.ts#L44-L79)*

### `(IfStatement)()`

Reads `if (import.meta.main) { const verdict = await main(process.argv[2], process.argv[3], process.argv[4…`.

*Source: [conform-worker.ts:81–88](../../../../packages/vibestack/src/conform-worker.ts#L81-L88)*
