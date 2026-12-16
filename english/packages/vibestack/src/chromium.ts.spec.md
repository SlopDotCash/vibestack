# chromium.ts

*Source: [packages/vibestack/src/chromium.ts](../../../../packages/vibestack/src/chromium.ts) · TypeScript · rev `e644b0b4f346`*

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`BrowserInstall`** | type | "both", "full", or "shell" | [chromium.ts:12](../../../../packages/vibestack/src/chromium.ts#L12) |

## Behavior

### `hostedCiWorkspace()`

*Returns optional text.*

Sets `{ GITHUB_ACTIONS, GITHUB_REPOSITORY, GI…` to the process' environment, then returns the github workspace (`GITHUB_WORKSPACE`) if the github actions (`GITHUB_ACTIONS`) is "true" and the github workspace (`GITHUB_WORKSPACE`) exists and `(!GITHUB_REPOSITORY || !GITHUB_WORKFLOW_REF || GITHUB_WORKFLOW_REF.startsWith(`${GITHUB_RE…`.

*Source: [chromium.ts:14–20](../../../../packages/vibestack/src/chromium.ts#L14-L20)*

### `isWorkspaceChromium(workspace)`

*Takes `workspace` (text); returns yes/no flag.*

Sets the candidates to `[ path.join(workspace, "vibestack", "chromium.ts"), path.join(workspace, "packages"…`, returns true if `candidates.includes(import.meta.filename)`, computes relative path from `workspace` to `import.meta.filename`, and returns whether the direction does not start with ".." and the direction is not absolute.

*Source: [chromium.ts:22–32](../../../../packages/vibestack/src/chromium.ts#L22-L32)*

### `hostedVerify()`

*Returns optional `{ workspace: string; directory: any; lock: any; }`.*

- Calls `hostedCiWorkspace()`.
- Sets `{ GITHUB_RUN_ID, GITHUB_RUN_ATTEMPT, PL…` to the process' environment.
- Returns if the process' platform is not "linux" or the workspace is missing or the browser path exists and the browser path is not absolute or `!/^[1-9]\d*$/.test(GITHUB_RUN_ID ?? "")` or `…`.
- Builds a temporary path alongside the destination.
- Returns an object containing `workspace` and `lock`.

*Source: [chromium.ts:34–43](../../../../packages/vibestack/src/chromium.ts#L34-L43)*

### `run(cwd, command, args, stdout?)`

*Takes `cwd` (text), `command` (text), `args` (list of text), and optional `stdout` (`NodeJS.WritableStream`).*

- Awaits `import("./run.ts")`.
- Awaits `exec(command, args, cwd)`.
- Calls `stdout.write(result.stdout)`.
- Calls `process.stderr.write(result.stderr)`.
- Throws an error if `result.stopped` or the result's status is not 0.

*Source: [chromium.ts:45–51](../../../../packages/vibestack/src/chromium.ts#L45-L51)*

### `depsInstaller(host, installDeps)`

Who runs `install-deps`, the arguments of Playwright's command that installs packages as root and otherwise through sudo: the check, when that needs no password; the check on this terminal, where sudo can ask for one; or the person, with the command named, when sudo can ask no one.

*Takes `host` (`{ linux: boolean; root: boolean; terminal: boolean; passwor…`) and `installDeps` (list of text); returns `{ by: "check"; } | { by: "terminal"; } | { by: "person"; command: string; }`.*

Returns `{ by: "check" }` when the host's linux is missing or `host.root` or `host.passwordlessSudo()`, otherwise returns `host.terminal ? { by: "terminal" } : { by: "person", command: ["sudo", ...installDeps].ma…`.

*Source: [chromium.ts:58–61](../../../../packages/vibestack/src/chromium.ts#L58-L61)*

### `attached(cwd, command, args)`

*Takes `cwd` (text), `command` (text), and `args` (list of text).*

Calls `spawn(command, args, { cwd, stdio: "inherit" })`, sets the status to `new Promise<number | null>((resolve, reject) => child.once("error", reject).once("c…`, and throws an error (`${command} ${args.join(" ")} exited ${status}`) if the status is not 0.

*Source: [chromium.ts:63–67](../../../../packages/vibestack/src/chromium.ts#L63-L67)*

### `installDeps(cwd, cli)`

*Takes `cwd` (text) and `cli` (text).*

- Sets the arguments to `[cli, "install-deps", "chromium"]`.
- Calls `depsInstaller({ linux: process.platform === "linux", root: process.getuid?.() === 0, te…` (Who runs `install-deps`, the arguments of Playwright's command that installs packages as root and otherwise through sudo: the check, when that needs no password; the check on this terminal, where sudo can ask for one; or the person, with the command named, when sudo can ask no one.).
- If the installer's by is "check", delegates to `run(cwd, process.execPath, args)`.
- If the installer's by is "terminal", delegates to `attached(cwd, process.execPath, args)`.
- Throws an error.

*Source: [chromium.ts:69–80](../../../../packages/vibestack/src/chromium.ts#L69-L80)*

### `MISSING_PLAYWRIGHT_MESSAGE`

*Returns `"Playwright is not installed; add \"playwright\" to devDependencies (e.g. `pnpm add -D playwright`) to install Chromium, or skip the explore stage."`.*

Sets the missing playwright message (`MISSING_PLAYWRIGHT_MESSAGE`) to Playwright is not installed; add "playwright" to devDependencies (e.g. `pnpm add -….

*Source: [chromium.ts:82–83](../../../../packages/vibestack/src/chromium.ts#L82-L83)*

### `resolvePlaywrightDir(cwd?, options?)`

Locate an installed `playwright` package directory, searching `cwd` first and then beside Vibestack.

*Takes optional `cwd` and optional `options` (`{ searchSelf?: boolean }`); returns optional text.*

```mermaid
flowchart TD
    s1(["resolvePlaywrightDir"])
    s2["Set bases"]
    s1 --> s2
    s3{"the options' search self is not false?"}
    s2 --> s3
    s4["Appends import.meta.url to bases"]
    s3 -- "Yes" --> s4
    s5["For each base in bases"]
    s3 --> s5
    s6(["Return undefined"])
    s5 --> s6
```

- Sets the bases to `[path.join(path.resolve(cwd), "package.json")]`.
- If the options' search self is not false, appends the import's metadata URL to the bases.
- Walks through each base in the bases:
  - Tries to gets the parent directory of `createRequire(base).resolve("playwright/package.json")`; if that fails, handles it with ``.
- Returns nothing (`undefined`).

*Source: [chromium.ts:86–95](../../../../packages/vibestack/src/chromium.ts#L86-L95)*

### `loadPlaywrightChromium(pwDir)`

*Takes `pwDir` (text); asynchronously returns `{ executablePath(): string; }`.*

Builds a temporary path alongside the destination, sets the mod to `await import(pathToFileURL(entry).href)` when `fs.existsSync(entry)`, otherwise `await import("play…`, and returns the mod's chromium.

*Source: [chromium.ts:97–103](../../../../packages/vibestack/src/chromium.ts#L97-L103)*

### `playwrightBrowsersRoot(fullExecutable)`

*Takes `fullExecutable` (text); returns optional `{ baseDir: string; revision?: string; }`.*

- For let dir = path.dirname(fullEx…; ; dir = path.dirname(dir):
  - Calls `/^chromium-(\d+)$/.exec(path.basename(dir))`.
  - Returns an object containing `baseDir` and `revision` if the match exists.
  - Gets the parent directory of `dir`.
  - Returns nothing (`undefined`) if the parent is the directory.

*Source: [chromium.ts:105–112](../../../../packages/vibestack/src/chromium.ts#L105-L112)*

### `chromiumVerificationFiles(mode, fullExecutable?, cwd?)`

*Takes `mode` (`BrowserInstall`), optional `fullExecutable` (text), and optional `cwd`; returns optional list of text.*

```mermaid
flowchart TD
    s1(["chromiumVerificationFiles"])
    s2{"the mode is shell?"}
    s1 --> s2
    s3["findPlaywrightBrowsersJson(cwd)"]
    s2 -- "Yes" --> s3
    s4{"the full executable is missing or !fs.exist…?"}
    s2 --> s4
    s5["Return undefined"]
    s4 -- "Yes" --> s5
    s6{"the mode is full?"}
    s4 --> s6
    s7["Return [fullExecutable]"]
    s6 -- "Yes" --> s7
    s8["chromiumVerificationFiles(shell, fullExecutab…"]
    s6 --> s8
    s9(["Return shellFiles ? [fullExecutable, ...sh…"])
    s8 --> s9
```

- When the mode is "shell":
  - Calls `findPlaywrightBrowsersJson(cwd)`.
  - Returns nothing (`undefined`) if the browsers JSON is missing or `!fs.existsSync(browsersJson)`.
  - Sets the located to `playwrightBrowsersRoot(fullExecutable)` when the full executable exists, otherwise nothing (`undefined`).
  - Sets the base directory to `located?.baseDir` (falling back to `(fullExecutable ? path.dirname(path.dirname(path.dirname(fullEx…`).
  - When the base directory exists and `fs.existsSync(baseDir)`:
    - Lists entries in directory `baseDir`.
    - Sets the preferred to ``chromium_headless_shell-${located.revision}`` when `located?.revision`, otherwise nothing (`undefined`).
    - Sets the headless directory to whether the preferred exists and `entries.includes(preferred) ? preferred : undefined` (falling back to `entries.filte…`).
    - When the headless directory exists:
      - Builds a temporary path alongside the destination.
      - Sets the candidates to `[ path.join(shellRoot, "chrome-linux", "headless_shell"), path.join(shellRoot, "chr…`.
      - Finds the entry in the candidates where `fs.existsSync(candidate)`.
      - Returns `[found]` if the found exists.
  - Returns nothing (`undefined`).
- Returns nothing (`undefined`) if the full executable is missing or `!fs.existsSync(fullExecutable)`.
- Returns `[fullExecutable]` if the mode is "full".
- Calls `chromiumVerificationFiles("shell", fullExecutable, cwd)`.
- Returns `shellFiles ? [fullExecutable, ...shellFiles] : undefined`.

*Source: [chromium.ts:114–146](../../../../packages/vibestack/src/chromium.ts#L114-L146)*

### `verificationKey(mode, files)`

*Takes `mode` (`BrowserInstall`) and `files` (list of text); returns text.*

Returns ``chromium-verified:${mode}:${process.platform}:${process.arch}:${os.release()}:${files.jo…`.

*Source: [chromium.ts:148–150](../../../../packages/vibestack/src/chromium.ts#L148-L150)*

### `isChromiumVerified(mode, cwd?)`

*Takes `mode` (`BrowserInstall`) and optional `cwd`; asynchronously returns yes/no flag.*

Awaits `resolveChromiumPath(cwd)`, then delegates to `verifiedChromiumFiles(mode, chromiumVerificationFiles(mode, fullExecutable, cwd))`.

*Source: [chromium.ts:152–155](../../../../packages/vibestack/src/chromium.ts#L152-L155)*

### `verifiedChromiumFiles(mode, files)`

*Takes `mode` (`BrowserInstall`) and `files` (optional list of text); returns yes/no flag.*

Returns false if the files is missing, returns true if the process's environment vibestack chromium cache hit is "true" or the process's environment vibestack chromium cache hit is "1", calls `lasting(verificationKey(mode, files), files)`, and returns value === "ok.

*Source: [chromium.ts:157–164](../../../../packages/vibestack/src/chromium.ts#L157-L164)*

### `recordChromiumVerified(mode, files)`

*Takes `mode` (`BrowserInstall`) and `files` (optional list of text).*

Returns if the files is missing, calls `lasting(verificationKey(mode, files), files)`, and calls `keep("ok")`.

*Source: [chromium.ts:166–170](../../../../packages/vibestack/src/chromium.ts#L166-L170)*

### `probeChromium(mode, cwd, playwright)`

*Takes `mode` (`BrowserInstall`), `cwd` (text), and `playwright` (text).*

Awaits `run(cwd, process.execPath, ["--input-type=module", "-e", ` const { chromium } = await i…`.

*Source: [chromium.ts:172–182](../../../../packages/vibestack/src/chromium.ts#L172-L182)*

### `checkChromiumReady(mode, cwd?)`

Checks whether the requested Chromium binary is already installed and launchable without re-running `playwright install`.

*Takes `mode` (`BrowserInstall`) and optional `cwd`; asynchronously returns yes/no flag.*

```mermaid
flowchart TD
    s1(["checkChromiumReady"])
    s2["resolvePlaywrightDir(cwd)"]
    s1 --> s2
    s3{"the playwright is missing?"}
    s2 --> s3
    s4["Return false"]
    s3 -- "Yes" --> s4
    s5["resolveChromiumPath(cwd, { resolvePlaywright:…"]
    s3 --> s5
    s6["chromiumVerificationFiles(mode, fullExecutabl…"]
    s5 --> s6
    s7{"the files is missing?"}
    s6 --> s7
    s8["Return false"]
    s7 -- "Yes" --> s8
    s9{"verifiedChromiumFiles(mode, files)?"}
    s7 --> s9
    s10["Return true"]
    s9 -- "Yes" --> s10
    s11["Protected scope + error handlers"]
    s9 --> s11
```

- Calls `resolvePlaywrightDir(cwd)` (Locate an installed `playwright` package directory, searching `cwd` first and then beside Vibestack.).
- Returns false if the playwright is missing.
- Awaits `resolveChromiumPath(cwd, { resolvePlaywright: () => playwright })`.
- Calls `chromiumVerificationFiles(mode, fullExecutable, cwd)`.
- Returns false if the files is missing.
- Returns true if `verifiedChromiumFiles(mode, files)`.
- Tries the following:
  - Awaits `probeChromium(mode, cwd, playwright)`.
  - Calls `recordChromiumVerified(mode, files)`.
  - Returns true.
  On failure:
    - Returns false.

*Source: [chromium.ts:185–199](../../../../packages/vibestack/src/chromium.ts#L185-L199)*

### `installChromium(mode, cwd?, options?)`

Installs the Chromium of Vibestack's own Playwright, which explore and `doctor` look for, and the system libraries it fails to launch without.

*Takes `mode` (`BrowserInstall`), optional `cwd`, and optional `options` (`{ resolvePlaywright?: (dir: string) => string | undefined }`).*

```mermaid
flowchart TD
    s1(["installChromium"])
    s2["(options?.resolvePlaywright ?? resolvePlaywri…"]
    s1 --> s2
    s3{"the playwright is missing?"}
    s2 --> s3
    s4["Fail: an error"]
    s3 -- "Yes" --> s4
    s5["Builds path from playwright / cli.js"]
    s3 --> s5
    s6["resolveChromiumPath(cwd, { resolvePlaywright:…"]
    s5 --> s6
    s7["chromiumVerificationFiles(mode, fullExecutabl…"]
    s6 --> s7
    s8{"verifiedChromiumFiles(mode, existingFiles)?"}
    s7 --> s8
    s9["Return void"]
    s8 -- "Yes" --> s9
    s10{"the existing files is missing?"}
    s8 --> s10
    s11["Handle branch"]
    s10 -- "Yes" --> s11
    s12["Protected scope + error handlers"]
    s10 --> s12
    s13["recordChromiumVerified(mode, chromiumVerifica…"]
    s12 --> s13
```

- Calls `(options?.resolvePlaywright ?? resolvePlaywrightDir)(cwd)`.
- Throws an error if the playwright is missing.
- Builds a temporary path alongside the destination.
- Awaits `resolveChromiumPath(cwd, { resolvePlaywright: () => playwright })`.
- Calls `chromiumVerificationFiles(mode, fullExecutable, cwd)`.
- Returns if `verifiedChromiumFiles(mode, existingFiles)`.
- When the existing files is missing:
  - Sets the flags to `["--no-shell"]` when the mode is "full", otherwise whether the mode is `"shell" ? ["--only-shell"] : []`.
  - Awaits `run(cwd, process.execPath, [cli, "install", "chromium", ...flags])`.
- Tries the following:
  - Awaits `probeChromium(mode, cwd, playwright)`.
  On failure:
    - When the existing files exists:
      - Sets the flags to `["--no-shell"]` when the mode is "full", otherwise whether the mode is `"shell" ? ["--only-shell"] : []`.
      - Awaits `run(cwd, process.execPath, [cli, "install", "chromium", ...flags])`.
    - Awaits `installDeps(cwd, cli)`.
    - Awaits `probeChromium(mode, cwd, playwright)`.
- Calls `recordChromiumVerified(mode, chromiumVerificationFiles(mode, fullExecutable, cwd))`.

*Source: [chromium.ts:202–227](../../../../packages/vibestack/src/chromium.ts#L202-L227)*

### `prepareChromiumShell()`

*Asynchronously returns yes/no flag.*

- Calls `hostedVerify()`.
- Returns false if the hosted is missing or the hosted's workspace is not `process.cwd()`.
- Awaits `installChromium("shell", hosted.workspace)` (Installs the Chromium of Vibestack's own Playwright, which explore and `doctor` look for, and the system libraries it fails to launch without.).
- Creates directory `hosted.directory`.
- Returns true.

*Source: [chromium.ts:229–235](../../../../packages/vibestack/src/chromium.ts#L229-L235)*

### `findPlaywrightBrowsersJson(cwd?, pwDir?)`

*Takes optional `cwd` and optional `pwDir` (optional text); returns optional text.*

- Tries the following:
  - Sets the core entry to nothing (`undefined`).
  - When the pw directory exists:
    - Tries to updates the core entry to `createRequire(path.join(pwDir, "package.json")).resolve("pl…`; if that fails, handles it with ``.
  - When the core entry is missing:
    - Walks through each base in `[path.join(path.resolve(cwd), "package.json"), import.meta.…`:
      - Tries the following:
        - Updates the core entry to `createRequire(base).resolve("playwright-core")`.
        - Exits the loop.
        On failure: handles it with ``.
  - Returns nothing (`undefined`) if the core entry is missing.
  - For let dir = path.dirname(coreEn…; ; dir = path.dirname(dir):
    - Builds a temporary path alongside the destination.
    - Returns the candidate if `fs.existsSync(candidate)`.
    - Gets the parent directory of `dir`.
    - Returns nothing (`undefined`) if the parent is the directory.
  On failure:
    - Returns nothing (`undefined`).

*Source: [chromium.ts:237–263](../../../../packages/vibestack/src/chromium.ts#L237-L263)*

### `chromiumPath(cwd?, resolvePlaywright?)`

*Takes optional `cwd` and optional `resolvePlaywright` (optional function returning text); asynchronously returns optional text.*

```mermaid
flowchart TD
    s1(["chromiumPath"])
    s2["resolvePlaywright(cwd)"]
    s1 --> s2
    s3{"the pw directory is missing?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["findPlaywrightBrowsersJson(cwd, pwDir)"]
    s3 --> s5
    s6{"the browsers JSON exists?"}
    s5 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8["(await loadPlaywrightChromium(pwDir)).executa…"]
    s6 --> s8
```

- Calls `resolvePlaywright(cwd)`.
- Returns nothing (`undefined`) if the pw directory is missing.
- Calls `findPlaywrightBrowsersJson(cwd, pwDir)`.
- When the browsers JSON exists:
  - Sets the raw browsers path to process.env.PLAYWRIGHT_BROWSERS_PATH ?? ".
  - Sets the resolved browsers path to `path.resolve(cwd, rawBrowsersPath)` when the raw browsers path exists and the raw browsers path is not "0", otherwise `r…`.
  - Serializes `[ stamp([browsersJson]), resolvedBrowsersPath, os.homedir()…` to JSON.
  - Calls `lasting(`playwright-chromium ${browsersJson}`, [browsersJson], keyStamp)`.
  - Returns the value if the value exists.
  - Calls `(await loadPlaywrightChromium(pwDir)).executablePath()`.
  - If the resolved exists, calls `keep(resolved)`.
  - Returns the resolved.
- Delegates to `(await loadPlaywrightChromium(pwDir)).executablePath()`.

*Source: [chromium.ts:265–293](../../../../packages/vibestack/src/chromium.ts#L265-L293)*

### `resolveChromiumPath(cwd?, options?)`

*Takes optional `cwd` and optional `options` (`{ resolvePlaywright?: (dir: string) => string | undefined }`); asynchronously returns optional text.*

- Tries to delegates to `chromiumPath(cwd, options?.resolvePlaywright ?? resolvePlaywrightDir)`; if that fails, returns nothing (`undefined`).

*Source: [chromium.ts:295–304](../../../../packages/vibestack/src/chromium.ts#L295-L304)*

### `readinessPath(directory, executable)`

*Takes `directory` (text) and `executable` (text); returns text.*

Calls `createHash("sha256").update(executable).digest("hex")`, then builds a temporary path alongside the destination.

*Source: [chromium.ts:306–309](../../../../packages/vibestack/src/chromium.ts#L306-L309)*

### `fullReady(ready, executable)`

*Takes `ready` (text) and `executable` (text); returns yes/no flag.*

Returns whether `fs.existsSync(executable)` and `fs.lstatSync(ready, { throwIfNoEntry: false })?.isDirectory(…`.

*Source: [chromium.ts:311–313](../../../../packages/vibestack/src/chromium.ts#L311-L313)*

### `chromiumForExplore()`

*Asynchronously returns `NodeJS.ProcessEnv`.*

```mermaid
flowchart TD
    s1(["chromiumForExplore"])
    s2{"process.env.CHROME?"}
    s1 --> s2
    s3["Return {}"]
    s2 -- "Yes" --> s3
    s4["hostedVerify()"]
    s2 --> s4
    s5{"the hosted exists and fs.lstatSync(hosted.d…?"}
    s4 --> s5
    s6["chromiumPath()"]
    s5 -- "Yes" --> s6
    s7["chromiumPath().catch(() = undefined)"]
    s5 --> s7
    s8(["Return executable && fs.existsSync(executa…"])
    s7 --> s8
```

- Returns an empty object if `process.env.CHROME`.
- Calls `hostedVerify()`.
- When the hosted exists and `fs.lstatSync(hosted.directory, { throwIfNoEntry: false })?.isDirectory()`:
  - Awaits `chromiumPath()`.
  - Returns an empty object if the executable is missing.
  - If `!fullReady(readinessPath(hosted.directory, executable), executable)`, awaits `run(hosted.workspace, "flock", ["--no-fork", hosted.lock, process.execPath, import.meta…`.
  - Returns `{ CHROME: executable }`.
- Awaits `chromiumPath().catch(() => undefined)`.
- Returns whether the executable exists and `fs.existsSync(executable) ? { CHROME: executable } : {}`.

*Source: [chromium.ts:315–328](../../../../packages/vibestack/src/chromium.ts#L315-L328)*

### `(module top-level)`

- When `import.meta.main`:
  - Calls `hostedVerify()`.
  - Throws an error ("Chromium shell setup is required") if the hosted is missing or `!fs.lstatSync(hosted.directory, { throwIfNoEntry: false })?.isDirectory()`.
  - Awaits `chromiumPath()`.
  - Throws an error if the executable is missing.
  - Calls `readinessPath(hosted.directory, executable)`.
  - When `!fullReady(ready, executable)`:
    - Awaits `installChromium("full", hosted.workspace)` (Installs the Chromium of Vibestack's own Playwright, which explore and `doctor` look for, and the system libraries it fails to launch without.).
    - When `!fs.lstatSync(ready, { throwIfNoEntry: false })?.isDirectory()`:
      - Calls `fs.rmSync(ready, { force: true })`.
      - Creates directory `ready`.

*Source: [chromium.ts:330–343](../../../../packages/vibestack/src/chromium.ts#L330-L343)*
