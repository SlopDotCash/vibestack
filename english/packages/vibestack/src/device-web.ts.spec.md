# device-web.ts

*Source: [packages/vibestack/src/device-web.ts](../../../../packages/vibestack/src/device-web.ts) · TypeScript · rev `99826b7d0998`*

## Overview

```mermaid
flowchart LR
    reedSolomonRemainder["reedSolomonRemainder"]
    gfMul["gfMul"]
    encodeQrMatrix["encodeQrMatrix"]
    QR_VERSIONS["QR_VERSIONS"]
    renderTerminalQr["renderTerminalQr"]
    buildLauncherSteps["buildLauncherSteps"]
    resolveAdbBin["resolveAdbBin"]
    planWebDevice["planWebDevice"]
    resolveRawWebCommand["resolveRawWebCommand"]
    runWebDevice["runWebDevice"]
    reedSolomonRemainder --> gfMul
    encodeQrMatrix --> QR_VERSIONS
    renderTerminalQr --> encodeQrMatrix
    buildLauncherSteps --> resolveAdbBin
    planWebDevice --> resolveRawWebCommand
    planWebDevice --> buildLauncherSteps
    runWebDevice --> resolveRawWebCommand
    runWebDevice --> planWebDevice
```

## Data Shapes & Contracts

### `WebDeviceOptions` *(Data Shape)* · [device-web.ts:20–31](../../../../packages/vibestack/src/device-web.ts#L20-L31)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **appDir** | text | required, read-only |
| **platform** | "ios" or "android" | optional, read-only |
| **host** | text | optional, read-only |
| **port** | number | optional, read-only |
| **target** | text | optional, read-only |
| **serverUrl** | text | optional, read-only |
| **reused** | yes/no flag | optional, read-only |
| **adbBin** | text | optional, read-only |
| **runtimePlatform** | `NodeJS.Platform` | optional, read-only |
| **lanIps** | list of text | optional, read-only |

### `WebDevicePlan` *(Data Shape)* · [device-web.ts:33–46](../../../../packages/vibestack/src/device-web.ts#L33-L46)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **mode** | `"web"` | required, read-only |
| **platform** | "ios", "android", or "web" | required, read-only |
| **appDir** | text | required, read-only |
| **host** | text | required, read-only |
| **port** | number | required, read-only |
| **localUrl** | text | required, read-only |
| **networkUrls** | list of text | required, read-only |
| **reused** | yes/no flag | required, read-only |
| **serverCommand** | `NativeCommandStep` | optional, read-only |
| **launcherSteps** | list of `NativeCommandStep` | required, read-only |
| **warning** | text | optional, read-only |
| **qr** | text | optional, read-only |

### `WebDeviceRunOptions` *(Data Shape)* · [device-web.ts:48–53](../../../../packages/vibestack/src/device-web.ts#L48-L53)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **executor** | `NativeCommandExecutor` | optional, read-only |
| **probeAppDir** | function returning `Promise<AppDirInfo` or `undefined>` | optional, read-only |
| **probeAccepts** | function returning async yes/no flag | optional, read-only |
| **startServer** | function returning `Promise<{ localUrl: string; …` | optional, read-only |

### `WebDeviceResult` *(Data Shape)* · [device-web.ts:55–67](../../../../packages/vibestack/src/device-web.ts#L55-L67)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **mode** | `"web"` | required, read-only |
| **platform** | "ios", "android", or "web" | required, read-only |
| **appDir** | text | required, read-only |
| **localUrl** | text | required, read-only |
| **networkUrls** | list of text | required, read-only |
| **port** | number | required, read-only |
| **reused** | yes/no flag | required, read-only |
| **warning** | text | optional, read-only |
| **qr** | text | optional, read-only |
| **steps** | list of `NativeStepResult` | required, read-only |
| **child** | `ChildProcess` | optional, read-only |

## Behavior

### `appInfoAt(baseUrl)`

*Takes `baseUrl` (text); asynchronously returns optional `AppDirInfo`.*

Awaits `appDirAt(baseUrl)`, then returns whether the raw is `undefined ? undefined : parseAppDirResponse(raw)`.

*Source: [device-web.ts:73–76](../../../../packages/vibestack/src/device-web.ts#L73-L76)*

### `QR_VERSIONS`

--- Zero-dependency QR Code (ISO/IEC 18004, Byte mode, EC Level L, Versions 1-4) ---

| ver | size | data bytes | ec bytes | align |
| :--- | :--- | :--- | :--- | :--- |
| 1 | 21 | 19 | 7 | — |
| 2 | 25 | 34 | 10 | 18 |
| 3 | 29 | 55 | 15 | 22 |
| 4 | 33 | 80 | 20 | 26 |

*Source: [device-web.ts:80–85](../../../../packages/vibestack/src/device-web.ts#L80-L85)*

### `(module top-level)`

```mermaid
flowchart TD
    s1(["(module top-level)"])
    s2["Set x"]
    s1 --> s2
    s3["For let i = 0; i 255; i++"]
    s2 --> s3
    s4["For let i = 255; i 512; i++"]
    s3 --> s4
```

- Sets `x` to 1.
- For let i = 0; i < 255; i++:
  - Updates `GF_EXP[i] = x`.
  - Updates `GF_LOG[x] = i`.
  - Updates `x <<= 1`.
  - If `x & 0x100`, updates `x ^= 0x11d`.
- For let i = 255; i < 512; i++:
  - Updates `GF_EXP[i] = GF_EXP[i - 255]!`.

*Source: [device-web.ts:89–98](../../../../packages/vibestack/src/device-web.ts#L89-L98)*

### `gfMul(a, b)`

*Takes `a` (number) and `b` (number); returns number.*

Returns whether `a` is 0 or `b === 0 ? 0 : GF_EXP[GF_LOG[a]! + GF_LOG[b]!]!`.

*Source: [device-web.ts:100–102](../../../../packages/vibestack/src/device-web.ts#L100-L102)*

### `reedSolomonRemainder(data, ecBytes)`

*Takes `data` (list of number) and `ecBytes` (number); returns list of number.*

```mermaid
flowchart TD
    s1(["reedSolomonRemainder"])
    s2["Set gen"]
    s1 --> s2
    s3["For let i = 0; i ecBytes; i++"]
    s2 --> s3
    s4["new Arraynumber(ecBytes).fill(0)"]
    s3 --> s4
    s5["For each byte in data"]
    s4 --> s5
    s6(["Return rem"])
    s5 --> s6
```

- Sets the gen to `[1]`.
- For let i = 0; i < ecBytes; i++:
  - Calls `new Array<number>(gen.length + 1).fill(0)`.
  - Sets the root to the entry for `i` in GF_EXP.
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

*Takes `text` (text); returns optional list of list of yes/no flag.*

- Sets the bytes to `[...Buffer.from(text, "utf8")]`.
- Finds the entry in the qr versions (`QR_VERSIONS`) where `bytes.length + 2` is at most its data bytes.
- Returns nothing (`undefined`) if the spec is missing.
- Sets the bits to an empty list.
- Helper **`pushBits(val, len)`:**
  - For let i = len - 1; i >= 0; i--:
    - Appends whether `(val >>> i) & 1` to the bits.
- Calls `pushBits(0b0100, 4)`.
- Calls `pushBits(bytes.length, 8)`.
- Walks through each `b` in the bytes:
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
- Sets `n` to the spec's size.
- Calls `Array.from({ length: n }, () => new Array<boolean>(n).fill(false))`.
- Calls `Array.from({ length: n }, () => new Array<boolean>(n).fill(false))`.
- Helper **`setFunc(r, c, dark)`:**
  - Returns if `r` is below 0 or `c` is below 0 or `r` is at least `n` or `c` is at least `n`.
  - Updates `grid[r]![c] = dark`.
  - Updates `reserved[r]![c] = true`.
- Helper **`placeFinder(r0, c0)`:**
  - For let dr = -1; dr <= 7; dr++:
    - For let dc = -1; dc <= 7; dc++:
      - Sets the inside to whether the dr is at least 0 and the dr is at most 6 and the dc is at least 0 and the dc is at most 6.
      - Sets the dark to whether the inside exists and `Math.max(Math.abs(dr - 3), Math.abs(dc - 3))` is not 2.
      - Calls `setFunc(r0 + dr, c0 + dc, dark)`.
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
  - When `i` is below 6:
    - Calls `setFunc(i, 8, bit)`.
  - Otherwise:
    - When `i` is below 8:
      - Calls `setFunc(i + 1, 8, bit)`.
    - Otherwise:
      - Calls `setFunc(n - 15 + i, 8, bit)`.
  - When `i` is below 8:
    - Calls `setFunc(8, n - 1 - i, bit)`.
  - Otherwise:
    - When `i` is below 9:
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
      - Sets `c` to the col minus the dx.
      - When `!(reserved[row]![c])`:
        - Sets the cw index to whether `bitIdx >>> 3`.
        - Sets the raw bit to whether `((codewords[cwIdx]! >>> (7 - (bitIdx & 7))) & 1) === 1` when the cw index is below the codewords' length, otherwise `…`.
        - Increments the bit index.
        - Updates `grid[row]![c] = (row + c) % 2 === 0 ? !rawBit : rawBit`.
  - Updates the upward to `!upward`.
- Returns the grid.

*Source: [device-web.ts:124–214](../../../../packages/vibestack/src/device-web.ts#L124-L214)*

### `renderTerminalQr(text)`

*Takes `text` (text); returns text.*

```mermaid
flowchart TD
    s1(["renderTerminalQr"])
    s2["encodeQrMatrix(text)"]
    s1 --> s2
    s3{"the matrix is missing?"}
    s2 --> s3
    s4["Return text"]
    s3 -- "Yes" --> s4
    s5["Set n"]
    s3 --> s5
    s6["Set quiet"]
    s5 --> s6
    s7["Set total"]
    s6 --> s7
    s8["Set at(r, c)"]
    s7 --> s8
    s9["Set rows"]
    s8 --> s9
    s10["For let r = 0; r total; r += 2"]
    s9 --> s10
    s11["Joins rows with \n"]
    s10 --> s11
```

- Calls `encodeQrMatrix(text)`.
- Returns the text if the matrix is missing.
- Sets `n` to the matrix's length.
- Sets the quiet to 1.
- Sets the total to `n + quiet * 2`.
- Helper **`at(r, c)`:**
  - Sets the rr to `r` minus the quiet.
  - Sets the cc to `c` minus the quiet.
  - Returns whether the rr is at least 0 and the cc is at least 0 and the rr is below `n` and `cc < n ? matrix[rr]![cc]! : false`.
- Sets the rows to an empty list.
- For let r = 0; r < total; r += 2:
  - Sets the line to "".
  - For let c = 0; c < total; c++:
    - Calls `at(r, c)`.
    - Sets the bottom to `at(r + 1, c)` when `r + 1` is below the total, otherwise false.
    - Updates `line += top && bottom ? "█" : top ? "▀" : bottom ? "▄" : " "`.
  - Appends the line to the rows.
- Joins `rows` with "\n".

*Source: [device-web.ts:216–238](../../../../packages/vibestack/src/device-web.ts#L216-L238)*

### `parsePortFromCommand(cmd)`

--- Web/LAN Device Planning & Execution ---

*Takes `cmd` (text); returns optional number.*

Calls `/(?:--port|-p)(?:\s+|=)(\d+)/.exec(cmd)`, returns nothing (`undefined`) if the match is missing, parses `match[1]` as a number, and returns whether the port is an integer and the port exceeds 0 and the port is below `65536 ? port : undefined`.

*Source: [device-web.ts:242–247](../../../../packages/vibestack/src/device-web.ts#L242-L247)*

### `resolveRawWebCommand(appDir)`

*Takes `appDir` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["resolveRawWebCommand"])
    s2["Set config"]
    s1 --> s2
    s3["Protected scope + error handlers"]
    s2 --> s3
    s4{"config?.studio.dev?"}
    s3 --> s4
    s5["Return config.studio.dev"]
    s4 -- "Yes" --> s5
    s6{"config?.explore?.command?"}
    s4 --> s6
    s7["Return config.explore.command"]
    s6 -- "Yes" --> s7
    s8["Set owner explore"]
    s6 --> s8
    s9{"the owner explore exists?"}
    s8 --> s9
    s10["Return ownerExplore"]
    s9 -- "Yes" --> s10
    s11["packageScripts(appDir)"]
    s9 --> s11
    s12["For each key in [start, dev] as const"]
    s11 --> s12
    s13(["Return undefined"])
    s12 --> s13
```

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

*Takes `args` (list of text), `host` (text), and `port` (number); returns list of text.*

```mermaid
flowchart TD
    s1(["patchServerArgs"])
    s2["Set out"]
    s1 --> s2
    s3["Set set port"]
    s2 --> s3
    s4["Set set host"]
    s3 --> s4
    s5["For let i = 0; i out.length; i++"]
    s4 --> s5
    s6["Joins out with"]
    s5 --> s6
    s7{"the set host is missing and /(?:mini_llm\.s…?"}
    s6 --> s7
    s8["Appends --host to out"]
    s7 -- "Yes" --> s8
    s9{"the set port is missing and /(?:mini_llm\.s…?"}
    s7 --> s9
    s10["Appends --port to out"]
    s9 -- "Yes" --> s10
    s11(["Return out"])
    s9 --> s11
```

- Sets the out to `[...args]`.
- Sets the set port to false.
- Sets the set host to false.
- For let i = 0; i < out.length; i++:
  - Sets the argument to the entry for `i` in out.
  - When the argument is "--port" or the argument is "-p" and `i + 1` is below the out's length:
    - Updates `out[i + 1] = String(port)`.
    - Updates the set port to true.
    - Increments `i`.
  - Otherwise:
    - When the argument starts with "--port=":
      - Updates `out[i] = `--port=${String(port)}``.
      - Updates the set port to true.
    - Otherwise:
      - When the argument is "--host" and `i + 1` is below the out's length:
        - Updates `out[i + 1] = host`.
        - Updates the set host to true.
        - Increments `i`.
      - Otherwise:
        - When the argument starts with "--host=":
          - Updates `out[i] = `--host=${host}``.
          - Updates the set host to true.
- Joins `out` with " ".
- If the set host is missing and `/(?:mini_llm\.server|vaultbound|server\.ts|uvicorn|vite)/.test(joined)`, appends "--host" to the out.
- If the set port is missing and `/(?:mini_llm\.server|vaultbound|server\.ts|uvicorn)/.test(joined)`, appends "--port" to the out.
- Returns the out.

*Source: [device-web.ts:273–303](../../../../packages/vibestack/src/device-web.ts#L273-L303)*

### `resolveAdbBin(explicit?)`

*Takes optional `explicit` (text); returns text.*

```mermaid
flowchart TD
    s1(["resolveAdbBin"])
    s2{"the explicit exists?"}
    s1 --> s2
    s3["Return explicit"]
    s2 -- "Yes" --> s3
    s4["onPath(adb)"]
    s2 --> s4
    s5{"the on p exists?"}
    s4 --> s5
    s6["Return onP"]
    s5 -- "Yes" --> s6
    s7["Set sdk"]
    s5 --> s7
    s8{"the sdk exists?"}
    s7 --> s8
    s9["Builds path from sdk / platform-tools / pro…"]
    s8 -- "Yes" --> s9
    s10(["Return adb"])
    s8 --> s10
```

- Returns the explicit if the explicit exists.
- Calls `onPath("adb")`.
- Returns the on p if the on p exists.
- Sets the sdk to the process's environment android home (falling back to the process's environment android sdk root).
- When the sdk exists:
  - Builds a temporary path alongside the destination.
  - Returns the candidate if `fs.existsSync(candidate)`.
- Returns "adb".

*Source: [device-web.ts:305–315](../../../../packages/vibestack/src/device-web.ts#L305-L315)*

### `buildLauncherSteps(appDir, platform, port, target, adbBin)`

*Takes `appDir` (text), `platform` ("ios", "android", or "web"), `port` (number), `target` (optional text), and `adbBin` (optional text); returns list of `NativeCommandStep`.*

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

```mermaid
flowchart TD
    s1(["planWebDevice"])
    s2["Resolves path from opts.appDir"]
    s1 --> s2
    s3["Set platform"]
    s2 --> s3
    s4["Set runtime platform"]
    s3 --> s4
    s5{"the platform is ios and the runtime platfor…?"}
    s4 --> s5
    s6["Fail: NativeDeviceError"]
    s5 -- "Yes" --> s6
    s7["resolveRawWebCommand(appDir)"]
    s5 --> s7
    s8{"the raw command is missing and the opts' se…?"}
    s7 --> s8
    s9["Fail: NativeDeviceError"]
    s8 -- "Yes" --> s9
    s10["Set parsed URL port"]
    s8 --> s10
    s11{"opts.serverUrl?"}
    s10 --> s11
    s12["Handle branch"]
    s11 -- "Yes" --> s12
    s13["Set ips"]
    s11 --> s13
    s14["Set host"]
    s13 --> s14
    s15["Set port"]
    s14 --> s15
    s16["Set local URL"]
    s15 --> s16
    s17["Set exposed"]
    s16 --> s17
    s18["Set network urls"]
    s17 --> s18
    s19["Set server command"]
    s18 --> s19
    s20{"the raw command exists and the opts' reused…?"}
    s19 --> s20
    s21["parseCommandString(rawCommand)"]
    s20 -- "Yes" --> s21
    s22["buildLauncherSteps(appDir, platform, port, op…"]
    s20 --> s22
    s23["Set qr"]
    s22 --> s23
    s24(["Return { mode: web, platform, appDir, host…"])
    s23 --> s24
```

- Resolves path from `opts.appDir`.
- Sets the platform to opts.platform ?? "web.
- Sets the runtime platform to the opts' runtime platform (falling back to the process' platform).
- Throws `NativeDeviceError` if the platform is "ios" and the runtime platform is not "darwin".
- Calls `resolveRawWebCommand(appDir)`.
- Throws `NativeDeviceError` if the raw command is missing and the opts' server URL is missing and the opts' reused is missing.
- Sets the parsed URL port to nothing (`undefined`).
- When `opts.serverUrl`:
  - Tries the following:
    - Sets `u` to `new URL(opts.serverUrl)`.
    - Updates the parsed URL port to whether `u.port ? Number(u.port) : (u.protocol` is `"https:" ? 443 : …`.
    On failure:
      - Throws `NativeDeviceError`.
- Sets the ips to the opts' lan ips (falling back to `lanAddresses()`).
- Sets the host to the opts' host (falling back to whether `(platform === "web" ? (ips.length > 0 ? "0.0.0.0" : "127.0.0.1") : "12…`).
- Sets the port to `opts.port ?? parsedUrlPort ?? (rawCommand ? parsePortFromCommand(rawCommand) : unde…`.
- Sets the local URL to the opts' server URL (falling back to ``http://127.0.0.1:${String(port)}``).
- Sets the exposed to `!isLoopbackHost(host)`.
- Sets the network urls to `ips.map((ip) => `http://${ip}:${String(port)}`)` when the exposed exists, otherwise an empty list.
- Sets the server command to nothing (`undefined`).
- When the raw command exists and the opts' reused is missing and the opts' server URL is missing:
  - Calls `parseCommandString(rawCommand)`.
  - Throws `NativeDeviceError` if the parsed is missing.
  - Updates the server command to an object containing `label`, `rawCommand`, and `command`.
- Calls `buildLauncherSteps(appDir, platform, port, opts.target, opts.adbBin)`.
- Sets the qr to `renderTerminalQr(networkUrls[0]!)` when the network urls is non-empty, otherwise nothing (`undefined`).
- Returns an object containing `mode`, `platform`, `host`, `localUrl`, and `reused`.

*Source: [device-web.ts:374–440](../../../../packages/vibestack/src/device-web.ts#L374-L440)*

### `defaultStartServer(step, port, probeAccepts)`

*Takes `step` (`NativeCommandStep`), `port` (number), and `probeAccepts` (function returning async yes/no flag); asynchronously returns `{ localUrl: string; child: ChildProcess; }`.*

```mermaid
flowchart TD
    s1(["defaultStartServer"])
    s2["spawn(step.command, [...step.args], { cwd: st…"]
    s1 --> s2
    s3["Set announced URL"]
    s2 --> s3
    s4["Set stderr buf"]
    s3 --> s4
    s5["Set exited"]
    s4 --> s5
    s6["Set onChunk(chunk)"]
    s5 --> s6
    s7["child.stdout?.on(data, onChunk)"]
    s6 --> s7
    s8["Set child.stderr?.on(data)"]
    s7 --> s8
    s9["Set child.once(exit)"]
    s8 --> s9
    s10["Set deadline"]
    s9 --> s10
    s11["For Date.now() deadline"]
    s10 --> s11
    s12["child.kill(SIGTERM)"]
    s11 --> s12
    s13["Fail: NativeDeviceError"]
    s12 --> s13
```

- Calls `spawn(step.command, [...step.args], { cwd: step.cwd, env: step.env ? { ...process.env, …`.
- Sets the announced URL to nothing (`undefined`).
- Sets the stderr buf to "".
- Sets the exited to nothing (`undefined`).
- Helper **`onChunk(chunk)`:**
  - Calls `chunk.toString("utf8")`.
  - Calls `servedAt(text)`.
  - If the found exists, updates `announcedUrl ??= found`.
- Calls `child.stdout?.on("data", onChunk)`.
- Helper **`child.stderr?.on("data")`** — Updates `stderrBuf += chunk.toString("utf8")`, then calls `onChunk(chunk)`.
- Helper **`child.once("exit")`** — Updates the exited to `code` and `signal`.
- Sets the deadline to `Date.now() + READY_TIMEOUT_MS`.
- While the current time is below the deadline:
  - Returns `{ localUrl: announcedUrl, child }` if the announced URL exists.
  - Throws `NativeDeviceError` if the exited exists.
  - Returns an object containing `localUrl` and `child` if `await probeAccepts("127.0.0.1", port)`.
  - Reads `new Promise((r) => setTimeout(r, READY_POLL_MS))`.
- Calls `child.kill("SIGTERM")`.
- Throws `NativeDeviceError`.

*Source: [device-web.ts:442–484](../../../../packages/vibestack/src/device-web.ts#L442-L484)*

### `sameRealDir(a, b)`

*Takes `a` (text) and `b` (text); returns yes/no flag.*

- Tries to returns whether `fs.realpathSync(a)` is `fs.realpathSync(b)`; if that fails, returns whether `path.resolve(a)` is `path.resolve(b)`.

*Source: [device-web.ts:486–492](../../../../packages/vibestack/src/device-web.ts#L486-L492)*

### `runWebDevice(opts)`

*Takes `opts` (`WebDeviceRunOptions`); asynchronously returns `WebDeviceResult`.*

```mermaid
flowchart TD
    s1(["runWebDevice"])
    s2["Resolves path from opts.appDir"]
    s1 --> s2
    s3["Set probe info"]
    s2 --> s3
    s4["Set probe open"]
    s3 --> s4
    s5["Set execute"]
    s4 --> s5
    s6["resolveRawWebCommand(appDir)"]
    s5 --> s6
    s7["Set candidate port"]
    s6 --> s7
    s8["Boolean(opts.reused // opts.serverUrl)"]
    s7 --> s8
    s9{"the reused is missing?"}
    s8 --> s9
    s10["probeInfo(http://127.0.0.1:${String(candida…"]
    s9 -- "Yes" --> s10
    s11["planWebDevice({ ...opts, appDir, reused })"]
    s9 --> s11
    s12["Set local URL"]
    s11 --> s12
    s13["Set child"]
    s12 --> s13
    s14{"the plan's reused is missing and plan.serve…?"}
    s13 --> s14
    s15["Handle branch"]
    s14 -- "Yes" --> s15
    s16["Set steps"]
    s14 --> s16
    s17["For each step in plan.launcherSteps"]
    s16 --> s17
    s18(["Return { mode: web, platform: plan.platfor…"])
    s17 --> s18
```

- Resolves path from `opts.appDir`.
- Sets the probe info to the opts' probe app directory (falling back to the app info at).
- Sets the probe open to the opts' probe accepts (falling back to the accepts).
- Sets the execute to the opts' executor (falling back to the exec native step).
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
- Returns an object containing `mode`, `platform`, `appDir`, and `localUrl`.

*Source: [device-web.ts:494–547](../../../../packages/vibestack/src/device-web.ts#L494-L547)*
