# Module Specification: `device-web.ts`

- **Source:** `packages/vibestack/src/device-web.ts` (TypeScript, rev `99826b7d0998`)
- **Coverage:** 26 explained · 0 partial · 0 opaque (26 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `WebDeviceOptions` | readonly `appDir: string`, readonly `platform?: "ios" \| "android"`, readonly `host?: string`, readonly `port?: number`, readonly `target?: string`, readonly `serverUrl?: string`, readonly `reused?: boolean`, readonly `adbBin?: string`, readonly `runtimePlatform?: NodeJS.Platform`, readonly `lanIps?: readonly string[]` | `device-web.ts:L20-L31` |
| export interface | `WebDevicePlan` | readonly `mode: "web"`, readonly `platform: "ios" \| "android" \| "web"`, readonly `appDir: string`, readonly `host: string`, readonly `port: number`, readonly `localUrl: string`, readonly `networkUrls: readonly string[]`, readonly `reused: boolean`, readonly `serverCommand?: NativeCommandStep`, readonly `launcherSteps: readonly NativeCommandStep[]`, readonly `warning?: string`, readonly `qr?: string` | `device-web.ts:L33-L46` |
| export interface | `WebDeviceRunOptions` | readonly `executor?: NativeCommandExecutor`, readonly `probeAppDir?: (baseUrl: string) => Promise<AppDirInfo \| undefined>`, readonly `probeAccepts?: (host: string, port: number) => Promise<boolean>`, readonly `startServer?: (step: NativeCommandStep, port: number) => Promise<{ localUrl: string; …` | `device-web.ts:L48-L53` |
| export interface | `WebDeviceResult` | readonly `mode: "web"`, readonly `platform: "ios" \| "android" \| "web"`, readonly `appDir: string`, readonly `localUrl: string`, readonly `networkUrls: readonly string[]`, readonly `port: number`, readonly `reused: boolean`, readonly `warning?: string`, readonly `qr?: string`, readonly `steps: readonly NativeStepResult[]`, readonly `child?: ChildProcess` | `device-web.ts:L55-L67` |

## Behaviors

### `appInfoAt` (exported function)

- **Inputs:** `baseUrl: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<AppDirInfo | undefined>`

**Execution sequence:**
1. Stores as `raw`: Awaits `appDirAt(baseUrl)`.
2. Returns `raw === undefined ? undefined : parseAppDirResponse(raw)`.

<details>
<summary>Details & Provenance (`device-web.ts:L73-L76`, status: explained)</summary>

- Raw return type: `Promise<AppDirInfo | undefined>`
- Source span: `packages/vibestack/src/device-web.ts:73-76` (offsets `2315..2506`, hash `3e5e2beab069`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `(() => { let x = 1; for (let i = 0; i < 255; i++) { GF_EXP[i] = x; GF_LOG[x] = i; x <<=…`.

<details>
<summary>Details & Provenance (`device-web.ts:L89-L98`, status: explained)</summary>

- Source span: `packages/vibestack/src/device-web.ts:89-98` (offsets `3074..3285`, hash `41d3ddad93f3`)

</details>

### `gfMul` (function)

- **Inputs:** `a: number`, `b: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns `a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a]! + GF_LOG[b]!]!`.

<details>
<summary>Details & Provenance (`device-web.ts:L100-L102`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/device-web.ts:100-102` (offsets `3287..3403`, hash `2c3093581c74`)

</details>

### `reedSolomonRemainder` (function)

- **Inputs:** `data: readonly number[]`, `ecBytes: number`
- **Contract (declared/inferred):** Returns `number[]`

**Execution sequence:**
1. Sets `gen` to `[1]`.
2. **Loops (for)** over `let i = 0; i < ecBytes; i++`:
   1. Stores as `next`: Calls `new Array<number>(gen.length + 1).fill(0)`.
   2. Sets `root` to `GF_EXP[i]`.
   3. **Loops (for)** over `let j = 0; j < gen.length; j++`:
      1. Mutates state: next[j] ^= gen[j]!.
      2. Mutates state: next[j + 1] ^= gfMul(gen[j]!, root).
   4. Mutates state: gen = next.
3. Stores as `rem`: Calls `new Array<number>(ecBytes).fill(0)`.
4. **Loops (for-of)** over `const byte of data`:
   1. Sets `factor` to `byte ^ rem.shift()!`.
   2. Calls `rem.push(0)`.
   3. **Loops (for)** over `let j = 0; j < ecBytes; j++`:
      1. Mutates state: rem[j] ^= gfMul(gen[j + 1]!, factor).
5. Returns `rem`.

<details>
<summary>Details & Provenance (`device-web.ts:L104-L122`, status: explained)</summary>

- Raw return type: `number[]`
- Source span: `packages/vibestack/src/device-web.ts:104-122` (offsets `3405..4002`, hash `573c52c0c269`)

</details>

### `encodeQrMatrix` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `boolean[][] | undefined`

**Execution sequence:**
1. Sets `bytes` to `[...Buffer.from(text, "utf8")]`.
2. Stores as `spec`: Calls `QR_VERSIONS.find((v) => bytes.length + 2 <= v.dataBytes)`.
3. **If** `!spec`:
   1. Returns `undefined`.
4. Sets `bits` to `[]`.
5. Sets `pushBits` to `(val: number, len: number) => { for (let i = len - 1; i >= 0; i--) bits.push((val >…`.
6. Calls `pushBits(0b0100, 4)`.
7. Calls `pushBits(bytes.length, 8)`.
8. **Loops (for-of)** over `const b of bytes`:
   1. Calls `pushBits(b, 8)`.
9. Sets `capBits` to `spec.dataBytes * 8`.
10. Calls `pushBits(0, Math.min(4, capBits - bits.length))`.
11. **Loops (while)** over `bits.length % 8 !== 0`:
   1. Calls `bits.push(0)`.
12. Sets `dataCodewords` to `[]`.
13. **Loops (for)** over `let i = 0; i < bits.length; i += 8`:
   1. Sets `val` to `0`.
   2. **Loops (for)** over `let j = 0; j < 8; j++`:
      1. Mutates state: val = (val << 1) | bits[i + j]!.
   3. Calls `dataCodewords.push(val)`.
14. Sets `padIdx` to `0`.
15. **Loops (while)** over `dataCodewords.length < spec.dataBytes`:
   1. Calls `dataCodewords.push(padIdx++ % 2 === 0 ? 0xec : 0x11)`.
16. Sets `codewords` to `[...dataCodewords, ...reedSolomonRemainder(dataCodewords, spec.ecBytes)]`.
17. Sets `n` to `spec.size`.
18. Stores as `grid`: Calls `Array.from({ length: n }, () => new Array<boolean>(n).fill(false))`.
19. Stores as `reserved`: Calls `Array.from({ length: n }, () => new Array<boolean>(n).fill(false))`.
20. Sets `setFunc` to `(r: number, c: number, dark: boolean) => { if (r < 0 || c < 0 || r >= n || c >= n) …`.
21. Sets `placeFinder` to `(r0: number, c0: number) => { for (let dr = -1; dr <= 7; dr++) { for (let dc = -1; …`.
22. Calls `placeFinder(0, 0)`.
23. Calls `placeFinder(0, n - 7)`.
24. Calls `placeFinder(n - 7, 0)`.
25. **Loops (for)** over `let i = 8; i < n - 8; i++`:
   1. Calls `setFunc(6, i, i % 2 === 0)`.
   2. Calls `setFunc(i, 6, i % 2 === 0)`.
26. **If** `spec.align !== undefined`:
   1. **Loops (for)** over `let dr = -2; dr <= 2; dr++`:
      1. **Loops (for)** over `let dc = -2; dc <= 2; dc++`:
         1. Calls `setFunc(spec.align + dr, spec.align + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1)`.
27. Calls `setFunc(n - 8, 8, true)`.
28. Sets `formatBits` to `0x77c4`.
29. **Loops (for)** over `let i = 0; i < 15; i++`:
   1. Sets `bit` to `((formatBits >>> i) & 1) === 1`.
   2. **If** `i < 6`:
      1. Calls `setFunc(i, 8, bit)`.
      **Otherwise:**
         1. **If** `i < 8`:
            1. Calls `setFunc(i + 1, 8, bit)`.
            **Otherwise:**
               1. Calls `setFunc(n - 15 + i, 8, bit)`.
   3. **If** `i < 8`:
      1. Calls `setFunc(8, n - 1 - i, bit)`.
      **Otherwise:**
         1. **If** `i < 9`:
            1. Calls `setFunc(8, 15 - i, bit)`.
            **Otherwise:**
               1. Calls `setFunc(8, 14 - i, bit)`.
30. Sets `bitIdx` to `0`.
31. Sets `upward` to `true`.
32. **Loops (for)** over `let col = n - 1; col >= 1; col -= 2`:
   1. **If** `col === 6`:
      1. Mutates state: Decrements `col`.
   2. **Loops (for)** over `let step = 0; step < n; step++`:
      1. Sets `row` to `upward ? n - 1 - step : step`.
      2. **Loops (for)** over `let dx = 0; dx < 2; dx++`:
         1. Sets `c` to `col - dx`.
         2. **If** `reserved[row]![c]`:
            1. **[Opaque expression]** `continue;` (`device-web.ts:L204`).
         3. Sets `cwIdx` to `bitIdx >>> 3`.
         4. Sets `rawBit` to `cwIdx < codewords.length ? ((codewords[cwIdx]! >>> (7 - (bitIdx & 7))) & 1) === 1 :…`.
         5. Mutates state: Increments `bitIdx`.
         6. Mutates state: grid[row]![c] = (row + c) % 2 === 0 ? !rawBit : rawBit.
   3. Mutates state: upward = !upward.
33. Returns `grid`.

<details>
<summary>Details & Provenance (`device-web.ts:L124-L214`, status: explained)</summary>

- Raw return type: `boolean[][] | undefined`
- Source span: `packages/vibestack/src/device-web.ts:124-214` (offsets `4004..7185`, hash `3d983106fc82`)

</details>

### `renderTerminalQr` (exported function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `matrix`: Calls `encodeQrMatrix(text)`.
2. **If** `!matrix`:
   1. Returns `text`.
3. Sets `n` to `matrix.length`.
4. Sets `quiet` to `1`.
5. Sets `total` to `n + quiet * 2`.
6. Sets `at` to `(r: number, c: number): boolean => { const rr = r - quiet; const cc = c - quiet; re…`.
7. Sets `rows` to `[]`.
8. **Loops (for)** over `let r = 0; r < total; r += 2`:
   1. Sets `line` to `""`.
   2. **Loops (for)** over `let c = 0; c < total; c++`:
      1. Stores as `top`: Calls `at(r, c)`.
      2. Sets `bottom` to `r + 1 < total ? at(r + 1, c) : false`.
      3. Mutates state: line += top && bottom ? "█" : top ? "▀" : bottom ? "▄" : " ".
   3. Calls `rows.push(line)`.
9. Returns result of: Calls `rows.join("\n")`.

<details>
<summary>Details & Provenance (`device-web.ts:L216-L238`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/device-web.ts:216-238` (offsets `7187..7911`, hash `da98ee6af34c`)

</details>

### `parsePortFromCommand` (function)

- **Author intent (comment):** --- Web/LAN Device Planning & Execution ---
- **Inputs:** `cmd: string`
- **Contract (declared/inferred):** Returns `number | undefined`

**Execution sequence:**
1. Stores as `match`: Calls `/(?:--port|-p)(?:\s+|=)(\d+)/.exec(cmd)`.
2. **If** `!match`:
   1. Returns `undefined`.
3. Stores as `port`: Calls `Number(match[1])`.
4. Returns `Number.isInteger(port) && port > 0 && port < 65536 ? port : undefined`.

<details>
<summary>Details & Provenance (`device-web.ts:L242-L247`, status: explained)</summary>

- Raw return type: `number | undefined`
- Source span: `packages/vibestack/src/device-web.ts:242-247` (offsets `7961..8229`, hash `9a6126a1d8a3`)

</details>

### `resolveRawWebCommand` (function)

- **Inputs:** `appDir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `config` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: config = loadConfig(appDir).
   **On failure** (`any exception`):
      1. Mutates state: config = undefined.
3. **If** `config?.studio.dev`:
   1. Returns `config.studio.dev`.
4. **If** `config?.explore?.command`:
   1. Returns `config.explore.command`.
5. Sets `ownerExplore` to `config ? Object.values(config.spec.ownerConfigs).find((o) => o.explore?.command)?.e…`.
6. **If** `ownerExplore`:
   1. Returns `ownerExplore`.
7. Stores as `scripts`: Calls `packageScripts(appDir)`.
8. **Loops (for-of)** over `const key of ["start", "dev"] as const`:
   1. Sets `script` to `scripts[key]`.
   2. **If** `script && !/\b(?:spec|vibestack)\s+studio\b/.test(script)`:
      1. Returns ``pnpm run ${key}``.
9. Returns `undefined`.

<details>
<summary>Details & Provenance (`device-web.ts:L249-L271`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/device-web.ts:249-271` (offsets `8231..8987`, hash `40274d0c4916`)

</details>

### `patchServerArgs` (function)

- **Inputs:** `args: readonly string[]`, `host: string`, `port: number`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `out` to `[...args]`.
2. Sets `setPort` to `false`.
3. Sets `setHost` to `false`.
4. **Loops (for)** over `let i = 0; i < out.length; i++`:
   1. Sets `arg` to `out[i]`.
   2. **If** `(arg === "--port" || arg === "-p") && i + 1 < out.length`:
      1. Mutates state: out[i + 1] = String(port).
      2. Mutates state: setPort = true.
      3. Mutates state: Increments `i`.
      **Otherwise:**
         1. **If** `arg.startsWith("--port=")`:
            1. Mutates state: out[i] = `--port=${String(port)}`.
            2. Mutates state: setPort = true.
            **Otherwise:**
               1. **If** `arg === "--host" && i + 1 < out.length`:
                  1. Mutates state: out[i + 1] = host.
                  2. Mutates state: setHost = true.
                  3. Mutates state: Increments `i`.
                  **Otherwise:**
                     1. **If** `arg.startsWith("--host=")`:
                        1. Mutates state: out[i] = `--host=${host}`.
                        2. Mutates state: setHost = true.
5. Stores as `joined`: Calls `out.join(" ")`.
6. **If** `!setHost && /(?:mini_llm\.server|vaultbound|server\.ts|uvicorn|vite)/.test(join…`:
   1. Calls `out.push("--host", host)`.
7. **If** `!setPort && /(?:mini_llm\.server|vaultbound|server\.ts|uvicorn)/.test(joined)`:
   1. Calls `out.push("--port", String(port))`.
8. Returns `out`.

<details>
<summary>Details & Provenance (`device-web.ts:L273-L303`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/device-web.ts:273-303` (offsets `8989..9983`, hash `b431428ff2e1`)

</details>

### `resolveAdbBin` (function)

- **Inputs:** `explicit?: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `explicit`:
   1. Returns `explicit`.
2. Stores as `onP`: Calls `onPath("adb")`.
3. **If** `onP`:
   1. Returns `onP`.
4. Sets `sdk` to `process.env.ANDROID_HOME ?? process.env.ANDROID_SDK_ROOT`.
5. **If** `sdk`:
   1. Stores as `candidate`: Calls `path.join(sdk, "platform-tools", process.platform === "win32" ? "adb.exe" : "adb")`.
   2. **If** `fs.existsSync(candidate)`:
      1. Returns `candidate`.
6. Returns `"adb"`.

<details>
<summary>Details & Provenance (`device-web.ts:L305-L315`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/device-web.ts:305-315` (offsets `9985..10386`, hash `3c59013a89fc`)

</details>

### `buildLauncherSteps` (function)

- **Inputs:** `appDir: string`, `platform: "ios" | "android" | "web"`, `port: number`, `target: string | undefined`, `adbBin: string | undefined`
- **Contract (declared/inferred):** Returns `NativeCommandStep[]`

**Execution sequence:**
1. Sets `deviceUrl` to ``http://localhost:${String(port)}``.
2. **If** `platform === "android"`:
   1. Stores as `adb`: Calls `resolveAdbBin(adbBin)`.
   2. Sets `serialArgs` to `target ? ["-s", target] : []`.
   3. Returns `[ { label: `adb reverse tcp:${String(port)}`, command: adb, args: [...serialArgs, "revers…`.
3. **If** `platform === "ios"`:
   1. Sets `sim` to `target ?? "booted"`.
   2. Returns `[ { label: `ios simulator bootstatus (${sim})`, command: "xcrun", args: ["simctl", "boots…`.
4. Returns `[]`.

<details>
<summary>Details & Provenance (`device-web.ts:L317-L372`, status: explained)</summary>

- Raw return type: `NativeCommandStep[]`
- Source span: `packages/vibestack/src/device-web.ts:317-372` (offsets `10388..11860`, hash `33f645c6af95`)

</details>

### `planWebDevice` (exported function)

- **Inputs:** `opts: WebDeviceOptions`
- **Contract (declared/inferred):** Returns `WebDevicePlan`

**Execution sequence:**
1. Stores as `appDir`: Calls `path.resolve(opts.appDir)`.
2. Sets `platform` to `opts.platform ?? "web"`.
3. Sets `runtimePlatform` to `opts.runtimePlatform ?? process.platform`.
4. **If** `platform === "ios" && runtimePlatform !== "darwin"`:
   1. **Throws** `new NativeDeviceError("UNSUPPORTED_OS", "Web device --ios requires macOS with X…`.
5. Stores as `rawCommand`: Calls `resolveRawWebCommand(appDir)`.
6. **If** `!rawCommand && !opts.serverUrl && !opts.reused`:
   1. **Throws** `new NativeDeviceError( "UNSUPPORTED_MODE", `No native app configuration or web …`.
7. Sets `parsedUrlPort` to `undefined`.
8. **If** `opts.serverUrl`:
   1. **Runs protected scope** with failure handling:
      1. Sets `u` to `new URL(opts.serverUrl)`.
      2. Mutates state: parsedUrlPort = u.port ? Number(u.port) : (u.protocol === "https:" ? 443 : ….
      **On failure** (`any exception`):
         1. **Throws** `new NativeDeviceError("INVALID_OPTION", `Invalid --url value: "${opts.serverUrl…`.
9. Sets `ips` to `opts.lanIps ?? lanAddresses()`.
10. Sets `host` to `opts.host ?? (platform === "web" ? (ips.length > 0 ? "0.0.0.0" : "127.0.0.1") : "12…`.
11. Sets `port` to `opts.port ?? parsedUrlPort ?? (rawCommand ? parsePortFromCommand(rawCommand) : unde…`.
12. Sets `localUrl` to `opts.serverUrl ?? `http://127.0.0.1:${String(port)}``.
13. Sets `exposed` to `!isLoopbackHost(host)`.
14. Sets `networkUrls` to `exposed ? ips.map((ip) => `http://${ip}:${String(port)}`) : []`.
15. Sets `serverCommand` to `undefined`.
16. **If** `rawCommand && !opts.reused && !opts.serverUrl`:
   1. Stores as `parsed`: Calls `parseCommandString(rawCommand)`.
   2. **If** `!parsed`:
      1. **Throws** `new NativeDeviceError("INVALID_OPTION", `Could not parse web server command: "$…`.
   3. Mutates state: serverCommand = { label: `start web server (${rawCommand})`, command: parse….
17. Stores as `launcherSteps`: Calls `buildLauncherSteps(appDir, platform, port, opts.target, opts.adbBin)`.
18. Sets `qr` to `networkUrls.length > 0 ? renderTerminalQr(networkUrls[0]!) : undefined`.
19. Returns `{ mode: "web", platform, appDir, host, port, localUrl, networkUrls, reused: Boolean(opts.…`.

<details>
<summary>Details & Provenance (`device-web.ts:L374-L440`, status: explained)</summary>

- Raw return type: `WebDevicePlan`
- Source span: `packages/vibestack/src/device-web.ts:374-440` (offsets `11862..14461`, hash `af336e7723f2`)

</details>

### `defaultStartServer` (function)

- **Inputs:** `step: NativeCommandStep`, `port: number`, `probeAccepts: (host: string, p: number) => Promise<boolean>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ localUrl: string; child: ChildProcess; }>`

**Execution sequence:**
1. Stores as `child`: Calls `spawn(step.command, [...step.args], { cwd: step.cwd, env: step.env ? { ...process.env, …`.
2. Sets `announcedUrl` to `undefined`.
3. Sets `stderrBuf` to `""`.
4. Sets `exited` to `undefined`.
5. Sets `onChunk` to `(chunk: Buffer) => { const text = chunk.toString("utf8"); const found = servedAt(te…`.
6. Calls `child.stdout?.on("data", onChunk)`.
7. Calls `child.stderr?.on("data", (chunk: Buffer) => { stderrBuf += chunk.toString("utf8"); onCh…`.
8. Calls `child.once("exit", (code, signal) => { exited = { code, signal }; })`.
9. Sets `deadline` to `Date.now() + READY_TIMEOUT_MS`.
10. **Loops (while)** over `Date.now() < deadline`:
   1. **If** `announcedUrl`:
      1. Returns `{ localUrl: announcedUrl, child }`.
   2. **If** `exited`:
      1. **Throws** `new NativeDeviceError( "COMMAND_FAILED", `Web server exited before listening (c…`.
   3. **If** `await probeAccepts("127.0.0.1", port)`:
      1. Returns `{ localUrl: `http://127.0.0.1:${String(port)}`, child }`.
   4. **[Opaque expression]** `new Promise((r) => setTimeout(r, READY_POLL_MS))` (`device-web.ts:L480`).
11. Calls `child.kill("SIGTERM")`.
12. **Throws** `new NativeDeviceError("COMMAND_FAILED", `Web server did not start listening on …`.

<details>
<summary>Details & Provenance (`device-web.ts:L442-L484`, status: explained)</summary>

- Raw return type: `Promise<{ localUrl: string; child: ChildProcess; }>`
- Source span: `packages/vibestack/src/device-web.ts:442-484` (offsets `14463..16082`, hash `ec9bc907c92e`)

</details>

### `sameRealDir` (function)

- **Inputs:** `a: string`, `b: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns `fs.realpathSync(a) === fs.realpathSync(b)`.
   **On failure** (`any exception`):
      1. Returns `path.resolve(a) === path.resolve(b)`.

<details>
<summary>Details & Provenance (`device-web.ts:L486-L492`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/device-web.ts:486-492` (offsets `16084..16265`, hash `dacb541e3fe8`)

</details>

### `runWebDevice` (exported function)

- **Inputs:** `opts: WebDeviceRunOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<WebDeviceResult>`

**Execution sequence:**
1. Stores as `appDir`: Calls `path.resolve(opts.appDir)`.
2. Sets `probeInfo` to `opts.probeAppDir ?? appInfoAt`.
3. Sets `probeOpen` to `opts.probeAccepts ?? accepts`.
4. Sets `execute` to `opts.executor ?? execNativeStep`.
5. Stores as `rawCommand`: Calls `resolveRawWebCommand(appDir)`.
6. Sets `candidatePort` to `opts.port ?? (rawCommand ? parsePortFromCommand(rawCommand) : undefined) ?? DEFAULT…`.
7. Stores as `reused`: Calls `Boolean(opts.reused || opts.serverUrl)`.
8. **If** `!reused`:
   1. Stores as `info`: Awaits `probeInfo(`http://127.0.0.1:${String(candidatePort)}/`)`.
   2. **If** `info && sameRealDir(info.root, appDir)`:
      1. Mutates state: reused = true.
9. Stores as `plan`: Calls `planWebDevice({ ...opts, appDir, reused })`.
10. Sets `localUrl` to `plan.localUrl`.
11. Sets `child` to `undefined`.
12. **If** `!plan.reused && plan.serverCommand`:
   1. Sets `started` to `opts.startServer ? await opts.startServer(plan.serverCommand, plan.port) : await de…`.
   2. Mutates state: localUrl = started.localUrl.
   3. Mutates state: child = started.child.
13. Sets `steps` to `[]`.
14. **Loops (for-of)** over `const step of plan.launcherSteps`:
   1. Stores as `outcome`: Awaits `execute(step)`.
   2. Sets `stepResult` to `{ step, ...outcome }`.
   3. Calls `steps.push(stepResult)`.
   4. **If** `!outcome.ok`:
      1. Calls `child?.kill("SIGTERM")`.
      2. **Throws** `new NativeDeviceError( "COMMAND_FAILED", `${step.label} (${[step.command, ...st…`.
15. Returns `{ mode: "web", platform: plan.platform, appDir: plan.appDir, localUrl, networkUrls: plan.…`.

<details>
<summary>Details & Provenance (`device-web.ts:L494-L547`, status: explained)</summary>

- Raw return type: `Promise<WebDeviceResult>`
- Source span: `packages/vibestack/src/device-web.ts:494-547` (offsets `16267..18171`, hash `ff4a9926d89a`)

</details>
