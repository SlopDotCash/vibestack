# Module Specification: `conform-worker.ts`

- **Source:** `packages/vibestack/src/conform-worker.ts` (TypeScript, rev `c1a83b57a1c9`)
- **Coverage:** 7 explained · 0 partial · 1 opaque (8 declarations)

## Behaviors

### `decimalInt` (function)

- **Inputs:** `_key: string`, `value: unknown`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. Returns `typeof value === "bigint" ? value.toString() : value`.

<details>
<summary>Details & Provenance (`conform-worker.ts:L11`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/vibestack/src/conform-worker.ts:11-11` (offsets `419..525`, hash `0f6a63926958`)

</details>

### `problemText` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `text.trim() ? text : "the driver failed without an error message"`.

<details>
<summary>Details & Provenance (`conform-worker.ts:L13-L15`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/conform-worker.ts:13-15` (offsets `527..649`, hash `2b971ec7cbdc`)

</details>

### `errorDetail` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `typeof value === "string"`:
   1. Returns `value`.
2. **If** `typeof value === "number" || typeof value === "boolean"`:
   1. Returns result of: Calls `String(value)`.
3. **Runs protected scope** with failure handling:
   1. Stores as `text`: Calls `JSON.stringify(value, decimalInt)`.
   2. Returns `text && text.length <= 160 ? text : `${(text ?? String(value)).slice(0, 157)}...``.
   **On failure** (`any exception`):
      1. Returns result of: Calls `String(value)`.

<details>
<summary>Details & Provenance (`conform-worker.ts:L17-L26`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/conform-worker.ts:17-26` (offsets `651..1027`, hash `96dc4a9b7ff8`)

</details>

### `errorText` (function)

- **Inputs:** `error: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `error instanceof Error`:
   1. **If** `error.message.trim()`:
      1. Returns `error.message`.
   2. Sets `tag` to `"_tag" in error && typeof error._tag === "string" && error._tag.trim() ? error._tag…`.
   3. Sets `label` to `tag || (error.name && error.name !== "Error" ? error.name : "")`.
   4. **If** `!label`:
      1. Returns `""`.
   5. Stores as `details`: Calls `Object.entries(error) .filter(([key, value]) => key !== "_tag" && key !== "message" && …`.
   6. Returns `details ? `${label}: ${details}` : label`.
2. Returns result of: Calls `String(error)`.

<details>
<summary>Details & Provenance (`conform-worker.ts:L28-L42`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/conform-worker.ts:28-42` (offsets `1029..1765`, hash `a5dc4afe3fa3`)

</details>

### `main` (function)

- **Inputs:** `name: string`, `foundInput: string`, `mode: TestProfile`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string>`

**Execution sequence:**
1. Stores as `root`: Calls `process.cwd()`.
2. Sets `saved` to ``${COUNTEREXAMPLES}/${name}``.
3. Sets `found` to `foundInput === "-" ? deserialize(fs.readFileSync(0)) : JSON.parse(fs.readFileSync(f…`.
4. Stores as `oracle`: Awaits `import(pathToFileURL(path.join(root, "gen", `${name}.ts`)).href)`.
5. Stores as `{ driver, options = {} }`: Awaits `import(pathToFileURL(path.join(root, DRIVERS, `${name}.ts`)).href)`.
6. **If** `!driver`:
   1. **Throws** `new Error(`${DRIVERS}/${name}.ts exports no \`driver\``)`.
7. Stores as `{ seed, runs }`: Calls `profile(mode)`.
8. Stores as `walks`: Calls `Math.min(options.walks ?? Infinity, runs)`.
9. **Runs protected scope** with failure handling:
   1. Stores as `savedDir`: Calls `path.join(root, saved)`.
   2. Sets `files` to `fs.existsSync(savedDir) ? fs.readdirSync(savedDir).filter((f) => f.endsWith(".json"…`.
   3. **Loops (for-of)** over `const file of files`:
      1. Awaits `replay(oracle, found, driver, JSON.parse(fs.readFileSync(path.join(savedDir, file), "ut…`.
   4. Stores as `{ plans, journeys, probes, coverage, re…`: Awaits `check(oracle, found, driver, { ...options, seed, walks })`.
   5. Stores as `parts`: Calls `[ [files.length, "saved counterexamples"], [plans, plans === 1 ? "model path" : "model …`.
   6. Sets `cov` to `coverage.total ? `(${coverage.accepted.length}/${coverage.total} transitions accept…`.
   7. Returns `[parts.join(", "), cov].filter(Boolean).join(" ") || "driver comparisons"`.
   **On failure** (`error (error)`):
      1. **If** `!(error instanceof ConformanceError) || error.origin === "replay"`:
         1. **Throws** `error`.
      2. Sets `file` to ``${saved}/${createHash("sha256").update(JSON.stringify(error.trace, decimalInt)).di…`.
      3. Calls `fs.mkdirSync(path.join(root, saved), { recursive: true })`.
      4. Calls `fs.writeFileSync(path.join(root, file), `${JSON.stringify({ origin: error.origin, seed,…`.
      5. **Throws** `new Error(`${error.message}\nSeed: ${seed}\nSaved as ${file}, which is replayed…`.
   **Always afterwards (finally):**
      1. **If** `typeof driver[Symbol.asyncDispose] === "function"`:
         1. Awaits `driver[Symbol.asyncDispose]()`.
         **Otherwise:**
            1. **If** `typeof driver[Symbol.dispose] === "function"`:
               1. Calls `driver[Symbol.dispose]()`.

<details>
<summary>Details & Provenance (`conform-worker.ts:L44-L79`, status: explained)</summary>

- Raw return type: `Promise<string>`
- Source span: `packages/vibestack/src/conform-worker.ts:44-79` (offsets `1767..4365`, hash `c49258e10210`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (import.meta.main) { const verdict = await main(process.argv[2], process.argv[3], process.argv[4…` (`conform-worker.ts:L81-L88`).

<details>
<summary>Details & Provenance (`conform-worker.ts:L81-L88`, status: opaque)</summary>

- Source span: `packages/vibestack/src/conform-worker.ts:81-88` (offsets `4367..4780`, hash `79e8a26bd5de`)

</details>
