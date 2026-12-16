# device.ts

*Source: [template/packages/cli/src/commands/device.ts](../../../../../../template/packages/cli/src/commands/device.ts) · TypeScript · rev `f5ac8868d9af`*

## Types & Contracts

- **`NonEmpty`** *(type)* — readonly [T, ...T[]] · [device.ts:15](../../../../../../template/packages/cli/src/commands/device.ts#L15)
- **`DeviceFlags`** *(interface)* — readonly `app: string | undefined`, readonly `port: string | undefined`, readonly `host: string | undefined`, readonly `ios: boolean`, readonly `android: boolean`, readonly `capacitor: boolean`, readonly `target: string | undefined`, readonly `https: boolean` · [device.ts:17–26](../../../../../../template/packages/cli/src/commands/device.ts#L17-L26)
- **`UsbForward`** *(interface)* — readonly `command: string`, readonly `url: string` · [device.ts:28–31](../../../../../../template/packages/cli/src/commands/device.ts#L28-L31)
- **`Forwarded`** *(interface)* — readonly `serial: string`, readonly `ports: NonEmpty<number>`, readonly `url: string` · [device.ts:33–37](../../../../../../template/packages/cli/src/commands/device.ts#L33-L37)
- **`Platform`** *(type)* — "ios" | "android" · [device.ts:39](../../../../../../template/packages/cli/src/commands/device.ts#L39)
- **`Opened`** *(interface)* — readonly `platform: Platform`, readonly `device: string`, readonly `name: string`, readonly `booted: boolean`, readonly `url: string` · [device.ts:41–47](../../../../../../template/packages/cli/src/commands/device.ts#L41-L47)
- **`DeviceServer`** *(interface)* — readonly `app: string`, readonly `reused: boolean`, readonly `port: number`, readonly `urls: NonEmpty<string>`, readonly `capacitor?: boolean`, readonly `bonjour?: string`, readonly `warning?: string`, readonly `forwarded?: NonEmpty<Forwarded>`, readonly `usb?: UsbForward`, readonly `opened?: NonEmpty<Opened>` · [device.ts:49–60](../../../../../../template/packages/cli/src/commands/device.ts#L49-L60)
- **`Simulator`** *(interface)* — readonly `udid: string`, readonly `name: string`, readonly `booted: boolean` · [device.ts:62–66](../../../../../../template/packages/cli/src/commands/device.ts#L62-L66)
- **`AndroidSdk`** *(interface)* — readonly `adb: string`, readonly `emulator: string` · [device.ts:68–71](../../../../../../template/packages/cli/src/commands/device.ts#L68-L71)
- **`AndroidChoice`** *(type)* — { readonly kind: "attached"; readonly serial: string; readonly name: string } | { readonly kind: "avd"; readonly name: string } · [device.ts:73–75](../../../../../../template/packages/cli/src/commands/device.ts#L73-L75)
- **`Choice`** *(type)* — { readonly platform: "ios"; readonly simulator: Simulator } | { readonly platform: "android"; readonly sdk: AndroidSdk; readonly device: AndroidChoic… · [device.ts:77–79](../../../../../../template/packages/cli/src/commands/device.ts#L77-L79)
- **`Booted`** *(type)* — { readonly platform: "ios"; readonly device: string; readonly name: string; readonly bo… | { readonly platform: "android"; readonly sdk: AndroidSdk; readonly device: string; read… · [device.ts:81–83](../../../../../../template/packages/cli/src/commands/device.ts#L81-L83)
- **`Forwarding`** *(interface)* — readonly `sdk: AndroidSdk`, readonly `ports: NonEmpty<number>`, readonly `present: ReadonlySet<string>` · [device.ts:85–89](../../../../../../template/packages/cli/src/commands/device.ts#L85-L89)
- **`Certificate`** *(interface)* — readonly `key: Buffer`, readonly `cert: Buffer` · [device.ts:91–94](../../../../../../template/packages/cli/src/commands/device.ts#L91-L94)
- **`Shown`** *(interface)* — readonly `qr: string`, readonly `again: string`, readonly `hints: boolean`, readonly `watched: string | undefined` · [device.ts:96–101](../../../../../../template/packages/cli/src/commands/device.ts#L96-L101)
- **`Owned`** *(interface)* — readonly `stop: () => Promise<void>`, readonly `track: (complain: (msg: string) => void) => void`, readonly `watched: string | undefined` · [device.ts:103–107](../../../../../../template/packages/cli/src/commands/device.ts#L103-L107)
- **`Ran`** *(interface)* — readonly `ok: boolean`, readonly `out: string`, readonly `err: string` · [device.ts:109–113](../../../../../../template/packages/cli/src/commands/device.ts#L109-L113)
- **`Refusal`** *(class)* — extends Error · [device.ts:115–121](../../../../../../template/packages/cli/src/commands/device.ts#L115-L121)
- **`PortState`** *(type)* — "ours" | "exposed" | "taken" | "free" · [device.ts:123](../../../../../../template/packages/cli/src/commands/device.ts#L123)
- **`Picked`** *(type)* — { readonly kind: "chosen"; readonly port: number; readonly reused: boolean } | { readonly kind: "none"; readonly states: readonly PortState[] } · [device.ts:125–127](../../../../../../template/packages/cli/src/commands/device.ts#L125-L127)

## Behavior

### `answersLoopback(host)`

*Takes `host` (`string`); returns `boolean`.*

Returns `host.startsWith("127.") || host === "0.0.0.0"`.

*Source: [device.ts:146–148](../../../../../../template/packages/cli/src/commands/device.ts#L146-L148)*

### `loopbackOnly(host)`

*Takes `host` (`string`); returns `string`.*

Returns ``--ios and --android open the app at localhost, which a server on --host ${host} does not…`.

*Source: [device.ts:150–152](../../../../../../template/packages/cli/src/commands/device.ts#L150-L152)*

### `executable(binary)`

*Takes `binary` (`string`); returns `string`.*

Returns `process.platform === "win32" ? `${binary}.exe` : binary`.

*Source: [device.ts:154–156](../../../../../../template/packages/cli/src/commands/device.ts#L154-L156)*

### `onPath(binary)`

*Takes `binary` (`string`); returns `boolean`.*

Returns the result of `(process.env.PATH ?? "").split(path.delimiter).some((dir) => dir !== "" && fs.existsSyn…`.

*Source: [device.ts:158–160](../../../../../../template/packages/cli/src/commands/device.ts#L158-L160)*

### `androidSdk()`

*Returns `AndroidSdk`.*

Sets `sdk` to `process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || path.join(os.homedir(),…`, sets `tool` to `(dir: string, binary: string) => { const inSdk = path.join(sdk, dir, executable(bin…`, and returns `{ adb: tool("platform-tools", "adb"), emulator: tool("emulator", "emulator") }`.

*Source: [device.ts:162–169](../../../../../../template/packages/cli/src/commands/device.ts#L162-L169)*

### `execute(file, args, options?)`

*Takes `file` (`string`), `args` (`readonly string[]`), and optional `options` (`{ readonly cwd?: string; readonly maxBuffer?: number; reado…`); returns `Promise<Ran>`.*

Returns `new Promise((resolve) => { execFile(file, args, { encoding: "utf8", ...options, timeout: …`.

*Source: [device.ts:171–177](../../../../../../template/packages/cli/src/commands/device.ts#L171-L177)*

### `must(file, args, timeout?)`

*Takes `file` (`string`), `args` (`readonly string[]`), and optional `timeout` (`number`); asynchronously returns `Promise<string>`.*

Awaits `execute(file, args, timeout === undefined ? {} : { timeout })` (as `ran`), throws `Refusal` if `ran.ok` is missing or false, and returns `ran.out`.

*Source: [device.ts:179–183](../../../../../../template/packages/cli/src/commands/device.ts#L179-L183)*

### `lines(content)`

*Takes `content` (`string`); returns `string[]`.*

Returns the result of `content.split("\n").map((line) => line.trim()).filter((line) => line !== "")`.

*Source: [device.ts:185–187](../../../../../../template/packages/cli/src/commands/device.ts#L185-L187)*

### `serialsIn(listing, states)`

*Takes `listing` (`string`) and `states` (`readonly string[]`); returns `string[]`.*

Returns the result of `lines(listing).map((line) => line.split(/\s+/)).filter(([, state = ""]) => states.inclu…`.

*Source: [device.ts:189–191](../../../../../../template/packages/cli/src/commands/device.ts#L189-L191)*

### `reverseArgs(serial, port)`

*Takes `serial` (`string`) and `port` (`number`); returns `string[]`.*

Returns `["-s", serial, "reverse", `tcp:${String(port)}`, `tcp:${String(port)}`]`.

*Source: [device.ts:193–195](../../../../../../template/packages/cli/src/commands/device.ts#L193-L195)*

### `forwardAttached(sdk, ports, serials, already, complain)`

*Takes `sdk` (`AndroidSdk`), `ports` (`NonEmpty<number>`), `serials` (`readonly string[]`), `already` (`ReadonlySet<string>`), and `complain` (`(msg: string) => void`); asynchronously returns `Promise<Set<string>>`.*

- Sets `forwarded` to `new Set<string>()`.
- **For each `serial` in `serials`:**
  - Sets `failed` to `undefined` when `already` already contains `serial`, otherwise `(await Promise.all(ports.map((port) => execute(sd…`.
  - **If** `failed` is missing:
    - Calls `forwarded.add(serial)`.
  - **Otherwise:**
    - Calls `complain(`adb could not forward ${serial}: ${failed.err}\n`)`.
- Returns `forwarded`.

*Source: [device.ts:197–205](../../../../../../template/packages/cli/src/commands/device.ts#L197-L205)*

### `quoteShellArg(value)`

*Takes `value` (`string`); returns `string`.*

Returns `SAFE_ADB_SHELL_WORD.test(value) ? value : `'${value.replaceAll("'", "'\\''")}'``.

*Source: [device.ts:212–214](../../../../../../template/packages/cli/src/commands/device.ts#L212-L214)*

### `trackedListings()`

*Returns `(chunk: string) => string[]`.*

- Sets `pending` to `""`.
- Updates `pending += chunk`.
- Sets `whole` to `[]`.
- **For pending.length >= 4:**
  - Calls `pending.slice(0, 4)` (as `header`).
  - **If** `!HEX_LENGTH.test(header)`:
    - Calls `pending.indexOf("\n")` (as `newline`).
    - If `newline` is below `0`, exits the loop.
    - Updates `pending = pending.slice(newline + 1)`.
    - Skips to the next iteration.
  - Sets `end` to `4 + Number.parseInt(header, 16)`.
  - If `pending.length` is below `end`, exits the loop.
  - Appends `pending.slice(4, end)` to `whole`.
  - Updates `pending = pending.slice(end)`.
- Returns `whole`.

*Source: [device.ts:216–236](../../../../../../template/packages/cli/src/commands/device.ts#L216-L236)*

### `proxyPorts(proxy)`

*Takes `proxy` (`ViteDevServer["config"]["server"]["proxy"]`); returns `number[]`.*

Returns `[...new Set(Object.values(proxy ?? {}).flatMap((entry) => { const target = typeof entry =…`.

*Source: [device.ts:238–244](../../../../../../template/packages/cli/src/commands/device.ts#L238-L244)*

### `simulators(listed)`

*Takes `listed`; returns `readonly Simulator[]`.*

Sets `devices` to `typeof listed === "object" && listed !== null && "devices" in listed && typeof list…`, then returns the result of `Object.entries(devices) .flatMap(([runtime, entries]: [string, unknown]) => { const ver…`.

*Source: [device.ts:246–259](../../../../../../template/packages/cli/src/commands/device.ts#L246-L259)*

### `chooseSimulator(available, current, target)`

*Takes `available` (`readonly Simulator[]`), `current` (`string | undefined`), and `target` (`string | undefined`); returns `Simulator`.*

- Sets `named` to `(list: readonly Simulator[]) => list.map((simulator) => `${simulator.name} (${simul…`.
- **If** `target` is present:
  - Calls `available.filter((simulator) => simulator.udid === target || simulator.name === target)` (as `matches`).
  - Sets `found` to `matches.find((simulator) => simulator.booted) ?? matches[0]`.
  - Throws `Refusal` if `found` is missing.
  - Returns `found`.
- Calls `available.filter((simulator) => simulator.booted)` (as `booted`).
- Throws `Refusal` if `booted.length` exceeds `1`.
- Sets `found` to `booted[0] ?? available.find((simulator) => simulator.udid === current) ?? available…`.
- Throws `Refusal` if `found` is missing.
- Returns `found`.

*Source: [device.ts:261–274](../../../../../../template/packages/cli/src/commands/device.ts#L261-L274)*

### `chooseIos(target)`

*Takes `target` (`string | undefined`); asynchronously returns `Promise<Choice>`.*

- Awaits `execute("xcrun", ["simctl", "list", "devices", "available", "--json"])` (as `listed`).
- Throws `Refusal` if `listed.ok` is missing or false.
- Sets `parsed` to `undefined`.
- **Tries the following:**
  - Updates `parsed = JSON.parse(listed.out) as unknown`.
  **If `error (error)` occurs:**
    - Sets `detail` to `error.message` when `error instanceof Error`, otherwise `String(error)`.
    - Throws `Refusal`.
- Sets `current` to `target === undefined ? (await execute("defaults", ["read", "com.apple.iphonesimulat…`.
- Returns `{ platform: "ios", simulator: chooseSimulator(simulators(parsed), current || undefined, t…`.

*Source: [device.ts:276–288](../../../../../../template/packages/cli/src/commands/device.ts#L276-L288)*

### `chooseAndroid(target)`

*Takes `target` (`string | undefined`); asynchronously returns `Promise<Choice>`.*

- Calls `androidSdk()` (as `sdk`).
- Awaits `execute(sdk.adb, ["devices"])` (as `listed`).
- Throws `Refusal` if `listed.ok` is missing or false.
- Calls `serialsIn(listed.out, ["device", "offline"])` (as `serials`).
- Runs `serials.map(async (serial) => { if (!serial.startsWith("emu…` concurrently (as `attached`).
- Calls `lines((await execute(sdk.emulator, ["-list-avds"])).out).filter((line) => /^[\w.-]+$/.t…` (as `avds`).
- Sets `choose` to `(device: AndroidChoice): Choice => ({ platform: "android", sdk, device })`.
- Finds the matching item in `attached` ((device) => device.serial === target || device.name === tar…) (as `running`).
- If `running` is present, returns the result of `choose({ kind: "attached", serial: running.serial, name: running.name ?? running.serial…`.
- Finds the matching item in `attached` ((device) => device.name === undefined) (as `unnamed`).
- Throws `Refusal` if `target` is present and `avds.includes(target)` and `unnamed` is present.
- If `target` is present and `avds.includes(target)`, returns the result of `choose({ kind: "avd", name: target })`.
- Sets `listing` to ``attached: ${attached.map((device) => device.serial).join(", ") || "none"}; AVDs: $…`.
- Throws `Refusal` if `target` is present.
- Sets `[only, ...more]` to `attached`.
- If `only` is present and `more` is empty, returns the result of `choose({ kind: "attached", serial: only.serial, name: only.name ?? only.serial })`.
- Sets `[avd, ...moreAvds]` to `avds`.
- If `only` is missing and `avd` is present and `moreAvds` is empty, returns the result of `choose({ kind: "avd", name: avd })`.
- Throws `Refusal` if `only` is missing and `avd` is missing.
- Throws `Refusal`.

*Source: [device.ts:290–317](../../../../../../template/packages/cli/src/commands/device.ts#L290-L317)*

### `freeConsolePort()`

*Asynchronously returns `Promise<number>`.*

- **For let port = CONSOLE_PORTS.first; port <= CONSOLE_PORTS.last; port += 2:**
  - Returns `port` if `!(await accepts("127.0.0.1", port))` and `!(await accepts("127.0.0.1", port + 1))`.
- Throws `Refusal`.

*Source: [device.ts:319–324](../../../../../../template/packages/cli/src/commands/device.ts#L319-L324)*

### `bootAvd(sdk, name)`

*Takes `sdk` (`AndroidSdk`) and `name` (`string`); asynchronously returns `Promise<string>`.*

- Awaits `freeConsolePort()` (as `port`).
- Sets `serial` to ``emulator-${String(port)}``.
- Calls `path.join(fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-emulator-")), `${name}.log`)` (as `log`).
- Calls `fs.openSync(log, "wx")` (as `output`).
- Calls `spawn(sdk.emulator, ["-avd", name, "-port", String(port)], { detached: true, stdio: ["i…` (as `emulator`).
- Calls `fs.closeSync(output)`.
- Calls `emulator.unref()`.
- Sets `stop` to `() => undefined`.
- Sets `failSpawn` to `() => undefined`.
- Sets `ended` to `new Promise<{ readonly kind: "stopped" } | { readonly kind: "error"; readonly error…`.
- Calls `emulator.once("exit", stop)`.
- Calls `emulator.once("error", failSpawn)`.
- Sets `waiting` to `new AbortController()`.
- Races `[execute(sdk.adb, ["-s", serial, "wait-for-device", "shell"…` and takes the first to finish (as `booted`).
- Calls `emulator.off("exit", stop)`.
- Calls `emulator.off("error", failSpawn)`.
- **If** `"kind" in booted`:
  - Calls `waiting.abort()`.
  - Throws `Refusal` if `booted.kind` is "error".
  - Throws `Refusal`.
- Throws `Refusal` if `booted.ok` is missing or false.
- Returns `serial`.

*Source: [device.ts:326–353](../../../../../../template/packages/cli/src/commands/device.ts#L326-L353)*

### `unlockByLaunching(udid, app)`

*Takes `udid` (`string`) and `app` (`string`); returns `Promise<string>`.*

Returns the result of `must("xcrun", ["simctl", "launch", udid, app])`.

*Source: [device.ts:355–357](../../../../../../template/packages/cli/src/commands/device.ts#L355-L357)*

### `boot(choice)`

*Takes `choice` (`Choice`); asynchronously returns `Promise<Booted>`.*

- **If** `choice.platform` is "ios":
  - Sets `{ udid, name, booted }` to `choice.simulator`.
  - Awaits `must("xcrun", ["simctl", "bootstatus", udid, "-b"], BOOT_MS)`.
  - Awaits `must("open", ["-a", "Simulator", "--args", "-CurrentDeviceUDID", udid])`.
  - Returns `{ platform: "ios", device: udid, name, booted: !booted }`.
- Sets `{ sdk, device }` to `choice`.
- Returns `{ platform: "android", sdk, device: await bootAvd(sdk, device.name), name: device.name, b…` if `device.kind` is "avd".
- Awaits `must(sdk.adb, ["-s", device.serial, "wait-for-device", "shell", ANDROID_BOOTED], BOOT_M…`.
- Returns `{ platform: "android", sdk, device: device.serial, name: device.name, booted: false }`.

*Source: [device.ts:359–370](../../../../../../template/packages/cli/src/commands/device.ts#L359-L370)*

### `show(booted, ports, url)`

*Takes `booted` (`Booted`), `ports` (`NonEmpty<number>`), and `url` (`string`); asynchronously returns `Promise<Opened>`.*

- **If** `booted.platform` is "ios":
  - Awaits `unlockByLaunching(booted.device, IOS_BROWSER)`.
  - Awaits `must("xcrun", ["simctl", "openurl", booted.device, url])`.
- **Otherwise:**
  - **For each `port` in `ports`:**
    - Awaits `must(booted.sdk.adb, reverseArgs(booted.device, port))`.
  - Awaits `must(booted.sdk.adb, ["-s", booted.device, "shell", "am", "start", "-a", "android.inten…` (as `started`).
  - Throws `Refusal` if `started.includes("Error")`.
- Returns `{ platform: booted.platform, device: booted.device, name: booted.name, booted: booted.boo…`.

*Source: [device.ts:372–382](../../../../../../template/packages/cli/src/commands/device.ts#L372-L382)*

### `validateCapacitor(flags, app, appDir, platforms)`

*Takes `flags` (`DeviceFlags`), `app` (`string`), `appDir` (`string`), and `platforms` (`readonly Platform[]`); returns `CommandResult | undefined`.*

- Returns `undefined` if `flags.capacitor` is missing or false.
- Returns `{ ok: false, message: "--capacitor requires --ios or --android.", exitCode: 2 }` if `platforms` is empty.
- Returns `{ ok: false, message: `No Capacitor config (capacitor.config.{ts,js,json}) found in ${app…` if `detectNativeMode(appDir)` is not "capacitor".
- Returns `{ ok: false, message: "Capacitor --ios requires macOS with Xcode.", exitCode: 2 }` if `flags.ios` and `process.platform` is not "darwin".
- Returns `undefined`.

*Source: [device.ts:384–390](../../../../../../template/packages/cli/src/commands/device.ts#L384-L390)*

### `showCapacitor(booted, ports, url, appDir, rootDir, host)`

*Takes `booted` (`Booted`), `ports` (`NonEmpty<number>`), `url` (`string`), `appDir` (`string`), `rootDir` (`string`), and `host` (`string | undefined`); asynchronously returns `Promise<Opened>`.*

- **If** `booted.platform` is "android":
  - **For each `port` in `ports`:**
    - Awaits `must(booted.sdk.adb, reverseArgs(booted.device, port))`.
- **Tries the following:**
  - Awaits `runNativeDevice({ appDir, mode: "capacitor", platform: booted.platform, serverUrl: url,…`.
  **If `error (error)` occurs:**
    - Throws `Refusal` if `error instanceof NativeDeviceError`.
    - Throws `error`.
- Returns `{ platform: booted.platform, device: booted.device, name: booted.name, booted: booted.boo…`.

*Source: [device.ts:392–420](../../../../../../template/packages/cli/src/commands/device.ts#L392-L420)*

### `portState(baseUrl, host, port, root)`

*Takes `baseUrl` (`string`), `host` (`string`), `port` (`number`), and `root` (`string`); asynchronously returns `Promise<PortState>`.*

Returns `(await accepts("localhost", port)) ? "taken" : "free"` if `!(await accepts(host, port))`, returns `"taken"` if `(await appDirAt(baseUrl))` is not `root`, returns `"ours"` if `host` does not start with `"127."`, and returns `(await Promise.all(lanAddresses().map((address) => accepts(address, port)))).some(Boolean…`.

*Source: [device.ts:422–427](../../../../../../template/packages/cli/src/commands/device.ts#L422-L427)*

### `choosePort(candidates, state)`

*Takes `candidates` (`readonly number[]`) and `state` (`(port: number) => Promise<PortState>`); asynchronously returns `Promise<Picked>`.*

- Runs `candidates.map(state)` concurrently (as `settled`).
- Sets `ours` to `candidates[settled.indexOf("ours")]`.
- Returns `{ kind: "chosen", port: ours, reused: true }` if `ours` is present.
- Sets `free` to `candidates[settled.indexOf("free")]`.
- Returns `free === undefined ? { kind: "none", states: settled } : { kind: "chosen", port: free, re…`.

*Source: [device.ts:429–435](../../../../../../template/packages/cli/src/commands/device.ts#L429-L435)*

### `bonjourName()`

*Asynchronously returns `Promise<string | undefined>`.*

Sets `named` to `process.platform === "darwin" ? (await execute("scutil", ["--get", "LocalHostName"]…`, then returns `SAFE_BONJOUR_LABEL.test(named) ? `${named}.local` : undefined`.

*Source: [device.ts:437–440](../../../../../../template/packages/cli/src/commands/device.ts#L437-L440)*

### `certificate(rootDir, names)`

*Takes `rootDir` (`string`) and `names` (`readonly string[]`); asynchronously returns `Promise<Certificate>`.*

- Calls `path.join(rootDir, ".cache", "device-tls")` (as `dir`).
- Calls `path.join(dir, "key.pem")` (as `keyFile`).
- Calls `path.join(dir, "cert.pem")` (as `certFile`).
- Sets `read` to `(): Certificate => ({ key: fs.readFileSync(keyFile), cert: fs.readFileSync(certFile…`.
- Sets `covers` to `(made: X509Certificate) => made.ca && made.validToDate.getTime() > Date.now() + CER…`.
- **If** `fs.existsSync(keyFile)` and `fs.existsSync(certFile)`:
  - Sets `reusable` to `undefined`.
  - Tries to updates `reusable = covers(new X509Certificate(fs.readFileSync(certFile)))`; if that fails, updates `reusable = false`.
  - **If** `reusable`:
    - If `process.platform` is not "win32", calls `fs.chmodSync(keyFile, 0o600)`.
    - Returns the result of `read()`.
- Calls `fs.mkdirSync(dir, { recursive: true, mode: 0o700 })`.
- Calls `names.map((name) => `${net.isIPv4(name) ? "IP" : "DNS"}:${name}`).join(",")` (as `alternatives`).
- Awaits `execute("openssl", [ "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:pr…` (as `made`).
- Throws `Refusal` if `made.ok` is missing or false.
- If `process.platform` is not "win32", calls `fs.chmodSync(keyFile, 0o600)`.
- Returns the result of `read()`.

*Source: [device.ts:442–491](../../../../../../template/packages/cli/src/commands/device.ts#L442-L491)*

### `buildDependencies(rootDir, name)`

*Takes `rootDir` (`string`) and `name` (`string`); asynchronously returns `Promise<string | undefined>`.*

- Calls `createRequire(path.join(rootDir, "package.json")).resolve("turbo/bin/turbo")` (as `turbo`).
- Sets `tasks` to `readJsonRecord(path.join(rootDir, "turbo.json"))?.tasks`.
- Sets `generated` to `["//#gen"]` when `tasks` is an object and `tasks` is not null and `"//#gen" in tasks`, otherwise `[]`.
- Awaits `execute(process.execPath, [turbo, "run", ...generated, "build", `--filter=${name}^...`,…` (as `built`).
- Returns `built.ok ? undefined : `${built.out}${built.err}`.trim()`.

*Source: [device.ts:493–499](../../../../../../template/packages/cli/src/commands/device.ts#L493-L499)*

### `fileDigest(file)`

*Takes `file` (`string`); returns `string | undefined`.*

- **Tries the following:**
  - Returns `undefined` if `!fs.statSync(file).isFile()`.
  - Returns the result of `createHash("sha256").update(fs.readFileSync(file)).digest("hex")`.
  **On failure:**
    - Returns `undefined`.

*Source: [device.ts:501–508](../../../../../../template/packages/cli/src/commands/device.ts#L501-L508)*

### `isWatchedSpecRelative(relative)`

*Takes `relative` (`string`); returns `boolean`.*

Returns `relative !== "" && !relative.startsWith("..") && !path.isAbsolute(relative) && relative !…`.

*Source: [device.ts:510–516](../../../../../../template/packages/cli/src/commands/device.ts#L510-L516)*

### `snapshotSpecDigests(specs)`

*Takes `specs` (`string`); returns `Map<string, string>`.*

- Sets `digests` to `new Map<string, string>()`.
- **For each `rel` in `fs.globSync("**/*", { cwd: specs })`:**
  - Calls `rel.split(path.sep).join("/")` (as `normalized`).
  - If `!isWatchedSpecRelative(normalized)`, skips to the next iteration.
  - Calls `fileDigest(path.join(specs, rel))` (as `digest`).
  - If `digest` is present, saves `normalized` in `digests`.
- Returns `digests`.

*Source: [device.ts:518–527](../../../../../../template/packages/cli/src/commands/device.ts#L518-L527)*

### `regenerateOnSave(rootDir, dir, complain)`

*Takes `rootDir` (`string`), `dir` (`string`), and `complain` (`(msg: string) => void`); returns `{ readonly dir: string; readonly stop: () => void; } | undefined`.*

- Calls `path.join(rootDir, dir)` (as `specs`).
- Calls `resolveBinCommand(rootDir, "spec", "vibestack")` (as `spec`).
- Returns `undefined` if `spec` is missing or `!fs.existsSync(specs)`.
- Sets `running` to `undefined`.
- Sets `queued` to `false`.
- Sets `generate` to `() => { if (running !== undefined) { queued = true; return; } const generating = sp…`.
- Calls `snapshotSpecDigests(specs)` (as `known`).
- Sets `pending` to `new Set<string | undefined>()`.
- Sets `cancel` to `undefined`.
- Calls `Effect.sync(() => { const [relative] = pending.size === 1 ? pending : []; pending.clear…` (as `settle`).
- Calls `fs.watch(specs, { recursive: true, persistent: false }, (event, file) => { const relati…` (as `watcher`).
- Calls `watcher.on("error", (error) => { complain(`spec watch: ${error.message}\n`); })`.
- **`stop()`:**
  - Closes `watcher`.
  - Calls `cancel?.()`.
  - Updates `queued = false`.
  - Calls `running?.kill()`.

*Source: [device.ts:529–590](../../../../../../template/packages/cli/src/commands/device.ts#L529-L590)*

### `unforward(sdk, ports, serials)`

*Takes `sdk` (`AndroidSdk`), `ports` (`NonEmpty<number>`), and `serials` (`Iterable<string>`).*

- **For each `serial` in `serials`:**
  - **For each `port` in `ports`:**
    - Calls `spawnSync(sdk.adb, ["-s", serial, "reverse", "--remove", `tcp:${String(port)}`], { stdi…`.

*Source: [device.ts:592–596](../../../../../../template/packages/cli/src/commands/device.ts#L592-L596)*

### `keepForwarding(sdk, ports, present, complain)`

*Accepts props `sdk`, `ports`, `present`, and `complain` (`(msg: string) => void`); returns `() => Promise<void>`.*

- Calls `Promise.resolve(present)` (as `forwards`).
- Sets `stopped` to `false`.
- Sets `why` to `""`.
- Calls `trackedListings()` (as `listings`).
- Calls `spawn(sdk.adb, ["track-devices"], { stdio: ["ignore", "pipe", "ignore"] })` (as `tracker`).
- Calls `tracker.once("error", (error) => { why = `: ${error.message}`; })`.
- Calls `tracker.once("close", () => { if (!stopped) complain(`adb track-devices stopped, so a p…`.
- Calls `tracker.stdout.setEncoding("utf8").on("data", (chunk: string) => { for (const listing o…`.
- Updates `stopped = true`.
- Calls `tracker.kill()`.
- Returns the result of `forwards.then((last) => { unforward(sdk, ports, last); })`.

*Source: [device.ts:598–618](../../../../../../template/packages/cli/src/commands/device.ts#L598-L618)*

### `own(ctx, inline, specDir, forwarding)`

*Takes `ctx` (`CliContext`), `inline` (`InlineConfig`), `specDir` (`string`), and `forwarding` (`Forwarding`); asynchronously returns `Promise<Owned>`.*

- Awaits `import("vite")` (as `{ createServer }`).
- Awaits `createServer(inline)` (as `server`).
- Sets `generating` to `undefined`.
- Sets `forget` to `() => { unforward(forwarding.sdk, forwarding.ports, forwarding.present); }`.
- Sets `stop` to `async () => { for (const signal of SIGNALS) process.off(signal, stopAndExit); gener…`.
- Sets `stopAndExit` to `() => { void stop().finally(() => { process.exit(0); }); }`.
- **Tries the following:**
  - Updates `generating = regenerateOnSave(ctx.rootDir, specDir, ctx.io.writeErr)`.
  - Awaits `server.listen()`.
  **If `error (error)` occurs:**
    - Awaits `stop()`.
    - Throws `error`.
- **For each `signal` in `SIGNALS`:**
  - Calls `process.once(signal, stopAndExit)`.
- **`track(complain)`** — Updates `forget = keepForwarding(forwarding, complain)`.

*Source: [device.ts:620–648](../../../../../../template/packages/cli/src/commands/device.ts#L620-L648)*

### `formatDevice(server, shown)`

*Takes `server` (`DeviceServer`) and `shown` (`Shown`); returns `readonly string[]`.*

Sets `hinted` to `shown.hints ? PLATFORMS.filter((platform) => (platform !== "ios" || process.platfor…`, then returns `[ shown.qr, "", ...server.urls, ...(server.bonjour === undefined ? [] : [`By this compute…`.

*Source: [device.ts:650–666](../../../../../../template/packages/cli/src/commands/device.ts#L650-L666)*

### `serve(flags, ctx)`

*Takes `flags` (`DeviceFlags`) and `ctx` (`CliContext`); asynchronously returns `Promise<CommandResult>`.*

- Sets `app` to `flags.app ?? "apps/app"`.
- Calls `path.resolve(ctx.rootDir, app)` (as `appDir`).
- Sets `port` to `undefined` when `flags.port` is missing, otherwise `Number(flags.port)`.
- Returns `{ ok: false, message: `--port takes a port number, not "${String(flags.port)}".`, exitCod…` if `port` is present and `!(Number.isInteger(port) && port > 0 && port < 65536)`.
- Returns `{ ok: false, message: `--host takes an IPv4 address, not "${flags.host}".`, exitCode: 2 }` if `flags.host` is present and `!net.isIPv4(flags.host)`.
- Sets `name` to `readJsonRecord(path.join(appDir, "package.json"))?.name`.
- Returns `{ ok: false, message: `No app package at ${app}.`, exitCode: 2 }` if `name` is not a string.
- Calls `PLATFORMS.filter((platform) => flags[platform])` (as `platforms`).
- Returns `{ ok: false, message: "--target names one device: pass it with --ios or with --android.",…` if `flags.target` is present and `platforms.length` is not `1`.
- Returns `{ ok: false, message: loopbackOnly(flags.host), exitCode: 2 }` if `platforms` is non-empty and `flags.host` is present and `!answersLoopback(flags.host)`.
- Returns `{ ok: false, message: "--ios and --android open localhost, which a browser already treats…` if `platforms` is non-empty and `flags.https`.
- Calls `validateCapacitor(flags, app, appDir, platforms)` (as `capError`).
- Returns `capError` if `capError` is present.
- Sets `specDir` to `(await import("vibestack/config")).loadConfig(ctx.rootDir).spec.dir`.
- Awaits `import("uqr")` (as `{ renderUnicodeCompact }`).
- Sets `choices` to `[]`.
- **For each `platform` in `platforms`:**
  - Appends `platform === "ios" ? await chooseIos(flags.target) : await …` to `choices`.
- Sets `everywhere` to `flags.host === undefined || flags.host === EVERY_ADDRESS`.
- Sets `hosts` to `lanAddresses()` when `everywhere`, otherwise `[flags.host]`.
- Sets `[firstHost = "127.0.0.1", ...otherHosts]` to `hosts`.
- Sets `bindHost` to `flags.host ?? (hosts.length === 0 ? "127.0.0.1" : EVERY_ADDRESS)`.
- Sets `exposed` to `!bindHost.startsWith("127.")`.
- Calls `fs.realpathSync(appDir)` (as `root`).
- Sets `logLevel` to `"warn"` when `ctx.json`, otherwise `"info"`.
- Awaits `(await import("vite")).resolveConfig({ root, logLevel }, "serve")` (as `config`).
- Calls `answerAppDir()` (as `answering`).
- Sets `protocol` to `"https"` when `flags.https` or `config.server.https`, otherwise `"http"`.
- Sets `url` to `(host: string, at: number) => `${protocol}://${host}:${String(at)}${config.base}``.
- Calls `Math.min(config.server.port + PORTS_TRIED - 1, LAST_PORT)` (as `lastTried`).
- Sets `candidates` to `port === undefined ? Array.from({ length: lastTried - config.server.port + 1 }, (_,…`.
- Awaits `choosePort(candidates, (at) => portState(url(firstHost, at), firstHost, at, root))` (as `chosen`).
- **If** `chosen.kind` is "none":
  - Returns `{ ok: false, message: `The server on port ${String(port)} serves this app on every networ…` if `port` is present and `chosen.states[0]` is "exposed".
  - Sets `tried` to `port === undefined ? `ports ${String(config.server.port)} to ${String(lastTried)} a…`.
  - Returns `{ ok: false, message: `${tried} in use by another server: pass a free --port.`, exitCode:…`.
- Sets `loopback` to `await accepts("127.0.0.1", chosen.port)` when `chosen.reused`, otherwise `flags.host === undefined …`.
- Returns `{ ok: false, message: `The server already on port ${String(chosen.port)} answers only ${f…` if `choices` is non-empty and `loopback` is missing or false.
- Calls `url("localhost", chosen.port)` (as `local`).
- Sets `ports` to `[chosen.port, ...proxyPorts(config.server.proxy).filter((proxied) => proxied !== ch…`.
- Calls `androidSdk()` (as `sdk`).
- Sets `usb` to `loopback && (path.isAbsolute(sdk.adb) || onPath(sdk.adb))`.
- Sets `bonjour` to `await bonjourName()` when `everywhere` and `exposed`, otherwise `undefined`.
- Sets `secured` to `undefined`.
- **If** `chosen.reused` is missing or false:
  - Updates `secured = flags.https ? await certificate(ctx.rootDir, [...new Set(["…`.
  - If `ctx.json` is missing or false, calls `ctx.io.writeErr(`Building what ${app} uses...\n`)`.
  - Awaits `buildDependencies(ctx.rootDir, name)` (as `failed`).
  - Returns `{ ok: false, message: `Building what ${app} uses failed:\n${failed}`, exitCode: 1 }` if `failed` is present.
- Sets `devices` to `[]`.
- **For each `choice` in `choices`:**
  - Appends `await boot(choice)` to `devices`.
- Sets `made` to `new Set(devices.flatMap((device) => (device.platform === "android" ? [device.device…`.
- Sets `owned` to `undefined`.
- If `chosen.reused` is missing or false, updates `owned = await own(ctx, { root, clearScreen: false, logLevel, plugin…`.
- **Tries the following:**
  - Sets `opened` to `[]`.
  - **For each `device` in `devices`:**
    - Appends `await (flags.capacitor ? showCapacitor(device, ports, local…` to `opened`.
  - Sets `found` to `usb ? await forwardAttached(sdk, ports, serialsIn((await execute(sdk.adb, ["devices…`.
  - **For each `serial` in `found`:**
    - Calls `made.add(serial)`.
  - If `usb`, calls `owned?.track(ctx.io.writeErr)`.
  - Sets `[first, ...moreOpened]` to `opened`.
  - Calls `[...made].map((serial): Forwarded => ({ serial, ports, url: local }))` (as `[forwarded, ...moreForwarded]`).
  - Calls `quoteShellArg(sdk.adb)` (as `adbCmd`).
  - Calls `ports.map((p) => `${adbCmd} reverse tcp:${String(p)} tcp:${String(p)}`).join(" && ")` (as `usbCommand`).
  - Sets `data` to `{ app, reused: chosen.reused, port: chosen.port, urls: [url(firstHost, chosen.port)…`.
  - Calls `[...(flags.app === undefined ? [] : [`--app ${flags.app}`]), `--port ${String(chosen.po…` (as `again`).
  - Returns `{ ok: true, data, lines: formatDevice(data, { qr: renderUnicodeCompact(data.urls[0]), aga…`.
  **If `error (error)` occurs:**
    - Awaits `owned?.stop()`.
    - Throws `error`.

*Source: [device.ts:668–781](../../../../../../template/packages/cli/src/commands/device.ts#L668-L781)*

### `runDevice(flags, ctx)`

*Accepts props `flags` (`DeviceFlags`) and `ctx` (`CliContext`); returns `Promise<CommandResult>`.*

Returns the result of `serve(flags, ctx).catch((error: unknown) => { if (error instanceof Refusal) return { ok…`.

*Source: [device.ts:783–788](../../../../../../template/packages/cli/src/commands/device.ts#L783-L788)*
