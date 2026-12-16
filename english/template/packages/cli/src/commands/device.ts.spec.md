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

Returns host.startsWith("127.") || host === "0.0.0.0.

*Source: [device.ts:146–148](../../../../../../template/packages/cli/src/commands/device.ts#L146-L148)*

### `loopbackOnly(host)`

*Takes `host` (`string`); returns `string`.*

Returns ``--ios and --android open the app at localhost, which a server on --host ${host} does not…`.

*Source: [device.ts:150–152](../../../../../../template/packages/cli/src/commands/device.ts#L150-L152)*

### `executable(binary)`

*Takes `binary` (`string`); returns `string`.*

Returns whether the process' platform is `"win32" ? `${binary}.exe` : binary`.

*Source: [device.ts:154–156](../../../../../../template/packages/cli/src/commands/device.ts#L154-L156)*

### `onPath(binary)`

*Takes `binary` (`string`); returns `boolean`.*

Delegates to `(process.env.PATH ?? "").split(path.delimiter).some((dir) => dir !== "" && fs.existsSyn…`.

*Source: [device.ts:158–160](../../../../../../template/packages/cli/src/commands/device.ts#L158-L160)*

### `androidSdk()`

*Returns `AndroidSdk`.*

Sets the sdk to whether `process.env.ANDROID_HOME` or `process.env.ANDROID_SDK_ROOT` or `path.join(os.homedir(),…`, sets the tool to `(dir: string, binary: string) => { const inSdk = path.join(sdk, dir, executable(bin…`, and returns `{ adb: tool("platform-tools", "adb"), emulator: tool("emulator", "emulator") }`.

*Source: [device.ts:162–169](../../../../../../template/packages/cli/src/commands/device.ts#L162-L169)*

### `execute(file, args, options?)`

*Takes `file` (`string`), `args` (`readonly string[]`), and optional `options` (`{ readonly cwd?: string; readonly maxBuffer?: number; reado…`); returns `Promise<Ran>`.*

Returns `new Promise((resolve) => { execFile(file, args, { encoding: "utf8", ...options, timeout: …`.

*Source: [device.ts:171–177](../../../../../../template/packages/cli/src/commands/device.ts#L171-L177)*

### `must(file, args, timeout?)`

*Takes `file` (`string`), `args` (`readonly string[]`), and optional `timeout` (`number`); asynchronously returns `Promise<string>`.*

Awaits `execute(file, args, timeout === undefined ? {} : { timeout })`, throws `Refusal` if the ran's ok is missing, and returns the ran's out.

*Source: [device.ts:179–183](../../../../../../template/packages/cli/src/commands/device.ts#L179-L183)*

### `lines(content)`

*Takes `content` (`string`); returns `string[]`.*

Delegates to `content.split("\n").map((line) => line.trim()).filter((line) => line !== "")`.

*Source: [device.ts:185–187](../../../../../../template/packages/cli/src/commands/device.ts#L185-L187)*

### `serialsIn(listing, states)`

*Takes `listing` (`string`) and `states` (`readonly string[]`); returns `string[]`.*

Delegates to `lines(listing).map((line) => line.split(/\s+/)).filter(([, state = ""]) => states.inclu…`.

*Source: [device.ts:189–191](../../../../../../template/packages/cli/src/commands/device.ts#L189-L191)*

### `reverseArgs(serial, port)`

*Takes `serial` (`string`) and `port` (`number`); returns `string[]`.*

Returns `["-s", serial, "reverse", `tcp:${String(port)}`, `tcp:${String(port)}`]`.

*Source: [device.ts:193–195](../../../../../../template/packages/cli/src/commands/device.ts#L193-L195)*

### `forwardAttached(sdk, ports, serials, already, complain)`

*Takes `sdk` (`AndroidSdk`), `ports` (`NonEmpty<number>`), `serials` (`readonly string[]`), `already` (`ReadonlySet<string>`), and `complain` (`(msg: string) => void`); asynchronously returns `Promise<Set<string>>`.*

- Sets the forwarded to whether `new Set<string>()`.
- Walks through each serial in the serials:
  - Sets the failed to nothing (`undefined`) when the already already contains the serial, otherwise `(await Promise.all(ports.map((port) => execute(sd…`.
  - When the failed is missing:
    - Adds the serial to the forwarded.
  - Otherwise:
    - Calls `complain(`adb could not forward ${serial}: ${failed.err}\n`)`.
- Returns the forwarded.

*Source: [device.ts:197–205](../../../../../../template/packages/cli/src/commands/device.ts#L197-L205)*

### `quoteShellArg(value)`

*Takes `value` (`string`); returns `string`.*

Returns `SAFE_ADB_SHELL_WORD.test(value) ? value : `'${value.replaceAll("'", "'\\''")}'``.

*Source: [device.ts:212–214](../../../../../../template/packages/cli/src/commands/device.ts#L212-L214)*

### `trackedListings()`

*Returns `(chunk: string) => string[]`.*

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

*Takes `proxy` (`ViteDevServer["config"]["server"]["proxy"]`); returns `number[]`.*

Returns `[...new Set(Object.values(proxy ?? {}).flatMap((entry) => { const target = typeof entry =…`.

*Source: [device.ts:238–244](../../../../../../template/packages/cli/src/commands/device.ts#L238-L244)*

### `simulators(listed)`

*Takes `listed`; returns `readonly Simulator[]`.*

Sets the devices to whether the listed is an object and the listed is set and `"devices" in listed` and `typeof list…`, then delegates to `Object.entries(devices) .flatMap(([runtime, entries]: [string, unknown]) => { const ver…`.

*Source: [device.ts:246–259](../../../../../../template/packages/cli/src/commands/device.ts#L246-L259)*

### `chooseSimulator(available, current, target)`

*Takes `available` (`readonly Simulator[]`), `current` (`string | undefined`), and `target` (`string | undefined`); returns `Simulator`.*

- Sets the named to `(list: readonly Simulator[]) => list.map((simulator) => `${simulator.name} (${simul…`.
- When the target is present:
  - Calls `available.filter((simulator) => simulator.udid === target || simulator.name === target)`.
  - Sets the found to `matches.find((simulator) => simulator.booted) ?? matches[0]`.
  - Throws `Refusal` if the found is missing.
  - Returns the found.
- Calls `available.filter((simulator) => simulator.booted)`.
- Throws `Refusal` if the booted's length exceeds 1.
- Sets the found to `booted[0] ?? available.find((simulator) => simulator.udid === current) ?? available…`.
- Throws `Refusal` if the found is missing.
- Returns the found.

*Source: [device.ts:261–274](../../../../../../template/packages/cli/src/commands/device.ts#L261-L274)*

### `chooseIos(target)`

*Takes `target` (`string | undefined`); asynchronously returns `Promise<Choice>`.*

- Awaits `execute("xcrun", ["simctl", "list", "devices", "available", "--json"])`.
- Throws `Refusal` if the listed's ok is missing.
- Sets the parsed to nothing (`undefined`).
- Tries the following:
  - Updates the parsed to `JSON.parse(listed.out) as unknown`.
  If `error (error)` occurs:
    - Sets the detail to the error's message when `error instanceof Error`, otherwise `String(error)`.
    - Throws `Refusal`.
- Sets the current to whether the target is `undefined ? (await execute("defaults", ["read", "com.apple.iphonesimulat…`.
- Returns whether `{ platform: "ios", simulator: chooseSimulator(simulators(parsed), current || undefined, t…`.

*Source: [device.ts:276–288](../../../../../../template/packages/cli/src/commands/device.ts#L276-L288)*

### `chooseAndroid(target)`

*Takes `target` (`string | undefined`); asynchronously returns `Promise<Choice>`.*

- Calls `androidSdk()`.
- Awaits `execute(sdk.adb, ["devices"])`.
- Throws `Refusal` if the listed's ok is missing.
- Calls `serialsIn(listed.out, ["device", "offline"])`.
- Runs `serials.map(async (serial) => { if (!serial.startsWith("emu…` concurrently.
- Calls `lines((await execute(sdk.emulator, ["-list-avds"])).out).filter((line) => /^[\w.-]+$/.t…`.
- Sets the choose to `(device: AndroidChoice): Choice => ({ platform: "android", sdk, device })`.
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

*Asynchronously returns `Promise<number>`.*

- For let port = CONSOLE_PORTS.first; port <= CONSOLE_PORTS.last; port += 2:
  - Returns the port if `!(await accepts("127.0.0.1", port))` and `!(await accepts("127.0.0.1", port + 1))`.
- Throws `Refusal`.

*Source: [device.ts:319–324](../../../../../../template/packages/cli/src/commands/device.ts#L319-L324)*

### `bootAvd(sdk, name)`

*Takes `sdk` (`AndroidSdk`) and `name` (`string`); asynchronously returns `Promise<string>`.*

- Awaits `freeConsolePort()`.
- Sets the serial to ``emulator-${String(port)}``.
- Calls `path.join(fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-emulator-")), `${name}.log`)`.
- Calls `fs.openSync(log, "wx")`.
- Calls `spawn(sdk.emulator, ["-avd", name, "-port", String(port)], { detached: true, stdio: ["i…`.
- Calls `fs.closeSync(output)`.
- Calls `emulator.unref()`.
- Sets the stop to `() => undefined`.
- Sets the fail spawn to `() => undefined`.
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

*Takes `udid` (`string`) and `app` (`string`); returns `Promise<string>`.*

Delegates to `must("xcrun", ["simctl", "launch", udid, app])`.

*Source: [device.ts:355–357](../../../../../../template/packages/cli/src/commands/device.ts#L355-L357)*

### `boot(choice)`

*Takes `choice` (`Choice`); asynchronously returns `Promise<Booted>`.*

- When the choice's platform is "ios":
  - Sets `{ udid, name, booted }` to the choice's simulator.
  - Awaits `must("xcrun", ["simctl", "bootstatus", udid, "-b"], BOOT_MS)`.
  - Awaits `must("open", ["-a", "Simulator", "--args", "-CurrentDeviceUDID", udid])`.
  - Returns `{ platform: "ios", device: udid, name, booted: !booted }`.
- Sets `{ sdk, device }` to the choice.
- Returns `{ platform: "android", sdk, device: await bootAvd(sdk, device.name), name: device.name, b…` if the device is an avd.
- Awaits `must(sdk.adb, ["-s", device.serial, "wait-for-device", "shell", ANDROID_BOOTED], BOOT_M…`.
- Returns `{ platform: "android", sdk, device: device.serial, name: device.name, booted: false }`.

*Source: [device.ts:359–370](../../../../../../template/packages/cli/src/commands/device.ts#L359-L370)*

### `show(booted, ports, url)`

*Takes `booted` (`Booted`), `ports` (`NonEmpty<number>`), and `url` (`string`); asynchronously returns `Promise<Opened>`.*

- When the booted's platform is "ios":
  - Awaits `unlockByLaunching(booted.device, IOS_BROWSER)`.
  - Awaits `must("xcrun", ["simctl", "openurl", booted.device, url])`.
- Otherwise:
  - Walks through each port in the ports:
    - Awaits `must(booted.sdk.adb, reverseArgs(booted.device, port))`.
  - Awaits `must(booted.sdk.adb, ["-s", booted.device, "shell", "am", "start", "-a", "android.inten…`.
  - Throws `Refusal` if `started.includes("Error")`.
- Returns `{ platform: booted.platform, device: booted.device, name: booted.name, booted: booted.boo…`.

*Source: [device.ts:372–382](../../../../../../template/packages/cli/src/commands/device.ts#L372-L382)*

### `validateCapacitor(flags, app, appDir, platforms)`

*Takes `flags` (`DeviceFlags`), `app` (`string`), `appDir` (`string`), and `platforms` (`readonly Platform[]`); returns `CommandResult | undefined`.*

Returns nothing (`undefined`) if the flags' capacitor is missing, returns `{ ok: false, message: "--capacitor requires --ios or --android.", exitCode: 2 }` if the platforms is empty, returns `{ ok: false, message: `No Capacitor config (capacitor.config.{ts,js,json}) found in ${app…` if `detectNativeMode(appDir)` is not "capacitor", and returns `{ ok: false, message: "Capacitor --ios requires macOS with Xcode.", exitCode: 2 }` when `flags.ios` and the process' platform is not "darwin", otherwise returns nothing (`undefined`).

*Source: [device.ts:384–390](../../../../../../template/packages/cli/src/commands/device.ts#L384-L390)*

### `showCapacitor(booted, ports, url, appDir, rootDir, host)`

*Takes `booted` (`Booted`), `ports` (`NonEmpty<number>`), `url` (`string`), `appDir` (`string`), `rootDir` (`string`), and `host` (`string | undefined`); asynchronously returns `Promise<Opened>`.*

- When the booted's platform is "android":
  - Walks through each port in the ports:
    - Awaits `must(booted.sdk.adb, reverseArgs(booted.device, port))`.
- Tries the following:
  - Awaits `runNativeDevice({ appDir, mode: "capacitor", platform: booted.platform, serverUrl: url,…`.
  If `error (error)` occurs:
    - Throws `Refusal` if `error instanceof NativeDeviceError`.
    - Throws `error`.
- Returns `{ platform: booted.platform, device: booted.device, name: booted.name, booted: booted.boo…`.

*Source: [device.ts:392–420](../../../../../../template/packages/cli/src/commands/device.ts#L392-L420)*

### `portState(baseUrl, host, port, root)`

*Takes `baseUrl` (`string`), `host` (`string`), `port` (`number`), and `root` (`string`); asynchronously returns `Promise<PortState>`.*

Returns (await accepts("localhost", port)) ? "taken" : "free if `!(await accepts(host, port))`, returns "taken" if `(await appDirAt(baseUrl))` is not the root, and returns "ours" when the host does not start with "127.", otherwise returns `(await Promise.all(lanAddresses().map((address) => accepts(address, port)))).some(Boolean…`.

*Source: [device.ts:422–427](../../../../../../template/packages/cli/src/commands/device.ts#L422-L427)*

### `choosePort(candidates, state)`

*Takes `candidates` (`readonly number[]`) and `state` (`(port: number) => Promise<PortState>`); asynchronously returns `Promise<Picked>`.*

- Runs `candidates.map(state)` concurrently.
- Sets the ours to `candidates[settled.indexOf("ours")]`.
- Returns `{ kind: "chosen", port: ours, reused: true }` if the ours is present.
- Sets the free to `candidates[settled.indexOf("free")]`.
- Returns whether the free is `undefined ? { kind: "none", states: settled } : { kind: "chosen", port: free, re…`.

*Source: [device.ts:429–435](../../../../../../template/packages/cli/src/commands/device.ts#L429-L435)*

### `bonjourName()`

*Asynchronously returns `Promise<string | undefined>`.*

Sets the named to whether the process' platform is `"darwin" ? (await execute("scutil", ["--get", "LocalHostName"]…`, then returns `SAFE_BONJOUR_LABEL.test(named) ? `${named}.local` : undefined`.

*Source: [device.ts:437–440](../../../../../../template/packages/cli/src/commands/device.ts#L437-L440)*

### `certificate(rootDir, names)`

*Takes `rootDir` (`string`) and `names` (`readonly string[]`); asynchronously returns `Promise<Certificate>`.*

- Calls `path.join(rootDir, ".cache", "device-tls")`.
- Calls `path.join(dir, "key.pem")`.
- Calls `path.join(dir, "cert.pem")`.
- Sets the read to `(): Certificate => ({ key: fs.readFileSync(keyFile), cert: fs.readFileSync(certFile…`.
- Sets the covers to `(made: X509Certificate) => made.ca && made.validToDate.getTime() > Date.now() + CER…`.
- When `fs.existsSync(keyFile)` and `fs.existsSync(certFile)`:
  - Sets the reusable to nothing (`undefined`).
  - Tries to updates the reusable to `covers(new X509Certificate(fs.readFileSync(certFile)))`; if that fails, updates the reusable to false.
  - When the reusable exists:
    - If the process' platform is not "win32", calls `fs.chmodSync(keyFile, 0o600)`.
    - Delegates to `read()`.
- Calls `fs.mkdirSync(dir, { recursive: true, mode: 0o700 })`.
- Calls `names.map((name) => `${net.isIPv4(name) ? "IP" : "DNS"}:${name}`).join(",")`.
- Awaits `execute("openssl", [ "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:pr…`.
- Throws `Refusal` if the made's ok is missing.
- If the process' platform is not "win32", calls `fs.chmodSync(keyFile, 0o600)`.
- Delegates to `read()`.

*Source: [device.ts:442–491](../../../../../../template/packages/cli/src/commands/device.ts#L442-L491)*

### `buildDependencies(rootDir, name)`

*Takes `rootDir` (`string`) and `name` (`string`); asynchronously returns `Promise<string | undefined>`.*

- Calls `createRequire(path.join(rootDir, "package.json")).resolve("turbo/bin/turbo")`.
- Sets the tasks to `readJsonRecord(path.join(rootDir, "turbo.json"))?.tasks`.
- Sets the generated to `["//#gen"]` when the tasks is an object and the tasks is set and `"//#gen" in tasks`, otherwise an empty list.
- Awaits `execute(process.execPath, [turbo, "run", ...generated, "build", `--filter=${name}^...`,…`.
- Returns `built.ok ? undefined : `${built.out}${built.err}`.trim()`.

*Source: [device.ts:493–499](../../../../../../template/packages/cli/src/commands/device.ts#L493-L499)*

### `fileDigest(file)`

*Takes `file` (`string`); returns `string | undefined`.*

- Tries the following:
  - Returns nothing (`undefined`) if `!fs.statSync(file).isFile()`.
  - Delegates to `createHash("sha256").update(fs.readFileSync(file)).digest("hex")`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [device.ts:501–508](../../../../../../template/packages/cli/src/commands/device.ts#L501-L508)*

### `isWatchedSpecRelative(relative)`

*Takes `relative` (`string`); returns `boolean`.*

Returns whether the relative is not "" and the relative does not start with ".." and `!path.isAbsolute(relative)` and `relative !…`.

*Source: [device.ts:510–516](../../../../../../template/packages/cli/src/commands/device.ts#L510-L516)*

### `snapshotSpecDigests(specs)`

*Takes `specs` (`string`); returns `Map<string, string>`.*

- Sets the digests to whether `new Map<string, string>()`.
- Walks through each direction in `fs.globSync("**/*", { cwd: specs })`:
  - Calls `rel.split(path.sep).join("/")`.
  - When `isWatchedSpecRelative(normalized)`:
    - Calls `fileDigest(path.join(specs, rel))`.
    - If the digest is present, saves the normalized in the digests.
- Returns the digests.

*Source: [device.ts:518–527](../../../../../../template/packages/cli/src/commands/device.ts#L518-L527)*

### `regenerateOnSave(rootDir, dir, complain)`

*Takes `rootDir` (`string`), `dir` (`string`), and `complain` (`(msg: string) => void`); returns `{ readonly dir: string; readonly stop: () => void; } | undefined`.*

- Calls `path.join(rootDir, dir)`.
- Calls `resolveBinCommand(rootDir, "spec", "vibestack")`.
- Returns nothing (`undefined`) if the spec is missing or `!fs.existsSync(specs)`.
- Sets the running to nothing (`undefined`).
- Sets the queued to false.
- Sets the generate to `() => { if (running !== undefined) { queued = true; return; } const generating = sp…`.
- Calls `snapshotSpecDigests(specs)`.
- Sets the pending to whether `new Set<string | undefined>()`.
- Sets the cancel to nothing (`undefined`).
- Calls `Effect.sync(() => { const [relative] = pending.size === 1 ? pending : []; pending.clear…`.
- Calls `fs.watch(specs, { recursive: true, persistent: false }, (event, file) => { const relati…`.
- Calls `watcher.on("error", (error) => { complain(`spec watch: ${error.message}\n`); })`.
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

*Accepts props `sdk`, `ports`, `present`, and `complain` (`(msg: string) => void`); returns `() => Promise<void>`.*

- Calls `Promise.resolve(present)`.
- Sets the stopped to false.
- Sets the why to "".
- Calls `trackedListings()`.
- Calls `spawn(sdk.adb, ["track-devices"], { stdio: ["ignore", "pipe", "ignore"] })`.
- Calls `tracker.once("error", (error) => { why = `: ${error.message}`; })`.
- Calls `tracker.once("close", () => { if (!stopped) complain(`adb track-devices stopped, so a p…`.
- Calls `tracker.stdout.setEncoding("utf8").on("data", (chunk: string) => { for (const listing o…`.
- Updates the stopped to true.
- Calls `tracker.kill()`.
- Delegates to `forwards.then((last) => { unforward(sdk, ports, last); })`.

*Source: [device.ts:598–618](../../../../../../template/packages/cli/src/commands/device.ts#L598-L618)*

### `own(ctx, inline, specDir, forwarding)`

*Takes `ctx` (`CliContext`), `inline` (`InlineConfig`), `specDir` (`string`), and `forwarding` (`Forwarding`); asynchronously returns `Promise<Owned>`.*

- Awaits `import("vite")`.
- Awaits `createServer(inline)`.
- Sets the generating to nothing (`undefined`).
- Sets the forget to `() => { unforward(forwarding.sdk, forwarding.ports, forwarding.present); }`.
- Sets the stop to `async () => { for (const signal of SIGNALS) process.off(signal, stopAndExit); gener…`.
- Sets the stop and exit to `() => { void stop().finally(() => { process.exit(0); }); }`.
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

*Takes `server` (`DeviceServer`) and `shown` (`Shown`); returns `readonly string[]`.*

Sets the hinted to `shown.hints ? PLATFORMS.filter((platform) => (platform !== "ios" || process.platfor…`, then returns whether `[ shown.qr, "", ...server.urls, ...(server.bonjour` is `undefined ? [] : [`By this compute…`.

*Source: [device.ts:650–666](../../../../../../template/packages/cli/src/commands/device.ts#L650-L666)*

### `serve(flags, ctx)`

*Takes `flags` (`DeviceFlags`) and `ctx` (`CliContext`); asynchronously returns `Promise<CommandResult>`.*

- Sets the app to flags.app ?? "apps/app.
- Calls `path.resolve(ctx.rootDir, app)`.
- Sets the port to nothing (`undefined`) when the flags' port is missing, otherwise `Number(flags.port)`.
- Returns `{ ok: false, message: `--port takes a port number, not "${String(flags.port)}".`, exitCod…` if the port is set and `!(Number.isInteger(port) && port > 0 && port < 65536)`.
- Returns `{ ok: false, message: `--host takes an IPv4 address, not "${flags.host}".`, exitCode: 2 }` if the flags' host is present and `!net.isIPv4(flags.host)`.
- Sets the name to `readJsonRecord(path.join(appDir, "package.json"))?.name`.
- Returns `{ ok: false, message: `No app package at ${app}.`, exitCode: 2 }` if the name is not a string.
- Calls `PLATFORMS.filter((platform) => flags[platform])`.
- Returns `{ ok: false, message: "--target names one device: pass it with --ios or with --android.",…` if the flags' target is present and the platforms' length is not 1.
- Returns `{ ok: false, message: loopbackOnly(flags.host), exitCode: 2 }` if the platforms is non-empty and the flags' host is present and `!answersLoopback(flags.host)`.
- Returns `{ ok: false, message: "--ios and --android open localhost, which a browser already treats…` if the platforms is non-empty and `flags.https`.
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
- Sets the bind host to whether `flags.host ?? (hosts.length` is `0 ? "127.0.0.1" : EVERY_ADDRESS)`.
- Sets the exposed to `!bindHost.startsWith("127.")`.
- Calls `fs.realpathSync(appDir)`.
- Sets the log level to "warn" when `ctx.json`, otherwise "info".
- Awaits `(await import("vite")).resolveConfig({ root, logLevel }, "serve")`.
- Calls `answerAppDir()`.
- Sets the protocol to "https" when `flags.https` or `config.server.https`, otherwise "http".
- Sets the URL to `(host: string, at: number) => `${protocol}://${host}:${String(at)}${config.base}``.
- Calls `Math.min(config.server.port + PORTS_TRIED - 1, LAST_PORT)`.
- Sets the candidates to whether the port is `undefined ? Array.from({ length: lastTried - config.server.port + 1 }, (_,…`.
- Awaits `choosePort(candidates, (at) => portState(url(firstHost, at), firstHost, at, root))`.
- When the chosen is a none:
  - Returns `{ ok: false, message: `The server on port ${String(port)} serves this app on every networ…` if the port is present and `chosen.states[0]` is "exposed".
  - Sets the tried to whether the port is `undefined ? `ports ${String(config.server.port)} to ${String(lastTried)} a…`.
  - Returns `{ ok: false, message: `${tried} in use by another server: pass a free --port.`, exitCode:…`.
- Sets the loopback to `await accepts("127.0.0.1", chosen.port)` when `chosen.reused`, otherwise whether the flags' host is `undefined …`.
- Returns `{ ok: false, message: `The server already on port ${String(chosen.port)} answers only ${f…` if the choices is non-empty and the loopback is missing.
- Calls `url("localhost", chosen.port)`.
- Sets the ports to `[chosen.port, ...proxyPorts(config.server.proxy).filter((proxied) => proxied !== ch…`.
- Calls `androidSdk()`.
- Sets the usb to whether the loopback exists and `path.isAbsolute(sdk.adb)` or `onPath(sdk.adb)`.
- Sets the bonjour to `await bonjourName()` when the everywhere exists and the exposed exists, otherwise nothing (`undefined`).
- Sets the secured to nothing (`undefined`).
- When the chosen's reused is missing:
  - Updates the secured to `flags.https ? await certificate(ctx.rootDir, [...new Set(["…`.
  - If the ctx's JSON is missing, calls `ctx.io.writeErr(`Building what ${app} uses...\n`)`.
  - Awaits `buildDependencies(ctx.rootDir, name)`.
  - Returns `{ ok: false, message: `Building what ${app} uses failed:\n${failed}`, exitCode: 1 }` if the failed is present.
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
  - Calls `[...made].map((serial): Forwarded => ({ serial, ports, url: local }))`.
  - Calls `quoteShellArg(sdk.adb)`.
  - Calls `ports.map((p) => `${adbCmd} reverse tcp:${String(p)} tcp:${String(p)}`).join(" && ")`.
  - Sets the data to `{ app, reused: chosen.reused, port: chosen.port, urls: [url(firstHost, chosen.port)…`.
  - Calls `[...(flags.app === undefined ? [] : [`--app ${flags.app}`]), `--port ${String(chosen.po…`.
  - Returns `{ ok: true, data, lines: formatDevice(data, { qr: renderUnicodeCompact(data.urls[0]), aga…`.
  If `error (error)` occurs:
    - Awaits `owned?.stop()`.
    - Throws `error`.

*Source: [device.ts:668–781](../../../../../../template/packages/cli/src/commands/device.ts#L668-L781)*

### `runDevice(flags, ctx)`

*Accepts props `flags` (`DeviceFlags`) and `ctx` (`CliContext`); returns `Promise<CommandResult>`.*

Delegates to `serve(flags, ctx).catch((error: unknown) => { if (error instanceof Refusal) return { ok…`.

*Source: [device.ts:783–788](../../../../../../template/packages/cli/src/commands/device.ts#L783-L788)*
