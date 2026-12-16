# spec.ts

*Source: [packages/vibestack/src/spec.ts](../../../../packages/vibestack/src/spec.ts) · TypeScript · rev `c3f203b8c1c3`*

## Data Shapes & Contracts

### `ParsedDeviceArgs` *(Data Shape)* · [spec.ts:47–65](../../../../packages/vibestack/src/spec.ts#L47-L65)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **help** | yes/no flag | required, read-only |
| **json** | yes/no flag | required, read-only |
| **mode** | "capacitor", "tauri", or "uniffi" | optional, read-only |
| **platform** | "ios" or "android" | optional, read-only |
| **target** | text | optional, read-only |
| **simulator** | text | optional, read-only |
| **scheme** | text | optional, read-only |
| **bundleId** | text | optional, read-only |
| **activity** | text | optional, read-only |
| **crateDir** | text | optional, read-only |
| **library** | text | optional, read-only |
| **port** | number | optional, read-only |
| **host** | text | optional, read-only |
| **url** | text | optional, read-only |
| **appDir** | text | optional, read-only |
| **allowExposure** | yes/no flag | required, read-only |
| **error** | text | optional, read-only |

## Behavior

### `(module top-level)`

Before anything runs: the check and every tool it starts run on PATH's absolute entries alone (path-entries.ts).

If the process's environment path is present, updates `process.env.PATH = absoluteEntries(process.env.PATH)`.

*Source: [spec.ts:8](../../../../packages/vibestack/src/spec.ts#L8)*

### `(module top-level)`

- When the process's environment node compile cache is missing:
  - Calls `module.enableCompileCache?.()`.
  - If `compiled?.directory`, updates `process.env.NODE_COMPILE_CACHE ??= compiled.directory`.

*Source: [spec.ts:9–12](../../../../packages/vibestack/src/spec.ts#L9-L12)*

### `needsNode26()`

*Returns yes/no flag.*

```mermaid
flowchart TD
    s1(["needsNode26"])
    s2{"Number(process.versions.node.split(.)[0]) i…?"}
    s1 --> s2
    s3["Return false"]
    s2 -- "Yes" --> s3
    s4["Set error"]
    s2 --> s4
    s5["Set next"]
    s4 --> s5
    s6{"rest.includes(--json) and the command is ch…?"}
    s5 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8["process.exitCode = 1"]
    s6 --> s8
    s9(["Return true"])
    s8 --> s9
```

- Returns false if `Number(process.versions.node.split(".")[0])` is at least 26.
- Sets the error to ``spec needs Node 26 or later; this is Node ${process.versions.node}``.
- Sets the next to "switch to Node 26 or later and rerun the same command".
- When `rest.includes("--json")` and the command is "check":
  - Sets the failure to an object containing `ok`, `stage`, `summary`, and `detail`.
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

*Takes `args` (list of text) and `allowed` (list of text); returns optional `{ root: string; flags: string[]; }`.*

```mermaid
flowchart TD
    s1(["fastDir"])
    s2["args.slice()"]
    s1 --> s2
    s3["cleaned.indexOf(--)"]
    s2 --> s3
    s4{"the sep is at least 0?"}
    s3 --> s4
    s5["cleaned.splice(sep, 1)"]
    s4 -- "Yes" --> s5
    s6["Filters cleaned ((arg) = !allowed.includes(ar…"]
    s4 --> s6
    s7{"the dirs' length exceeds 1 or the dirs' len…?"}
    s6 --> s7
    s8["Return undefined"]
    s7 -- "Yes" --> s8
    s9["process.cwd()"]
    s7 --> s9
    s10{"the dirs' length is 1?"}
    s9 --> s10
    s11["Resolves path from root / dirs[0]"]
    s10 -- "Yes" --> s11
    s12(["Return { root, flags: cleaned }"])
    s10 --> s12
```

- Calls `args.slice()`.
- Calls `cleaned.indexOf("--")`.
- If the sep is at least 0, calls `cleaned.splice(sep, 1)`.
- Filters the cleaned to items where `!allowed.includes(arg)`.
- Returns nothing (`undefined`) if the dirs' length exceeds 1 or the dirs' length is 1 and `dirs[0].startsWith("-")`.
- Calls `process.cwd()`.
- When the dirs' length is 1:
  - Resolves path from `root` / `dirs[0]`.
  - Returns nothing (`undefined`) if `!fs.existsSync(candidate)` or `!fs.statSync(candidate).isDirectory()`.
  - Updates the root to the candidate.
  - Calls `cleaned.splice(cleaned.indexOf(dirs[0]), 1)`.
- Returns `{ root, flags: cleaned }`.

*Source: [spec.ts:30–44](../../../../packages/vibestack/src/spec.ts#L30-L44)*

### `parseDeviceArgs(argv)`

*Takes `argv` (list of text); returns `ParsedDeviceArgs`.*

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
- Helper **`fail(error)`** — Returns `help`, `json`, `allowExposure`, and `error`.
- Helper **`takeValue(flag, inline, next)`** — Returns `inline ? { value: inline, consumed: false } : { consumed: false, error: `${flag} requires…` if the inline is present, then returns an object containing `consumed`, `error`, and `flag` when the next is missing or the next starts with "-", otherwise returns `{ value: next, consumed: true }`.
- Sets the value flags to `new Set([ "--target", "--simulator", "--scheme", "--bundle-id", "--activity", "--cr…`.
- For let i = 0; i < argv.length; i++:
  - Sets the raw to the entry for `i` in argv.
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
      - If `taken.consumed`, increments `i`.
      - When the flag is "--port":
        - Parses the taken's value as a number.
        - If the parsed is not an integer or the parsed is at most 0 or the parsed is at least 65536, delegates to `fail(`--port takes a port number, not "${taken.value}"`)`.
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
- Returns an object containing `help`, `mode`, `target`, `scheme`, and `activity`.

*Source: [spec.ts:67–158](../../../../packages/vibestack/src/spec.ts#L67-L158)*

### `findLocalCapBin(startDir)`

*Takes `startDir` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["findLocalCapBin"])
    s2["Set name"]
    s1 --> s2
    s3["Resolves path from startDir"]
    s2 --> s3
    s4["For ; ;"]
    s3 --> s4
```

- Sets the name to "cap.cmd" when the process' platform is "win32", otherwise "cap".
- Resolves path from `startDir`.
- For ; ; :
  - Builds a temporary path alongside the destination.
  - Returns the candidate if `fs.existsSync(candidate)`.
  - Gets the parent directory of `current`.
  - Returns nothing (`undefined`) if the parent is the current.
  - Updates the current to the parent.

*Source: [spec.ts:160–170](../../../../packages/vibestack/src/spec.ts#L160-L170)*

### `runDeviceCommand(argv, cwd)`

*Takes `argv` (list of text) and `cwd` (text); asynchronously returns number.*

- Calls `parseDeviceArgs(argv)`.
- When `parsed.help`:
  - Calls `console.log(DEVICE_USAGE)`.
  - Returns 0.
- Helper **`emitError(code, message, exitCode)`:**
  - When `parsed.json`:
    - Calls `console.log(JSON.stringify({ ok: false, code, message }))`.
  - Otherwise:
    - Calls `console.error(message)`.
  - Returns the exit code.
- If `parsed.error`, delegates to `emitError("INVALID_OPTION", parsed.error, 2)`.
- Resolves path from `cwd` / `parsed.appDir ?? "."`.
- If `!fs.existsSync(appDir)` or `!fs.statSync(appDir).isDirectory()`, delegates to `emitError("INVALID_OPTION", `not an existing project directory: ${appDir}`, 2)`.
- Awaits `import("./device-native.ts")`.
- Sets the mode to the parsed's mode (falling back to `native.detectNativeMode(appDir)`).
- Sets the host for URL to parsed.host ?? "127.0.0.1.
- Sets the bracketed host to ``[${hostForUrl}]`` when `hostForUrl.includes(":")` and the host for URL does not start with "[", otherwise `hostF…`.
- Sets the server URL to whether the mode is `"capacitor" ? (parsed.url ?? `http://${bracketedHost}:${String(parsed.port…`.
- Sets the cap bin to `(findLocalCapBin(appDir) ?? findLocalCapBin(cwd))` when the mode is "capacitor", otherwise nothing (`undefined`).
- Tries the following:
  - Sets the resolved target to the parsed's target (falling back to the parsed's simulator).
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

*Takes `args` (list of text); returns list of text.*

Calls `args.slice()`, calls `out.indexOf("--")`, if the sep is at least 0, calls `out.splice(sep, 1)`, and returns the out.

*Source: [spec.ts:289–294](../../../../packages/vibestack/src/spec.ts#L289-L294)*

### `extractSingleDir(args, allowedFlags)`

*Takes `args` (list of text) and `allowedFlags` (list of text); returns optional text.*

- Filters the arguments to items where `!allowedFlags.includes(arg)`.
- When the dirs' length is 1 and `!dirs[0].startsWith("-")`:
  - Sets the directory to the first item in the dirs.
  - Calls `args.splice(args.indexOf(dir), 1)`.
  - Returns the directory.
- Returns nothing (`undefined`).

*Source: [spec.ts:295–303](../../../../packages/vibestack/src/spec.ts#L295-L303)*

### `fitsPattern(given, allowed)`

*Takes `given` (list of text) and `allowed` (list of `(readonly string[])`); returns yes/no flag.*

Checks whether any item in the allowed has length matches `given.length && pattern.eve…`.

*Source: [spec.ts:304–305](../../../../packages/vibestack/src/spec.ts#L304-L305)*

### `printUsageError()`

Calls `console.error((await import("./commands.ts")).USAGE)`, then updates `process.exitCode = 2`.

*Source: [spec.ts:306–309](../../../../packages/vibestack/src/spec.ts#L306-L309)*

### `(module top-level)`

- When the command is missing:
  - Awaits `printUsageError()`.
- Otherwise:
  - When the command is "--help" or the command is "-h":
    - When `stripDoubleDash(rest).length` is 0:
      - Calls `console.log((await import("./commands.ts")).USAGE)`.
    - Otherwise:
      - Awaits `printUsageError()`.
  - Otherwise:
    - When the command is "doctor":
      - When `!needsNode26()`:
        - Calls `stripDoubleDash(rest)`.
        - Calls `args.includes("--json")`.
        - Helper **`diagnostic(name, detail, next, code)`:**
          - When the JSON exists:
            - Calls `console.log(JSON.stringify({ ok: false, checks: [{ name, status: "fail", detail }], nex…`.
          - Otherwise:
            - Calls `console.error(`${detail}\n\nnext: ${next}`)`.
          - Updates `process.exitCode = code`.
        - Tries the following:
          - Sets the allowed to `["--install-dafny", "--install", "--json"]`.
          - Calls `extractSingleDir(args, allowed)`.
          - When `args.every((arg) => (allowed as readonly string[]).includes(arg))` and `!(args.includes("--install") && args.includes("--install-dafny"))`:
            - Sets the target root to `(await import("./util.ts")).projectRoot(dir)` when the directory exists, otherwise `process.cwd()`.
            - Awaits `import("./doctor.ts")`.
            - Awaits `doctor(targetRoot, { install: args.includes("--install") ? "all" : args.includes("--ins…`.
            - Sets the scoped to whether the directory exists and `report.next ? { ...report, next: report.next + ". Run commands from " + JSON…`.
            - Calls `console.log(json ? JSON.stringify(scoped) : formatDoctorReport(scoped))`.
            - Updates `process.exitCode = report.ok ? 0 : 1`.
          - Otherwise:
            - When the JSON exists:
              - Calls `diagnostic("arguments", "doctor takes one project directory and at most one install mod…`.
            - Otherwise:
              - Awaits `printUsageError()`.
          If `error (e)` occurs:
            - Calls `diagnostic("doctor", (e as Error).message, "fix the project path or setup error and rer…`.
    - Otherwise:
      - When the command is "init":
        - When `!needsNode26()`:
          - Tries the following:
            - Calls `stripDoubleDash(rest)`.
            - Awaits `import("./commands.ts")`.
            - Calls `parseInitArgs(args)`.
            - Sets the target root to `(await import("./util.ts")).projectRoot(dir)` when the directory exists, otherwise `process.cwd()`.
            - Awaits `import("./upgrade.ts")`.
            - Calls `initProject(targetRoot, initOpts)`.
            - Calls `console.log(done.length ? `added: ${done.join(", ")}` : "nothing to add: everything is …`.
            If `error (e)` occurs:
              - Calls `console.error((e as Error).message)`.
              - Updates `process.exitCode = 1`.
      - Otherwise:
        - When the command is "upgrade":
          - When `!needsNode26()`:
            - Tries the following:
              - Calls `stripDoubleDash(rest)`.
              - Runs `import("./commands.ts")` and `import("./upgrade.ts")` concurrently.
              - Awaits `upgradeProject(process.cwd(), parseUpgradeArgs(args))`.
              - If the summary's handed off is missing, calls `console.log(formatUpgradeResult(summary))`.
              - If `summary.doctor` and the summary's doctor ok is missing, updates `process.exitCode = 1`.
              If `error (e)` occurs:
                - Calls `console.error((e as Error).message)`.
                - Updates `process.exitCode = 1`.
        - Otherwise:
          - When the command is "studio":
            - When `!needsNode26()`:
              - Calls `stripDoubleDash(rest)`.
              - When `fitsPattern(args.filter((arg) => arg !== "--open"), [[], ["*"], ["--port", "*"], ["*", "--port", "*"]])`:
                - Calls `(await import("./commands.ts")).launchStudio(process.cwd(), args)`.
              - Otherwise:
                - Awaits `printUsageError()`.
          - Otherwise:
            - When the command is "create":
              - If `!needsNode26()`, calls `(await import("./commands.ts")).launchCreate(process.cwd(), rest)`.
            - Otherwise:
              - When the command is "cache":
                - When `!needsNode26()`:
                  - Tries the following:
                    - Calls `stripDoubleDash(rest)`.
                    - Calls `extractSingleDir(args, ["why", "--json"])`.
                    - When the first item in the arguments is "why" and `args.slice(1).every((arg) => arg === "--json")`:
                      - Sets the target root to `(await import("./util.ts")).projectRoot(dir)` when the directory exists, otherwise `process.cwd()`.
                      - Runs `import("./cache.ts")` and `import("./commands.ts")` concurrently.
                      - Calls `explainMisses(targetRoot)`.
                      - Calls `console.log(args.includes("--json") ? JSON.stringify(explained) : showMisses(explained))`.
                    - Otherwise:
                      - Awaits `printUsageError()`.
                    If `error (e)` occurs:
                      - Calls `console.error((e as Error).message)`.
                      - Updates `process.exitCode = 1`.
              - Otherwise:
                - When the command is "new":
                  - When `!needsNode26()`:
                    - Tries the following:
                      - Calls `stripDoubleDash(rest)`.
                      - When the arguments' length is at most 1:
                        - Runs `import("./commands.ts")` and `import("./parse.ts")` concurrently.
                        - Calls `console.log(`wrote ${createNewSpec(process.cwd(), args[0] ?? "", { badSpecName, specFil…`.
                      - Otherwise:
                        - Awaits `printUsageError()`.
                      If `error (e)` occurs:
                        - Calls `console.error((e as Error).message)`.
                        - Updates `process.exitCode = 1`.
                - Otherwise:
                  - When the command is "stories" or the command is "tokens":
                    - Calls `process.argv.splice(2, 1)`.
                    - Reads `command === "stories" ? import("./stories/cli.ts") : import("./design/cli.ts")`.
                  - Otherwise:
                    - When the command is "device":
                      - If `!needsNode26()`, updates `process.exitCode = await runDeviceCommand(rest, process.cwd())`.
                    - Otherwise:
                      - When the command is "tasks":
                        - When `!needsNode26()`:
                          - Tries the following:
                            - Awaits `(await import("./tasks.ts")).runTasks(process.cwd(), rest)`.
                            - Updates `process.exitCode = code ?? 1`.
                            If `error (e)` occurs:
                              - Calls `console.error((e as Error).message)`.
                              - Updates `process.exitCode = 1`.
                      - Otherwise:
                        - When the command is "worktrees" and the first item in the rest is "hook" and `rest[1]` is "pre-tool":
                          - Updates `process.exitCode = (await import("./guard.ts")).preToolCommand(process.cwd())`.
                        - Otherwise:
                          - When the command is "worktrees" and the first item in the rest is "hook":
                            - Tries the following:
                              - Updates `process.exitCode = await (await import("./worktrees.ts")).hookCommand(process.…`.
                              If `error (e)` occurs:
                                - Calls `console.error((e as Error).message)`.
                                - Updates `process.exitCode = 1`.
                          - Otherwise:
                            - When the command is "remote":
                              - Tries the following:
                                - Updates `process.exitCode = await (await import("./remote/cli.ts")).main(rest, process.…`.
                                If `error (e)` occurs:
                                  - Calls `console.error((e as Error).message)`.
                                  - Updates `process.exitCode = 1`.
                            - Otherwise:
                              - When the command is "emulate":
                                - When `!needsNode26()`:
                                  - Tries the following:
                                    - Updates `process.exitCode = await (await import("./emulate/cli.ts")).runEmulateCommand(…`.
                                    If `error (e)` occurs:
                                      - Calls `console.error((e as Error).message)`.
                                      - Updates `process.exitCode = 1`.
                              - Otherwise:
                                - When the command is "qa":
                                  - When `!needsNode26()`:
                                    - Tries the following:
                                      - Updates `process.exitCode = await (await import("./qa/cli.ts")).runQaCommand(rest, proc…`.
                                      If `error (e)` occurs:
                                        - Calls `console.error((e as Error).message)`.
                                        - Updates `process.exitCode = 1`.
                                - Otherwise:
                                  - When the command is "compare":
                                    - When `!needsNode26()`:
                                      - Tries the following:
                                        - Updates `process.exitCode = await (await import("./compare.ts")).runCompareCommand(rest…`.
                                        If `error (e)` occurs:
                                          - Calls `console.error((e as Error).message)`.
                                          - Updates `process.exitCode = 1`.
                                  - Otherwise:
                                    - When the command is "mutate":
                                      - When `!needsNode26()`:
                                        - Tries the following:
                                          - Updates `process.exitCode = await (await import("./mutate.ts")).runMutateCommand(rest, …`.
                                          If `error (e)` occurs:
                                            - Calls `console.error((e as Error).message)`.
                                            - Updates `process.exitCode = 1`.
                                    - Otherwise:
                                      - When the command is "package":
                                        - When `!needsNode26()`:
                                          - Tries the following:
                                            - Updates `process.exitCode = await (await import("./package.ts")).runPackageCommand(rest…`.
                                            If `error (e)` occurs:
                                              - Calls `console.error((e as Error).message)`.
                                              - Updates `process.exitCode = 1`.
                                      - Otherwise:
                                        - When the command is "worktrees" or the command is "clean":
                                          - When `!needsNode26()`:
                                            - Tries the following:
                                              - Calls `rest.indexOf("--")`.
                                              - If the sep is at least 0, calls `rest.splice(sep, 1)`.
                                              - Awaits `import("./worktrees.ts")`.
                                              - Updates `process.exitCode = await (command === "worktrees" ? mod.worktreesCommand : mod…`.
                                              If `error (e)` occurs:
                                                - Calls `console.error((e as Error).message)`.
                                                - Updates `process.exitCode = 1`.
                                        - Otherwise:
                                          - When the command is "link" and the rest's length is at most 1 and `!rest[0]?.startsWith("-")`:
                                            - When `!needsNode26()`:
                                              - Tries the following:
                                                - Awaits `import("./upgrade.ts")`.
                                                - Sets the target to `(await import("./util.ts")).projectRoot(rest[0])` when `rest[0]`, otherwise `process.cwd()`.
                                                - Sets the noted to false.
                                                - Calls `linkAgents(target, (message) => { noted = true; console.warn(`note: ${message}`); })`.
                                                - Calls `console.log(linked.length ? `linked: ${linked.join(", ")}` : noted ? "no links changed:…`.
                                                If `error (e)` occurs:
                                                  - Calls `console.error((e as Error).message)`.
                                                  - Updates `process.exitCode = 1`.
                                          - Otherwise:
                                            - When the command is "gen" and `!rest.includes("--owner")` and `!rest.includes("--install")`:
                                              - When `!needsNode26()`:
                                                - Calls `fastDir(rest, ["--if-valid"])`.
                                                - Sets the hit to whether the parsed exists and the parsed's flags length is at most 1 and `(await import("./gen-fast.ts")).tryFastGen(pa…`.
                                                - If the hit is missing, awaits `(await import("./pipeline.ts")).main()`.
                                            - Otherwise:
                                              - When the command is "check":
                                                - When `!needsNode26()`:
                                                  - Calls `performance.now()`.
                                                  - Calls `fastDir(rest, ["--json", "--timings", "--frozen"])`.
                                                  - Sets the fast to `await import("./gen-fast.ts")` when the parsed exists, otherwise nothing (`undefined`).
                                                  - Sets the hit to whether the parsed exists and `fast?.tryFastCheck(parsed.root, parsed.flags.includes("--frozen"))`.
                                                  - When the hit exists and the fast exists:
                                                    - Calls `parsed.flags.includes("--json")`.
                                                    - Calls `parsed.flags.includes("--timings")`.
                                                    - Walks through each `r` in the hit's results:
                                                      - Calls `console.log(json ? JSON.stringify(r) : fast.showFast(r))`.
                                                    - Calls `console.log(json ? JSON.stringify({ ok: true, results: hit.results, next: hit.next, wro…`.
                                                    - When the timings exists:
                                                      - Sets the summary to ``\ntimings:\n ${"manifest".padEnd(18)}${((performance.now() - started) / 1000).toFi…`.
                                                      - Calls `(json ? console.error : console.log)(summary)`.
                                                    - Updates `process.exitCode = 0`.
                                                  - Otherwise:
                                                    - Awaits `(await import("./pipeline.ts")).main()`.
                                              - Otherwise:
                                                - Awaits `(await import("./pipeline.ts")).main()`.

*Source: [spec.ts:311–557](../../../../packages/vibestack/src/spec.ts#L311-L557)*
