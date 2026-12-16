# Module Specification: `spec.ts`

- **Source:** `packages/vibestack/src/spec.ts` (TypeScript, rev `c3f203b8c1c3`)
- **Coverage:** 11 explained · 0 partial · 4 opaque (15 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `ParsedDeviceArgs` | readonly `help: boolean`, readonly `json: boolean`, readonly `mode?: "capacitor" \| "tauri" \| "uniffi"`, readonly `platform?: "ios" \| "android"`, readonly `target?: string`, readonly `simulator?: string`, readonly `scheme?: string`, readonly `bundleId?: string`, readonly `activity?: string`, readonly `crateDir?: string`, readonly `library?: string`, readonly `port?: number`, readonly `host?: string`, readonly `url?: string`, readonly `appDir?: string`, readonly `allowExposure: boolean`, readonly `error?: string` | `spec.ts:L47-L65` |

## Behaviors

### `(IfStatement)` (opaque)

- **Author intent (comment):** Before anything runs: the check and every tool it starts run on PATH's absolute entries alone (path-entries.ts).
- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (process.env.PATH !== undefined) process.env.PATH = absoluteEntries(process.env.PATH);` (`spec.ts:L8`).

<details>
<summary>Details & Provenance (`spec.ts:L8`, status: opaque)</summary>

- Source span: `packages/vibestack/src/spec.ts:8-8` (offsets `280..369`, hash `3bf3f703783e`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (!process.env.NODE_COMPILE_CACHE) { const compiled = module.enableCompileCache?.(); if (compiled…` (`spec.ts:L9-L12`).

<details>
<summary>Details & Provenance (`spec.ts:L9-L12`, status: opaque)</summary>

- Source span: `packages/vibestack/src/spec.ts:9-12` (offsets `370..542`, hash `db8406ca8177`)

</details>

### `needsNode26` (function)

- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `Number(process.versions.node.split(".")[0]) >= 26`:
   1. Returns `false`.
2. Sets `error` to ``spec needs Node 26 or later; this is Node ${process.versions.node}``.
3. Sets `next` to `"switch to Node 26 or later and rerun the same command"`.
4. **If** `rest.includes("--json") && command === "check"`:
   1. Sets `failure` to `{ ok: false, stage: "check", summary: error, detail: "" }`.
   2. Calls `console.log(JSON.stringify(failure))`.
   3. Calls `console.log(JSON.stringify({ ok: false, results: [failure], next, wrote: {} }))`.
   **Otherwise:**
      1. **If** `rest.includes("--json") && command === "doctor"`:
         1. Calls `console.log(JSON.stringify({ ok: false, checks: [{ name: "node", status: "fail", detail…`.
         **Otherwise:**
            1. **If** `rest.includes("--json") && command === "qa"`:
               1. Calls `console.log(JSON.stringify({ ok: false, error, next }))`.
               **Otherwise:**
                  1. Calls `console.error(`${error}\n\nnext: ${next}`)`.
5. Mutates state: process.exitCode = 1.
6. Returns `true`.

<details>
<summary>Details & Provenance (`spec.ts:L14-L29`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/spec.ts:14-29` (offsets `593..1504`, hash `d10483ab9289`)

</details>

### `fastDir` (function)

- **Inputs:** `args: string[]`, `allowed: readonly string[]`
- **Contract (declared/inferred):** Returns `{ root: string; flags: string[]; } | undefined`

**Execution sequence:**
1. Stores as `cleaned`: Calls `args.slice()`.
2. Stores as `sep`: Calls `cleaned.indexOf("--")`.
3. **If** `sep >= 0`:
   1. Calls `cleaned.splice(sep, 1)`.
4. Stores as `dirs`: Calls `cleaned.filter((arg) => !allowed.includes(arg))`.
5. **If** `dirs.length > 1 || (dirs.length === 1 && dirs[0].startsWith("-"))`:
   1. Returns `undefined`.
6. Stores as `root`: Calls `process.cwd()`.
7. **If** `dirs.length === 1`:
   1. Stores as `candidate`: Calls `path.resolve(root, dirs[0])`.
   2. **If** `!fs.existsSync(candidate) || !fs.statSync(candidate).isDirectory()`:
      1. Returns `undefined`.
   3. Mutates state: root = candidate.
   4. Calls `cleaned.splice(cleaned.indexOf(dirs[0]), 1)`.
8. Returns `{ root, flags: cleaned }`.

<details>
<summary>Details & Provenance (`spec.ts:L30-L44`, status: explained)</summary>

- Raw return type: `{ root: string; flags: string[]; } | undefined`
- Source span: `packages/vibestack/src/spec.ts:30-44` (offsets `1505..2194`, hash `361cd7509d33`)

</details>

### `parseDeviceArgs` (function)

- **Inputs:** `argv: readonly string[]`
- **Contract (declared/inferred):** Returns `ParsedDeviceArgs`

**Execution sequence:**
1. Sets `help` to `argv.includes("-h") || argv.includes("--help")`.
2. Stores as `json`: Calls `argv.includes("--json")`.
3. Sets `allowExposure` to `false`.
4. Sets `mode` to `undefined`.
5. Sets `platform` to `undefined`.
6. Sets `target` to `undefined`.
7. Sets `simulator` to `undefined`.
8. Sets `scheme` to `undefined`.
9. Sets `bundleId` to `undefined`.
10. Sets `activity` to `undefined`.
11. Sets `crateDir` to `undefined`.
12. Sets `library` to `undefined`.
13. Sets `port` to `undefined`.
14. Sets `host` to `undefined`.
15. Sets `url` to `undefined`.
16. Sets `appDir` to `undefined`.
17. **If** `help`:
   1. Returns `{ help, json, allowExposure }`.
18. Sets `fail` to `(error: string): ParsedDeviceArgs => ({ help, json, allowExposure, error })`.
19. Sets `takeValue` to `(flag: string, inline: string | undefined, next: string | undefined): { value?: str…`.
20. Sets `valueFlags` to `new Set([ "--target", "--simulator", "--scheme", "--bundle-id", "--activity", "--cr…`.
21. **Loops (for)** over `let i = 0; i < argv.length; i++`:
   1. Sets `raw` to `argv[i]`.
   2. **If** `raw === "--" || raw === "--json"`:
      1. **[Opaque expression]** `continue;` (`spec.ts:L100`).
   3. **If** `raw === "--allow-exposure"`:
      1. Mutates state: allowExposure = true.
      2. **[Opaque expression]** `continue;` (`spec.ts:L101`).
   4. **If** `raw === "--capacitor" || raw === "--tauri" || raw === "--uniffi"`:
      1. Stores as `nextMode`: Calls `raw.slice(2)`.
      2. **If** `mode && mode !== nextMode`:
         1. Returns result of: Calls `fail("pass at most one of --capacitor, --tauri, or --uniffi")`.
      3. Mutates state: mode = nextMode.
      4. **[Opaque expression]** `continue;` (`spec.ts:L106`).
   5. **If** `raw === "--ios" || raw === "--android"`:
      1. Stores as `nextPlatform`: Calls `raw.slice(2)`.
      2. **If** `platform && platform !== nextPlatform`:
         1. Returns result of: Calls `fail("pass either --ios or --android, not both")`.
      3. Mutates state: platform = nextPlatform.
      4. **[Opaque expression]** `continue;` (`spec.ts:L112`).
   6. Stores as `eq`: Calls `raw.indexOf("=")`.
   7. Sets `flag` to `eq >= 0 ? raw.slice(0, eq) : raw`.
   8. Sets `inline` to `eq >= 0 ? raw.slice(eq + 1) : undefined`.
   9. **If** `valueFlags.has(flag)`:
      1. Stores as `taken`: Calls `takeValue(flag, inline, argv[i + 1])`.
      2. **If** `taken.error || taken.value === undefined`:
         1. Returns result of: Calls `fail(taken.error ?? `${flag} requires a value`)`.
      3. **If** `taken.consumed`:
         1. Mutates state: Increments `i`.
      4. **If** `flag === "--port"`:
         1. Stores as `parsed`: Calls `Number(taken.value)`.
         2. **If** `!Number.isInteger(parsed) || parsed <= 0 || parsed >= 65536`:
            1. Returns result of: Calls `fail(`--port takes a port number, not "${taken.value}"`)`.
         3. Mutates state: port = parsed.
         **Otherwise:**
            1. **If** `flag === "--target"`:
               1. Mutates state: target = taken.value.
               **Otherwise:**
                  1. **If** `flag === "--simulator"`:
                     1. Mutates state: simulator = taken.value.
                     **Otherwise:**
                        1. **If** `flag === "--scheme"`:
                           1. Mutates state: scheme = taken.value.
                           **Otherwise:**
                              1. **If** `flag === "--bundle-id"`:
                                 1. Mutates state: bundleId = taken.value.
                                 **Otherwise:**
                                    1. **If** `flag === "--activity"`:
                                       1. Mutates state: activity = taken.value.
                                       **Otherwise:**
                                          1. **If** `flag === "--crate-dir"`:
                                             1. Mutates state: crateDir = taken.value.
                                             **Otherwise:**
                                                1. **If** `flag === "--library"`:
                                                   1. Mutates state: library = taken.value.
                                                   **Otherwise:**
                                                      1. **If** `flag === "--host"`:
                                                         1. Mutates state: host = taken.value.
                                                         **Otherwise:**
                                                            1. **If** `flag === "--url"`:
                                                               1. Mutates state: url = taken.value.
                                                               **Otherwise:**
                                                                  1. Mutates state: appDir = taken.value.
      5. **[Opaque expression]** `continue;` (`spec.ts:L146`).
   10. **If** `raw.startsWith("-")`:
      1. Returns result of: Calls `fail(`unknown option: ${raw}`)`.
   11. **If** `appDir !== undefined`:
      1. Returns result of: Calls `fail(`unexpected argument: ${raw}`)`.
   12. Mutates state: appDir = raw.
22. **If** `target && simulator && target !== simulator`:
   1. Returns result of: Calls `fail("pass either --target or --simulator, not conflicting values")`.
23. Returns `{ help, json, mode, platform, target, simulator, scheme, bundleId, activity, crateDir, li…`.

<details>
<summary>Details & Provenance (`spec.ts:L67-L158`, status: explained)</summary>

- Raw return type: `ParsedDeviceArgs`
- Source span: `packages/vibestack/src/spec.ts:67-158` (offsets `3055..7055`, hash `84279989ca4f`)

</details>

### `findLocalCapBin` (function)

- **Inputs:** `startDir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `name` to `process.platform === "win32" ? "cap.cmd" : "cap"`.
2. Stores as `current`: Calls `path.resolve(startDir)`.
3. **Loops (for)** over `; ; `:
   1. Stores as `candidate`: Calls `path.join(current, "node_modules", ".bin", name)`.
   2. **If** `fs.existsSync(candidate)`:
      1. Returns `candidate`.
   3. Stores as `parent`: Calls `path.dirname(current)`.
   4. **If** `parent === current`:
      1. Returns `undefined`.
   5. Mutates state: current = parent.

<details>
<summary>Details & Provenance (`spec.ts:L160-L170`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/spec.ts:160-170` (offsets `7057..7479`, hash `98a707ace031`)

</details>

### `runDeviceCommand` (function)

- **Inputs:** `argv: readonly string[]`, `cwd: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `parsed`: Calls `parseDeviceArgs(argv)`.
2. **If** `parsed.help`:
   1. Calls `console.log(DEVICE_USAGE)`.
   2. Returns `0`.
3. Sets `emitError` to `(code: string, message: string, exitCode: number): number => { if (parsed.json) con…`.
4. **If** `parsed.error`:
   1. Returns result of: Calls `emitError("INVALID_OPTION", parsed.error, 2)`.
5. Stores as `appDir`: Calls `path.resolve(cwd, parsed.appDir ?? ".")`.
6. **If** `!fs.existsSync(appDir) || !fs.statSync(appDir).isDirectory()`:
   1. Returns result of: Calls `emitError("INVALID_OPTION", `not an existing project directory: ${appDir}`, 2)`.
7. Stores as `native`: Awaits `import("./device-native.ts")`.
8. Sets `mode` to `parsed.mode ?? native.detectNativeMode(appDir)`.
9. Sets `hostForUrl` to `parsed.host ?? "127.0.0.1"`.
10. Sets `bracketedHost` to `hostForUrl.includes(":") && !hostForUrl.startsWith("[") ? `[${hostForUrl}]` : hostF…`.
11. Sets `serverUrl` to `mode === "capacitor" ? (parsed.url ?? `http://${bracketedHost}:${String(parsed.port…`.
12. Sets `capBin` to `mode === "capacitor" ? (findLocalCapBin(appDir) ?? findLocalCapBin(cwd)) : undefined`.
13. **Runs protected scope** with failure handling:
   1. Sets `resolvedTarget` to `parsed.target ?? parsed.simulator`.
   2. **If** `mode === "web"`:
      1. Stores as `web`: Awaits `import("./device-web.ts")`.
      2. Stores as `webResult`: Awaits `web.runWebDevice({ appDir, ...(parsed.platform ? { platform: parsed.platform } : {}), .…`.
      3. **If** `parsed.json`:
         1. Calls `console.log(JSON.stringify({ ok: true, mode: webResult.mode, platform: webResult.platfo…`.
         2. Calls `webResult.child?.kill("SIGTERM")`.
         **Otherwise:**
            1. **If** `webResult.warning`:
               1. Calls `console.warn(webResult.warning)`.
            2. Calls `console.log(`Local: ${webResult.localUrl}`)`.
            3. **Loops (for-of)** over `const netUrl of webResult.networkUrls`:
               1. Calls `console.log(`Network: ${netUrl}`)`.
            4. **If** `webResult.qr`:
               1. Calls `console.log(`\n${webResult.qr}\n`)`.
            5. **Loops (for-of)** over `const stepResult of webResult.steps`:
               1. Calls `console.log(`✓ ${stepResult.step.label}`)`.
               2. **If** `stepResult.stdout.trim()`:
                  1. Calls `console.log(stepResult.stdout.trimEnd())`.
            6. **If** `webResult.child && !parsed.platform`:
               1. **[Opaque expression]** `new Promise<void>((resolve) => { const stop = () => { webResult.child?.kill("SIGTER…` (`spec.ts:L233-L241`).
      4. Returns `0`.
   3. Stores as `result`: Awaits `native.runNativeDevice({ appDir, mode, ...(parsed.platform ? { platform: parsed.platfor…`.
   4. **If** `parsed.json`:
      1. Calls `console.log(JSON.stringify({ ok: true, mode: result.mode, platform: result.platform, ap…`.
      **Otherwise:**
         1. **If** `result.plan.warning`:
            1. Calls `console.warn(result.plan.warning)`.
         2. **Loops (for-of)** over `const stepResult of result.results`:
            1. Calls `console.log(`✓ ${stepResult.step.label}`)`.
            2. **If** `stepResult.stdout.trim()`:
               1. Calls `console.log(stepResult.stdout.trimEnd())`.
   5. Returns `0`.
   **On failure** (`error (error)`):
      1. **If** `error instanceof native.NativeDeviceError`:
         1. Returns result of: Calls `emitError(error.code, error.message, error.code === "COMMAND_FAILED" ? 1 : 2)`.
      2. Returns result of: Calls `emitError("COMMAND_FAILED", error instanceof Error ? error.message : String(error), 1)`.

<details>
<summary>Details & Provenance (`spec.ts:L172-L287`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/spec.ts:172-287` (offsets `7481..12606`, hash `1d618ebb1176`)

</details>

### `stripDoubleDash` (function)

- **Inputs:** `args: readonly string[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `out`: Calls `args.slice()`.
2. Stores as `sep`: Calls `out.indexOf("--")`.
3. **If** `sep >= 0`:
   1. Calls `out.splice(sep, 1)`.
4. Returns `out`.

<details>
<summary>Details & Provenance (`spec.ts:L289-L294`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/spec.ts:289-294` (offsets `12608..12786`, hash `aad2a49304dc`)

</details>

### `extractSingleDir` (function)

- **Inputs:** `args: string[]`, `allowedFlags: readonly string[]`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `dirs`: Calls `args.filter((arg) => !allowedFlags.includes(arg))`.
2. **If** `dirs.length === 1 && !dirs[0].startsWith("-")`:
   1. Sets `dir` to `dirs[0]`.
   2. Calls `args.splice(args.indexOf(dir), 1)`.
   3. Returns `dir`.
3. Returns `undefined`.

<details>
<summary>Details & Provenance (`spec.ts:L295-L303`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/spec.ts:295-303` (offsets `12787..13114`, hash `699593c850c7`)

</details>

### `fitsPattern` (function)

- **Inputs:** `given: readonly string[]`, `allowed: readonly (readonly string[])[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `allowed.some((pattern) => pattern.length === given.length && pattern.every((x, i) => x …`.

<details>
<summary>Details & Provenance (`spec.ts:L304-L305`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/spec.ts:304-305` (offsets `13115..13332`, hash `91b14f22de67`)

</details>

### `printUsageError` (function)

- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Calls `console.error((await import("./commands.ts")).USAGE)`.
2. Mutates state: process.exitCode = 2.

<details>
<summary>Details & Provenance (`spec.ts:L306-L309`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/spec.ts:306-309` (offsets `13333..13453`, hash `3e71cfdf3c90`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (!command) { await printUsageError(); } else if (command === "--help" || command === "-h") { if …` (`spec.ts:L311-L557`).

<details>
<summary>Details & Provenance (`spec.ts:L311-L557`, status: opaque)</summary>

- Source span: `packages/vibestack/src/spec.ts:311-557` (offsets `13455..23614`, hash `64c67097ecfc`)

</details>
