# chromium.ts

*Source: [packages/vibestack/src/chromium.ts](../../../../packages/vibestack/src/chromium.ts) · TypeScript · rev `e644b0b4f346`*

## Types & Contracts

- **`BrowserInstall`** *(type)* — "both" | "full" | "shell" · [chromium.ts:12](../../../../packages/vibestack/src/chromium.ts#L12)

## Behavior

### `hostedCiWorkspace()`

*Returns `string | undefined`.*

Sets `{ GITHUB_ACTIONS, GITHUB_REPOSITORY, GI…` to `process.env`, then returns `GITHUB_WORKSPACE` if `GITHUB_ACTIONS` is "true" and `GITHUB_WORKSPACE` and `(!GITHUB_REPOSITORY || !GITHUB_WORKFLOW_REF || GITHUB_WORKFLOW_REF.startsWith(`${GITHUB_RE…`.

*Source: [chromium.ts:14–20](../../../../packages/vibestack/src/chromium.ts#L14-L20)*

### `isWorkspaceChromium(workspace)`

*Takes `workspace` (`string`); returns `boolean`.*

Sets `candidates` to `[ path.join(workspace, "vibestack", "chromium.ts"), path.join(workspace, "packages"…`, returns `true` if `candidates.includes(import.meta.filename)`, calls `path.relative(workspace, import.meta.filename)` (as `rel`), and returns `!rel.startsWith("..") && !path.isAbsolute(rel)`.

*Source: [chromium.ts:22–32](../../../../packages/vibestack/src/chromium.ts#L22-L32)*

### `hostedVerify()`

*Returns `{ workspace: string; directory: any; lock: any; } | undefined`.*

- Calls `hostedCiWorkspace()` (as `workspace`).
- Sets `{ GITHUB_RUN_ID, GITHUB_RUN_ATTEMPT, PL…` to `process.env`.
- Returns if `process.platform` is not "linux" or `workspace` is missing or false or `browserPath` and `!path.isAbsolute(browserPath)` or `!/^[1-9]\d*$/.test(GITHUB_RUN_ID ?? "")` or `…`.
- Calls `path.join(workspace, ".cache", `hosted-chromium-${GITHUB_RUN_ID}-${GITHUB_RUN_ATTEMPT}`)` (as `directory`).
- Returns `{ workspace, directory, lock: path.join(directory, "lock") }`.

*Source: [chromium.ts:34–43](../../../../packages/vibestack/src/chromium.ts#L34-L43)*

### `run(cwd, command, args, stdout?)`

*Takes `cwd` (`string`), `command` (`string`), `args` (`string[]`), and optional `stdout` (`NodeJS.WritableStream`).*

- Awaits `import("./run.ts")` (as `{ exec }`).
- Awaits `exec(command, args, cwd)` (as `result`).
- Calls `stdout.write(result.stdout)`.
- Calls `process.stderr.write(result.stderr)`.
- Throws `Error` if `result.stopped` or `result.status` is not `0`.

*Source: [chromium.ts:45–51](../../../../packages/vibestack/src/chromium.ts#L45-L51)*

### `depsInstaller(host, installDeps)`

Who runs `install-deps`, the arguments of Playwright's command that installs packages as root and otherwise through sudo: the check, when that needs no password; the check on this terminal, where sudo can ask for one; or the person, with the command named, when sudo can ask no one.

*Takes `host` (`{ linux: boolean; root: boolean; terminal: boolean; passwor…`) and `installDeps` (`string[]`); returns `{ by: "check"; } | { by: "terminal"; } | { by: "person"; command: string; }`.*

Returns `{ by: "check" }` if `host.linux` is missing or false or `host.root` or `host.passwordlessSudo()`, then returns `host.terminal ? { by: "terminal" } : { by: "person", command: ["sudo", ...installDeps].ma…`.

*Source: [chromium.ts:58–61](../../../../packages/vibestack/src/chromium.ts#L58-L61)*

### `attached(cwd, command, args)`

*Takes `cwd` (`string`), `command` (`string`), and `args` (`string[]`).*

Calls `spawn(command, args, { cwd, stdio: "inherit" })` (as `child`), sets `status` to `new Promise<number | null>((resolve, reject) => child.once("error", reject).once("c…`, and throws `Error` if `status` is not `0`.

*Source: [chromium.ts:63–67](../../../../packages/vibestack/src/chromium.ts#L63-L67)*

### `installDeps(cwd, cli)`

*Takes `cwd` (`string`) and `cli` (`string`).*

- Sets `args` to `[cli, "install-deps", "chromium"]`.
- Calls `depsInstaller({ linux: process.platform === "linux", root: process.getuid?.() === 0, te…` — Who runs `install-deps`, the arguments of Playwright's command that installs packages as root and otherwise through sudo: the check, when that needs no password; the check on this terminal, where sudo can ask for one; or the person, with the command named, when sudo can ask no one. (as `installer`).
- If `installer.by` is "check", returns the result of `run(cwd, process.execPath, args)`.
- If `installer.by` is "terminal", returns the result of `attached(cwd, process.execPath, args)`.
- Throws `Error`.

*Source: [chromium.ts:69–80](../../../../packages/vibestack/src/chromium.ts#L69-L80)*

### `MISSING_PLAYWRIGHT_MESSAGE`

*Returns `"Playwright is not installed; add \"playwright\" to devDependencies (e.g. `pnpm add -D playwright`) to install Chromium, or skip the explore stage."`.*

Sets `MISSING_PLAYWRIGHT_MESSAGE` to `'Playwright is not installed; add "playwright" to devDependencies (e.g. `pnpm add -…`.

*Source: [chromium.ts:82–83](../../../../packages/vibestack/src/chromium.ts#L82-L83)*

### `resolvePlaywrightDir(cwd?, options?)`

Locate an installed `playwright` package directory, searching `cwd` first and then beside Vibestack.

*Takes optional `cwd` and optional `options` (`{ searchSelf?: boolean }`); returns `string | undefined`.*

- Sets `bases` to `[path.join(path.resolve(cwd), "package.json")]`.
- If `options?.searchSelf` is not `false`, appends `import.meta.url` to `bases`.
- **For each `base` in `bases`:**
  - Tries to returns the result of `path.dirname(createRequire(base).resolve("playwright/package.json"))`; if that fails, handles it with ``.
- Returns `undefined`.

*Source: [chromium.ts:86–95](../../../../packages/vibestack/src/chromium.ts#L86-L95)*

### `loadPlaywrightChromium(pwDir)`

*Takes `pwDir` (`string`); asynchronously returns `Promise<{ executablePath(): string; }>`.*

Calls `path.join(pwDir, "index.mjs")` (as `entry`), sets `mod` to `await import(pathToFileURL(entry).href)` when `fs.existsSync(entry)`, otherwise `await import("play…`, and returns `mod.chromium`.

*Source: [chromium.ts:97–103](../../../../packages/vibestack/src/chromium.ts#L97-L103)*

### `playwrightBrowsersRoot(fullExecutable)`

*Takes `fullExecutable` (`string`); returns `{ baseDir: string; revision?: string; } | undefined`.*

- **For let dir = path.dirname(fullEx…; ; dir = path.dirname(dir):**
  - Calls `/^chromium-(\d+)$/.exec(path.basename(dir))` (as `match`).
  - Returns `{ baseDir: path.dirname(dir), revision: match[1] }` if `match`.
  - Calls `path.dirname(dir)` (as `parent`).
  - Returns `undefined` if `parent` is `dir`.

*Source: [chromium.ts:105–112](../../../../packages/vibestack/src/chromium.ts#L105-L112)*

### `chromiumVerificationFiles(mode, fullExecutable?, cwd?)`

*Takes `mode` (`BrowserInstall`), optional `fullExecutable` (`string`), and optional `cwd`; returns `string[] | undefined`.*

- **If** `mode` is "shell":
  - Calls `findPlaywrightBrowsersJson(cwd)` (as `browsersJson`).
  - Returns `undefined` if `browsersJson` is missing or false or `!fs.existsSync(browsersJson)`.
  - Sets `located` to `playwrightBrowsersRoot(fullExecutable)` when `fullExecutable`, otherwise `undefined`.
  - Sets `baseDir` to `located?.baseDir ?? (fullExecutable ? path.dirname(path.dirname(path.dirname(fullEx…`.
  - **If** `baseDir` and `fs.existsSync(baseDir)`:
    - Calls `fs.readdirSync(baseDir)` (as `entries`).
    - Sets `preferred` to ``chromium_headless_shell-${located.revision}`` when `located?.revision`, otherwise `undefined`.
    - Sets `headlessDir` to `(preferred && entries.includes(preferred) ? preferred : undefined) ?? entries.filte…`.
    - **If** `headlessDir`:
      - Calls `path.join(baseDir, headlessDir)` (as `shellRoot`).
      - Sets `candidates` to `[ path.join(shellRoot, "chrome-linux", "headless_shell"), path.join(shellRoot, "chr…`.
      - Finds the matching item in `candidates` ((candidate) => fs.existsSync(candidate)) (as `found`).
      - Returns `[found]` if `found`.
  - Returns `undefined`.
- Returns `undefined` if `fullExecutable` is missing or false or `!fs.existsSync(fullExecutable)`.
- Returns `[fullExecutable]` if `mode` is "full".
- Calls `chromiumVerificationFiles("shell", fullExecutable, cwd)` (as `shellFiles`).
- Returns `shellFiles ? [fullExecutable, ...shellFiles] : undefined`.

*Source: [chromium.ts:114–146](../../../../packages/vibestack/src/chromium.ts#L114-L146)*

### `verificationKey(mode, files)`

*Takes `mode` (`BrowserInstall`) and `files` (`readonly string[]`); returns `string`.*

Returns ``chromium-verified:${mode}:${process.platform}:${process.arch}:${os.release()}:${files.jo…`.

*Source: [chromium.ts:148–150](../../../../packages/vibestack/src/chromium.ts#L148-L150)*

### `isChromiumVerified(mode, cwd?)`

*Takes `mode` (`BrowserInstall`) and optional `cwd`; asynchronously returns `Promise<boolean>`.*

Awaits `resolveChromiumPath(cwd)` (as `fullExecutable`), then returns the result of `verifiedChromiumFiles(mode, chromiumVerificationFiles(mode, fullExecutable, cwd))`.

*Source: [chromium.ts:152–155](../../../../packages/vibestack/src/chromium.ts#L152-L155)*

### `verifiedChromiumFiles(mode, files)`

*Takes `mode` (`BrowserInstall`) and `files` (`string[] | undefined`); returns `boolean`.*

Returns `false` if `files` is missing or false, returns `true` if `process.env.VIBESTACK_CHROMIUM_CACHE_HIT` is "true" or `process.env.VIBESTACK_CHROMIUM_CACHE_HIT` is "1", calls `lasting(verificationKey(mode, files), files)` (as `{ value }`), and returns `value === "ok"`.

*Source: [chromium.ts:157–164](../../../../packages/vibestack/src/chromium.ts#L157-L164)*

### `recordChromiumVerified(mode, files)`

*Takes `mode` (`BrowserInstall`) and `files` (`string[] | undefined`).*

Returns if `files` is missing or false, calls `lasting(verificationKey(mode, files), files)` (as `{ keep }`), and calls `keep("ok")`.

*Source: [chromium.ts:166–170](../../../../packages/vibestack/src/chromium.ts#L166-L170)*

### `probeChromium(mode, cwd, playwright)`

*Takes `mode` (`BrowserInstall`), `cwd` (`string`), and `playwright` (`string`).*

Awaits `run(cwd, process.execPath, ["--input-type=module", "-e", ` const { chromium } = await i…`.

*Source: [chromium.ts:172–182](../../../../packages/vibestack/src/chromium.ts#L172-L182)*

### `checkChromiumReady(mode, cwd?)`

Checks whether the requested Chromium binary is already installed and launchable without re-running `playwright install`.

*Takes `mode` (`BrowserInstall`) and optional `cwd`; asynchronously returns `Promise<boolean>`.*

- Calls `resolvePlaywrightDir(cwd)` — Locate an installed `playwright` package directory, searching `cwd` first and then beside Vibestack. (as `playwright`).
- Returns `false` if `playwright` is missing or false.
- Awaits `resolveChromiumPath(cwd, { resolvePlaywright: () => playwright })` (as `fullExecutable`).
- Calls `chromiumVerificationFiles(mode, fullExecutable, cwd)` (as `files`).
- Returns `false` if `files` is missing or false.
- Returns `true` if `verifiedChromiumFiles(mode, files)`.
- **Tries the following:**
  - Awaits `probeChromium(mode, cwd, playwright)`.
  - Calls `recordChromiumVerified(mode, files)`.
  - Returns `true`.
  **On failure:**
    - Returns `false`.

*Source: [chromium.ts:185–199](../../../../packages/vibestack/src/chromium.ts#L185-L199)*

### `installChromium(mode, cwd?, options?)`

Installs the Chromium of Vibestack's own Playwright, which explore and `doctor` look for, and the system libraries it fails to launch without.

*Takes `mode` (`BrowserInstall`), optional `cwd`, and optional `options` (`{ resolvePlaywright?: (dir: string) => string | undefined }`).*

- Calls `(options?.resolvePlaywright ?? resolvePlaywrightDir)(cwd)` (as `playwright`).
- Throws `Error` (`MISSING_PLAYWRIGHT_MESSAGE`) if `playwright` is missing or false.
- Calls `path.join(playwright, "cli.js")` (as `cli`).
- Awaits `resolveChromiumPath(cwd, { resolvePlaywright: () => playwright })` (as `fullExecutable`).
- Calls `chromiumVerificationFiles(mode, fullExecutable, cwd)` (as `existingFiles`).
- Returns if `verifiedChromiumFiles(mode, existingFiles)`.
- **If** `existingFiles` is missing or false:
  - Sets `flags` to `["--no-shell"]` when `mode` is "full", otherwise `mode === "shell" ? ["--only-shell"] : []`.
  - Awaits `run(cwd, process.execPath, [cli, "install", "chromium", ...flags])`.
- **Tries the following:**
  - Awaits `probeChromium(mode, cwd, playwright)`.
  **On failure:**
    - **If** `existingFiles`:
      - Sets `flags` to `["--no-shell"]` when `mode` is "full", otherwise `mode === "shell" ? ["--only-shell"] : []`.
      - Awaits `run(cwd, process.execPath, [cli, "install", "chromium", ...flags])`.
    - Awaits `installDeps(cwd, cli)`.
    - Awaits `probeChromium(mode, cwd, playwright)`.
- Calls `recordChromiumVerified(mode, chromiumVerificationFiles(mode, fullExecutable, cwd))`.

*Source: [chromium.ts:202–227](../../../../packages/vibestack/src/chromium.ts#L202-L227)*

### `prepareChromiumShell()`

*Asynchronously returns `Promise<boolean>`.*

- Calls `hostedVerify()` (as `hosted`).
- Returns `false` if `hosted` is missing or false or `hosted.workspace` is not `process.cwd()`.
- Awaits `installChromium("shell", hosted.workspace)` — Installs the Chromium of Vibestack's own Playwright, which explore and `doctor` look for, and the system libraries it fails to launch without..
- Calls `fs.mkdirSync(hosted.directory, { recursive: true, mode: 0o700 })`.
- Returns `true`.

*Source: [chromium.ts:229–235](../../../../packages/vibestack/src/chromium.ts#L229-L235)*

### `findPlaywrightBrowsersJson(cwd?, pwDir?)`

*Takes optional `cwd` and optional `pwDir` (`string | undefined`); returns `string | undefined`.*

- **Tries the following:**
  - Sets `coreEntry` to `undefined`.
  - **If** `pwDir`:
    - Tries to updates `coreEntry = createRequire(path.join(pwDir, "package.json")).resolve("pl…`; if that fails, handles it with ``.
  - **If** `coreEntry` is missing or false:
    - **For each `base` in `[path.join(path.resolve(cwd), "package.json"), import.meta.…`:**
      - **Tries the following:**
        - Updates `coreEntry = createRequire(base).resolve("playwright-core")`.
        - Exits the loop.
        **On failure:** handles it with ``.
  - Returns `undefined` if `coreEntry` is missing or false.
  - **For let dir = path.dirname(coreEn…; ; dir = path.dirname(dir):**
    - Calls `path.join(dir, "browsers.json")` (as `candidate`).
    - Returns `candidate` if `fs.existsSync(candidate)`.
    - Calls `path.dirname(dir)` (as `parent`).
    - Returns `undefined` if `parent` is `dir`.
  **On failure:**
    - Returns `undefined`.

*Source: [chromium.ts:237–263](../../../../packages/vibestack/src/chromium.ts#L237-L263)*

### `chromiumPath(cwd?, resolvePlaywright?)`

*Takes optional `cwd` and optional `resolvePlaywright` (`(dir: string) => string | undefined`); asynchronously returns `Promise<string | undefined>`.*

- Calls `resolvePlaywright(cwd)` (as `pwDir`).
- Returns `undefined` if `pwDir` is missing or false.
- Calls `findPlaywrightBrowsersJson(cwd, pwDir)` (as `browsersJson`).
- **If** `browsersJson`:
  - Sets `rawBrowsersPath` to `process.env.PLAYWRIGHT_BROWSERS_PATH ?? ""`.
  - Sets `resolvedBrowsersPath` to `path.resolve(cwd, rawBrowsersPath)` when `rawBrowsersPath` and `rawBrowsersPath` is not "0", otherwise `r…`.
  - Calls `JSON.stringify([ stamp([browsersJson]), resolvedBrowsersPath, os.homedir(), process.env…` (as `keyStamp`).
  - Calls `lasting(`playwright-chromium ${browsersJson}`, [browsersJson], keyStamp)` (as `{ value, keep }`).
  - Returns `value` if `value`.
  - Calls `(await loadPlaywrightChromium(pwDir)).executablePath()` (as `resolved`).
  - If `resolved`, calls `keep(resolved)`.
  - Returns `resolved`.
- Returns the result of `(await loadPlaywrightChromium(pwDir)).executablePath()`.

*Source: [chromium.ts:265–293](../../../../packages/vibestack/src/chromium.ts#L265-L293)*

### `resolveChromiumPath(cwd?, options?)`

*Takes optional `cwd` and optional `options` (`{ resolvePlaywright?: (dir: string) => string | undefined }`); asynchronously returns `Promise<string | undefined>`.*

- Tries to returns the result of `chromiumPath(cwd, options?.resolvePlaywright ?? resolvePlaywrightDir)`; if that fails, returns `undefined`.

*Source: [chromium.ts:295–304](../../../../packages/vibestack/src/chromium.ts#L295-L304)*

### `readinessPath(directory, executable)`

*Takes `directory` (`string`) and `executable` (`string`); returns `string`.*

Calls `createHash("sha256").update(executable).digest("hex")` (as `registry`), then returns the result of `path.join(directory, `full-ready-${registry}`)`.

*Source: [chromium.ts:306–309](../../../../packages/vibestack/src/chromium.ts#L306-L309)*

### `fullReady(ready, executable)`

*Takes `ready` (`string`) and `executable` (`string`); returns `boolean`.*

Returns `fs.existsSync(executable) && fs.lstatSync(ready, { throwIfNoEntry: false })?.isDirectory(…`.

*Source: [chromium.ts:311–313](../../../../packages/vibestack/src/chromium.ts#L311-L313)*

### `chromiumForExplore()`

*Asynchronously returns `Promise<NodeJS.ProcessEnv>`.*

- Returns `{}` if `process.env.CHROME`.
- Calls `hostedVerify()` (as `hosted`).
- **If** `hosted` and `fs.lstatSync(hosted.directory, { throwIfNoEntry: false })?.isDirectory()`:
  - Awaits `chromiumPath()` (as `executable`).
  - Returns `{}` if `executable` is missing or false.
  - If `!fullReady(readinessPath(hosted.directory, executable), executable)`, awaits `run(hosted.workspace, "flock", ["--no-fork", hosted.lock, process.execPath, import.meta…`.
  - Returns `{ CHROME: executable }`.
- Awaits `chromiumPath().catch(() => undefined)` (as `executable`).
- Returns `executable && fs.existsSync(executable) ? { CHROME: executable } : {}`.

*Source: [chromium.ts:315–328](../../../../packages/vibestack/src/chromium.ts#L315-L328)*

### `(IfStatement)()`

Reads `if (import.meta.main) { const hosted = hostedVerify(); if (!hosted || !fs.lstatSync(hosted.director…`.

*Source: [chromium.ts:330–343](../../../../packages/vibestack/src/chromium.ts#L330-L343)*
