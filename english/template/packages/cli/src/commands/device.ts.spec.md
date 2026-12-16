# device.ts

*Source: [template/packages/cli/src/commands/device.ts](../../../../../../template/packages/cli/src/commands/device.ts) · TypeScript · rev `f5ac8868d9af`*

## Data Shapes & Contracts

### `DeviceFlags` *(Data Shape)* · [device.ts:17–26](../../../../../../template/packages/cli/src/commands/device.ts#L17-L26)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **app** | optional text | required, read-only |
| **port** | optional text | required, read-only |
| **host** | optional text | required, read-only |
| **ios** | yes/no flag | required, read-only |
| **android** | yes/no flag | required, read-only |
| **capacitor** | yes/no flag | required, read-only |
| **target** | optional text | required, read-only |
| **https** | yes/no flag | required, read-only |

### `UsbForward` *(Data Shape)* · [device.ts:28–31](../../../../../../template/packages/cli/src/commands/device.ts#L28-L31)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **command** | text | required, read-only |
| **url** | text | required, read-only |

### `Forwarded` *(Data Shape)* · [device.ts:33–37](../../../../../../template/packages/cli/src/commands/device.ts#L33-L37)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **serial** | text | required, read-only |
| **ports** | `NonEmpty<number>` | required, read-only |
| **url** | text | required, read-only |

### `Opened` *(Data Shape)* · [device.ts:41–47](../../../../../../template/packages/cli/src/commands/device.ts#L41-L47)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **platform** | `Platform` | required, read-only |
| **device** | text | required, read-only |
| **name** | text | required, read-only |
| **booted** | yes/no flag | required, read-only |
| **url** | text | required, read-only |

### `DeviceServer` *(Data Shape)* · [device.ts:49–60](../../../../../../template/packages/cli/src/commands/device.ts#L49-L60)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **app** | text | required, read-only |
| **reused** | yes/no flag | required, read-only |
| **port** | number | required, read-only |
| **urls** | `NonEmpty<string>` | required, read-only |
| **capacitor** | yes/no flag | optional, read-only |
| **bonjour** | text | optional, read-only |
| **warning** | text | optional, read-only |
| **forwarded** | `NonEmpty<Forwarded>` | optional, read-only |
| **usb** | `UsbForward` | optional, read-only |
| **opened** | `NonEmpty<Opened>` | optional, read-only |

### `Simulator` *(Data Shape)* · [device.ts:62–66](../../../../../../template/packages/cli/src/commands/device.ts#L62-L66)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **udid** | text | required, read-only |
| **name** | text | required, read-only |
| **booted** | yes/no flag | required, read-only |

### `AndroidSdk` *(Data Shape)* · [device.ts:68–71](../../../../../../template/packages/cli/src/commands/device.ts#L68-L71)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **adb** | text | required, read-only |
| **emulator** | text | required, read-only |

### `Forwarding` *(Data Shape)* · [device.ts:85–89](../../../../../../template/packages/cli/src/commands/device.ts#L85-L89)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **sdk** | `AndroidSdk` | required, read-only |
| **ports** | `NonEmpty<number>` | required, read-only |
| **present** | set of text | required, read-only |

### `Certificate` *(Data Shape)* · [device.ts:91–94](../../../../../../template/packages/cli/src/commands/device.ts#L91-L94)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **key** | `Buffer` | required, read-only |
| **cert** | `Buffer` | required, read-only |

### `Shown` *(Data Shape)* · [device.ts:96–101](../../../../../../template/packages/cli/src/commands/device.ts#L96-L101)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **qr** | text | required, read-only |
| **again** | text | required, read-only |
| **hints** | yes/no flag | required, read-only |
| **watched** | optional text | required, read-only |

### `Owned` *(Data Shape)* · [device.ts:103–107](../../../../../../template/packages/cli/src/commands/device.ts#L103-L107)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **stop** | function returning async completion | required, read-only |
| **track** | function returning `void) => void` | required, read-only |
| **watched** | optional text | required, read-only |

### `Ran` *(Data Shape)* · [device.ts:109–113](../../../../../../template/packages/cli/src/commands/device.ts#L109-L113)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ok** | yes/no flag | required, read-only |
| **out** | text | required, read-only |
| **err** | text | required, read-only |

### `Refusal` *(Class)* · [device.ts:115–121](../../../../../../template/packages/cli/src/commands/device.ts#L115-L121)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **exitCode** | `1` or `2` | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`NonEmpty`** | type | `[T, ...T[]]` | [device.ts:15](../../../../../../template/packages/cli/src/commands/device.ts#L15) |
| **`Platform`** | type | "ios" or "android" | [device.ts:39](../../../../../../template/packages/cli/src/commands/device.ts#L39) |
| **`AndroidChoice`** | type | `{ readonly kind: "attached"; readonly serial: string; readonly name: string } \| { readonly kind: "avd"; readonly name: string }` | [device.ts:73–75](../../../../../../template/packages/cli/src/commands/device.ts#L73-L75) |
| **`Choice`** | type | `{ readonly platform: "ios"; readonly simulator: Simulator } \| { readonly platform: "android"; readonly sdk: AndroidSdk; readonly device: AndroidChoic…` | [device.ts:77–79](../../../../../../template/packages/cli/src/commands/device.ts#L77-L79) |
| **`Booted`** | type | `{ readonly platform: "ios"; readonly device: string; readonly name: string; readonly bo… \| { readonly platform: "android"; readonly sdk: AndroidSdk; readonly device: string; read…` | [device.ts:81–83](../../../../../../template/packages/cli/src/commands/device.ts#L81-L83) |
| **`PortState`** | type | "ours", "exposed", "taken", or "free" | [device.ts:123](../../../../../../template/packages/cli/src/commands/device.ts#L123) |
| **`Picked`** | type | `{ readonly kind: "chosen"; readonly port: number; readonly reused: boolean } \| { readonly kind: "none"; readonly states: readonly PortState[] }` | [device.ts:125–127](../../../../../../template/packages/cli/src/commands/device.ts#L125-L127) |

## Behavior

### `CONSOLE_PORTS`

| Key | Value |
| :--- | :--- |
| `first` | 5554 |
| `last` | 5584 |

*Source: [device.ts:137](../../../../../../template/packages/cli/src/commands/device.ts#L137)*

### `PLATFORM_NAMES`

| Key | Value |
| :--- | :--- |
| `ios` | "iOS Simulator" |
| `android` | "Android emulator" |

*Source: [device.ts:143](../../../../../../template/packages/cli/src/commands/device.ts#L143)*

### `answersLoopback(host)`

*Takes `host` (text); returns yes/no flag.*

Returns host.startsWith("127.") || host === "0.0.0.0.

*Source: [device.ts:146–148](../../../../../../template/packages/cli/src/commands/device.ts#L146-L148)*

### `loopbackOnly(host)`

*Takes `host` (text); returns text.*

Returns ``--ios and --android open the app at localhost, which a server on --host ${host} does not…`.

*Source: [device.ts:150–152](../../../../../../template/packages/cli/src/commands/device.ts#L150-L152)*

### `executable(binary)`

*Takes `binary` (text); returns text.*

Returns whether the process' platform is `"win32" ? `${binary}.exe` : binary`.

*Source: [device.ts:154–156](../../../../../../template/packages/cli/src/commands/device.ts#L154-L156)*

### `onPath(binary)`

*Takes `binary` (text); returns yes/no flag.*

Checks whether any item in `(process.env.PATH ?? "").split(path.delimiter)` satisfies the directory is not "" and `fs.existsSync(path.join(dir, executa…`.

*Source: [device.ts:158–160](../../../../../../template/packages/cli/src/commands/device.ts#L158-L160)*

### `androidSdk()`

*Returns `AndroidSdk`.*

- Sets the sdk to whether `process.env.ANDROID_HOME` or `process.env.ANDROID_SDK_ROOT` or `path.join(os.homedir(),…`.
- Helper **`tool(dir, binary)`** — Builds a temporary path alongside the destination, then returns `fs.existsSync(inSdk) ? inSdk : binary`.
- Returns an object containing `adb` and `emulator`.

*Source: [device.ts:162–169](../../../../../../template/packages/cli/src/commands/device.ts#L162-L169)*

### `execute(file, args, options?)`

*Takes `file` (text), `args` (list of text), and optional `options` (`{ readonly cwd?: string; readonly maxBuffer?: number; reado…`); asynchronously returns `Ran`.*

Returns `new Promise((resolve) => { execFile(file, args, { encoding: "utf8", ...options, timeout: …`.

*Source: [device.ts:171–177](../../../../../../template/packages/cli/src/commands/device.ts#L171-L177)*

### `must(file, args, timeout?)`

*Takes `file` (text), `args` (list of text), and optional `timeout` (number); asynchronously returns text.*

Awaits `execute(file, args, timeout === undefined ? {} : { timeout })`, throws `Refusal` if the ran's ok is missing, and returns the ran's out.

*Source: [device.ts:179–183](../../../../../../template/packages/cli/src/commands/device.ts#L179-L183)*

### `lines(content)`

*Takes `content` (text); returns list of text.*

Filters `content.split("\n").map((line) => line.trim())` to items where the line is not "".

*Source: [device.ts:185–187](../../../../../../template/packages/cli/src/commands/device.ts#L185-L187)*

### `serialsIn(listing, states)`

*Takes `listing` (text) and `states` (list of text); returns list of text.*

Transforms each item of `lines(listing).map((line) => line.split(/\s+/)).filter(([, state = ""]) => states.includes(state))`.

*Source: [device.ts:189–191](../../../../../../template/packages/cli/src/commands/device.ts#L189-L191)*

### `reverseArgs(serial, port)`

*Takes `serial` (text) and `port` (number); returns list of text.*

Returns `["-s", serial, "reverse", `tcp:${String(port)}`, `tcp:${String(port)}`]`.

*Source: [device.ts:193–195](../../../../../../template/packages/cli/src/commands/device.ts#L193-L195)*

### `forwardAttached(sdk, ports, serials, already, complain)`

*Takes `sdk` (`AndroidSdk`), `ports` (`NonEmpty<number>`), `serials` (list of text), `already` (set of text), and `complain` (function returning nothing); asynchronously returns set of text.*

- Sets the forwarded to `new Set<string>()`.
- Walks through each serial in the serials:
  - Sets the failed to nothing (`undefined`) when the already already contains the serial, otherwise `(await Promise.all(ports.map((port) => execute(sd…`.
  - When the failed is missing:
    - Adds the serial to the forwarded.
  - Otherwise:
    - Calls `complain(`adb could not forward ${serial}: ${failed.err}\n`)`.
- Returns the forwarded.

*Source: [device.ts:197–205](../../../../../../template/packages/cli/src/commands/device.ts#L197-L205)*

### `quoteShellArg(value)`

*Takes `value` (text); returns text.*

Returns `SAFE_ADB_SHELL_WORD.test(value) ? value : `'${value.replaceAll("'", "'\\''")}'``.

*Source: [device.ts:212–214](../../../../../../template/packages/cli/src/commands/device.ts#L212-L214)*

### `trackedListings()`

*Returns function returning list of text.*

```mermaid
flowchart TD
    s1(["trackedListings"])
    s2["Set pending"]
    s1 --> s2
    s3["pending += chunk"]
    s2 --> s3
    s4["Set whole"]
    s3 --> s4
    s5["For pending.length = 4"]
    s4 --> s5
    s6(["Return whole"])
    s5 --> s6
```

- Sets the pending to "".
- Updates `pending += chunk`.
- Sets the whole to an empty list.
- While the pending's length is at least 4:
  - Calls `pending.slice(0, 4)`.
  - When `!HEX_LENGTH.test(header)`:
    - Calls `pending.indexOf("\n")`.
    - If the newline is below 0, exits the loop.
    - Updates the pending to `pending.slice(newline + 1)`.
    - Skips to the next iteration.
  - Sets the end to `4 + Number.parseInt(header, 16)`.
  - If the pending's length is below the end, exits the loop.
  - Appends `pending.slice(4, end)` to the whole.
  - Updates the pending to `pending.slice(end)`.
- Returns the whole.

*Source: [device.ts:216–236](../../../../../../template/packages/cli/src/commands/device.ts#L216-L236)*

### `proxyPorts(proxy)`

*Takes `proxy` (`ViteDevServer["config"]["server"]["proxy"]`); returns list of number.*

Returns `[...new Set(Object.values(proxy ?? {}).flatMap((entry) => { const target = typeof entry =…`.

*Source: [device.ts:238–244](../../../../../../template/packages/cli/src/commands/device.ts#L238-L244)*

### `simulators(listed)`

*Takes `listed`; returns list of `Simulator`.*

Sets the devices to whether the listed is an object and the listed is set and `"devices" in listed` and `typeof list…`, then transforms each item of `Object.entries(devices)
    .flatMap(([runtime, entries]: [string, unknown]) => {
      const version = /SimRuntime\.iOS-(\d+)-(\d+)$/.exec(runtime);
      if (version === null || !Array.isArray(entries)) return [];
      return entries.flatMap((entry: unknown) => {
        const { udid, name, state } = typeof entry === "object" && entry !== null ? entry as Record<string, unknown> : {};
        return typeof udid === "string" && typeof name === "string" ? [{ udid, name, booted: state === "Booted", ios: Number(version[1]) * 1000 + Number(version[2]) }] : [];
      });
    })
    .sort((a, b) => b.ios - a.ios)`.

*Source: [device.ts:246–259](../../../../../../template/packages/cli/src/commands/device.ts#L246-L259)*

### `chooseSimulator(available, current, target)`

*Takes `available` (list of `Simulator`), `current` (optional text), and `target` (optional text); returns `Simulator`.*

```mermaid
flowchart TD
    s1(["chooseSimulator"])
    s2["Set named(list)"]
    s1 --> s2
    s3{"the target is present?"}
    s2 --> s3
    s4["Filters available ((simulator) = simulator.…"]
    s3 -- "Yes" --> s4
    s5["Filters available ((simulator) = simulator.bo…"]
    s3 --> s5
    s6{"the booted's length exceeds 1?"}
    s5 --> s6
    s7["Fail: Refusal"]
    s6 -- "Yes" --> s7
    s8["Set found"]
    s6 --> s8
    s9{"the found is missing?"}
    s8 --> s9
    s10["Fail: Refusal"]
    s9 -- "Yes" --> s10
    s11(["Return found"])
    s9 --> s11
```

- Helper **`named(list)`** — Joins `list.map((simulator) => `${simulator.name} (${simulator.udid})`)` with ", ".
- When the target is present:
  - Filters the available to items whose udid matches `target || simulator.name …`.
  - Sets the found to `matches.find((simulator) => simulator.booted)` (falling back to the first item in the matches).
  - Throws `Refusal` if the found is missing.
  - Returns the found.
- Filters the available to items where `simulator.booted`.
- Throws `Refusal` if the booted's length exceeds 1.
- Sets the found to `booted[0] ?? available.find((simulator) => simulator.udid === current) ?? available…`.
- Throws `Refusal` if the found is missing.
- Returns the found.

*Source: [device.ts:261–274](../../../../../../template/packages/cli/src/commands/device.ts#L261-L274)*

### `chooseIos(target)`

*Takes `target` (optional text); asynchronously returns `Choice`.*

- Awaits `execute("xcrun", ["simctl", "list", "devices", "available", "--json"])`.
- Throws `Refusal` if the listed's ok is missing.
- Sets the parsed to nothing (`undefined`).
- Tries the following:
  - Updates the parsed to `JSON.parse(listed.out) as unknown`.
  If `error (error)` occurs:
    - Sets the detail to the error's message when `error instanceof Error`, otherwise `String(error)`.
    - Throws `Refusal`.
- Sets the current to whether the target is `undefined ? (await execute("defaults", ["read", "com.apple.iphonesimulat…`.
- Returns an object containing `platform` and `simulator`.

*Source: [device.ts:276–288](../../../../../../template/packages/cli/src/commands/device.ts#L276-L288)*

### `chooseAndroid(target)`

*Takes `target` (optional text); asynchronously returns `Choice`.*

```mermaid
flowchart TD
    s1(["chooseAndroid"])
    s2["androidSdk()"]
    s1 --> s2
    s3["execute(sdk.adb, [devices])"]
    s2 --> s3
    s4{"the listed's ok is missing?"}
    s3 --> s4
    s5["Fail: Refusal"]
    s4 -- "Yes" --> s5
    s6["serialsIn(listed.out, [device, offline])"]
    s4 --> s6
    s7["concurrent"]
    s6 --> s7
    s8["Filters lines((await execute(sdk.emulator, [-…"]
    s7 --> s8
    s9["Set choose(device)"]
    s8 --> s9
    s10["Finds the matching item in attached ((device)…"]
    s9 --> s10
    s11{"the running is present?"}
    s10 --> s11
    s12["choose({ kind: attached, serial: running.se…"]
    s11 -- "Yes" --> s12
    s13["Finds the matching item in attached ((device)…"]
    s11 --> s13
    s14{"the target is present and avds.includes(tar…?"}
    s13 --> s14
    s15["Fail: Refusal"]
    s14 -- "Yes" --> s15
    s16{"the target is set and avds.includes(target)?"}
    s14 --> s16
    s17["choose({ kind: avd, name: target })"]
    s16 -- "Yes" --> s17
    s18["Set listing"]
    s16 --> s18
    s19{"the target is present?"}
    s18 --> s19
    s20["Fail: Refusal"]
    s19 -- "Yes" --> s20
    s21["Set [only, ...more]"]
    s19 --> s21
    s22{"the only is present and the more is empty?"}
    s21 --> s22
    s23["choose({ kind: attached, serial: only.seria…"]
    s22 -- "Yes" --> s23
    s24["Set [avd, ...moreAvds]"]
    s22 --> s24
    s25{"the only is missing and the avd is present …?"}
    s24 --> s25
    s26["choose({ kind: avd, name: avd })"]
    s25 -- "Yes" --> s26
```

- Calls `androidSdk()`.
- Awaits `execute(sdk.adb, ["devices"])`.
- Throws `Refusal` if the listed's ok is missing.
- Calls `serialsIn(listed.out, ["device", "offline"])`.
- Runs `serials.map(async (serial) => { if (!serial.startsWith("emu…` concurrently.
- Filters `lines((await execute(sdk.emulator, ["-list-avds"])).out)` to items where `/^[\w.-]+$/.test(line)`.
- Helper **`choose(device)`** — Returns `{ platform: "android", sdk, device }`.
- Finds the entry in the attached whose serial matches `target || device.name === tar…`.
- If the running is present, delegates to `choose({ kind: "attached", serial: running.serial, name: running.name ?? running.serial…`.
- Finds the entry in the attached whose name matches undefined.
- Throws `Refusal` if the target is present and `avds.includes(target)` and the unnamed is present.
- If the target is set and `avds.includes(target)`, delegates to `choose({ kind: "avd", name: target })`.
- Sets the listing to ``attached: ${attached.map((device) => device.serial).join(", ") || "none"}; AVDs: $…`.
- Throws `Refusal` if the target is present.
- Sets `[only, ...more]` to the attached.
- If the only is present and the more is empty, delegates to `choose({ kind: "attached", serial: only.serial, name: only.name ?? only.serial })`.
- Sets `[avd, ...moreAvds]` to the avds.
- If the only is missing and the avd is present and the more avds is empty, delegates to `choose({ kind: "avd", name: avd })`.
- Throws `Refusal` if the only is missing and the avd is missing.
- Throws `Refusal`.

*Source: [device.ts:290–317](../../../../../../template/packages/cli/src/commands/device.ts#L290-L317)*

### `freeConsolePort()`

*Asynchronously returns number.*

- For let port = CONSOLE_PORTS.first; port <= CONSOLE_PORTS.last; port += 2:
  - Returns the port if `!(await accepts("127.0.0.1", port))` and `!(await accepts("127.0.0.1", port + 1))`.
- Throws `Refusal`.

*Source: [device.ts:319–324](../../../../../../template/packages/cli/src/commands/device.ts#L319-L324)*

### `bootAvd(sdk, name)`

*Takes `sdk` (`AndroidSdk`) and `name` (text); asynchronously returns text.*

```mermaid
flowchart TD
    s1(["bootAvd"])
    s2["freeConsolePort()"]
    s1 --> s2
    s3["Set serial"]
    s2 --> s3
    s4["Builds path from fs.mkdtempSync(path.join(os.…"]
    s3 --> s4
    s5["fs.openSync(log, wx)"]
    s4 --> s5
    s6["spawn(sdk.emulator, [-avd, name, -port, Strin…"]
    s5 --> s6
    s7["fs.closeSync(output)"]
    s6 --> s7
    s8["emulator.unref()"]
    s7 --> s8
    s9["Set stop()"]
    s8 --> s9
    s10["Set failSpawn()"]
    s9 --> s10
    s11["Set ended"]
    s10 --> s11
    s12["emulator.once(exit, stop)"]
    s11 --> s12
    s13["emulator.once(error, failSpawn)"]
    s12 --> s13
    s14["Set waiting"]
    s13 --> s14
    s15["concurrent"]
    s14 --> s15
    s16["emulator.off(exit, stop)"]
    s15 --> s16
    s17["emulator.off(error, failSpawn)"]
    s16 --> s17
    s18{"kind in booted?"}
    s17 --> s18
    s19["waiting.abort()"]
    s18 -- "Yes" --> s19
    s20{"the booted's ok is missing?"}
    s18 --> s20
    s21["Fail: Refusal"]
    s20 -- "Yes" --> s21
    s22(["Return serial"])
    s20 --> s22
```

- Awaits `freeConsolePort()`.
- Sets the serial to ``emulator-${String(port)}``.
- Builds a temporary path alongside the destination.
- Calls `fs.openSync(log, "wx")`.
- Calls `spawn(sdk.emulator, ["-avd", name, "-port", String(port)], { detached: true, stdio: ["i…`.
- Calls `fs.closeSync(output)`.
- Calls `emulator.unref()`.
- Helper **`stop()`** — Returns nothing (`undefined`).
- Helper **`failSpawn()`** — Returns nothing (`undefined`).
- Sets the ended to whether `new Promise` is below `{ readonly kind: "stopped" } | { readonly kind: "error"; readonly error…`.
- Calls `emulator.once("exit", stop)`.
- Calls `emulator.once("error", failSpawn)`.
- Sets the waiting to `new AbortController()`.
- Races `[execute(sdk.adb, ["-s", serial, "wait-for-device", "shell"…` and takes whichever finishes first.
- Calls `emulator.off("exit", stop)`.
- Calls `emulator.off("error", failSpawn)`.
- When `"kind" in booted`:
  - Calls `waiting.abort()`.
  - Throws `Refusal` if the booted is an error.
  - Throws `Refusal`.
- Throws `Refusal` if the booted's ok is missing.
- Returns the serial.

*Source: [device.ts:326–353](../../../../../../template/packages/cli/src/commands/device.ts#L326-L353)*

### `unlockByLaunching(udid, app)`

*Takes `udid` (text) and `app` (text); asynchronously returns text.*

Delegates to `must("xcrun", ["simctl", "launch", udid, app])`.

*Source: [device.ts:355–357](../../../../../../template/packages/cli/src/commands/device.ts#L355-L357)*

### `boot(choice)`

*Takes `choice` (`Choice`); asynchronously returns `Booted`.*

- When the choice's platform is "ios":
  - Sets `{ udid, name, booted }` to the choice's simulator.
  - Awaits `must("xcrun", ["simctl", "bootstatus", udid, "-b"], BOOT_MS)`.
  - Awaits `must("open", ["-a", "Simulator", "--args", "-CurrentDeviceUDID", udid])`.
  - Returns an object containing `platform`, `device`, and `name`.
- Sets `{ sdk, device }` to the choice.
- Returns an object containing `platform`, `sdk`, and `name` if the device is an avd.
- Awaits `must(sdk.adb, ["-s", device.serial, "wait-for-device", "shell", ANDROID_BOOTED], BOOT_M…`.
- Returns an object containing `platform`, `sdk`, `name`, and `booted`.

*Source: [device.ts:359–370](../../../../../../template/packages/cli/src/commands/device.ts#L359-L370)*

### `show(booted, ports, url)`

*Takes `booted` (`Booted`), `ports` (`NonEmpty<number>`), and `url` (text); asynchronously returns `Opened`.*

```mermaid
flowchart TD
    s1(["show"])
    s2{"the booted's platform is ios?"}
    s1 --> s2
    s3["unlockByLaunching(booted.device, IOS_BROWSE…"]
    s2 -- "Yes" --> s3
    s4(["Return { platform: booted.platform, device…"])
    s2 --> s4
```

- When the booted's platform is "ios":
  - Awaits `unlockByLaunching(booted.device, IOS_BROWSER)`.
  - Awaits `must("xcrun", ["simctl", "openurl", booted.device, url])`.
- Otherwise:
  - Walks through each port in the ports:
    - Awaits `must(booted.sdk.adb, reverseArgs(booted.device, port))`.
  - Awaits `must(booted.sdk.adb, ["-s", booted.device, "shell", "am", "start", "-a", "android.inten…`.
  - Throws `Refusal` if `started.includes("Error")`.
- Returns an object containing `platform`, `device`, `name`, and `booted`.

*Source: [device.ts:372–382](../../../../../../template/packages/cli/src/commands/device.ts#L372-L382)*

### `validateCapacitor(flags, app, appDir, platforms)`

*Takes `flags` (`DeviceFlags`), `app` (text), `appDir` (text), and `platforms` (list of `Platform`); returns optional `CommandResult`.*

```mermaid
flowchart TD
    s1(["validateCapacitor"])
    s2{"the flags' capacitor is missing?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4{"the platforms is empty?"}
    s2 --> s4
    s5["Return { ok: false, message: --capacitor re…"]
    s4 -- "Yes" --> s5
    s6{"detectNativeMode(appDir) is not capacitor?"}
    s4 --> s6
    s7["Return { ok: false, message: No Capacitor c…"]
    s6 -- "Yes" --> s7
    s8{"flags.ios and the process' platform is not …?"}
    s6 --> s8
    s9["Return { ok: false, message: Capacitor --io…"]
    s8 -- "Yes" --> s9
    s10(["Return undefined"])
    s8 --> s10
```

Returns nothing (`undefined`) if the flags' capacitor is missing, returns an object containing `ok`, `message`, and `exitCode` if the platforms is empty, returns an object containing `ok`, `message`, `ts`, and `json` if `detectNativeMode(appDir)` is not "capacitor", and returns an object containing `ok`, `message`, and `exitCode` when `flags.ios` and the process' platform is not "darwin", otherwise returns nothing (`undefined`).

*Source: [device.ts:384–390](../../../../../../template/packages/cli/src/commands/device.ts#L384-L390)*

### `showCapacitor(booted, ports, url, appDir, rootDir, host)`

*Takes `booted` (`Booted`), `ports` (`NonEmpty<number>`), `url` (text), `appDir` (text), `rootDir` (text), and `host` (optional text); asynchronously returns `Opened`.*

```mermaid
flowchart TD
    s1(["showCapacitor"])
    s2{"the booted's platform is android?"}
    s1 --> s2
    s3["Handle branch"]
    s2 -- "Yes" --> s3
    s4["Protected scope + error handlers"]
    s2 --> s4
    s5(["Return { platform: booted.platform, device…"])
    s4 --> s5
```

- When the booted's platform is "android":
  - Walks through each port in the ports:
    - Awaits `must(booted.sdk.adb, reverseArgs(booted.device, port))`.
- Tries the following:
  - Awaits `runNativeDevice({ appDir, mode: "capacitor", platform: booted.platform, serverUrl: url,…`.
  If `error (error)` occurs:
    - Throws `Refusal` if `error instanceof NativeDeviceError`.
    - Throws `error`.
- Returns an object containing `platform`, `device`, `name`, and `booted`.

*Source: [device.ts:392–420](../../../../../../template/packages/cli/src/commands/device.ts#L392-L420)*

### `portState(baseUrl, host, port, root)`

*Takes `baseUrl` (text), `host` (text), `port` (number), and `root` (text); asynchronously returns `PortState`.*

```mermaid
flowchart TD
    s1(["portState"])
    s2{"!(await accepts(host, port))?"}
    s1 --> s2
    s3["Return (await accepts(localhost, port)) ? t…"]
    s2 -- "Yes" --> s3
    s4{"(await appDirAt(baseUrl)) is not the root?"}
    s2 --> s4
    s5["Return taken"]
    s4 -- "Yes" --> s5
    s6{"the host does not start with 127.?"}
    s4 --> s6
    s7["Return ours"]
    s6 -- "Yes" --> s7
    s8(["Return (await Promise.all(lanAddresses().m…"])
    s6 --> s8
```

Returns (await accepts("localhost", port)) ? "taken" : "free if `!(await accepts(host, port))`, returns "taken" if `(await appDirAt(baseUrl))` is not the root, and returns "ours" when the host does not start with "127.", otherwise returns `(await Promise.all(lanAddresses().map((address) => accepts(address, port)))).some(Boolean…`.

*Source: [device.ts:422–427](../../../../../../template/packages/cli/src/commands/device.ts#L422-L427)*

### `choosePort(candidates, state)`

*Takes `candidates` (list of number) and `state` (function returning async `PortState`); asynchronously returns `Picked`.*

- Runs `candidates.map(state)` concurrently.
- Sets the ours to `candidates[settled.indexOf("ours")]`.
- Returns a `"chosen"` record with `port` and `reused` if the ours is present.
- Sets the free to `candidates[settled.indexOf("free")]`.
- Returns whether the free is `undefined ? { kind: "none", states: settled } : { kind: "chosen", port: free, re…`.

*Source: [device.ts:429–435](../../../../../../template/packages/cli/src/commands/device.ts#L429-L435)*

### `bonjourName()`

*Asynchronously returns optional text.*

Sets the named to whether the process' platform is `"darwin" ? (await execute("scutil", ["--get", "LocalHostName"]…`, then returns `SAFE_BONJOUR_LABEL.test(named) ? `${named}.local` : undefined`.

*Source: [device.ts:437–440](../../../../../../template/packages/cli/src/commands/device.ts#L437-L440)*

### `certificate(rootDir, names)`

*Takes `rootDir` (text) and `names` (list of text); asynchronously returns `Certificate`.*

```mermaid
flowchart TD
    s1(["certificate"])
    s2["Builds path from rootDir / .cache / device-tls"]
    s1 --> s2
    s3["Builds path from dir / key.pem"]
    s2 --> s3
    s4["Builds path from dir / cert.pem"]
    s3 --> s4
    s5["Set read()"]
    s4 --> s5
    s6["Set covers(made)"]
    s5 --> s6
    s7{"fs.existsSync(keyFile) and fs.existsSync(ce…?"}
    s6 --> s7
    s8["Handle branch"]
    s7 -- "Yes" --> s8
    s9["Creates directory dir"]
    s7 --> s9
    s10["Joins names.map((name) = ${net.isIPv4(name) ?…"]
    s9 --> s10
    s11["execute(openssl, [ req, -x509, -newkey, ec, -…"]
    s10 --> s11
    s12{"the made's ok is missing?"}
    s11 --> s12
    s13["Fail: Refusal"]
    s12 -- "Yes" --> s13
    s14{"the process' platform is not win32?"}
    s12 --> s14
    s15["fs.chmodSync(keyFile, 0o600)"]
    s14 -- "Yes" --> s15
    s16["read()"]
    s14 --> s16
```

- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Helper **`read()`** — Returns an object containing `key` and `cert`.
- Helper **`covers(made)`** — Returns whether `made.ca` and `made.validToDate.getTime()` exceeds `Date.now() + CERT_RENEW_MARGIN_MS` and `names.every(…`.
- When `fs.existsSync(keyFile)` and `fs.existsSync(certFile)`:
  - Sets the reusable to nothing (`undefined`).
  - Tries to updates the reusable to `covers(new X509Certificate(fs.readFileSync(certFile)))`; if that fails, updates the reusable to false.
  - When the reusable exists:
    - If the process' platform is not "win32", calls `fs.chmodSync(keyFile, 0o600)`.
    - Delegates to `read()`.
- Creates directory `dir`.
- Joins `names.map((name) => `${net.isIPv4(name) ? "IP" : "DNS"}:${name}`)` with ",".
- Awaits `execute("openssl", [ "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:pr…`.
- Throws `Refusal` if the made's ok is missing.
- If the process' platform is not "win32", calls `fs.chmodSync(keyFile, 0o600)`.
- Delegates to `read()`.

*Source: [device.ts:442–491](../../../../../../template/packages/cli/src/commands/device.ts#L442-L491)*

### `buildDependencies(rootDir, name)`

*Takes `rootDir` (text) and `name` (text); asynchronously returns optional text.*

- Calls `createRequire(path.join(rootDir, "package.json")).resolve("turbo/bin/turbo")`.
- Sets the tasks to `readJsonRecord(path.join(rootDir, "turbo.json"))?.tasks`.
- Sets the generated to `["//#gen"]` when the tasks is an object and the tasks is set and `"//#gen" in tasks`, otherwise an empty list.
- Awaits `execute(process.execPath, [turbo, "run", ...generated, "build", `--filter=${name}^...`,…`.
- Returns `built.ok ? undefined : `${built.out}${built.err}`.trim()`.

*Source: [device.ts:493–499](../../../../../../template/packages/cli/src/commands/device.ts#L493-L499)*

### `fileDigest(file)`

*Takes `file` (text); returns optional text.*

- Tries the following:
  - Returns nothing (`undefined`) if `!fs.statSync(file).isFile()`.
  - Delegates to `createHash("sha256").update(fs.readFileSync(file)).digest("hex")`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [device.ts:501–508](../../../../../../template/packages/cli/src/commands/device.ts#L501-L508)*

### `isWatchedSpecRelative(relative)`

*Takes `relative` (text); returns yes/no flag.*

Returns whether the relative is not "" and the relative does not start with ".." and the relative is not absolute and `relative !…`.

*Source: [device.ts:510–516](../../../../../../template/packages/cli/src/commands/device.ts#L510-L516)*

### `snapshotSpecDigests(specs)`

*Takes `specs` (text); returns map from text to text.*

```mermaid
flowchart TD
    s1(["snapshotSpecDigests"])
    s2["Set digests"]
    s1 --> s2
    s3["For each rel in fs.globSync(**/*, { cwd: spec…"]
    s2 --> s3
    s4(["Return digests"])
    s3 --> s4
```

- Sets the digests to `new Map<string, string>()`.
- Walks through each direction in `fs.globSync("**/*", { cwd: specs })`:
  - Joins `rel.split(path.sep)` with "/".
  - When the normalized is watched spec relative:
    - Calls `fileDigest(path.join(specs, rel))`.
    - If the digest is present, saves the normalized in the digests.
- Returns the digests.

*Source: [device.ts:518–527](../../../../../../template/packages/cli/src/commands/device.ts#L518-L527)*

### `regenerateOnSave(rootDir, dir, complain)`

*Takes `rootDir` (text), `dir` (text), and `complain` (function returning nothing); returns optional `{ readonly dir: string; readonly stop: () => void; }`.*

```mermaid
flowchart TD
    s1(["regenerateOnSave"])
    s2["Builds path from rootDir / dir"]
    s1 --> s2
    s3["resolveBinCommand(rootDir, spec, vibestack)"]
    s2 --> s3
    s4{"the spec is missing or !fs.existsSync(specs)?"}
    s3 --> s4
    s5["Return undefined"]
    s4 -- "Yes" --> s5
    s6["Set running"]
    s4 --> s6
    s7["Set queued"]
    s6 --> s7
    s8["Set generate()"]
    s7 --> s8
    s9["snapshotSpecDigests(specs)"]
    s8 --> s9
    s10["Set pending"]
    s9 --> s10
    s11["Set cancel"]
    s10 --> s11
    s12["Effect.sync(() = { const [relative] = pending…"]
    s11 --> s12
    s13["fs.watch(specs, { recursive: true, persistent…"]
    s12 --> s13
    s14["Set watcher.on(error)"]
    s13 --> s14
    s15["service_impl"]
    s14 --> s15
```

- Builds a temporary path alongside the destination.
- Calls `resolveBinCommand(rootDir, "spec", "vibestack")`.
- Returns nothing (`undefined`) if the spec is missing or `!fs.existsSync(specs)`.
- Sets the running to nothing (`undefined`).
- Sets the queued to false.
- Helper **`generate()`:**
  - When the running is present:
    - Updates the queued to true.
    - Returns.
  - Calls `spawn(spec.command, [...spec.prefixArgs, "gen", "--if-valid"], { cwd: rootDir, stdio: […`.
  - Updates the running to the generating.
  - Calls `text(generating.stderr)`.
  - Helper **`generating.once("error")`** — Calls `complain(`spec gen did not start: ${error.message}\n`)`.
  - Helper **`generating.once("close")`:**
    - Updates the running to nothing (`undefined`).
    - If the code is set and the code exceeds 0, reads `void said.then((err) => { complain(`spec gen: ${err.trim()}\n`); })`.
    - Returns if the queued is missing.
    - Updates the queued to false.
    - Calls `generate()`.
- Calls `snapshotSpecDigests(specs)`.
- Sets the pending to `new Set<string | undefined>()`.
- Sets the cancel to nothing (`undefined`).
- Calls `Effect.sync(() => { const [relative] = pending.size === 1 ? pending : []; pending.clear…`.
- Calls `fs.watch(specs, { recursive: true, persistent: false }, (event, file) => { const relati…`.
- Helper **`watcher.on("error")`** — Calls `complain(`spec watch: ${error.message}\n`)`.
- **`stop()`:**
  - Closes the watcher.
  - Calls `cancel?.()`.
  - Updates the queued to false.
  - Calls `running?.kill()`.

*Source: [device.ts:529–590](../../../../../../template/packages/cli/src/commands/device.ts#L529-L590)*

### `unforward(sdk, ports, serials)`

*Takes `sdk` (`AndroidSdk`), `ports` (`NonEmpty<number>`), and `serials` (`Iterable<string>`).*

- Walks through each serial in the serials:
  - Walks through each port in the ports:
    - Calls `spawnSync(sdk.adb, ["-s", serial, "reverse", "--remove", `tcp:${String(port)}`], { stdi…`.

*Source: [device.ts:592–596](../../../../../../template/packages/cli/src/commands/device.ts#L592-L596)*

### `keepForwarding(sdk, ports, present, complain)`

*Accepts props `sdk`, `ports`, `present`, and `complain` (function returning nothing); returns function returning async completion.*

- Calls `Promise.resolve(present)`.
- Sets the stopped to false.
- Sets the why to "".
- Calls `trackedListings()`.
- Calls `spawn(sdk.adb, ["track-devices"], { stdio: ["ignore", "pipe", "ignore"] })`.
- Helper **`tracker.once("error")`** — Updates the why to ``: ${error.message}``.
- Helper **`tracker.once("close")`** — If the stopped is missing, calls `complain(`adb track-devices stopped, so a phone attached from now on is not forwarded${…`.
- Helper **`tracker.stdout.setEncoding("utf8").on("data")`:**
  - Walks through each listing in `listings(chunk)`:
    - Updates the forwards to `forwards.then((already) => (stopped ? already : forwardAtta…`.
- Updates the stopped to true.
- Calls `tracker.kill()`.
- Delegates to `forwards.then((last) => { unforward(sdk, ports, last); })`.

*Source: [device.ts:598–618](../../../../../../template/packages/cli/src/commands/device.ts#L598-L618)*

### `own(ctx, inline, specDir, forwarding)`

*Takes `ctx` (`CliContext`), `inline` (`InlineConfig`), `specDir` (text), and `forwarding` (`Forwarding`); asynchronously returns `Owned`.*

```mermaid
flowchart TD
    s1(["own"])
    s2["import(vite)"]
    s1 --> s2
    s3["createServer(inline)"]
    s2 --> s3
    s4["Set generating"]
    s3 --> s4
    s5["Set forget()"]
    s4 --> s5
    s6["Set stop()"]
    s5 --> s6
    s7["Set stopAndExit()"]
    s6 --> s7
    s8["Protected scope + error handlers"]
    s7 --> s8
    s9["For each signal in SIGNALS"]
    s8 --> s9
    s10["service_impl"]
    s9 --> s10
```

- Awaits `import("vite")`.
- Awaits `createServer(inline)`.
- Sets the generating to nothing (`undefined`).
- Helper **`forget()`** — Calls `unforward(forwarding.sdk, forwarding.ports, forwarding.present)`.
- Helper **`stop()`:**
  - Walks through each signal in the signals (`SIGNALS`):
    - Calls `process.off(signal, stopAndExit)`.
  - Calls `generating?.stop()`.
  - Runs with guaranteed cleanup:
    - Awaits `forget()`.
    Always afterwards: closes the server.
- Helper **`stopAndExit()`** — Reads `void stop().finally(() => { process.exit(0); })`.
- Tries the following:
  - Updates the generating to `regenerateOnSave(ctx.rootDir, specDir, ctx.io.writeErr)`.
  - Awaits `server.listen()`.
  If `error (error)` occurs:
    - Awaits `stop()`.
    - Throws `error`.
- Walks through each signal in the signals (`SIGNALS`):
  - Calls `process.once(signal, stopAndExit)`.
- **`track(complain)`** — Updates the forget to `keepForwarding(forwarding, complain)`.

*Source: [device.ts:620–648](../../../../../../template/packages/cli/src/commands/device.ts#L620-L648)*

### `formatDevice(server, shown)`

*Takes `server` (`DeviceServer`) and `shown` (`Shown`); returns list of text.*

Sets the hinted to `shown.hints ? PLATFORMS.filter((platform) => (platform !== "ios" || process.platfor…`, then returns `[ shown.qr, "", ...server.urls, ...(server.bonjour === undefined ? [] : [`By this compute…`.

*Source: [device.ts:650–666](../../../../../../template/packages/cli/src/commands/device.ts#L650-L666)*

### `serve(flags, ctx)`

*Takes `flags` (`DeviceFlags`) and `ctx` (`CliContext`); asynchronously returns `CommandResult`.*

- Sets the app to flags.app ?? "apps/app.
- Resolves path from `ctx.rootDir` / `app`.
- Sets the port to nothing (`undefined`) when the flags' port is missing, otherwise `Number(flags.port)`.
- Returns an object containing `ok` and `message` if the port is set and `!(Number.isInteger(port) && port > 0 && port < 65536)`.
- Returns an object containing `ok`, `message`, and `exitCode` if the flags' host is present and the flags' host is not an i pv4.
- Sets the name to `readJsonRecord(path.join(appDir, "package.json"))?.name`.
- Returns an object containing `ok`, `message`, `app`, and `exitCode` if the name is not a string.
- Filters the platforms (`PLATFORMS`) to items where `flags[platform]`.
- Returns an object containing `ok` and `message` if the flags' target is present and the platforms' length is not 1.
- Returns an object containing `ok`, `message`, and `exitCode` if the platforms is non-empty and the flags' host is present and `!answersLoopback(flags.host)`.
- Returns an object containing `ok` and `message` if the platforms is non-empty and `flags.https`.
- Calls `validateCapacitor(flags, app, appDir, platforms)`.
- Returns the cap error if the cap error is present.
- Sets the spec directory to `(await import("vibestack/config")).loadConfig(ctx.rootDir).spec.dir`.
- Awaits `import("uqr")`.
- Sets the choices to an empty list.
- Walks through each platform in the platforms:
  - Appends whether the platform is `"ios" ? await chooseIos(flags.target) : await …` to the choices.
- Sets the everywhere to whether the flags' host is missing or the flags' host is the every address (`EVERY_ADDRESS`).
- Sets the hosts to `lanAddresses()` when the everywhere exists, otherwise `[flags.host]`.
- Sets `[firstHost = "127.0.0.1", ...otherHosts]` to the hosts.
- Sets the bind host to the flags' host (falling back to whether the hosts' length is `0 ? "127.0.0.1" : EVERY_ADDRESS`).
- Sets the exposed to `!bindHost.startsWith("127.")`.
- Calls `fs.realpathSync(appDir)`.
- Sets the log level to "warn" when `ctx.json`, otherwise "info".
- Awaits `(await import("vite")).resolveConfig({ root, logLevel }, "serve")`.
- Calls `answerAppDir()`.
- Sets the protocol to "https" when `flags.https` or `config.server.https`, otherwise "http".
- Helper **`url(host, at)`** — Returns ``${protocol}://${host}:${String(at)}${config.base}``.
- Takes the smaller of `config.server.port + PORTS_TRIED - 1` and `LAST_PORT`.
- Sets the candidates to whether the port is `undefined ? Array.from({ length: lastTried - config.server.port + 1 }, (_,…`.
- Awaits `choosePort(candidates, (at) => portState(url(firstHost, at), firstHost, at, root))`.
- When the chosen is a none:
  - Returns an object containing `ok` and `message` if the port is present and `chosen.states[0]` is "exposed".
  - Sets the tried to whether the port is `undefined ? `ports ${String(config.server.port)} to ${String(lastTried)} a…`.
  - Returns an object containing `ok`, `message`, `tried`, and `exitCode`.
- Sets the loopback to `await accepts("127.0.0.1", chosen.port)` when `chosen.reused`, otherwise whether the flags' host is `undefined …`.
- Returns an object containing `ok` and `message` if the choices is non-empty and the loopback is missing.
- Calls `url("localhost", chosen.port)`.
- Sets the ports to `[chosen.port, ...proxyPorts(config.server.proxy).filter((proxied) => proxied !== ch…`.
- Calls `androidSdk()`.
- Sets the usb to whether the loopback exists and the sdk's adb is absolute or `onPath(sdk.adb)`.
- Sets the bonjour to `await bonjourName()` when the everywhere exists and the exposed exists, otherwise nothing (`undefined`).
- Sets the secured to nothing (`undefined`).
- When the chosen's reused is missing:
  - Updates the secured to `flags.https ? await certificate(ctx.rootDir, [...new Set(["…`.
  - If the ctx's JSON is missing, calls `ctx.io.writeErr(`Building what ${app} uses...\n`)`.
  - Awaits `buildDependencies(ctx.rootDir, name)`.
  - Returns an object containing `ok`, `message`, `app`, `failed`, and `exitCode` if the failed is present.
- Sets the devices to an empty list.
- Walks through each choice in the choices:
  - Appends `await boot(choice)` to the devices.
- Sets the made to `new Set(devices.flatMap((device) => (device.platform === "android" ? [device.device…`.
- Sets the owned to nothing (`undefined`).
- If the chosen's reused is missing, updates the owned to `await own(ctx, { root, clearScreen: false, logLevel, plugin…`.
- Tries the following:
  - Sets the opened to an empty list.
  - Walks through each device in the devices:
    - Appends `await (flags.capacitor ? showCapacitor(device, ports, local…` to the opened.
  - Sets the found to `usb ? await forwardAttached(sdk, ports, serialsIn((await execute(sdk.adb, ["devices…`.
  - Walks through each serial in the found:
    - Adds the serial to the made.
  - If the usb exists, calls `owned?.track(ctx.io.writeErr)`.
  - Sets `[first, ...moreOpened]` to the opened.
  - Transforms each item of `[...made]`.
  - Calls `quoteShellArg(sdk.adb)`.
  - Joins `ports.map((p) => `${adbCmd} reverse tcp:${String(p)} tcp:${String(p)}`)` with " && ".
  - Sets the data to an object containing `app`, `port`, and `urls`.
  - Joins `[...(flags.app === undefined ? [] : [`--app ${flags.app}`]), `--port ${String(chosen.port)}`, ...(flags.host === undefined ? [] : [`--host ${flags.host}`]), ...(flags.capacitor ? ["--capacitor"] : [])]` with " ".
  - Returns an object containing `ok`, `data`, and `qr`.
  If `error (error)` occurs:
    - Awaits `owned?.stop()`.
    - Throws `error`.

*Source: [device.ts:668–781](../../../../../../template/packages/cli/src/commands/device.ts#L668-L781)*

### `runDevice(flags, ctx)`

*Accepts props `flags` (`DeviceFlags`) and `ctx` (`CliContext`); asynchronously returns `CommandResult`.*

Delegates to `serve(flags, ctx).catch((error: unknown) => { if (error instanceof Refusal) return { ok…`.

*Source: [device.ts:783–788](../../../../../../template/packages/cli/src/commands/device.ts#L783-L788)*
