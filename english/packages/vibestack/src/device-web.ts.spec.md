# device-web.ts

*Source: [packages/vibestack/src/device-web.ts](../../../../packages/vibestack/src/device-web.ts) · TypeScript · rev `99826b7d0998`*

## Types & Contracts

- **`WebDeviceOptions`** *(interface)* — readonly `appDir: string`, readonly `platform?: "ios" | "android"`, readonly `host?: string`, readonly `port?: number`, readonly `target?: string`, readonly `serverUrl?: string`, readonly `reused?: boolean`, readonly `adbBin?: string`, readonly `runtimePlatform?: NodeJS.Platform`, readonly `lanIps?: readonly string[]` · [device-web.ts:20–31](../../../../packages/vibestack/src/device-web.ts#L20-L31)
- **`WebDevicePlan`** *(interface)* — readonly `mode: "web"`, readonly `platform: "ios" | "android" | "web"`, readonly `appDir: string`, readonly `host: string`, readonly `port: number`, readonly `localUrl: string`, readonly `networkUrls: readonly string[]`, readonly `reused: boolean`, readonly `serverCommand?: NativeCommandStep`, readonly `launcherSteps: readonly NativeCommandStep[]`, readonly `warning?: string`, readonly `qr?: string` · [device-web.ts:33–46](../../../../packages/vibestack/src/device-web.ts#L33-L46)
- **`WebDeviceRunOptions`** *(interface)* — readonly `executor?: NativeCommandExecutor`, readonly `probeAppDir?: (baseUrl: string) => Promise<AppDirInfo | undefined>`, readonly `probeAccepts?: (host: string, port: number) => Promise<boolean>`, readonly `startServer?: (step: NativeCommandStep, port: number) => Promise<{ localUrl: string; …` · [device-web.ts:48–53](../../../../packages/vibestack/src/device-web.ts#L48-L53)
- **`WebDeviceResult`** *(interface)* — readonly `mode: "web"`, readonly `platform: "ios" | "android" | "web"`, readonly `appDir: string`, readonly `localUrl: string`, readonly `networkUrls: readonly string[]`, readonly `port: number`, readonly `reused: boolean`, readonly `warning?: string`, readonly `qr?: string`, readonly `steps: readonly NativeStepResult[]`, readonly `child?: ChildProcess` · [device-web.ts:55–67](../../../../packages/vibestack/src/device-web.ts#L55-L67)

## Behavior

### `appInfoAt(baseUrl)`

*Takes `baseUrl: string`; asynchronously returns `Promise<AppDirInfo | undefined>`.*

Awaits `appDirAt(baseUrl)` (as `raw`), then returns `raw === undefined ? undefined : parseAppDirResponse(raw)`.

*Source: [device-web.ts:73–76](../../../../packages/vibestack/src/device-web.ts#L73-L76)*

### `(module top-level)`

Calls `(() => { let x = 1; for (let i = 0; i < 255; i++) { GF_EXP[i] = x; GF_LOG[x] = i; x <<=…`.

*Source: [device-web.ts:89–98](../../../../packages/vibestack/src/device-web.ts#L89-L98)*

### `gfMul(a, b)`

*Takes `a: number`, `b: number`; returns `number`.*

Returns `a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a]! + GF_LOG[b]!]!`.

*Source: [device-web.ts:100–102](../../../../packages/vibestack/src/device-web.ts#L100-L102)*

### `reedSolomonRemainder(data, ecBytes)`

*Takes `data: readonly number[]`, `ecBytes: number`; returns `number[]`.*

- Computes `gen` as `[1]`.
- **For let i = 0; i < ecBytes; i++:**
  - Calls `new Array<number>(gen.length + 1).fill(0)` (as `next`).
  - Computes `root` as `GF_EXP[i]`.
  - **For let j = 0; j < gen.length; j++:**
    - Updates `next[j] ^= gen[j]!`.
    - Updates `next[j + 1] ^= gfMul(gen[j]!, root)`.
  - Updates `gen = next`.
- Calls `new Array<number>(ecBytes).fill(0)` (as `rem`).
- **For const byte of data:**
  - Computes `factor` as `byte ^ rem.shift()!`.
  - Calls `rem.push(0)`.
  - **For let j = 0; j < ecBytes; j++:**
    - Updates `rem[j] ^= gfMul(gen[j + 1]!, factor)`.
- Returns `rem`.

*Source: [device-web.ts:104–122](../../../../packages/vibestack/src/device-web.ts#L104-L122)*

### `encodeQrMatrix(text)`

*Takes `text: string`; returns `boolean[][] | undefined`.*

- Computes `bytes` as `[...Buffer.from(text, "utf8")]`.
- Calls `QR_VERSIONS.find((v) => bytes.length + 2 <= v.dataBytes)` (as `spec`).
- Returns `undefined` if `spec` is missing or false.
- Computes `bits` as `[]`.
- Computes `pushBits` as `(val: number, len: number) => { for (let i = len - 1; i >= 0; i--) bits.push((val >…`.
- Calls `pushBits(0b0100, 4)`.
- Calls `pushBits(bytes.length, 8)`.
- **For const b of bytes:**
  - Calls `pushBits(b, 8)`.
- Computes `capBits` as `spec.dataBytes * 8`.
- Calls `pushBits(0, Math.min(4, capBits - bits.length))`.
- **For bits.length % 8 !== 0:**
  - Calls `bits.push(0)`.
- Computes `dataCodewords` as `[]`.
- **For let i = 0; i < bits.length; i += 8:**
  - Computes `val` as `0`.
  - **For let j = 0; j < 8; j++:**
    - Updates `val = (val << 1) | bits[i + j]!`.
  - Calls `dataCodewords.push(val)`.
- Computes `padIdx` as `0`.
- **For dataCodewords.length < spec.dataBytes:**
  - Calls `dataCodewords.push(padIdx++ % 2 === 0 ? 0xec : 0x11)`.
- Computes `codewords` as `[...dataCodewords, ...reedSolomonRemainder(dataCodewords, spec.ecBytes)]`.
- Computes `n` as `spec.size`.
- Calls `Array.from({ length: n }, () => new Array<boolean>(n).fill(false))` (as `grid`).
- Calls `Array.from({ length: n }, () => new Array<boolean>(n).fill(false))` (as `reserved`).
- Computes `setFunc` as `(r: number, c: number, dark: boolean) => { if (r < 0 || c < 0 || r >= n || c >= n) …`.
- Computes `placeFinder` as `(r0: number, c0: number) => { for (let dr = -1; dr <= 7; dr++) { for (let dc = -1; …`.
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
- Computes `formatBits` as `0x77c4`.
- **For let i = 0; i < 15; i++:**
  - Computes `bit` as `((formatBits >>> i) & 1) === 1`.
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
- Computes `bitIdx` as `0`.
- Computes `upward` as `true`.
- **For let col = n - 1; col >= 1; col -= 2:**
  - If `col` is `6`, decrements `col`.
  - **For let step = 0; step < n; step++:**
    - Computes `row` as `upward ? n - 1 - step : step`.
    - **For let dx = 0; dx < 2; dx++:**
      - Computes `c` as `col - dx`.
      - If `reserved[row]![c]`, reads `continue;`.
      - Computes `cwIdx` as `bitIdx >>> 3`.
      - Computes `rawBit` as `cwIdx < codewords.length ? ((codewords[cwIdx]! >>> (7 - (bitIdx & 7))) & 1) === 1 :…`.
      - Increments `bitIdx`.
      - Updates `grid[row]![c] = (row + c) % 2 === 0 ? !rawBit : rawBit`.
  - Updates `upward = !upward`.
- Returns `grid`.

*Source: [device-web.ts:124–214](../../../../packages/vibestack/src/device-web.ts#L124-L214)*

### `renderTerminalQr(text)`

*Takes `text: string`; returns `string`.*

- Calls `encodeQrMatrix(text)` (as `matrix`).
- Returns `text` if `matrix` is missing or false.
- Computes `n` as `matrix.length`.
- Computes `quiet` as `1`.
- Computes `total` as `n + quiet * 2`.
- Computes `at` as `(r: number, c: number): boolean => { const rr = r - quiet; const cc = c - quiet; re…`.
- Computes `rows` as `[]`.
- **For let r = 0; r < total; r += 2:**
  - Computes `line` as `""`.
  - **For let c = 0; c < total; c++:**
    - Calls `at(r, c)` (as `top`).
    - Computes `bottom` as `r + 1 < total ? at(r + 1, c) : false`.
    - Updates `line += top && bottom ? "█" : top ? "▀" : bottom ? "▄" : " "`.
  - Calls `rows.push(line)`.
- Returns the result of `rows.join("\n")`.

*Source: [device-web.ts:216–238](../../../../packages/vibestack/src/device-web.ts#L216-L238)*

### `parsePortFromCommand(cmd)`

--- Web/LAN Device Planning & Execution ---

*Takes `cmd: string`; returns `number | undefined`.*

Calls `/(?:--port|-p)(?:\s+|=)(\d+)/.exec(cmd)` (as `match`), returns `undefined` if `match` is missing or false, calls `Number(match[1])` (as `port`), and returns `Number.isInteger(port) && port > 0 && port < 65536 ? port : undefined`.

*Source: [device-web.ts:242–247](../../../../packages/vibestack/src/device-web.ts#L242-L247)*

### `resolveRawWebCommand(appDir)`

*Takes `appDir: string`; returns `string | undefined`.*

- Computes `config` as `undefined`.
- Tries to updates `config = loadConfig(appDir)`; if that fails, updates `config = undefined`.
- Returns `config.studio.dev` if `config?.studio.dev`.
- Returns `config.explore.command` if `config?.explore?.command`.
- Computes `ownerExplore` as `config ? Object.values(config.spec.ownerConfigs).find((o) => o.explore?.command)?.e…`.
- Returns `ownerExplore` if `ownerExplore`.
- Calls `packageScripts(appDir)` (as `scripts`).
- **For const key of ["start", "dev"] as const:**
  - Computes `script` as `scripts[key]`.
  - Returns ``pnpm run ${key}`` if `script` and `!/\b(?:spec|vibestack)\s+studio\b/.test(script)`.
- Returns `undefined`.

*Source: [device-web.ts:249–271](../../../../packages/vibestack/src/device-web.ts#L249-L271)*

### `patchServerArgs(args, host, port)`

*Takes `args: readonly string[]`, `host: string`, `port: number`; returns `string[]`.*

- Computes `out` as `[...args]`.
- Computes `setPort` as `false`.
- Computes `setHost` as `false`.
- **For let i = 0; i < out.length; i++:**
  - Computes `arg` as `out[i]`.
  - **If** `arg` is "--port" or `arg` is "-p" and `i + 1` is below `out.length`:
    - Updates `out[i + 1] = String(port)`.
    - Updates `setPort = true`.
    - Increments `i`.
  - **Otherwise:**
    - **If** `arg.startsWith("--port=")`:
      - Updates `out[i] = `--port=${String(port)}``.
      - Updates `setPort = true`.
    - **Otherwise:**
      - **If** `arg` is "--host" and `i + 1` is below `out.length`:
        - Updates `out[i + 1] = host`.
        - Updates `setHost = true`.
        - Increments `i`.
      - **Otherwise:**
        - **If** `arg.startsWith("--host=")`:
          - Updates `out[i] = `--host=${host}``.
          - Updates `setHost = true`.
- Calls `out.join(" ")` (as `joined`).
- If `setHost` is missing or false and `/(?:mini_llm\.server|vaultbound|server\.ts|uvicorn|vite)/.test(joined)`, calls `out.push("--host", host)`.
- If `setPort` is missing or false and `/(?:mini_llm\.server|vaultbound|server\.ts|uvicorn)/.test(joined)`, calls `out.push("--port", String(port))`.
- Returns `out`.

*Source: [device-web.ts:273–303](../../../../packages/vibestack/src/device-web.ts#L273-L303)*

### `resolveAdbBin(explicit?)`

*Takes `explicit: string`; returns `string`.*

- Returns `explicit` if `explicit`.
- Calls `onPath("adb")` (as `onP`).
- Returns `onP` if `onP`.
- Computes `sdk` as `process.env.ANDROID_HOME ?? process.env.ANDROID_SDK_ROOT`.
- **If** `sdk`:
  - Calls `path.join(sdk, "platform-tools", process.platform === "win32" ? "adb.exe" : "adb")` (as `candidate`).
  - Returns `candidate` if `fs.existsSync(candidate)`.
- Returns `"adb"`.

*Source: [device-web.ts:305–315](../../../../packages/vibestack/src/device-web.ts#L305-L315)*

### `buildLauncherSteps(appDir, platform, port, target, adbBin)`

*Takes `appDir: string`, `platform: "ios" | "android" | "web"`, `port: number`, `target: string | undefined`, `adbBin: string | undefined`; returns `NativeCommandStep[]`.*

- Computes `deviceUrl` as ``http://localhost:${String(port)}``.
- **If** `platform` is "android":
  - Calls `resolveAdbBin(adbBin)` (as `adb`).
  - Computes `serialArgs` as `target ? ["-s", target] : []`.
  - Returns `[ { label: `adb reverse tcp:${String(port)}`, command: adb, args: [...serialArgs, "revers…`.
- **If** `platform` is "ios":
  - Computes `sim` as `target ?? "booted"`.
  - Returns `[ { label: `ios simulator bootstatus (${sim})`, command: "xcrun", args: ["simctl", "boots…`.
- Returns `[]`.

*Source: [device-web.ts:317–372](../../../../packages/vibestack/src/device-web.ts#L317-L372)*

### `planWebDevice(opts)`

*Takes `opts: WebDeviceOptions`; returns `WebDevicePlan`.*

- Calls `path.resolve(opts.appDir)` (as `appDir`).
- Computes `platform` as `opts.platform ?? "web"`.
- Computes `runtimePlatform` as `opts.runtimePlatform ?? process.platform`.
- Throws `NativeDeviceError` if `platform` is "ios" and `runtimePlatform` is not "darwin".
- Calls `resolveRawWebCommand(appDir)` (as `rawCommand`).
- Throws `NativeDeviceError` if `rawCommand` is missing or false and `opts.serverUrl` is missing or false and `opts.reused` is missing or false.
- Computes `parsedUrlPort` as `undefined`.
- **If** `opts.serverUrl`:
  - **Tries the following:**
    - Computes `u` as `new URL(opts.serverUrl)`.
    - Updates `parsedUrlPort = u.port ? Number(u.port) : (u.protocol === "https:" ? 443 : …`.
    **On failure:**
      - Throws `NativeDeviceError`.
- Computes `ips` as `opts.lanIps ?? lanAddresses()`.
- Computes `host` as `opts.host ?? (platform === "web" ? (ips.length > 0 ? "0.0.0.0" : "127.0.0.1") : "12…`.
- Computes `port` as `opts.port ?? parsedUrlPort ?? (rawCommand ? parsePortFromCommand(rawCommand) : unde…`.
- Computes `localUrl` as `opts.serverUrl ?? `http://127.0.0.1:${String(port)}``.
- Computes `exposed` as `!isLoopbackHost(host)`.
- Computes `networkUrls` as `exposed ? ips.map((ip) => `http://${ip}:${String(port)}`) : []`.
- Computes `serverCommand` as `undefined`.
- **If** `rawCommand` and `opts.reused` is missing or false and `opts.serverUrl` is missing or false:
  - Calls `parseCommandString(rawCommand)` (as `parsed`).
  - Throws `NativeDeviceError` if `parsed` is missing or false.
  - Updates `serverCommand = { label: `start web server (${rawCommand})`, command: parse…`.
- Calls `buildLauncherSteps(appDir, platform, port, opts.target, opts.adbBin)` (as `launcherSteps`).
- Computes `qr` as `networkUrls.length > 0 ? renderTerminalQr(networkUrls[0]!) : undefined`.
- Returns `{ mode: "web", platform, appDir, host, port, localUrl, networkUrls, reused: Boolean(opts.…`.

*Source: [device-web.ts:374–440](../../../../packages/vibestack/src/device-web.ts#L374-L440)*

### `defaultStartServer(step, port, probeAccepts)`

*Takes `step: NativeCommandStep`, `port: number`, `probeAccepts: (host: string, p: number) => Promise<boolean>`; asynchronously returns `Promise<{ localUrl: string; child: ChildProcess; }>`.*

- Calls `spawn(step.command, [...step.args], { cwd: step.cwd, env: step.env ? { ...process.env, …` (as `child`).
- Computes `announcedUrl` as `undefined`.
- Computes `stderrBuf` as `""`.
- Computes `exited` as `undefined`.
- Computes `onChunk` as `(chunk: Buffer) => { const text = chunk.toString("utf8"); const found = servedAt(te…`.
- Calls `child.stdout?.on("data", onChunk)`.
- Calls `child.stderr?.on("data", (chunk: Buffer) => { stderrBuf += chunk.toString("utf8"); onCh…`.
- Calls `child.once("exit", (code, signal) => { exited = { code, signal }; })`.
- Computes `deadline` as `Date.now() + READY_TIMEOUT_MS`.
- **For Date.now() < deadline:**
  - Returns `{ localUrl: announcedUrl, child }` if `announcedUrl`.
  - Throws `NativeDeviceError` if `exited`.
  - Returns `{ localUrl: `http://127.0.0.1:${String(port)}`, child }` if `await probeAccepts("127.0.0.1", port)`.
  - Reads `new Promise((r) => setTimeout(r, READY_POLL_MS))`.
- Calls `child.kill("SIGTERM")`.
- Throws `NativeDeviceError`.

*Source: [device-web.ts:442–484](../../../../packages/vibestack/src/device-web.ts#L442-L484)*

### `sameRealDir(a, b)`

*Takes `a: string`, `b: string`; returns `boolean`.*

- Tries to returns `fs.realpathSync(a) === fs.realpathSync(b)`; if that fails, returns `path.resolve(a) === path.resolve(b)`.

*Source: [device-web.ts:486–492](../../../../packages/vibestack/src/device-web.ts#L486-L492)*

### `runWebDevice(opts)`

*Takes `opts: WebDeviceRunOptions`; asynchronously returns `Promise<WebDeviceResult>`.*

- Calls `path.resolve(opts.appDir)` (as `appDir`).
- Computes `probeInfo` as `opts.probeAppDir ?? appInfoAt`.
- Computes `probeOpen` as `opts.probeAccepts ?? accepts`.
- Computes `execute` as `opts.executor ?? execNativeStep`.
- Calls `resolveRawWebCommand(appDir)` (as `rawCommand`).
- Computes `candidatePort` as `opts.port ?? (rawCommand ? parsePortFromCommand(rawCommand) : undefined) ?? DEFAULT…`.
- Calls `Boolean(opts.reused || opts.serverUrl)` (as `reused`).
- **If** `reused` is missing or false:
  - Awaits `probeInfo(`http://127.0.0.1:${String(candidatePort)}/`)` (as `info`).
  - If `info` and `sameRealDir(info.root, appDir)`, updates `reused = true`.
- Calls `planWebDevice({ ...opts, appDir, reused })` (as `plan`).
- Computes `localUrl` as `plan.localUrl`.
- Computes `child` as `undefined`.
- **If** `plan.reused` is missing or false and `plan.serverCommand`:
  - Computes `started` as `opts.startServer ? await opts.startServer(plan.serverCommand, plan.port) : await de…`.
  - Updates `localUrl = started.localUrl`.
  - Updates `child = started.child`.
- Computes `steps` as `[]`.
- **For const step of plan.launcherSteps:**
  - Awaits `execute(step)` (as `outcome`).
  - Computes `stepResult` as `{ step, ...outcome }`.
  - Calls `steps.push(stepResult)`.
  - **If** `outcome.ok` is missing or false:
    - Calls `child?.kill("SIGTERM")`.
    - Throws `NativeDeviceError`.
- Returns `{ mode: "web", platform: plan.platform, appDir: plan.appDir, localUrl, networkUrls: plan.…`.

*Source: [device-web.ts:494–547](../../../../packages/vibestack/src/device-web.ts#L494-L547)*
