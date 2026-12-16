# Module Specification: `chromium.ts`

- **Source:** `packages/vibestack/src/chromium.ts` (TypeScript, rev `e644b0b4f346`)
- **Coverage:** 27 explained · 0 partial · 1 opaque (28 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| type | `BrowserInstall` | "both" \| "full" \| "shell" | `chromium.ts:L12` |

## Behaviors

### `hostedCiWorkspace` (exported function)

- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `{ GITHUB_ACTIONS, GITHUB_REPOSITORY, GI…` to `process.env`.
2. **If** `GITHUB_ACTIONS === "true" && GITHUB_WORKSPACE && (!GITHUB_REPOSITORY || !GITHUB…`:
   1. Returns `GITHUB_WORKSPACE`.

<details>
<summary>Details & Provenance (`chromium.ts:L14-L20`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/chromium.ts:14-20` (offsets `458..834`, hash `45adb58c6b92`)

</details>

### `isWorkspaceChromium` (function)

- **Inputs:** `workspace: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `candidates` to `[ path.join(workspace, "vibestack", "chromium.ts"), path.join(workspace, "packages"…`.
2. **If** `candidates.includes(import.meta.filename)`:
   1. Returns `true`.
3. Stores as `rel`: Calls `path.relative(workspace, import.meta.filename)`.
4. Returns `!rel.startsWith("..") && !path.isAbsolute(rel)`.

<details>
<summary>Details & Provenance (`chromium.ts:L22-L32`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/chromium.ts:22-32` (offsets `836..1384`, hash `085c975b6482`)

</details>

### `hostedVerify` (exported function)

- **Contract (declared/inferred):** Returns `{ workspace: string; directory: any; lock: any; } | undefined`

**Execution sequence:**
1. Stores as `workspace`: Calls `hostedCiWorkspace()`.
2. Sets `{ GITHUB_RUN_ID, GITHUB_RUN_ATTEMPT, PL…` to `process.env`.
3. **If** `process.platform !== "linux" || !workspace || (browserPath && !path.isAbsolute(…`:
   1. Returns `void`.
4. Stores as `directory`: Calls `path.join(workspace, ".cache", `hosted-chromium-${GITHUB_RUN_ID}-${GITHUB_RUN_ATTEMPT}`)`.
5. Returns `{ workspace, directory, lock: path.join(directory, "lock") }`.

<details>
<summary>Details & Provenance (`chromium.ts:L34-L43`, status: explained)</summary>

- Raw return type: `{ workspace: string; directory: any; lock: any; } | undefined`
- Source span: `packages/vibestack/src/chromium.ts:34-43` (offsets `1386..1988`, hash `84caad926723`)

</details>

### `run` (function)

- **Inputs:** `cwd: string`, `command: string`, `args: string[]`, `stdout: NodeJS.WritableStream`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Stores as `{ exec }`: Awaits `import("./run.ts")`.
2. Stores as `result`: Awaits `exec(command, args, cwd)`.
3. Calls `stdout.write(result.stdout)`.
4. Calls `process.stderr.write(result.stderr)`.
5. **If** `result.stopped || result.status !== 0`:
   1. **Throws** `new Error(result.stopped ?? `${command} ${args.join(" ")} exited ${result.statu…`.

<details>
<summary>Details & Provenance (`chromium.ts:L45-L51`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/chromium.ts:45-51` (offsets `1990..2406`, hash `5169ee091242`)

</details>

### `depsInstaller` (exported function)

- **Author intent (jsdoc):** Who runs `install-deps`, the arguments of Playwright's command that installs packages as root and otherwise through sudo: the check, when that needs no password; the check on this terminal, where sudo can ask for one; or the person, with the command named, when sudo can ask no one.
- **Inputs:** `host: { linux: boolean; root: boolean; terminal: bool…`, `installDeps: string[]`
- **Contract (declared/inferred):** Returns `{ by: "check"; } | { by: "terminal"; } | { by: "person"; command: string; }`

**Execution sequence:**
1. **If** `!host.linux || host.root || host.passwordlessSudo()`:
   1. Returns `{ by: "check" }`.
2. Returns `host.terminal ? { by: "terminal" } : { by: "person", command: ["sudo", ...installDeps].ma…`.

<details>
<summary>Details & Provenance (`chromium.ts:L58-L61`, status: explained)</summary>

- Raw return type: `{ by: "check"; } | { by: "terminal"; } | { by: "person"; command: string; }`
- Source span: `packages/vibestack/src/chromium.ts:58-61` (offsets `2708..3139`, hash `61a39860219b`)

</details>

### `attached` (function)

- **Inputs:** `cwd: string`, `command: string`, `args: string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Stores as `child`: Calls `spawn(command, args, { cwd, stdio: "inherit" })`.
2. Sets `status` to `new Promise<number | null>((resolve, reject) => child.once("error", reject).once("c…`.
3. **If** `status !== 0`:
   1. **Throws** `new Error(`${command} ${args.join(" ")} exited ${status}`)`.

<details>
<summary>Details & Provenance (`chromium.ts:L63-L67`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/chromium.ts:63-67` (offsets `3141..3489`, hash `5ec8c5b73c22`)

</details>

### `installDeps` (function)

- **Inputs:** `cwd: string`, `cli: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `args` to `[cli, "install-deps", "chromium"]`.
2. Stores as `installer`: Calls `depsInstaller({ linux: process.platform === "linux", root: process.getuid?.() === 0, te…`. *(callee intent: Who runs `install-deps`, the arguments of Playwright's command that installs packages as root and otherwise through sudo: the check, when that needs no password; the check on this terminal, where sudo can ask for one; or the person, with the command named, when sudo can ask no one.)*
3. **If** `installer.by === "check"`:
   1. Returns result of: Calls `run(cwd, process.execPath, args)`.
4. **If** `installer.by === "terminal"`:
   1. Returns result of: Calls `attached(cwd, process.execPath, args)`.
5. **Throws** `new Error(`Chromium cannot launch without system libraries that need root, and …`.

<details>
<summary>Details & Provenance (`chromium.ts:L69-L80`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/chromium.ts:69-80` (offsets `3491..4256`, hash `07f77fb8ebca`)

</details>

### `MISSING_PLAYWRIGHT_MESSAGE` (exported value)

- **Contract (declared/inferred):** Returns `"Playwright is not installed; add \"playwright\" to devDependencies (e.g. `pnpm add -D playwright`) to install Chromium, or skip the explore stage."`

**Execution sequence:**
1. Sets `MISSING_PLAYWRIGHT_MESSAGE` to `'Playwright is not installed; add "playwright" to devDependencies (e.g. `pnpm add -…`.

<details>
<summary>Details & Provenance (`chromium.ts:L82-L83`, status: explained)</summary>

- Raw return type: `"Playwright is not installed; add \"playwright\" to devDependencies (e.g. `pnpm add -D playwright`) to install Chromium, or skip the explore stage."`
- Source span: `packages/vibestack/src/chromium.ts:82-83` (offsets `4258..4449`, hash `94f00807c5c2`)

</details>

### `resolvePlaywrightDir` (exported function)

- **Author intent (jsdoc):** Locate an installed `playwright` package directory, searching `cwd` first and then beside Vibestack.
- **Inputs:** `cwd: any`, `options?: { searchSelf?: boolean }`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `bases` to `[path.join(path.resolve(cwd), "package.json")]`.
2. **If** `options?.searchSelf !== false`:
   1. Calls `bases.push(import.meta.url)`.
3. **Loops (for-of)** over `const base of bases`:
   1. **Runs protected scope** with failure handling:
      1. Returns result of: Calls `path.dirname(createRequire(base).resolve("playwright/package.json"))`.
      **On failure** (`any exception`): handles via `undefined`.
4. Returns `undefined`.

<details>
<summary>Details & Provenance (`chromium.ts:L86-L95`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/chromium.ts:86-95` (offsets `4559..4996`, hash `c75ee5a35e59`)

</details>

### `loadPlaywrightChromium` (function)

- **Inputs:** `pwDir: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ executablePath(): string; }>`

**Execution sequence:**
1. Stores as `entry`: Calls `path.join(pwDir, "index.mjs")`.
2. Sets `mod` to `fs.existsSync(entry) ? await import(pathToFileURL(entry).href) : await import("play…`.
3. Returns `mod.chromium`.

<details>
<summary>Details & Provenance (`chromium.ts:L97-L103`, status: explained)</summary>

- Raw return type: `Promise<{ executablePath(): string; }>`
- Source span: `packages/vibestack/src/chromium.ts:97-103` (offsets `4998..5326`, hash `232d55a266e9`)

</details>

### `playwrightBrowsersRoot` (function)

- **Inputs:** `fullExecutable: string`
- **Contract (declared/inferred):** Returns `{ baseDir: string; revision?: string; } | undefined`

**Execution sequence:**
1. **Loops (for)** over `let dir = path.dirname(fullEx…; ; dir = path.dirname(dir)`:
   1. Stores as `match`: Calls `/^chromium-(\d+)$/.exec(path.basename(dir))`.
   2. **If** `match`:
      1. Returns `{ baseDir: path.dirname(dir), revision: match[1] }`.
   3. Stores as `parent`: Calls `path.dirname(dir)`.
   4. **If** `parent === dir`:
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`chromium.ts:L105-L112`, status: explained)</summary>

- Raw return type: `{ baseDir: string; revision?: string; } | undefined`
- Source span: `packages/vibestack/src/chromium.ts:105-112` (offsets `5328..5736`, hash `9d8fee7cd084`)

</details>

### `chromiumVerificationFiles` (exported function)

- **Inputs:** `mode: BrowserInstall`, `fullExecutable?: string`, `cwd: any`
- **Contract (declared/inferred):** Returns `string[] | undefined`

**Execution sequence:**
1. **If** `mode === "shell"`:
   1. Stores as `browsersJson`: Calls `findPlaywrightBrowsersJson(cwd)`.
   2. **If** `!browsersJson || !fs.existsSync(browsersJson)`:
      1. Returns `undefined`.
   3. Sets `located` to `fullExecutable ? playwrightBrowsersRoot(fullExecutable) : undefined`.
   4. Sets `baseDir` to `located?.baseDir ?? (fullExecutable ? path.dirname(path.dirname(path.dirname(fullEx…`.
   5. **If** `baseDir && fs.existsSync(baseDir)`:
      1. Stores as `entries`: Calls `fs.readdirSync(baseDir)`.
      2. Sets `preferred` to `located?.revision ? `chromium_headless_shell-${located.revision}` : undefined`.
      3. Sets `headlessDir` to `(preferred && entries.includes(preferred) ? preferred : undefined) ?? entries.filte…`.
      4. **If** `headlessDir`:
         1. Stores as `shellRoot`: Calls `path.join(baseDir, headlessDir)`.
         2. Sets `candidates` to `[ path.join(shellRoot, "chrome-linux", "headless_shell"), path.join(shellRoot, "chr…`.
         3. Stores as `found`: Calls `candidates.find((candidate) => fs.existsSync(candidate))`.
         4. **If** `found`:
            1. Returns `[found]`.
   6. Returns `undefined`.
2. **If** `!fullExecutable || !fs.existsSync(fullExecutable)`:
   1. Returns `undefined`.
3. **If** `mode === "full"`:
   1. Returns `[fullExecutable]`.
4. Stores as `shellFiles`: Calls `chromiumVerificationFiles("shell", fullExecutable, cwd)`.
5. Returns `shellFiles ? [fullExecutable, ...shellFiles] : undefined`.

<details>
<summary>Details & Provenance (`chromium.ts:L114-L146`, status: explained)</summary>

- Raw return type: `string[] | undefined`
- Source span: `packages/vibestack/src/chromium.ts:114-146` (offsets `5738..7795`, hash `f7262dfb36f0`)

</details>

### `verificationKey` (function)

- **Inputs:** `mode: BrowserInstall`, `files: readonly string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``chromium-verified:${mode}:${process.platform}:${process.arch}:${os.release()}:${files.jo…`.

<details>
<summary>Details & Provenance (`chromium.ts:L148-L150`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/chromium.ts:148-150` (offsets `7797..7991`, hash `64cae42407a3`)

</details>

### `isChromiumVerified` (exported function)

- **Inputs:** `mode: BrowserInstall`, `cwd: any`
- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. Stores as `fullExecutable`: Awaits `resolveChromiumPath(cwd)`.
2. Returns result of: Calls `verifiedChromiumFiles(mode, chromiumVerificationFiles(mode, fullExecutable, cwd))`.

<details>
<summary>Details & Provenance (`chromium.ts:L152-L155`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/chromium.ts:152-155` (offsets `7993..8247`, hash `1f98240a9a1e`)

</details>

### `verifiedChromiumFiles` (function)

- **Inputs:** `mode: BrowserInstall`, `files: string[] | undefined`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!files`:
   1. Returns `false`.
2. **If** `process.env.VIBESTACK_CHROMIUM_CACHE_HIT === "true" || process.env.VIBESTACK_CH…`:
   1. Returns `true`.
3. Stores as `{ value }`: Calls `lasting(verificationKey(mode, files), files)`.
4. Returns `value === "ok"`.

<details>
<summary>Details & Provenance (`chromium.ts:L157-L164`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/chromium.ts:157-164` (offsets `8249..8596`, hash `3522e6be6a79`)

</details>

### `recordChromiumVerified` (function)

- **Inputs:** `mode: BrowserInstall`, `files: string[] | undefined`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!files`:
   1. Returns `void`.
2. Stores as `{ keep }`: Calls `lasting(verificationKey(mode, files), files)`.
3. Calls `keep("ok")`.

<details>
<summary>Details & Provenance (`chromium.ts:L166-L170`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/chromium.ts:166-170` (offsets `8598..8791`, hash `9c1ba15b55f2`)

</details>

### `probeChromium` (function)

- **Inputs:** `mode: BrowserInstall`, `cwd: string`, `playwright: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Awaits `run(cwd, process.execPath, ["--input-type=module", "-e", ` const { chromium } = await i…`.

<details>
<summary>Details & Provenance (`chromium.ts:L172-L182`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/chromium.ts:172-182` (offsets `8793..9386`, hash `556bd6ec8fb4`)

</details>

### `checkChromiumReady` (exported function)

- **Author intent (jsdoc):** Checks whether the requested Chromium binary is already installed and launchable without re-running `playwright install`.
- **Inputs:** `mode: BrowserInstall`, `cwd: any`
- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. Stores as `playwright`: Calls `resolvePlaywrightDir(cwd)`. *(callee intent: Locate an installed `playwright` package directory, searching `cwd` first and then beside Vibestack.)*
2. **If** `!playwright`:
   1. Returns `false`.
3. Stores as `fullExecutable`: Awaits `resolveChromiumPath(cwd, { resolvePlaywright: () => playwright })`.
4. Stores as `files`: Calls `chromiumVerificationFiles(mode, fullExecutable, cwd)`.
5. **If** `!files`:
   1. Returns `false`.
6. **If** `verifiedChromiumFiles(mode, files)`:
   1. Returns `true`.
7. **Runs protected scope** with failure handling:
   1. Awaits `probeChromium(mode, cwd, playwright)`.
   2. Calls `recordChromiumVerified(mode, files)`.
   3. Returns `true`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`chromium.ts:L185-L199`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/chromium.ts:185-199` (offsets `9517..10102`, hash `d588206a484d`)

</details>

### `installChromium` (exported function)

- **Author intent (jsdoc):** Installs the Chromium of Vibestack's own Playwright, which explore and `doctor` look for, and the system libraries it fails to launch without.
- **Inputs:** `mode: BrowserInstall`, `cwd: any`, `options?: { resolvePlaywright?: (dir: string) => string |…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Stores as `playwright`: Calls `(options?.resolvePlaywright ?? resolvePlaywrightDir)(cwd)`.
2. **If** `!playwright`:
   1. **Throws** `new Error(MISSING_PLAYWRIGHT_MESSAGE)`.
3. Stores as `cli`: Calls `path.join(playwright, "cli.js")`.
4. Stores as `fullExecutable`: Awaits `resolveChromiumPath(cwd, { resolvePlaywright: () => playwright })`.
5. Stores as `existingFiles`: Calls `chromiumVerificationFiles(mode, fullExecutable, cwd)`.
6. **If** `verifiedChromiumFiles(mode, existingFiles)`:
   1. Returns `void`.
7. **If** `!existingFiles`:
   1. Sets `flags` to `mode === "full" ? ["--no-shell"] : mode === "shell" ? ["--only-shell"] : []`.
   2. Awaits `run(cwd, process.execPath, [cli, "install", "chromium", ...flags])`.
8. **Runs protected scope** with failure handling:
   1. Awaits `probeChromium(mode, cwd, playwright)`.
   **On failure** (`any exception`):
      1. **If** `existingFiles`:
         1. Sets `flags` to `mode === "full" ? ["--no-shell"] : mode === "shell" ? ["--only-shell"] : []`.
         2. Awaits `run(cwd, process.execPath, [cli, "install", "chromium", ...flags])`.
      2. Awaits `installDeps(cwd, cli)`.
      3. Awaits `probeChromium(mode, cwd, playwright)`.
9. Calls `recordChromiumVerified(mode, chromiumVerificationFiles(mode, fullExecutable, cwd))`.

<details>
<summary>Details & Provenance (`chromium.ts:L202-L227`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/chromium.ts:202-227` (offsets `10254..11487`, hash `d1b319ebe426`)

</details>

### `prepareChromiumShell` (exported function)

- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. Stores as `hosted`: Calls `hostedVerify()`.
2. **If** `!hosted || hosted.workspace !== process.cwd()`:
   1. Returns `false`.
3. Awaits `installChromium("shell", hosted.workspace)`. *(callee intent: Installs the Chromium of Vibestack's own Playwright, which explore and `doctor` look for, and the system libraries it fails to launch without.)*
4. Calls `fs.mkdirSync(hosted.directory, { recursive: true, mode: 0o700 })`.
5. Returns `true`.

<details>
<summary>Details & Provenance (`chromium.ts:L229-L235`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/chromium.ts:229-235` (offsets `11489..11790`, hash `5691ff570577`)

</details>

### `findPlaywrightBrowsersJson` (function)

- **Inputs:** `cwd: any`, `pwDir: string | undefined`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Sets `coreEntry` to `undefined`.
   2. **If** `pwDir`:
      1. **Runs protected scope** with failure handling:
         1. Mutates state: coreEntry = createRequire(path.join(pwDir, "package.json")).resolve("pl….
         **On failure** (`any exception`): handles via `undefined`.
   3. **If** `!coreEntry`:
      1. **Loops (for-of)** over `const base of [path.join(path.resolve(cwd), "package.json"), im…`:
         1. **Runs protected scope** with failure handling:
            1. Mutates state: coreEntry = createRequire(base).resolve("playwright-core").
            2. **[Opaque expression]** `break;` (`chromium.ts:L249`).
            **On failure** (`any exception`): handles via `undefined`.
   4. **If** `!coreEntry`:
      1. Returns `undefined`.
   5. **Loops (for)** over `let dir = path.dirname(coreEn…; ; dir = path.dirname(dir)`:
      1. Stores as `candidate`: Calls `path.join(dir, "browsers.json")`.
      2. **If** `fs.existsSync(candidate)`:
         1. Returns `candidate`.
      3. Stores as `parent`: Calls `path.dirname(dir)`.
      4. **If** `parent === dir`:
         1. Returns `undefined`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`chromium.ts:L237-L263`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/chromium.ts:237-263` (offsets `11792..12736`, hash `bbb569a38c33`)

</details>

### `chromiumPath` (function)

- **Inputs:** `cwd: any`, `resolvePlaywright: (dir: string) => string | undefined`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string | undefined>`

**Execution sequence:**
1. Stores as `pwDir`: Calls `resolvePlaywright(cwd)`.
2. **If** `!pwDir`:
   1. Returns `undefined`.
3. Stores as `browsersJson`: Calls `findPlaywrightBrowsersJson(cwd, pwDir)`.
4. **If** `browsersJson`:
   1. Sets `rawBrowsersPath` to `process.env.PLAYWRIGHT_BROWSERS_PATH ?? ""`.
   2. Sets `resolvedBrowsersPath` to `rawBrowsersPath && rawBrowsersPath !== "0" ? path.resolve(cwd, rawBrowsersPath) : r…`.
   3. Stores as `keyStamp`: Calls `JSON.stringify([ stamp([browsersJson]), resolvedBrowsersPath, os.homedir(), process.env…`.
   4. Stores as `{ value, keep }`: Calls `lasting(`playwright-chromium ${browsersJson}`, [browsersJson], keyStamp)`.
   5. **If** `value`:
      1. Returns `value`.
   6. Stores as `resolved`: Calls `(await loadPlaywrightChromium(pwDir)).executablePath()`.
   7. **If** `resolved`:
      1. Calls `keep(resolved)`.
   8. Returns `resolved`.
5. Returns result of: Calls `(await loadPlaywrightChromium(pwDir)).executablePath()`.

<details>
<summary>Details & Provenance (`chromium.ts:L265-L293`, status: explained)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `packages/vibestack/src/chromium.ts:265-293` (offsets `12738..13970`, hash `3fc8869e5ffd`)

</details>

### `resolveChromiumPath` (exported function)

- **Inputs:** `cwd: any`, `options?: { resolvePlaywright?: (dir: string) => string |…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string | undefined>`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Awaits `chromiumPath(cwd, options?.resolvePlaywright ?? resolvePlaywrightDir)`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`chromium.ts:L295-L304`, status: explained)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `packages/vibestack/src/chromium.ts:295-304` (offsets `13972..14279`, hash `b22912067377`)

</details>

### `readinessPath` (function)

- **Inputs:** `directory: string`, `executable: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `registry`: Calls `createHash("sha256").update(executable).digest("hex")`.
2. Returns result of: Calls `path.join(directory, `full-ready-${registry}`)`.

<details>
<summary>Details & Provenance (`chromium.ts:L306-L309`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/chromium.ts:306-309` (offsets `14281..14485`, hash `366c035c800a`)

</details>

### `fullReady` (function)

- **Inputs:** `ready: string`, `executable: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `fs.existsSync(executable) && fs.lstatSync(ready, { throwIfNoEntry: false })?.isDirectory(…`.

<details>
<summary>Details & Provenance (`chromium.ts:L311-L313`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/chromium.ts:311-313` (offsets `14487..14663`, hash `d8ecb8d590f8`)

</details>

### `chromiumForExplore` (exported function)

- **Contract (declared/inferred):** Asynchronously returns `Promise<NodeJS.ProcessEnv>`

**Execution sequence:**
1. **If** `process.env.CHROME`:
   1. Returns `{}`.
2. Stores as `hosted`: Calls `hostedVerify()`.
3. **If** `hosted && fs.lstatSync(hosted.directory, { throwIfNoEntry: false })?.isDirector…`:
   1. Stores as `executable`: Awaits `chromiumPath()`.
   2. **If** `!executable`:
      1. Returns `{}`.
   3. **If** `!fullReady(readinessPath(hosted.directory, executable), executable)`:
      1. Awaits `run(hosted.workspace, "flock", ["--no-fork", hosted.lock, process.execPath, import.meta…`.
   4. Returns `{ CHROME: executable }`.
4. Stores as `executable`: Awaits `chromiumPath().catch(() => undefined)`.
5. Returns `executable && fs.existsSync(executable) ? { CHROME: executable } : {}`.

<details>
<summary>Details & Provenance (`chromium.ts:L315-L328`, status: explained)</summary>

- Raw return type: `Promise<NodeJS.ProcessEnv>`
- Source span: `packages/vibestack/src/chromium.ts:315-328` (offsets `14665..15376`, hash `53d067daa9ee`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (import.meta.main) { const hosted = hostedVerify(); if (!hosted || !fs.lstatSync(hosted.director…` (`chromium.ts:L330-L343`).

<details>
<summary>Details & Provenance (`chromium.ts:L330-L343`, status: opaque)</summary>

- Source span: `packages/vibestack/src/chromium.ts:330-343` (offsets `15378..16010`, hash `51b23e1c8d15`)

</details>
