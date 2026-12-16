# device-web.ts

*Source: [packages/vibestack/src/device-web.ts](../../../../packages/vibestack/src/device-web.ts) · TypeScript · rev `99826b7d0998`*

## Types & Contracts

- **`WebDeviceOptions`** *(interface)* — readonly `appDir: string`, readonly `platform?: "ios" | "android"`, readonly `host?: string`, readonly `port?: number`, readonly `target?: string`, readonly `serverUrl?: string`, readonly `reused?: boolean`, readonly `adbBin?: string`, readonly `runtimePlatform?: NodeJS.Platform`, readonly `lanIps?: readonly string[]` · [device-web.ts:20–31](../../../../packages/vibestack/src/device-web.ts#L20-L31)
- **`WebDevicePlan`** *(interface)* — readonly `mode: "web"`, readonly `platform: "ios" | "android" | "web"`, readonly `appDir: string`, readonly `host: string`, readonly `port: number`, readonly `localUrl: string`, readonly `networkUrls: readonly string[]`, readonly `reused: boolean`, readonly `serverCommand?: NativeCommandStep`, readonly `launcherSteps: readonly NativeCommandStep[]`, readonly `warning?: string`, readonly `qr?: string` · [device-web.ts:33–46](../../../../packages/vibestack/src/device-web.ts#L33-L46)
- **`WebDeviceRunOptions`** *(interface)* — readonly `executor?: NativeCommandExecutor`, readonly `probeAppDir?: (baseUrl: string) => Promise<AppDirInfo | undefined>`, readonly `probeAccepts?: (host: string, port: number) => Promise<boolean>`, readonly `startServer?: (step: NativeCommandStep, port: number) => Promise<{ localUrl: string; …` · [device-web.ts:48–53](../../../../packages/vibestack/src/device-web.ts#L48-L53)
- **`WebDeviceResult`** *(interface)* — readonly `mode: "web"`, readonly `platform: "ios" | "android" | "web"`, readonly `appDir: string`, readonly `localUrl: string`, readonly `networkUrls: readonly string[]`, readonly `port: number`, readonly `reused: boolean`, readonly `warning?: string`, readonly `qr?: string`, readonly `steps: readonly NativeStepResult[]`, readonly `child?: ChildProcess` · [device-web.ts:55–67](../../../../packages/vibestack/src/device-web.ts#L55-L67)

## Behavior

### `appInfoAt(baseUrl)`

*Takes `baseUrl` (`string`); asynchronously returns `Promise<AppDirInfo | undefined>`.*

Awaits `appDirAt(baseUrl)` (as `raw`), then returns `raw === undefined ? undefined : parseAppDirResponse(raw)`.

*Source: [device-web.ts:73–76](../../../../packages/vibestack/src/device-web.ts#L73-L76)*

### `(module top-level)`

Calls `(() => { let x = 1; for (let i = 0; i < 255; i++) { GF_EXP[i] = x; GF_LOG[x] = i; x <<=…`.

*Source: [device-web.ts:89–98](../../../../packages/vibestack/src/device-web.ts#L89-L98)*

### `gfMul(a, b)`

*Takes `a` (`number`) and `b` (`number`); returns `number`.*

Returns `a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a]! + GF_LOG[b]!]!`.

*Source: [device-web.ts:100–102](../../../../packages/vibestack/src/device-web.ts#L100-L102)*

### `reedSolomonRemainder(data, ecBytes)`

*Takes `data` (`readonly number[]`) and `ecBytes` (`number`); returns `number[]`.*

- Sets `gen` to `[1]`.
- **For let i = 0; i < ecBytes; i++:**
  - Calls `new Array<number>(gen.length + 1).fill(0)` (as `next`).
  - Sets `root` to `GF_EXP[i]`.
  - **For let j = 0; j < gen.length; j++:**
    - Updates `next[j] ^= gen[j]!`.
    - Updates `next[j + 1] ^= gfMul(gen[j]!, root)`.
  - Updates `gen = next`.
- Calls `new Array<number>(ecBytes).fill(0)` (as `rem`).
- **For each `byte` in `data`:**
  - Sets `factor` to `byte ^ rem.shift()!`.
  - Appends `0` to `rem`.
  - **For let j = 0; j < ecBytes; j++:**
    - Updates `rem[j] ^= gfMul(gen[j + 1]!, factor)`.
- Returns `rem`.

*Source: [device-web.ts:104–122](../../../../packages/vibestack/src/device-web.ts#L104-L122)*

### `encodeQrMatrix(text)`

*Takes `text` (`string`); returns `boolean[][] | undefined`.*

- Sets `bytes` to `[...Buffer.from(text, "utf8")]`.
- Finds the matching item in `QR_VERSIONS` ((v) => bytes.length + 2 <= v.dataBytes) (as `spec`).
- Returns `undefined` if `spec` is missing or false.
- Sets `bits` to `[]`.
- Sets `pushBits` to `(val: number, len: number) => { for (let i = len - 1; i >= 0; i--) bits.push((val >…`.
- Calls `pushBits(0b0100, 4)`.
- Calls `pushBits(bytes.length, 8)`.
- **For each `b` in `bytes`:**
  - Calls `pushBits(b, 8)`.
- Sets `capBits` to `spec.dataBytes * 8`.
- Calls `pushBits(0, Math.min(4, capBits - bits.length))`.
- **For bits.length % 8 !== 0:**
  - Appends `0` to `bits`.
- Sets `dataCodewords` to `[]`.
- **For let i = 0; i < bits.length; i += 8:**
  - Sets `val` to `0`.
  - **For let j = 0; j < 8; j++:**
    - Updates `val = (val << 1) | bits[i + j]!`.
  - Appends `val` to `dataCodewords`.
- Sets `padIdx` to `0`.
- **For dataCodewords.length < spec.dataBytes:**
  - Appends `padIdx++ % 2 === 0 ? 0xec : 0x11` to `dataCodewords`.
- Sets `codewords` to `[...dataCodewords, ...reedSolomonRemainder(dataCodewords, spec.ecBytes)]`.
- Sets `n` to `spec.size`.
- Calls `Array.from({ length: n }, () => new Array<boolean>(n).fill(false))` (as `grid`).
- Calls `Array.from({ length: n }, () => new Array<boolean>(n).fill(false))` (as `reserved`).
- Sets `setFunc` to `(r: number, c: number, dark: boolean) => { if (r < 0 || c < 0 || r >= n || c >= n) …`.
- Sets `placeFinder` to `(r0: number, c0: number) => { for (let dr = -1; dr <= 7; dr++) { for (let dc = -1; …`.
- Calls `placeFinder(0, 0)`.
- Calls `placeFinder(0, n - 7)`.
- Calls `placeFinder(n - 7, 0)`.
- **For let i = 8; i < n - 8; i++:**
  - Calls `setFunc(6, i, i % 2 === 0)`.
  - Calls `setFunc(i, 6, i % 2 === 0)`.
- **If** `spec.align` is present:
  - **For let dr = -2; dr <= 2; dr++:**
    - **For let dc = -2; dc <= 2; dc++:**
      - Calls `setFunc(spec.align + dr, spec.align + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1)`.
- Calls `setFunc(n - 8, 8, true)`.
- Sets `formatBits` to `0x77c4`.
- **For let i = 0; i < 15; i++:**
  - Sets `bit` to `((formatBits >>> i) & 1) === 1`.
  - **If** `i` is below `6`:
    - Calls `setFunc(i, 8, bit)`.
  - **Otherwise:**
    - **If** `i` is below `8`:
      - Calls `setFunc(i + 1, 8, bit)`.
    - **Otherwise:**
      - Calls `setFunc(n - 15 + i, 8, bit)`.
  - **If** `i` is below `8`:
    - Calls `setFunc(8, n - 1 - i, bit)`.
  - **Otherwise:**
    - **If** `i` is below `9`:
      - Calls `setFunc(8, 15 - i, bit)`.
    - **Otherwise:**
      - Calls `setFunc(8, 14 - i, bit)`.
- Sets `bitIdx` to `0`.
- Sets `upward` to `true`.
- **For let col = n - 1; col >= 1; col -= 2:**
  - If `col` is `6`, decrements `col`.
  - **For let step = 0; step < n; step++:**
    - Sets `row` to `n - 1 - step` when `upward`, otherwise `step`.
    - **For let dx = 0; dx < 2; dx++:**
      - Sets `c` to `col - dx`.
      - If `reserved[row]![c]`, skips to the next iteration.
      - Sets `cwIdx` to `bitIdx >>> 3`.
      - Sets `rawBit` to `((codewords[cwIdx]! >>> (7 - (bitIdx & 7))) & 1) === 1` when `cwIdx` is below `codewords.length`, otherwise `…`.
      - Increments `bitIdx`.
      - Updates `grid[row]![c] = (row + c) % 2 === 0 ? !rawBit : rawBit`.
  - Updates `upward = !upward`.
- Returns `grid`.

*Source: [device-web.ts:124–214](../../../../packages/vibestack/src/device-web.ts#L124-L214)*

### `renderTerminalQr(text)`

*Takes `text` (`string`); returns `string`.*

- Calls `encodeQrMatrix(text)` (as `matrix`).
- Returns `text` if `matrix` is missing or false.
- Sets `n` to `matrix.length`.
- Sets `quiet` to `1`.
- Sets `total` to `n + quiet * 2`.
- Sets `at` to `(r: number, c: number): boolean => { const rr = r - quiet; const cc = c - quiet; re…`.
- Sets `rows` to `[]`.
- **For let r = 0; r < total; r += 2:**
  - Sets `line` to `""`.
  - **For let c = 0; c < total; c++:**
    - Calls `at(r, c)` (as `top`).
    - Sets `bottom` to `at(r + 1, c)` when `r + 1` is below `total`, otherwise `false`.
    - Updates `line += top && bottom ? "█" : top ? "▀" : bottom ? "▄" : " "`.
  - Appends `line` to `rows`.
- Returns the result of `rows.join("\n")`.

*Source: [device-web.ts:216–238](../../../../packages/vibestack/src/device-web.ts#L216-L238)*

### `parsePortFromCommand(cmd)`

--- Web/LAN Device Planning & Execution ---

*Takes `cmd` (`string`); returns `number | undefined`.*

Calls `/(?:--port|-p)(?:\s+|=)(\d+)/.exec(cmd)` (as `match`), returns `undefined` if `match` is missing or false, calls `Number(match[1])` (as `port`), and returns `Number.isInteger(port) && port > 0 && port < 65536 ? port : undefined`.

*Source: [device-web.ts:242–247](../../../../packages/vibestack/src/device-web.ts#L242-L247)*

### `resolveRawWebCommand(appDir)`

*Takes `appDir` (`string`); returns `string | undefined`.*

- Sets `config` to `undefined`.
- Tries to updates `config = loadConfig(appDir)`; if that fails, updates `config = undefined`.
- Returns `config.studio.dev` if `config?.studio.dev`.
- Returns `config.explore.command` if `config?.explore?.command`.
- Sets `ownerExplore` to `config ? Object.values(config.spec.ownerConfigs).find((o) => o.explore?.command)?.e…`.
- Returns `ownerExplore` if `ownerExplore`.
- Calls `packageScripts(appDir)` (as `scripts`).
- **For each `key` in `["start", "dev"] as const`:**
  - Sets `script` to `scripts[key]`.
  - Returns ``pnpm run ${key}`` if `script` and `!/\b(?:spec|vibestack)\s+studio\b/.test(script)`.
- Returns `undefined`.

*Source: [device-web.ts:249–271](../../../../packages/vibestack/src/device-web.ts#L249-L271)*

### `patchServerArgs(args, host, port)`

*Takes `args` (`readonly string[]`), `host` (`string`), and `port` (`number`); returns `string[]`.*

- Sets `out` to `[...args]`.
- Sets `setPort` to `false`.
- Sets `setHost` to `false`.
- **For let i = 0; i < out.length; i++:**
  - Sets `arg` to `out[i]`.
  - **If** `arg` is "--port" or `arg` is "-p" and `i + 1` is below `out.length`:
    - Updates `out[i + 1] = String(port)`.
    - Updates `setPort = true`.
    - Increments `i`.
  - **Otherwise:**
    - **If** `arg` starts with `"--port="`:
      - Updates `out[i] = `--port=${String(port)}``.
      - Updates `setPort = true`.
    - **Otherwise:**
      - **If** `arg` is "--host" and `i + 1` is below `out.length`:
        - Updates `out[i + 1] = host`.
        - Updates `setHost = true`.
        - Increments `i`.
      - **Otherwise:**
        - **If** `arg` starts with `"--host="`:
          - Updates `out[i] = `--host=${host}``.
          - Updates `setHost = true`.
- Calls `out.join(" ")` (as `joined`).
- If `setHost` is missing or false and `/(?:mini_llm\.server|vaultbound|server\.ts|uvicorn|vite)/.test(joined)`, appends `"--host"` to `out`.
- If `setPort` is missing or false and `/(?:mini_llm\.server|vaultbound|server\.ts|uvicorn)/.test(joined)`, appends `"--port"` to `out`.
- Returns `out`.

*Source: [device-web.ts:273–303](../../../../packages/vibestack/src/device-web.ts#L273-L303)*

### `resolveAdbBin(explicit?)`

*Takes optional `explicit` (`string`); returns `string`.*

- Returns `explicit` if `explicit`.
- Calls `onPath("adb")` (as `onP`).
- Returns `onP` if `onP`.
- Sets `sdk` to `process.env.ANDROID_HOME ?? process.env.ANDROID_SDK_ROOT`.
- **If** `sdk`:
  - Calls `path.join(sdk, "platform-tools", process.platform === "win32" ? "adb.exe" : "adb")` (as `candidate`).
  - Returns `candidate` if `fs.existsSync(candidate)`.
- Returns `"adb"`.

*Source: [device-web.ts:305–315](../../../../packages/vibestack/src/device-web.ts#L305-L315)*

### `buildLauncherSteps(appDir, platform, port, target, adbBin)`

*Takes `appDir` (`string`), `platform` (`"ios" | "android" | "web"`), `port` (`number`), `target` (`string | undefined`), and `adbBin` (`string | undefined`); returns `NativeCommandStep[]`.*

- Sets `deviceUrl` to ``http://localhost:${String(port)}``.
- **If** `platform` is "android":
  - Calls `resolveAdbBin(adbBin)` (as `adb`).
  - Sets `serialArgs` to `["-s", target]` when `target`, otherwise `[]`.
  - Returns `[ { label: `adb reverse tcp:${String(port)}`, command: adb, args: [...serialArgs, "revers…`.
- **If** `platform` is "ios":
  - Sets `sim` to `target ?? "booted"`.
  - Returns `[ { label: `ios simulator bootstatus (${sim})`, command: "xcrun", args: ["simctl", "boots…`.
- Returns `[]`.

*Source: [device-web.ts:317–372](../../../../packages/vibestack/src/device-web.ts#L317-L372)*

### `planWebDevice(opts)`

*Takes `opts` (`WebDeviceOptions`); returns `WebDevicePlan`.*

- Calls `path.resolve(opts.appDir)` (as `appDir`).
- Sets `platform` to `opts.platform ?? "web"`.
- Sets `runtimePlatform` to `opts.runtimePlatform ?? process.platform`.
- Throws `NativeDeviceError` if `platform` is "ios" and `runtimePlatform` is not "darwin".
- Calls `resolveRawWebCommand(appDir)` (as `rawCommand`).
- Throws `NativeDeviceError` if `rawCommand` is missing or false and `opts.serverUrl` is missing or false and `opts.reused` is missing or false.
- Sets `parsedUrlPort` to `undefined`.
- **If** `opts.serverUrl`:
  - **Tries the following:**
    - Sets `u` to `new URL(opts.serverUrl)`.
    - Updates `parsedUrlPort = u.port ? Number(u.port) : (u.protocol === "https:" ? 443 : …`.
    **On failure:**
      - Throws `NativeDeviceError`.
- Sets `ips` to `opts.lanIps ?? lanAddresses()`.
- Sets `host` to `opts.host ?? (platform === "web" ? (ips.length > 0 ? "0.0.0.0" : "127.0.0.1") : "12…`.
- Sets `port` to `opts.port ?? parsedUrlPort ?? (rawCommand ? parsePortFromCommand(rawCommand) : unde…`.
- Sets `localUrl` to `opts.serverUrl ?? `http://127.0.0.1:${String(port)}``.
- Sets `exposed` to `!isLoopbackHost(host)`.
- Sets `networkUrls` to `ips.map((ip) => `http://${ip}:${String(port)}`)` when `exposed`, otherwise `[]`.
- Sets `serverCommand` to `undefined`.
- **If** `rawCommand` and `opts.reused` is missing or false and `opts.serverUrl` is missing or false:
  - Calls `parseCommandString(rawCommand)` (as `parsed`).
  - Throws `NativeDeviceError` if `parsed` is missing or false.
  - Updates `serverCommand = { label: `start web server (${rawCommand})`, command: parse…`.
- Calls `buildLauncherSteps(appDir, platform, port, opts.target, opts.adbBin)` (as `launcherSteps`).
- Sets `qr` to `renderTerminalQr(networkUrls[0]!)` when `networkUrls` is non-empty, otherwise `undefined`.
- Returns `{ mode: "web", platform, appDir, host, port, localUrl, networkUrls, reused: Boolean(opts.…`.

*Source: [device-web.ts:374–440](../../../../packages/vibestack/src/device-web.ts#L374-L440)*

### `defaultStartServer(step, port, probeAccepts)`

*Takes `step` (`NativeCommandStep`), `port` (`number`), and `probeAccepts` (`(host: string, p: number) => Promise<boolean>`); asynchronously returns `Promise<{ localUrl: string; child: ChildProcess; }>`.*

- Calls `spawn(step.command, [...step.args], { cwd: step.cwd, env: step.env ? { ...process.env, …` (as `child`).
- Sets `announcedUrl` to `undefined`.
- Sets `stderrBuf` to `""`.
- Sets `exited` to `undefined`.
- Sets `onChunk` to `(chunk: Buffer) => { const text = chunk.toString("utf8"); const found = servedAt(te…`.
- Calls `child.stdout?.on("data", onChunk)`.
- Calls `child.stderr?.on("data", (chunk: Buffer) => { stderrBuf += chunk.toString("utf8"); onCh…`.
- Calls `child.once("exit", (code, signal) => { exited = { code, signal }; })`.
- Sets `deadline` to `Date.now() + READY_TIMEOUT_MS`.
- **For Date.now() < deadline:**
  - Returns `{ localUrl: announcedUrl, child }` if `announcedUrl`.
  - Throws `NativeDeviceError` if `exited`.
  - Returns `{ localUrl: `http://127.0.0.1:${String(port)}`, child }` if `await probeAccepts("127.0.0.1", port)`.
  - Reads `new Promise((r) => setTimeout(r, READY_POLL_MS))`.
- Calls `child.kill("SIGTERM")`.
- Throws `NativeDeviceError`.

*Source: [device-web.ts:442–484](../../../../packages/vibestack/src/device-web.ts#L442-L484)*

### `sameRealDir(a, b)`

*Takes `a` (`string`) and `b` (`string`); returns `boolean`.*

- Tries to returns `fs.realpathSync(a) === fs.realpathSync(b)`; if that fails, returns `path.resolve(a) === path.resolve(b)`.

*Source: [device-web.ts:486–492](../../../../packages/vibestack/src/device-web.ts#L486-L492)*

### `runWebDevice(opts)`

*Takes `opts` (`WebDeviceRunOptions`); asynchronously returns `Promise<WebDeviceResult>`.*

- Calls `path.resolve(opts.appDir)` (as `appDir`).
- Sets `probeInfo` to `opts.probeAppDir ?? appInfoAt`.
- Sets `probeOpen` to `opts.probeAccepts ?? accepts`.
- Sets `execute` to `opts.executor ?? execNativeStep`.
- Calls `resolveRawWebCommand(appDir)` (as `rawCommand`).
- Sets `candidatePort` to `opts.port ?? (rawCommand ? parsePortFromCommand(rawCommand) : undefined) ?? DEFAULT…`.
- Calls `Boolean(opts.reused || opts.serverUrl)` (as `reused`).
- **If** `reused` is missing or false:
  - Awaits `probeInfo(`http://127.0.0.1:${String(candidatePort)}/`)` (as `info`).
  - If `info` and `sameRealDir(info.root, appDir)`, updates `reused = true`.
- Calls `planWebDevice({ ...opts, appDir, reused })` (as `plan`).
- Sets `localUrl` to `plan.localUrl`.
- Sets `child` to `undefined`.
- **If** `plan.reused` is missing or false and `plan.serverCommand`:
  - Sets `started` to `await opts.startServer(plan.serverCommand, plan.port)` when `opts.startServer`, otherwise `await de…`.
  - Updates `localUrl = started.localUrl`.
  - Updates `child = started.child`.
- Sets `steps` to `[]`.
- **For each `step` in `plan.launcherSteps`:**
  - Awaits `execute(step)` (as `outcome`).
  - Sets `stepResult` to `{ step, ...outcome }`.
  - Appends `stepResult` to `steps`.
  - **If** `outcome.ok` is missing or false:
    - Calls `child?.kill("SIGTERM")`.
    - Throws `NativeDeviceError`.
- Returns `{ mode: "web", platform: plan.platform, appDir: plan.appDir, localUrl, networkUrls: plan.…`.

*Source: [device-web.ts:494–547](../../../../packages/vibestack/src/device-web.ts#L494-L547)*
