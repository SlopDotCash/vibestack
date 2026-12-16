# spec.ts

*Source: [packages/vibestack/src/spec.ts](../../../../packages/vibestack/src/spec.ts) · TypeScript · rev `c3f203b8c1c3`*

## Types & Contracts

- **`ParsedDeviceArgs`** *(interface)* — readonly `help: boolean`, readonly `json: boolean`, readonly `mode?: "capacitor" | "tauri" | "uniffi"`, readonly `platform?: "ios" | "android"`, readonly `target?: string`, readonly `simulator?: string`, readonly `scheme?: string`, readonly `bundleId?: string`, readonly `activity?: string`, readonly `crateDir?: string`, readonly `library?: string`, readonly `port?: number`, readonly `host?: string`, readonly `url?: string`, readonly `appDir?: string`, readonly `allowExposure: boolean`, readonly `error?: string` · [spec.ts:47–65](../../../../packages/vibestack/src/spec.ts#L47-L65)

## Behavior

### `(IfStatement)()`

Before anything runs: the check and every tool it starts run on PATH's absolute entries alone (path-entries.ts).

Reads `if (process.env.PATH !== undefined) process.env.PATH = absoluteEntries(process.env.PATH);`.

*Source: [spec.ts:8](../../../../packages/vibestack/src/spec.ts#L8)*

### `(IfStatement)()`

Reads `if (!process.env.NODE_COMPILE_CACHE) { const compiled = module.enableCompileCache?.(); if (compiled…`.

*Source: [spec.ts:9–12](../../../../packages/vibestack/src/spec.ts#L9-L12)*

### `needsNode26()`

*Returns `boolean`.*

- Returns `false` if `Number(process.versions.node.split(".")[0])` is at least `26`.
- Sets `error` to ``spec needs Node 26 or later; this is Node ${process.versions.node}``.
- Sets `next` to `"switch to Node 26 or later and rerun the same command"`.
- **If** `rest.includes("--json")` and `command` is "check":
  - Sets `failure` to `{ ok: false, stage: "check", summary: error, detail: "" }`.
  - Calls `console.log(JSON.stringify(failure))`.
  - Calls `console.log(JSON.stringify({ ok: false, results: [failure], next, wrote: {} }))`.
- **Otherwise:**
  - **If** `rest.includes("--json")` and `command` is "doctor":
    - Calls `console.log(JSON.stringify({ ok: false, checks: [{ name: "node", status: "fail", detail…`.
  - **Otherwise:**
    - **If** `rest.includes("--json")` and `command` is "qa":
      - Calls `console.log(JSON.stringify({ ok: false, error, next }))`.
    - **Otherwise:**
      - Calls `console.error(`${error}\n\nnext: ${next}`)`.
- Updates `process.exitCode = 1`.
- Returns `true`.

*Source: [spec.ts:14–29](../../../../packages/vibestack/src/spec.ts#L14-L29)*

### `fastDir(args, allowed)`

*Takes `args` (`string[]`) and `allowed` (`readonly string[]`); returns `{ root: string; flags: string[]; } | undefined`.*

- Calls `args.slice()` (as `cleaned`).
- Calls `cleaned.indexOf("--")` (as `sep`).
- If `sep` is at least `0`, calls `cleaned.splice(sep, 1)`.
- Calls `cleaned.filter((arg) => !allowed.includes(arg))` (as `dirs`).
- Returns `undefined` if `dirs.length` exceeds `1` or `dirs.length` is `1` and `dirs[0].startsWith("-")`.
- Calls `process.cwd()` (as `root`).
- **If** `dirs.length` is `1`:
  - Calls `path.resolve(root, dirs[0])` (as `candidate`).
  - Returns `undefined` if `!fs.existsSync(candidate)` or `!fs.statSync(candidate).isDirectory()`.
  - Updates `root = candidate`.
  - Calls `cleaned.splice(cleaned.indexOf(dirs[0]), 1)`.
- Returns `{ root, flags: cleaned }`.

*Source: [spec.ts:30–44](../../../../packages/vibestack/src/spec.ts#L30-L44)*

### `parseDeviceArgs(argv)`

*Takes `argv` (`readonly string[]`); returns `ParsedDeviceArgs`.*

- Sets `help` to `argv.includes("-h") || argv.includes("--help")`.
- Calls `argv.includes("--json")` (as `json`).
- Sets `allowExposure` to `false`.
- Sets `mode` to `undefined`.
- Sets `platform` to `undefined`.
- Sets `target` to `undefined`.
- Sets `simulator` to `undefined`.
- Sets `scheme` to `undefined`.
- Sets `bundleId` to `undefined`.
- Sets `activity` to `undefined`.
- Sets `crateDir` to `undefined`.
- Sets `library` to `undefined`.
- Sets `port` to `undefined`.
- Sets `host` to `undefined`.
- Sets `url` to `undefined`.
- Sets `appDir` to `undefined`.
- Returns `{ help, json, allowExposure }` if `help`.
- Sets `fail` to `(error: string): ParsedDeviceArgs => ({ help, json, allowExposure, error })`.
- Sets `takeValue` to `(flag: string, inline: string | undefined, next: string | undefined): { value?: str…`.
- Sets `valueFlags` to `new Set([ "--target", "--simulator", "--scheme", "--bundle-id", "--activity", "--cr…`.
- **For let i = 0; i < argv.length; i++:**
  - Sets `raw` to `argv[i]`.
  - If `raw` is "--" or `raw` is "--json", skips to the next iteration.
  - **If** `raw` is "--allow-exposure":
    - Updates `allowExposure = true`.
    - Skips to the next iteration.
  - **If** `raw` is "--capacitor" or `raw` is "--tauri" or `raw` is "--uniffi":
    - Calls `raw.slice(2)` (as `nextMode`).
    - If `mode` and `mode` is not `nextMode`, returns the result of `fail("pass at most one of --capacitor, --tauri, or --uniffi")`.
    - Updates `mode = nextMode`.
    - Skips to the next iteration.
  - **If** `raw` is "--ios" or `raw` is "--android":
    - Calls `raw.slice(2)` (as `nextPlatform`).
    - If `platform` and `platform` is not `nextPlatform`, returns the result of `fail("pass either --ios or --android, not both")`.
    - Updates `platform = nextPlatform`.
    - Skips to the next iteration.
  - Calls `raw.indexOf("=")` (as `eq`).
  - Sets `flag` to `raw.slice(0, eq)` when `eq` is at least `0`, otherwise `raw`.
  - Sets `inline` to `raw.slice(eq + 1)` when `eq` is at least `0`, otherwise `undefined`.
  - **If** `valueFlags` already contains `flag`:
    - Calls `takeValue(flag, inline, argv[i + 1])` (as `taken`).
    - If `taken.error` or `taken.value` is missing, returns the result of `fail(taken.error ?? `${flag} requires a value`)`.
    - If `taken.consumed`, increments `i`.
    - **If** `flag` is "--port":
      - Calls `Number(taken.value)` (as `parsed`).
      - If `!Number.isInteger(parsed)` or `parsed` is at most `0` or `parsed` is at least `65536`, returns the result of `fail(`--port takes a port number, not "${taken.value}"`)`.
      - Updates `port = parsed`.
    - **Otherwise:**
      - **If** `flag` is "--target":
        - Updates `target = taken.value`.
      - **Otherwise:**
        - **If** `flag` is "--simulator":
          - Updates `simulator = taken.value`.
        - **Otherwise:**
          - **If** `flag` is "--scheme":
            - Updates `scheme = taken.value`.
          - **Otherwise:**
            - **If** `flag` is "--bundle-id":
              - Updates `bundleId = taken.value`.
            - **Otherwise:**
              - **If** `flag` is "--activity":
                - Updates `activity = taken.value`.
              - **Otherwise:**
                - **If** `flag` is "--crate-dir":
                  - Updates `crateDir = taken.value`.
                - **Otherwise:**
                  - **If** `flag` is "--library":
                    - Updates `library = taken.value`.
                  - **Otherwise:**
                    - **If** `flag` is "--host":
                      - Updates `host = taken.value`.
                    - **Otherwise:**
                      - **If** `flag` is "--url":
                        - Updates `url = taken.value`.
                      - **Otherwise:**
                        - Updates `appDir = taken.value`.
    - Skips to the next iteration.
  - If `raw` starts with `"-"`, returns the result of `fail(`unknown option: ${raw}`)`.
  - If `appDir` is present, returns the result of `fail(`unexpected argument: ${raw}`)`.
  - Updates `appDir = raw`.
- If `target` and `simulator` and `target` is not `simulator`, returns the result of `fail("pass either --target or --simulator, not conflicting values")`.
- Returns `{ help, json, mode, platform, target, simulator, scheme, bundleId, activity, crateDir, li…`.

*Source: [spec.ts:67–158](../../../../packages/vibestack/src/spec.ts#L67-L158)*

### `findLocalCapBin(startDir)`

*Takes `startDir` (`string`); returns `string | undefined`.*

- Sets `name` to `"cap.cmd"` when `process.platform` is "win32", otherwise `"cap"`.
- Calls `path.resolve(startDir)` (as `current`).
- **For ; ; :**
  - Calls `path.join(current, "node_modules", ".bin", name)` (as `candidate`).
  - Returns `candidate` if `fs.existsSync(candidate)`.
  - Calls `path.dirname(current)` (as `parent`).
  - Returns `undefined` if `parent` is `current`.
  - Updates `current = parent`.

*Source: [spec.ts:160–170](../../../../packages/vibestack/src/spec.ts#L160-L170)*

### `runDeviceCommand(argv, cwd)`

*Takes `argv` (`readonly string[]`) and `cwd` (`string`); asynchronously returns `Promise<number>`.*

- Calls `parseDeviceArgs(argv)` (as `parsed`).
- **If** `parsed.help`:
  - Calls `console.log(DEVICE_USAGE)`.
  - Returns `0`.
- Sets `emitError` to `(code: string, message: string, exitCode: number): number => { if (parsed.json) con…`.
- If `parsed.error`, returns the result of `emitError("INVALID_OPTION", parsed.error, 2)`.
- Calls `path.resolve(cwd, parsed.appDir ?? ".")` (as `appDir`).
- If `!fs.existsSync(appDir)` or `!fs.statSync(appDir).isDirectory()`, returns the result of `emitError("INVALID_OPTION", `not an existing project directory: ${appDir}`, 2)`.
- Awaits `import("./device-native.ts")` (as `native`).
- Sets `mode` to `parsed.mode ?? native.detectNativeMode(appDir)`.
- Sets `hostForUrl` to `parsed.host ?? "127.0.0.1"`.
- Sets `bracketedHost` to ``[${hostForUrl}]`` when `hostForUrl.includes(":")` and `hostForUrl` does not start with `"["`, otherwise `hostF…`.
- Sets `serverUrl` to `mode === "capacitor" ? (parsed.url ?? `http://${bracketedHost}:${String(parsed.port…`.
- Sets `capBin` to `(findLocalCapBin(appDir) ?? findLocalCapBin(cwd))` when `mode` is "capacitor", otherwise `undefined`.
- **Tries the following:**
  - Sets `resolvedTarget` to `parsed.target ?? parsed.simulator`.
  - **If** `mode` is "web":
    - Awaits `import("./device-web.ts")` (as `web`).
    - Awaits `web.runWebDevice({ appDir, ...(parsed.platform ? { platform: parsed.platform } : {}), .…` (as `webResult`).
    - **If** `parsed.json`:
      - Calls `console.log(JSON.stringify({ ok: true, mode: webResult.mode, platform: webResult.platfo…`.
      - Calls `webResult.child?.kill("SIGTERM")`.
    - **Otherwise:**
      - If `webResult.warning`, calls `console.warn(webResult.warning)`.
      - Calls `console.log(`Local: ${webResult.localUrl}`)`.
      - **For each `netUrl` in `webResult.networkUrls`:**
        - Calls `console.log(`Network: ${netUrl}`)`.
      - If `webResult.qr`, calls `console.log(`\n${webResult.qr}\n`)`.
      - **For each `stepResult` in `webResult.steps`:**
        - Calls `console.log(`✓ ${stepResult.step.label}`)`.
        - If `stepResult.stdout.trim()`, calls `console.log(stepResult.stdout.trimEnd())`.
      - If `webResult.child` and `parsed.platform` is missing or false, reads `new Promise<void>((resolve) => { const stop = () => { webResult.child?.kill("SIGTER…`.
    - Returns `0`.
  - Awaits `native.runNativeDevice({ appDir, mode, ...(parsed.platform ? { platform: parsed.platfor…` (as `result`).
  - **If** `parsed.json`:
    - Calls `console.log(JSON.stringify({ ok: true, mode: result.mode, platform: result.platform, ap…`.
  - **Otherwise:**
    - If `result.plan.warning`, calls `console.warn(result.plan.warning)`.
    - **For each `stepResult` in `result.results`:**
      - Calls `console.log(`✓ ${stepResult.step.label}`)`.
      - If `stepResult.stdout.trim()`, calls `console.log(stepResult.stdout.trimEnd())`.
  - Returns `0`.
  **If `error (error)` occurs:**
    - If `error instanceof native.NativeDeviceError`, returns the result of `emitError(error.code, error.message, error.code === "COMMAND_FAILED" ? 1 : 2)`.
    - Returns the result of `emitError("COMMAND_FAILED", error instanceof Error ? error.message : String(error), 1)`.

*Source: [spec.ts:172–287](../../../../packages/vibestack/src/spec.ts#L172-L287)*

### `stripDoubleDash(args)`

*Takes `args` (`readonly string[]`); returns `string[]`.*

Calls `args.slice()` (as `out`), calls `out.indexOf("--")` (as `sep`), if `sep` is at least `0`, calls `out.splice(sep, 1)`, and returns `out`.

*Source: [spec.ts:289–294](../../../../packages/vibestack/src/spec.ts#L289-L294)*

### `extractSingleDir(args, allowedFlags)`

*Takes `args` (`string[]`) and `allowedFlags` (`readonly string[]`); returns `string | undefined`.*

- Calls `args.filter((arg) => !allowedFlags.includes(arg))` (as `dirs`).
- **If** `dirs.length` is `1` and `!dirs[0].startsWith("-")`:
  - Sets `dir` to `dirs[0]`.
  - Calls `args.splice(args.indexOf(dir), 1)`.
  - Returns `dir`.
- Returns `undefined`.

*Source: [spec.ts:295–303](../../../../packages/vibestack/src/spec.ts#L295-L303)*

### `fitsPattern(given, allowed)`

*Takes `given` (`readonly string[]`) and `allowed` (`readonly (readonly string[])[]`); returns `boolean`.*

Returns the result of `allowed.some((pattern) => pattern.length === given.length && pattern.every((x, i) => x …`.

*Source: [spec.ts:304–305](../../../../packages/vibestack/src/spec.ts#L304-L305)*

### `printUsageError()`

Calls `console.error((await import("./commands.ts")).USAGE)`, then updates `process.exitCode = 2`.

*Source: [spec.ts:306–309](../../../../packages/vibestack/src/spec.ts#L306-L309)*

### `(IfStatement)()`

Reads `if (!command) { await printUsageError(); } else if (command === "--help" || command === "-h") { if …`.

*Source: [spec.ts:311–557](../../../../packages/vibestack/src/spec.ts#L311-L557)*
