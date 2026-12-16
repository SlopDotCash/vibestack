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

Awaits `appDirAt(baseUrl)`, then returns whether the raw is `undefined ? undefined : parseAppDirResponse(raw)`.

*Source: [device-web.ts:73–76](../../../../packages/vibestack/src/device-web.ts#L73-L76)*

### `(module top-level)`

Calls `(() => { let x = 1; for (let i = 0; i < 255; i++) { GF_EXP[i] = x; GF_LOG[x] = i; x <<=…`.

*Source: [device-web.ts:89–98](../../../../packages/vibestack/src/device-web.ts#L89-L98)*

### `gfMul(a, b)`

*Takes `a` (`number`) and `b` (`number`); returns `number`.*

Returns whether the a is 0 or `b === 0 ? 0 : GF_EXP[GF_LOG[a]! + GF_LOG[b]!]!`.

*Source: [device-web.ts:100–102](../../../../packages/vibestack/src/device-web.ts#L100-L102)*

### `reedSolomonRemainder(data, ecBytes)`

*Takes `data` (`readonly number[]`) and `ecBytes` (`number`); returns `number[]`.*

- Sets the gen to `[1]`.
- For let i = 0; i < ecBytes; i++:
  - Calls `new Array<number>(gen.length + 1).fill(0)`.
  - Sets the root to the entry for the i in GF_EXP.
  - For let j = 0; j < gen.length; j++:
    - Updates `next[j] ^= gen[j]!`.
    - Updates `next[j + 1] ^= gfMul(gen[j]!, root)`.
  - Updates the gen to the next.
- Calls `new Array<number>(ecBytes).fill(0)`.
- Walks through each byte in the data:
  - Sets the factor to `byte ^ rem.shift()!`.
  - Appends 0 to the rem.
  - For let j = 0; j < ecBytes; j++:
    - Updates `rem[j] ^= gfMul(gen[j + 1]!, factor)`.
- Returns the rem.

*Source: [device-web.ts:104–122](../../../../packages/vibestack/src/device-web.ts#L104-L122)*

### `encodeQrMatrix(text)`

*Takes `text` (`string`); returns `boolean[][] | undefined`.*

- Sets the bytes to `[...Buffer.from(text, "utf8")]`.
- Finds the entry in the qr versions (`QR_VERSIONS`) where `bytes.length + 2` is at most its data bytes.
- Returns nothing (`undefined`) if the spec is missing.
- Sets the bits to an empty list.
- Sets the push bits to `(val: number, len: number) => { for (let i = len - 1; i >= 0; i--) bits.push((val >…`.
- Calls `pushBits(0b0100, 4)`.
- Calls `pushBits(bytes.length, 8)`.
- Walks through each b in the bytes:
  - Calls `pushBits(b, 8)`.
- Sets the cap bits to `spec.dataBytes * 8`.
- Calls `pushBits(0, Math.min(4, capBits - bits.length))`.
- While `bits.length % 8` is not 0:
  - Appends 0 to the bits.
- Sets the data codewords to an empty list.
- For let i = 0; i < bits.length; i += 8:
  - Sets the value to 0.
  - For let j = 0; j < 8; j++:
    - Updates the value to whether `(val << 1) | bits[i + j]!`.
  - Appends the value to the data codewords.
- Sets the pad index to 0.
- While the data codewords' length is below the spec's data bytes:
  - Appends whether `padIdx++ % 2` is `0 ? 0xec : 0x11` to the data codewords.
- Sets the codewords to `[...dataCodewords, ...reedSolomonRemainder(dataCodewords, spec.ecBytes)]`.
- Sets the n to the spec's size.
- Calls `Array.from({ length: n }, () => new Array<boolean>(n).fill(false))`.
- Calls `Array.from({ length: n }, () => new Array<boolean>(n).fill(false))`.
- Sets the set func to `(r: number, c: number, dark: boolean) => { if (r < 0 || c < 0 || r >= n || c >= n) …`.
- Sets the place finder to `(r0: number, c0: number) => { for (let dr = -1; dr <= 7; dr++) { for (let dc = -1; …`.
- Calls `placeFinder(0, 0)`.
- Calls `placeFinder(0, n - 7)`.
- Calls `placeFinder(n - 7, 0)`.
- For let i = 8; i < n - 8; i++:
  - Calls `setFunc(6, i, i % 2 === 0)`.
  - Calls `setFunc(i, 6, i % 2 === 0)`.
- When the spec's align is present:
  - For let dr = -2; dr <= 2; dr++:
    - For let dc = -2; dc <= 2; dc++:
      - Calls `setFunc(spec.align + dr, spec.align + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1)`.
- Calls `setFunc(n - 8, 8, true)`.
- Sets the format bits to `0x77c4`.
- For let i = 0; i < 15; i++:
  - Sets the bit to whether `((formatBits >>> i) & 1) === 1`.
  - When the i is below 6:
    - Calls `setFunc(i, 8, bit)`.
  - Otherwise:
    - When the i is below 8:
      - Calls `setFunc(i + 1, 8, bit)`.
    - Otherwise:
      - Calls `setFunc(n - 15 + i, 8, bit)`.
  - When the i is below 8:
    - Calls `setFunc(8, n - 1 - i, bit)`.
  - Otherwise:
    - When the i is below 9:
      - Calls `setFunc(8, 15 - i, bit)`.
    - Otherwise:
      - Calls `setFunc(8, 14 - i, bit)`.
- Sets the bit index to 0.
- Sets the upward to true.
- For let col = n - 1; col >= 1; col -= 2:
  - If the col is 6, decrements the col.
  - For let step = 0; step < n; step++:
    - Sets the row to `n - 1 - step` when the upward exists, otherwise the step.
    - For let dx = 0; dx < 2; dx++:
      - Sets the c to the col minus the dx.
      - When `!(reserved[row]![c])`:
        - Sets the cw index to whether `bitIdx >>> 3`.
        - Sets the raw bit to whether `((codewords[cwIdx]! >>> (7 - (bitIdx & 7))) & 1) === 1` when the cw index is below the codewords' length, otherwise `…`.
        - Increments the bit index.
        - Updates `grid[row]![c] = (row + c) % 2 === 0 ? !rawBit : rawBit`.
  - Updates the upward to `!upward`.
- Returns the grid.

*Source: [device-web.ts:124–214](../../../../packages/vibestack/src/device-web.ts#L124-L214)*

### `renderTerminalQr(text)`

*Takes `text` (`string`); returns `string`.*

- Calls `encodeQrMatrix(text)`.
- Returns the text if the matrix is missing.
- Sets the n to the matrix's length.
- Sets the quiet to 1.
- Sets the total to `n + quiet * 2`.
- Sets the at to `(r: number, c: number): boolean => { const rr = r - quiet; const cc = c - quiet; re…`.
- Sets the rows to an empty list.
- For let r = 0; r < total; r += 2:
  - Sets the line to "".
  - For let c = 0; c < total; c++:
    - Calls `at(r, c)`.
    - Sets the bottom to `at(r + 1, c)` when `r + 1` is below the total, otherwise false.
    - Updates `line += top && bottom ? "█" : top ? "▀" : bottom ? "▄" : " "`.
  - Appends the line to the rows.
- Delegates to `rows.join("\n")`.

*Source: [device-web.ts:216–238](../../../../packages/vibestack/src/device-web.ts#L216-L238)*

### `parsePortFromCommand(cmd)`

--- Web/LAN Device Planning & Execution ---

*Takes `cmd` (`string`); returns `number | undefined`.*

Calls `/(?:--port|-p)(?:\s+|=)(\d+)/.exec(cmd)`, returns nothing (`undefined`) if the match is missing, parses `match[1]` as a number, and returns whether `Number.isInteger(port)` and the port exceeds 0 and the port is below `65536 ? port : undefined`.

*Source: [device-web.ts:242–247](../../../../packages/vibestack/src/device-web.ts#L242-L247)*

### `resolveRawWebCommand(appDir)`

*Takes `appDir` (`string`); returns `string | undefined`.*

- Sets the config to nothing (`undefined`).
- Tries to updates the config to `loadConfig(appDir)`; if that fails, updates the config to nothing (`undefined`).
- Returns the config's studio dev if `config?.studio.dev`.
- Returns the config's explore command if `config?.explore?.command`.
- Sets the owner explore to `config ? Object.values(config.spec.ownerConfigs).find((o) => o.explore?.command)?.e…`.
- Returns the owner explore if the owner explore exists.
- Calls `packageScripts(appDir)`.
- Walks through each key in `["start", "dev"] as const`:
  - Sets the script to the entry for the key in scripts.
  - Returns ``pnpm run ${key}`` if the script exists and `!/\b(?:spec|vibestack)\s+studio\b/.test(script)`.
- Returns nothing (`undefined`).

*Source: [device-web.ts:249–271](../../../../packages/vibestack/src/device-web.ts#L249-L271)*

### `patchServerArgs(args, host, port)`

*Takes `args` (`readonly string[]`), `host` (`string`), and `port` (`number`); returns `string[]`.*

- Sets the out to `[...args]`.
- Sets the set port to false.
- Sets the set host to false.
- For let i = 0; i < out.length; i++:
  - Sets the argument to the entry for the i in out.
  - When the argument is "--port" or the argument is "-p" and `i + 1` is below the out's length:
    - Updates `out[i + 1] = String(port)`.
    - Updates the set port to true.
    - Increments the i.
  - Otherwise:
    - When the argument starts with "--port=":
      - Updates `out[i] = `--port=${String(port)}``.
      - Updates the set port to true.
    - Otherwise:
      - When the argument is "--host" and `i + 1` is below the out's length:
        - Updates `out[i + 1] = host`.
        - Updates the set host to true.
        - Increments the i.
      - Otherwise:
        - When the argument starts with "--host=":
          - Updates `out[i] = `--host=${host}``.
          - Updates the set host to true.
- Calls `out.join(" ")`.
- If the set host is missing and `/(?:mini_llm\.server|vaultbound|server\.ts|uvicorn|vite)/.test(joined)`, appends "--host" to the out.
- If the set port is missing and `/(?:mini_llm\.server|vaultbound|server\.ts|uvicorn)/.test(joined)`, appends "--port" to the out.
- Returns the out.

*Source: [device-web.ts:273–303](../../../../packages/vibestack/src/device-web.ts#L273-L303)*

### `resolveAdbBin(explicit?)`

*Takes optional `explicit` (`string`); returns `string`.*

- Returns the explicit if the explicit exists.
- Calls `onPath("adb")`.
- Returns the on p if the on p exists.
- Sets the sdk to `process.env.ANDROID_HOME ?? process.env.ANDROID_SDK_ROOT`.
- When the sdk exists:
  - Calls `path.join(sdk, "platform-tools", process.platform === "win32" ? "adb.exe" : "adb")`.
  - Returns the candidate if `fs.existsSync(candidate)`.
- Returns "adb".

*Source: [device-web.ts:305–315](../../../../packages/vibestack/src/device-web.ts#L305-L315)*

### `buildLauncherSteps(appDir, platform, port, target, adbBin)`

*Takes `appDir` (`string`), `platform` (`"ios" | "android" | "web"`), `port` (`number`), `target` (`string | undefined`), and `adbBin` (`string | undefined`); returns `NativeCommandStep[]`.*

- Sets the device URL to ``http://localhost:${String(port)}``.
- When the platform is "android":
  - Calls `resolveAdbBin(adbBin)`.
  - Sets the serial arguments to `["-s", target]` when the target exists, otherwise an empty list.
  - Returns `[ { label: `adb reverse tcp:${String(port)}`, command: adb, args: [...serialArgs, "revers…`.
- When the platform is "ios":
  - Sets the sim to target ?? "booted.
  - Returns `[ { label: `ios simulator bootstatus (${sim})`, command: "xcrun", args: ["simctl", "boots…`.
- Returns an empty list.

*Source: [device-web.ts:317–372](../../../../packages/vibestack/src/device-web.ts#L317-L372)*

### `planWebDevice(opts)`

*Takes `opts` (`WebDeviceOptions`); returns `WebDevicePlan`.*

- Calls `path.resolve(opts.appDir)`.
- Sets the platform to opts.platform ?? "web.
- Sets the runtime platform to `opts.runtimePlatform ?? process.platform`.
- Throws `NativeDeviceError` if the platform is "ios" and the runtime platform is not "darwin".
- Calls `resolveRawWebCommand(appDir)`.
- Throws `NativeDeviceError` if the raw command is missing and the opts' server URL is missing and the opts' reused is missing.
- Sets the parsed URL port to nothing (`undefined`).
- When `opts.serverUrl`:
  - Tries the following:
    - Sets the u to `new URL(opts.serverUrl)`.
    - Updates the parsed URL port to whether `u.port ? Number(u.port) : (u.protocol` is `"https:" ? 443 : …`.
    On failure:
      - Throws `NativeDeviceError`.
- Sets the ips to `opts.lanIps ?? lanAddresses()`.
- Sets the host to whether `opts.host ?? (platform === "web" ? (ips.length > 0 ? "0.0.0.0" : "127.0.0.1") : "12…`.
- Sets the port to `opts.port ?? parsedUrlPort ?? (rawCommand ? parsePortFromCommand(rawCommand) : unde…`.
- Sets the local URL to `opts.serverUrl ?? `http://127.0.0.1:${String(port)}``.
- Sets the exposed to `!isLoopbackHost(host)`.
- Sets the network urls to `ips.map((ip) => `http://${ip}:${String(port)}`)` when the exposed exists, otherwise an empty list.
- Sets the server command to nothing (`undefined`).
- When the raw command exists and the opts' reused is missing and the opts' server URL is missing:
  - Calls `parseCommandString(rawCommand)`.
  - Throws `NativeDeviceError` if the parsed is missing.
  - Updates the server command to `{ label: `start web server (${rawCommand})`, command: parse…`.
- Calls `buildLauncherSteps(appDir, platform, port, opts.target, opts.adbBin)`.
- Sets the qr to `renderTerminalQr(networkUrls[0]!)` when the network urls is non-empty, otherwise nothing (`undefined`).
- Returns `{ mode: "web", platform, appDir, host, port, localUrl, networkUrls, reused: Boolean(opts.…`.

*Source: [device-web.ts:374–440](../../../../packages/vibestack/src/device-web.ts#L374-L440)*

### `defaultStartServer(step, port, probeAccepts)`

*Takes `step` (`NativeCommandStep`), `port` (`number`), and `probeAccepts` (`(host: string, p: number) => Promise<boolean>`); asynchronously returns `Promise<{ localUrl: string; child: ChildProcess; }>`.*

- Calls `spawn(step.command, [...step.args], { cwd: step.cwd, env: step.env ? { ...process.env, …`.
- Sets the announced URL to nothing (`undefined`).
- Sets the stderr buf to "".
- Sets the exited to nothing (`undefined`).
- Sets the on chunk to `(chunk: Buffer) => { const text = chunk.toString("utf8"); const found = servedAt(te…`.
- Calls `child.stdout?.on("data", onChunk)`.
- Calls `child.stderr?.on("data", (chunk: Buffer) => { stderrBuf += chunk.toString("utf8"); onCh…`.
- Calls `child.once("exit", (code, signal) => { exited = { code, signal }; })`.
- Sets the deadline to `Date.now() + READY_TIMEOUT_MS`.
- While the current time is below the deadline:
  - Returns `{ localUrl: announcedUrl, child }` if the announced URL exists.
  - Throws `NativeDeviceError` if the exited exists.
  - Returns `{ localUrl: `http://127.0.0.1:${String(port)}`, child }` if `await probeAccepts("127.0.0.1", port)`.
  - Reads `new Promise((r) => setTimeout(r, READY_POLL_MS))`.
- Calls `child.kill("SIGTERM")`.
- Throws `NativeDeviceError`.

*Source: [device-web.ts:442–484](../../../../packages/vibestack/src/device-web.ts#L442-L484)*

### `sameRealDir(a, b)`

*Takes `a` (`string`) and `b` (`string`); returns `boolean`.*

- Tries to returns whether `fs.realpathSync(a)` is `fs.realpathSync(b)`; if that fails, returns whether `path.resolve(a)` is `path.resolve(b)`.

*Source: [device-web.ts:486–492](../../../../packages/vibestack/src/device-web.ts#L486-L492)*

### `runWebDevice(opts)`

*Takes `opts` (`WebDeviceRunOptions`); asynchronously returns `Promise<WebDeviceResult>`.*

- Calls `path.resolve(opts.appDir)`.
- Sets the probe info to `opts.probeAppDir ?? appInfoAt`.
- Sets the probe open to `opts.probeAccepts ?? accepts`.
- Sets the execute to `opts.executor ?? execNativeStep`.
- Calls `resolveRawWebCommand(appDir)`.
- Sets the candidate port to `opts.port ?? (rawCommand ? parsePortFromCommand(rawCommand) : undefined) ?? DEFAULT…`.
- Calls `Boolean(opts.reused || opts.serverUrl)`.
- When the reused is missing:
  - Awaits `probeInfo(`http://127.0.0.1:${String(candidatePort)}/`)`.
  - If the info exists and `sameRealDir(info.root, appDir)`, updates the reused to true.
- Calls `planWebDevice({ ...opts, appDir, reused })`.
- Sets the local URL to the plan's local URL.
- Sets the child to nothing (`undefined`).
- When the plan's reused is missing and `plan.serverCommand`:
  - Sets the started to `await opts.startServer(plan.serverCommand, plan.port)` when `opts.startServer`, otherwise `await de…`.
  - Updates the local URL to the started's local URL.
  - Updates the child to the started's child.
- Sets the steps to an empty list.
- Walks through each step in the plan's launcher steps:
  - Awaits `execute(step)`.
  - Sets the step result to `{ step, ...outcome }`.
  - Appends the step result to the steps.
  - When the outcome's ok is missing:
    - Calls `child?.kill("SIGTERM")`.
    - Throws `NativeDeviceError`.
- Returns `{ mode: "web", platform: plan.platform, appDir: plan.appDir, localUrl, networkUrls: plan.…`.

*Source: [device-web.ts:494–547](../../../../packages/vibestack/src/device-web.ts#L494-L547)*
