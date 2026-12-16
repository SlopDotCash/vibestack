# conform-worker.ts

*Source: [packages/vibestack/src/conform-worker.ts](../../../../packages/vibestack/src/conform-worker.ts) · TypeScript · rev `c1a83b57a1c9`*

## Behavior

### `decimalInt(_key, value)`

*Takes `_key` (`string`) and `value`.*

Returns `typeof value === "bigint" ? value.toString() : value`.

*Source: [conform-worker.ts:11](../../../../packages/vibestack/src/conform-worker.ts#L11)*

### `problemText(text)`

*Takes `text` (`string`); returns `string`.*

Returns `text.trim() ? text : "the driver failed without an error message"`.

*Source: [conform-worker.ts:13–15](../../../../packages/vibestack/src/conform-worker.ts#L13-L15)*

### `errorDetail(value)`

*Takes `value`; returns `string`.*

- Returns `value` if `value` is a string.
- If `value` is a number or `value` is a boolean, returns the result of `String(value)`.
- **Tries the following:**
  - Calls `JSON.stringify(value, decimalInt)` (as `text`).
  - Returns `text && text.length <= 160 ? text : `${(text ?? String(value)).slice(0, 157)}...``.
  **On failure:**
    - Returns the result of `String(value)`.

*Source: [conform-worker.ts:17–26](../../../../packages/vibestack/src/conform-worker.ts#L17-L26)*

### `errorText(error)`

*Takes `error`; returns `string`.*

- **If** `error instanceof Error`:
  - Returns `error.message` if `error.message.trim()`.
  - Sets `tag` to `"_tag" in error && typeof error._tag === "string" && error._tag.trim() ? error._tag…`.
  - Sets `label` to `tag || (error.name && error.name !== "Error" ? error.name : "")`.
  - Returns `""` if `label` is missing or false.
  - Calls `Object.entries(error) .filter(([key, value]) => key !== "_tag" && key !== "message" && …` (as `details`).
  - Returns `details ? `${label}: ${details}` : label`.
- Returns the result of `String(error)`.

*Source: [conform-worker.ts:28–42](../../../../packages/vibestack/src/conform-worker.ts#L28-L42)*

### `main(name, foundInput, mode)`

*Takes `name` (`string`), `foundInput` (`string`), and `mode` (`TestProfile`); asynchronously returns `Promise<string>`.*

- Calls `process.cwd()` (as `root`).
- Sets `saved` to ``${COUNTEREXAMPLES}/${name}``.
- Sets `found` to `deserialize(fs.readFileSync(0))` when `foundInput` is "-", otherwise `JSON.parse(fs.readFileSync(f…`.
- Awaits `import(pathToFileURL(path.join(root, "gen", `${name}.ts`)).href)` (as `oracle`).
- Awaits `import(pathToFileURL(path.join(root, DRIVERS, `${name}.ts`)).href)` (as `{ driver, options = {} }`).
- Throws `Error` if `driver` is missing or false.
- Calls `profile(mode)` (as `{ seed, runs }`).
- Calls `Math.min(options.walks ?? Infinity, runs)` (as `walks`).
- **Tries the following:**
  - Calls `path.join(root, saved)` (as `savedDir`).
  - Sets `files` to `fs.existsSync(savedDir) ? fs.readdirSync(savedDir).filter((f) => f.endsWith(".json"…`.
  - **For each `file` in `files`:**
    - Awaits `replay(oracle, found, driver, JSON.parse(fs.readFileSync(path.join(savedDir, file), "ut…`.
  - Awaits `check(oracle, found, driver, { ...options, seed, walks })` (as `{ plans, journeys, probes, coverage, re…`).
  - Calls `[ [files.length, "saved counterexamples"], [plans, plans === 1 ? "model path" : "model …` (as `parts`).
  - Sets `cov` to `coverage.total ? `(${coverage.accepted.length}/${coverage.total} transitions accept…`.
  - Returns `[parts.join(", "), cov].filter(Boolean).join(" ") || "driver comparisons"`.
  **If `error (error)` occurs:**
    - Throws `error` if `!(error instanceof ConformanceError)` or `error.origin` is "replay".
    - Sets `file` to ``${saved}/${createHash("sha256").update(JSON.stringify(error.trace, decimalInt)).di…`.
    - Calls `fs.mkdirSync(path.join(root, saved), { recursive: true })`.
    - Calls `fs.writeFileSync(path.join(root, file), `${JSON.stringify({ origin: error.origin, seed,…`.
    - Throws `Error`.
  **Always afterwards:**
    - **If** `typeof driver[Symbol.asyncDispose]` is "function":
      - Awaits `driver[Symbol.asyncDispose]()`.
    - **Otherwise:**
      - If `typeof driver[Symbol.dispose]` is "function", calls `driver[Symbol.dispose]()`.

*Source: [conform-worker.ts:44–79](../../../../packages/vibestack/src/conform-worker.ts#L44-L79)*

### `(IfStatement)()`

Reads `if (import.meta.main) { const verdict = await main(process.argv[2], process.argv[3], process.argv[4…`.

*Source: [conform-worker.ts:81–88](../../../../packages/vibestack/src/conform-worker.ts#L81-L88)*
