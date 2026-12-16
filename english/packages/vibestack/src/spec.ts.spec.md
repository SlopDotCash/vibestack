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

- Returns false if `Number(process.versions.node.split(".")[0])` is at least 26.
- Sets the error to ``spec needs Node 26 or later; this is Node ${process.versions.node}``.
- Sets the next to "switch to Node 26 or later and rerun the same command".
- When `rest.includes("--json")` and the command is "check":
  - Sets the failure to `{ ok: false, stage: "check", summary: error, detail: "" }`.
  - Calls `console.log(JSON.stringify(failure))`.
  - Calls `console.log(JSON.stringify({ ok: false, results: [failure], next, wrote: {} }))`.
- Otherwise:
  - When `rest.includes("--json")` and the command is "doctor":
    - Calls `console.log(JSON.stringify({ ok: false, checks: [{ name: "node", status: "fail", detail…`.
  - Otherwise:
    - When `rest.includes("--json")` and the command is "qa":
      - Calls `console.log(JSON.stringify({ ok: false, error, next }))`.
    - Otherwise:
      - Calls `console.error(`${error}\n\nnext: ${next}`)`.
- Updates `process.exitCode = 1`.
- Returns true.

*Source: [spec.ts:14–29](../../../../packages/vibestack/src/spec.ts#L14-L29)*

### `fastDir(args, allowed)`

*Takes `args` (`string[]`) and `allowed` (`readonly string[]`); returns `{ root: string; flags: string[]; } | undefined`.*

- Calls `args.slice()`.
- Calls `cleaned.indexOf("--")`.
- If the sep is at least 0, calls `cleaned.splice(sep, 1)`.
- Calls `cleaned.filter((arg) => !allowed.includes(arg))`.
- Returns nothing (`undefined`) if the dirs' length exceeds 1 or the dirs' length is 1 and `dirs[0].startsWith("-")`.
- Calls `process.cwd()`.
- When the dirs' length is 1:
  - Calls `path.resolve(root, dirs[0])`.
  - Returns nothing (`undefined`) if `!fs.existsSync(candidate)` or `!fs.statSync(candidate).isDirectory()`.
  - Updates the root to the candidate.
  - Calls `cleaned.splice(cleaned.indexOf(dirs[0]), 1)`.
- Returns `{ root, flags: cleaned }`.

*Source: [spec.ts:30–44](../../../../packages/vibestack/src/spec.ts#L30-L44)*

### `parseDeviceArgs(argv)`

*Takes `argv` (`readonly string[]`); returns `ParsedDeviceArgs`.*

- Sets the help to whether `argv.includes("-h")` or `argv.includes("--help")`.
- Calls `argv.includes("--json")`.
- Sets the allow exposure to false.
- Sets the mode to nothing (`undefined`).
- Sets the platform to nothing (`undefined`).
- Sets the target to nothing (`undefined`).
- Sets the simulator to nothing (`undefined`).
- Sets the scheme to nothing (`undefined`).
- Sets the bundle ID to nothing (`undefined`).
- Sets the activity to nothing (`undefined`).
- Sets the crate directory to nothing (`undefined`).
- Sets the library to nothing (`undefined`).
- Sets the port to nothing (`undefined`).
- Sets the host to nothing (`undefined`).
- Sets the URL to nothing (`undefined`).
- Sets the app directory to nothing (`undefined`).
- Returns `help`, `json`, and `allowExposure` if the help exists.
- Sets the fail to `(error: string): ParsedDeviceArgs => ({ help, json, allowExposure, error })`.
- Sets the take value to `(flag: string, inline: string | undefined, next: string | undefined): { value?: str…`.
- Sets the value flags to `new Set([ "--target", "--simulator", "--scheme", "--bundle-id", "--activity", "--cr…`.
- For let i = 0; i < argv.length; i++:
  - Sets the raw to the entry for the i in argv.
  - When `!(raw === "--" || raw === "--json")`:
    - When the raw is "--allow-exposure":
      - Updates the allow exposure to true.
      - Skips to the next iteration.
    - When the raw is "--capacitor" or the raw is "--tauri" or the raw is "--uniffi":
      - Calls `raw.slice(2)`.
      - If the mode exists and the mode is not the next mode, delegates to `fail("pass at most one of --capacitor, --tauri, or --uniffi")`.
      - Updates the mode to the next mode.
      - Skips to the next iteration.
    - When the raw is "--ios" or the raw is "--android":
      - Calls `raw.slice(2)`.
      - If the platform exists and the platform is not the next platform, delegates to `fail("pass either --ios or --android, not both")`.
      - Updates the platform to the next platform.
      - Skips to the next iteration.
    - Calls `raw.indexOf("=")`.
    - Sets the flag to `raw.slice(0, eq)` when the eq is at least 0, otherwise the raw.
    - Sets the inline to `raw.slice(eq + 1)` when the eq is at least 0, otherwise nothing (`undefined`).
    - When the value flags already contains the flag:
      - Calls `takeValue(flag, inline, argv[i + 1])`.
      - If `taken.error` or the taken's value is missing, delegates to `fail(taken.error ?? `${flag} requires a value`)`.
      - If `taken.consumed`, increments the i.
      - When the flag is "--port":
        - Parses the taken's value as a number.
        - If `!Number.isInteger(parsed)` or the parsed is at most 0 or the parsed is at least 65536, delegates to `fail(`--port takes a port number, not "${taken.value}"`)`.
        - Updates the port to the parsed.
      - Otherwise:
        - When the flag is "--target":
          - Updates the target to the taken's value.
        - Otherwise:
          - When the flag is "--simulator":
            - Updates the simulator to the taken's value.
          - Otherwise:
            - When the flag is "--scheme":
              - Updates the scheme to the taken's value.
            - Otherwise:
              - When the flag is "--bundle-id":
                - Updates the bundle ID to the taken's value.
              - Otherwise:
                - When the flag is "--activity":
                  - Updates the activity to the taken's value.
                - Otherwise:
                  - When the flag is "--crate-dir":
                    - Updates the crate directory to the taken's value.
                  - Otherwise:
                    - When the flag is "--library":
                      - Updates the library to the taken's value.
                    - Otherwise:
                      - When the flag is "--host":
                        - Updates the host to the taken's value.
                      - Otherwise:
                        - When the flag is "--url":
                          - Updates the URL to the taken's value.
                        - Otherwise:
                          - Updates the app directory to the taken's value.
      - Skips to the next iteration.
    - If the raw starts with "-", delegates to `fail(`unknown option: ${raw}`)`.
    - If the app directory is present, delegates to `fail(`unexpected argument: ${raw}`)`.
    - Updates the app directory to the raw.
- If the target exists and the simulator exists and the target is not the simulator, delegates to `fail("pass either --target or --simulator, not conflicting values")`.
- Returns `{ help, json, mode, platform, target, simulator, scheme, bundleId, activity, crateDir, li…`.

*Source: [spec.ts:67–158](../../../../packages/vibestack/src/spec.ts#L67-L158)*

### `findLocalCapBin(startDir)`

*Takes `startDir` (`string`); returns `string | undefined`.*

- Sets the name to "cap.cmd" when the process' platform is "win32", otherwise "cap".
- Calls `path.resolve(startDir)`.
- For ; ; :
  - Calls `path.join(current, "node_modules", ".bin", name)`.
  - Returns the candidate if `fs.existsSync(candidate)`.
  - Calls `path.dirname(current)`.
  - Returns nothing (`undefined`) if the parent is the current.
  - Updates the current to the parent.

*Source: [spec.ts:160–170](../../../../packages/vibestack/src/spec.ts#L160-L170)*

### `runDeviceCommand(argv, cwd)`

*Takes `argv` (`readonly string[]`) and `cwd` (`string`); asynchronously returns `Promise<number>`.*

- Calls `parseDeviceArgs(argv)`.
- When `parsed.help`:
  - Calls `console.log(DEVICE_USAGE)`.
  - Returns 0.
- Sets the emit error to `(code: string, message: string, exitCode: number): number => { if (parsed.json) con…`.
- If `parsed.error`, delegates to `emitError("INVALID_OPTION", parsed.error, 2)`.
- Calls `path.resolve(cwd, parsed.appDir ?? ".")`.
- If `!fs.existsSync(appDir)` or `!fs.statSync(appDir).isDirectory()`, delegates to `emitError("INVALID_OPTION", `not an existing project directory: ${appDir}`, 2)`.
- Awaits `import("./device-native.ts")`.
- Sets the mode to `parsed.mode ?? native.detectNativeMode(appDir)`.
- Sets the host for URL to parsed.host ?? "127.0.0.1.
- Sets the bracketed host to ``[${hostForUrl}]`` when `hostForUrl.includes(":")` and the host for URL does not start with "[", otherwise `hostF…`.
- Sets the server URL to whether the mode is `"capacitor" ? (parsed.url ?? `http://${bracketedHost}:${String(parsed.port…`.
- Sets the cap bin to `(findLocalCapBin(appDir) ?? findLocalCapBin(cwd))` when the mode is "capacitor", otherwise nothing (`undefined`).
- Tries the following:
  - Sets the resolved target to `parsed.target ?? parsed.simulator`.
  - When the mode is "web":
    - Awaits `import("./device-web.ts")`.
    - Awaits `web.runWebDevice({ appDir, ...(parsed.platform ? { platform: parsed.platform } : {}), .…`.
    - When `parsed.json`:
      - Calls `console.log(JSON.stringify({ ok: true, mode: webResult.mode, platform: webResult.platfo…`.
      - Calls `webResult.child?.kill("SIGTERM")`.
    - Otherwise:
      - If `webResult.warning`, calls `console.warn(webResult.warning)`.
      - Calls `console.log(`Local: ${webResult.localUrl}`)`.
      - Walks through each net URL in the web result's network urls:
        - Calls `console.log(`Network: ${netUrl}`)`.
      - If `webResult.qr`, calls `console.log(`\n${webResult.qr}\n`)`.
      - Walks through each step result in the web result's steps:
        - Calls `console.log(`✓ ${stepResult.step.label}`)`.
        - If `stepResult.stdout.trim()`, calls `console.log(stepResult.stdout.trimEnd())`.
      - If `webResult.child` and the parsed's platform is missing, reads `new Promise<void>((resolve) => { const stop = () => { webResult.child?.kill("SIGTER…`.
    - Returns 0.
  - Awaits `native.runNativeDevice({ appDir, mode, ...(parsed.platform ? { platform: parsed.platfor…`.
  - When `parsed.json`:
    - Calls `console.log(JSON.stringify({ ok: true, mode: result.mode, platform: result.platform, ap…`.
  - Otherwise:
    - If `result.plan.warning`, calls `console.warn(result.plan.warning)`.
    - Walks through each step result in the result's results:
      - Calls `console.log(`✓ ${stepResult.step.label}`)`.
      - If `stepResult.stdout.trim()`, calls `console.log(stepResult.stdout.trimEnd())`.
  - Returns 0.
  If `error (error)` occurs:
    - If `error instanceof native.NativeDeviceError`, delegates to `emitError(error.code, error.message, error.code === "COMMAND_FAILED" ? 1 : 2)`.
    - Delegates to `emitError("COMMAND_FAILED", error instanceof Error ? error.message : String(error), 1)`.

*Source: [spec.ts:172–287](../../../../packages/vibestack/src/spec.ts#L172-L287)*

### `stripDoubleDash(args)`

*Takes `args` (`readonly string[]`); returns `string[]`.*

Calls `args.slice()`, calls `out.indexOf("--")`, if the sep is at least 0, calls `out.splice(sep, 1)`, and returns the out.

*Source: [spec.ts:289–294](../../../../packages/vibestack/src/spec.ts#L289-L294)*

### `extractSingleDir(args, allowedFlags)`

*Takes `args` (`string[]`) and `allowedFlags` (`readonly string[]`); returns `string | undefined`.*

- Calls `args.filter((arg) => !allowedFlags.includes(arg))`.
- When the dirs' length is 1 and `!dirs[0].startsWith("-")`:
  - Sets the directory to the first item in the dirs.
  - Calls `args.splice(args.indexOf(dir), 1)`.
  - Returns the directory.
- Returns nothing (`undefined`).

*Source: [spec.ts:295–303](../../../../packages/vibestack/src/spec.ts#L295-L303)*

### `fitsPattern(given, allowed)`

*Takes `given` (`readonly string[]`) and `allowed` (`readonly (readonly string[])[]`); returns `boolean`.*

Delegates to `allowed.some((pattern) => pattern.length === given.length && pattern.every((x, i) => x …`.

*Source: [spec.ts:304–305](../../../../packages/vibestack/src/spec.ts#L304-L305)*

### `printUsageError()`

Calls `console.error((await import("./commands.ts")).USAGE)`, then updates `process.exitCode = 2`.

*Source: [spec.ts:306–309](../../../../packages/vibestack/src/spec.ts#L306-L309)*

### `(IfStatement)()`

Reads `if (!command) { await printUsageError(); } else if (command === "--help" || command === "-h") { if …`.

*Source: [spec.ts:311–557](../../../../packages/vibestack/src/spec.ts#L311-L557)*
