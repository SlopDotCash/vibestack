# conform-worker.ts

*Source: [packages/vibestack/src/conform-worker.ts](../../../../packages/vibestack/src/conform-worker.ts) · TypeScript · rev `c1a83b57a1c9`*

## Behavior

### `decimalInt(_key, value)`

*Takes `_key` (text) and `value`.*

Returns whether `typeof value` is `"bigint" ? value.toString() : value`.

*Source: [conform-worker.ts:11](../../../../packages/vibestack/src/conform-worker.ts#L11)*

### `problemText(text)`

*Takes `text` (text); returns text.*

Returns text.trim() ? text : "the driver failed without an error message.

*Source: [conform-worker.ts:13–15](../../../../packages/vibestack/src/conform-worker.ts#L13-L15)*

### `errorDetail(value)`

*Takes `value`; returns text.*

```mermaid
flowchart TD
    s1(["errorDetail"])
    s2{"the value is a string?"}
    s1 --> s2
    s3["Return value"]
    s2 -- "Yes" --> s3
    s4{"the value is a number or the value is a boo…?"}
    s2 --> s4
    s5["String(value)"]
    s4 -- "Yes" --> s5
    s6["Protected scope + error handlers"]
    s4 --> s6
```

- Returns the value if the value is a string.
- If the value is a number or the value is a boolean, delegates to `String(value)`.
- Tries the following:
  - Serializes `value` to JSON.
  - Returns whether the text exists and the text's length is at most `160 ? text : `${(text ?? String(value)).slice(0, 157)}...``.
  On failure:
    - Delegates to `String(value)`.

*Source: [conform-worker.ts:17–26](../../../../packages/vibestack/src/conform-worker.ts#L17-L26)*

### `errorText(error)`

*Takes `error`; returns text.*

```mermaid
flowchart TD
    s1(["errorText"])
    s2{"error instanceof Error?"}
    s1 --> s2
    s3["Handle branch"]
    s2 -- "Yes" --> s3
    s4["String(error)"]
    s2 --> s4
```

- When `error instanceof Error`:
  - Returns the error's message if `error.message.trim()`.
  - Sets the tag to _tag" in error && typeof error._tag === "string" && error._tag.trim() ? error._tag….
  - Sets the label to whether the tag exists or `error.name` and the error's name is not "Error" ? error.name : "".
  - Returns "" if the label is missing.
  - Joins `Object.entries(error)
      .filter(([key, value]) => key !== "_tag" && key !== "message" && !(key === "name" && (!tag || value === tag || value === "Error")) && value !== undefined)
      .slice(0, 4)
      .map(([key, value]) => `${key}=${errorDetail(value)}`)` with ", ".
  - Returns `details ? `${label}: ${details}` : label`.
- Delegates to `String(error)`.

*Source: [conform-worker.ts:28–42](../../../../packages/vibestack/src/conform-worker.ts#L28-L42)*

### `main(name, foundInput, mode)`

*Takes `name` (text), `foundInput` (text), and `mode` (`TestProfile`); asynchronously returns text.*

```mermaid
flowchart TD
    s1(["main"])
    s2["process.cwd()"]
    s1 --> s2
    s3["Set saved"]
    s2 --> s3
    s4["Set found"]
    s3 --> s4
    s5["import(pathToFileURL(path.join(root, gen, ${n…"]
    s4 --> s5
    s6["import(pathToFileURL(path.join(root, DRIVERS,…"]
    s5 --> s6
    s7{"the driver is missing?"}
    s6 --> s7
    s8["Fail: an error"]
    s7 -- "Yes" --> s8
    s9["profile(mode)"]
    s7 --> s9
    s10["takes the smaller of options.walks ?? Infinit…"]
    s9 --> s10
    s11["Protected scope + error handlers"]
    s10 --> s11
```

- Calls `process.cwd()`.
- Sets the saved to ``${COUNTEREXAMPLES}/${name}``.
- Sets the found to `deserialize(fs.readFileSync(0))` when the found input is "-", otherwise `JSON.parse(fs.readFileSync(f…`.
- Awaits `import(pathToFileURL(path.join(root, "gen", `${name}.ts`)).href)`.
- Awaits `import(pathToFileURL(path.join(root, DRIVERS, `${name}.ts`)).href)`.
- Throws an error if the driver is missing.
- Calls `profile(mode)`.
- Takes the smaller of `options.walks ?? Infinity` and `runs`.
- Tries the following:
  - Builds a temporary path alongside the destination.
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
    - Creates directory `path.join(root, saved)`.
    - Writes file `path.join(root, file)`.
    - Throws an error.
  Always afterwards:
    - When `typeof driver[Symbol.asyncDispose]` is "function":
      - Awaits `driver[Symbol.asyncDispose]()`.
    - Otherwise:
      - If `typeof driver[Symbol.dispose]` is "function", calls `driver[Symbol.dispose]()`.

*Source: [conform-worker.ts:44–79](../../../../packages/vibestack/src/conform-worker.ts#L44-L79)*

### `(module top-level)`

- When `import.meta.main`:
  - Awaits `main(process.argv[2], process.argv[3], process.argv[4] === "nightly" ? "nightly" : "nor…`.
  - If `"problem" in verdict`, updates `process.exitCode ||= 1`.
  - Helper **`process.stderr.write("")`** — Calls `process.stdout.write(`\n${JSON.stringify(verdict)}\n`, () => process.exit())`.

*Source: [conform-worker.ts:81–88](../../../../packages/vibestack/src/conform-worker.ts#L81-L88)*
