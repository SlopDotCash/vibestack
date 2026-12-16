# Module Specification: `device.ts`

- **Source:** `template/packages/cli/src/commands/device.ts` (TypeScript, rev `f5ac8868d9af`)
- **Coverage:** 80 explained · 0 partial · 0 opaque (80 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| type | `NonEmpty` | readonly [T, ...T[]] | `device.ts:L15` |
| interface | `DeviceFlags` | readonly `app: string \| undefined`, readonly `port: string \| undefined`, readonly `host: string \| undefined`, readonly `ios: boolean`, readonly `android: boolean`, readonly `capacitor: boolean`, readonly `target: string \| undefined`, readonly `https: boolean` | `device.ts:L17-L26` |
| interface | `UsbForward` | readonly `command: string`, readonly `url: string` | `device.ts:L28-L31` |
| interface | `Forwarded` | readonly `serial: string`, readonly `ports: NonEmpty<number>`, readonly `url: string` | `device.ts:L33-L37` |
| type | `Platform` | "ios" \| "android" | `device.ts:L39` |
| interface | `Opened` | readonly `platform: Platform`, readonly `device: string`, readonly `name: string`, readonly `booted: boolean`, readonly `url: string` | `device.ts:L41-L47` |
| interface | `DeviceServer` | readonly `app: string`, readonly `reused: boolean`, readonly `port: number`, readonly `urls: NonEmpty<string>`, readonly `capacitor?: boolean`, readonly `bonjour?: string`, readonly `warning?: string`, readonly `forwarded?: NonEmpty<Forwarded>`, readonly `usb?: UsbForward`, readonly `opened?: NonEmpty<Opened>` | `device.ts:L49-L60` |
| interface | `Simulator` | readonly `udid: string`, readonly `name: string`, readonly `booted: boolean` | `device.ts:L62-L66` |
| interface | `AndroidSdk` | readonly `adb: string`, readonly `emulator: string` | `device.ts:L68-L71` |
| type | `AndroidChoice` | \| { readonly kind: "attached"; readonly serial: string; readonly name: string } \| { readonly kind: "avd"; readonly name… | `device.ts:L73-L75` |
| type | `Choice` | \| { readonly platform: "ios"; readonly simulator: Simulator } \| { readonly platform: "android"; readonly sdk: AndroidSd… | `device.ts:L77-L79` |
| type | `Booted` | \| { readonly platform: "ios"; readonly device: string; readonly name: string; readonly booted: boolean } \| { readonly p… | `device.ts:L81-L83` |
| interface | `Forwarding` | readonly `sdk: AndroidSdk`, readonly `ports: NonEmpty<number>`, readonly `present: ReadonlySet<string>` | `device.ts:L85-L89` |
| interface | `Certificate` | readonly `key: Buffer`, readonly `cert: Buffer` | `device.ts:L91-L94` |
| interface | `Shown` | readonly `qr: string`, readonly `again: string`, readonly `hints: boolean`, readonly `watched: string \| undefined` | `device.ts:L96-L101` |
| interface | `Owned` | readonly `stop: () => Promise<void>`, readonly `track: (complain: (msg: string) => void) => void`, readonly `watched: string \| undefined` | `device.ts:L103-L107` |
| interface | `Ran` | readonly `ok: boolean`, readonly `out: string`, readonly `err: string` | `device.ts:L109-L113` |
| class | `Refusal` | extends Error | `device.ts:L115-L121` |
| type | `PortState` | "ours" \| "exposed" \| "taken" \| "free" | `device.ts:L123` |
| type | `Picked` | \| { readonly kind: "chosen"; readonly port: number; readonly reused: boolean } \| { readonly kind: "none"; readonly stat… | `device.ts:L125-L127` |

## Behaviors

### `answersLoopback` (function)

- **Inputs:** `host: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `host.startsWith("127.") || host === "0.0.0.0"`.

<details>
<summary>Details & Provenance (`device.ts:L146-L148`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `template/packages/cli/src/commands/device.ts:146-148` (offsets `4283..4390`, hash `52bb9a46e76c`)

</details>

### `loopbackOnly` (function)

- **Inputs:** `host: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``--ios and --android open the app at localhost, which a server on --host ${host} does not…`.

<details>
<summary>Details & Provenance (`device.ts:L150-L152`, status: explained)</summary>

- Raw return type: `string`
- Source span: `template/packages/cli/src/commands/device.ts:150-152` (offsets `4392..4585`, hash `d168965cb8fb`)

</details>

### `executable` (function)

- **Inputs:** `binary: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `process.platform === "win32" ? `${binary}.exe` : binary`.

<details>
<summary>Details & Provenance (`device.ts:L154-L156`, status: explained)</summary>

- Raw return type: `string`
- Source span: `template/packages/cli/src/commands/device.ts:154-156` (offsets `4587..4700`, hash `bb6bdcb3a508`)

</details>

### `onPath` (function)

- **Inputs:** `binary: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `(process.env.PATH ?? "").split(path.delimiter).some((dir) => dir !== "" && fs.existsSyn…`.

<details>
<summary>Details & Provenance (`device.ts:L158-L160`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `template/packages/cli/src/commands/device.ts:158-160` (offsets `4702..4882`, hash `afa49c08f802`)

</details>

### `androidSdk` (function)

- **Contract (declared/inferred):** Returns `AndroidSdk`

**Execution sequence:**
1. Sets `sdk` to `process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || path.join(os.homedir(),…`.
2. Sets `tool` to `(dir: string, binary: string) => { const inSdk = path.join(sdk, dir, executable(bin…`.
3. Returns `{ adb: tool("platform-tools", "adb"), emulator: tool("emulator", "emulator") }`.

<details>
<summary>Details & Provenance (`device.ts:L162-L169`, status: explained)</summary>

- Raw return type: `AndroidSdk`
- Source span: `template/packages/cli/src/commands/device.ts:162-169` (offsets `4884..5344`, hash `8726bef0f68d`)

</details>

### `execute` (function)

- **Inputs:** `file: string`, `args: readonly string[]`, `options: { readonly cwd?: string; readonly maxBuffer?: n…`
- **Contract (declared/inferred):** Returns `Promise<Ran>`

**Execution sequence:**
1. Returns `new Promise((resolve) => { execFile(file, args, { encoding: "utf8", ...options, timeout: …`.

<details>
<summary>Details & Provenance (`device.ts:L171-L177`, status: explained)</summary>

- Raw return type: `Promise<Ran>`
- Source span: `template/packages/cli/src/commands/device.ts:171-177` (offsets `5346..5803`, hash `0ee8b124072c`)

</details>

### `must` (function)

- **Inputs:** `file: string`, `args: readonly string[]`, `timeout?: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string>`

**Execution sequence:**
1. Stores as `ran`: Awaits `execute(file, args, timeout === undefined ? {} : { timeout })`.
2. **If** `!ran.ok`:
   1. **Throws** `new Refusal(`${[path.basename(file), ...args].join(" ")} failed: ${ran.err}`, 1)`.
3. Returns `ran.out`.

<details>
<summary>Details & Provenance (`device.ts:L179-L183`, status: explained)</summary>

- Raw return type: `Promise<string>`
- Source span: `template/packages/cli/src/commands/device.ts:179-183` (offsets `5805..6106`, hash `f19b8e57d688`)

</details>

### `lines` (function)

- **Inputs:** `content: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `content.split("\n").map((line) => line.trim()).filter((line) => line !== "")`.

<details>
<summary>Details & Provenance (`device.ts:L185-L187`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `template/packages/cli/src/commands/device.ts:185-187` (offsets `6108..6240`, hash `9c73b9be8e70`)

</details>

### `serialsIn` (function)

- **Inputs:** `listing: string`, `states: readonly string[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `lines(listing).map((line) => line.split(/\s+/)).filter(([, state = ""]) => states.inclu…`.

<details>
<summary>Details & Provenance (`device.ts:L189-L191`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `template/packages/cli/src/commands/device.ts:189-191` (offsets `6242..6458`, hash `3addb93ca565`)

</details>

### `reverseArgs` (function)

- **Inputs:** `serial: string`, `port: number`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `["-s", serial, "reverse", `tcp:${String(port)}`, `tcp:${String(port)}`]`.

<details>
<summary>Details & Provenance (`device.ts:L193-L195`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `template/packages/cli/src/commands/device.ts:193-195` (offsets `6460..6606`, hash `e109fe2e70b7`)

</details>

### `forwardAttached` (function)

- **Inputs:** `sdk: AndroidSdk`, `ports: NonEmpty<number>`, `serials: readonly string[]`, `already: ReadonlySet<string>`, `complain: (msg: string) => void`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Set<string>>`

**Execution sequence:**
1. Sets `forwarded` to `new Set<string>()`.
2. **Loops (for-of)** over `const serial of serials`:
   1. Sets `failed` to `already.has(serial) ? undefined : (await Promise.all(ports.map((port) => execute(sd…`.
   2. **If** `failed === undefined`:
      1. Calls `forwarded.add(serial)`.
      **Otherwise:**
         1. Calls `complain(`adb could not forward ${serial}: ${failed.err}\n`)`.
3. Returns `forwarded`.

<details>
<summary>Details & Provenance (`device.ts:L197-L205`, status: explained)</summary>

- Raw return type: `Promise<Set<string>>`
- Source span: `template/packages/cli/src/commands/device.ts:197-205` (offsets `6608..7181`, hash `5edecfd65736`)

</details>

### `quoteShellArg` (function)

- **Inputs:** `value: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `SAFE_ADB_SHELL_WORD.test(value) ? value : `'${value.replaceAll("'", "'\\''")}'``.

<details>
<summary>Details & Provenance (`device.ts:L212-L214`, status: explained)</summary>

- Raw return type: `string`
- Source span: `template/packages/cli/src/commands/device.ts:212-214` (offsets `7372..7511`, hash `b211df7468a6`)

</details>

### `trackedListings` (function)

- **Contract (declared/inferred):** Returns `(chunk: string) => string[]`

**Execution sequence:**
1. Sets `pending` to `""`.
2. Mutates state: pending += chunk.
3. Sets `whole` to `[]`.
4. **Loops (while)** over `pending.length >= 4`:
   1. Stores as `header`: Calls `pending.slice(0, 4)`.
   2. **If** `!HEX_LENGTH.test(header)`:
      1. Stores as `newline`: Calls `pending.indexOf("\n")`.
      2. **If** `newline < 0`:
         1. **[Opaque expression]** `break;` (`device.ts:L225`).
      3. Mutates state: pending = pending.slice(newline + 1).
      4. **[Opaque expression]** `continue;` (`device.ts:L227`).
   3. Sets `end` to `4 + Number.parseInt(header, 16)`.
   4. **If** `pending.length < end`:
      1. **[Opaque expression]** `break;` (`device.ts:L230`).
   5. Calls `whole.push(pending.slice(4, end))`.
   6. Mutates state: pending = pending.slice(end).
5. Returns `whole`.

<details>
<summary>Details & Provenance (`device.ts:L216-L236`, status: explained)</summary>

- Raw return type: `(chunk: string) => string[]`
- Source span: `template/packages/cli/src/commands/device.ts:216-236` (offsets `7513..8129`, hash `ab547d2f57ed`)

</details>

### `proxyPorts` (function)

- **Inputs:** `proxy: ViteDevServer["config"]["server"]["proxy"]`
- **Contract (declared/inferred):** Returns `number[]`

**Execution sequence:**
1. Returns `[...new Set(Object.values(proxy ?? {}).flatMap((entry) => { const target = typeof entry =…`.

<details>
<summary>Details & Provenance (`device.ts:L238-L244`, status: explained)</summary>

- Raw return type: `number[]`
- Source span: `template/packages/cli/src/commands/device.ts:238-244` (offsets `8131..8535`, hash `472380cdb726`)

</details>

### `simulators` (function)

- **Inputs:** `listed: unknown`
- **Contract (declared/inferred):** Returns `readonly Simulator[]`

**Execution sequence:**
1. Sets `devices` to `typeof listed === "object" && listed !== null && "devices" in listed && typeof list…`.
2. Returns result of: Calls `Object.entries(devices) .flatMap(([runtime, entries]: [string, unknown]) => { const ver…`.

<details>
<summary>Details & Provenance (`device.ts:L246-L259`, status: explained)</summary>

- Raw return type: `readonly Simulator[]`
- Source span: `template/packages/cli/src/commands/device.ts:246-259` (offsets `8537..9463`, hash `d8a524d189ea`)

</details>

### `chooseSimulator` (function)

- **Inputs:** `available: readonly Simulator[]`, `current: string | undefined`, `target: string | undefined`
- **Contract (declared/inferred):** Returns `Simulator`

**Execution sequence:**
1. Sets `named` to `(list: readonly Simulator[]) => list.map((simulator) => `${simulator.name} (${simul…`.
2. **If** `target !== undefined`:
   1. Stores as `matches`: Calls `available.filter((simulator) => simulator.udid === target || simulator.name === target)`.
   2. Sets `found` to `matches.find((simulator) => simulator.booted) ?? matches[0]`.
   3. **If** `found === undefined`:
      1. **Throws** `new Refusal(`No available simulator is named "${target}"; there are ${named(ava…`.
   4. Returns `found`.
3. Stores as `booted`: Calls `available.filter((simulator) => simulator.booted)`.
4. **If** `booted.length > 1`:
   1. **Throws** `new Refusal(`${String(booted.length)} simulators are booted: pass --target with…`.
5. Sets `found` to `booted[0] ?? available.find((simulator) => simulator.udid === current) ?? available…`.
6. **If** `found === undefined`:
   1. **Throws** `new Refusal("--ios found no iPhone simulator: add one in Xcode, under Window > …`.
7. Returns `found`.

<details>
<summary>Details & Provenance (`device.ts:L261-L274`, status: explained)</summary>

- Raw return type: `Simulator`
- Source span: `template/packages/cli/src/commands/device.ts:261-274` (offsets `9465..10625`, hash `df6a68dbd948`)

</details>

### `chooseIos` (function)

- **Inputs:** `target: string | undefined`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Choice>`

**Execution sequence:**
1. Stores as `listed`: Awaits `execute("xcrun", ["simctl", "list", "devices", "available", "--json"])`.
2. **If** `!listed.ok`:
   1. **Throws** `new Refusal(`--ios needs Xcode's Simulator: ${listed.err}`, 1)`.
3. Sets `parsed` to `undefined`.
4. **Runs protected scope** with failure handling:
   1. Mutates state: parsed = JSON.parse(listed.out) as unknown.
   **On failure** (`error (error)`):
      1. Sets `detail` to `error instanceof Error ? error.message : String(error)`.
      2. **Throws** `new Refusal(`--ios could not read xcrun simctl output: ${detail}`, 1)`.
5. Sets `current` to `target === undefined ? (await execute("defaults", ["read", "com.apple.iphonesimulat…`.
6. Returns `{ platform: "ios", simulator: chooseSimulator(simulators(parsed), current || undefined, t…`.

<details>
<summary>Details & Provenance (`device.ts:L276-L288`, status: explained)</summary>

- Raw return type: `Promise<Choice>`
- Source span: `template/packages/cli/src/commands/device.ts:276-288` (offsets `10627..11405`, hash `b9bdda00d59a`)

</details>

### `chooseAndroid` (function)

- **Inputs:** `target: string | undefined`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Choice>`

**Execution sequence:**
1. Stores as `sdk`: Calls `androidSdk()`.
2. Stores as `listed`: Awaits `execute(sdk.adb, ["devices"])`.
3. **If** `!listed.ok`:
   1. **Throws** `new Refusal(`--android needs the Android SDK's adb: install Android Studio, or …`.
4. Stores as `serials`: Calls `serialsIn(listed.out, ["device", "offline"])`.
5. Stores as `attached`: **Runs concurrently**: `serials.map(async (serial) => { if (!serial.startsWith("emu…`
6. Stores as `avds`: Calls `lines((await execute(sdk.emulator, ["-list-avds"])).out).filter((line) => /^[\w.-]+$/.t…`.
7. Sets `choose` to `(device: AndroidChoice): Choice => ({ platform: "android", sdk, device })`.
8. Stores as `running`: Calls `attached.find((device) => device.serial === target || device.name === target)`.
9. **If** `running !== undefined`:
   1. Returns result of: Calls `choose({ kind: "attached", serial: running.serial, name: running.name ?? running.serial…`.
10. Stores as `unnamed`: Calls `attached.find((device) => device.name === undefined)`.
11. **If** `target !== undefined && avds.includes(target) && unnamed !== undefined`:
   1. **Throws** `new Refusal(`${unnamed.serial} did not say which AVD it runs, so ${target} may …`.
12. **If** `target !== undefined && avds.includes(target)`:
   1. Returns result of: Calls `choose({ kind: "avd", name: target })`.
13. Sets `listing` to ``attached: ${attached.map((device) => device.serial).join(", ") || "none"}; AVDs: $…`.
14. **If** `target !== undefined`:
   1. **Throws** `new Refusal(`No attached device or AVD is "${target}" (${listing}).`, 2)`.
15. Sets `[only, ...more]` to `attached`.
16. **If** `only !== undefined && more.length === 0`:
   1. Returns result of: Calls `choose({ kind: "attached", serial: only.serial, name: only.name ?? only.serial })`.
17. Sets `[avd, ...moreAvds]` to `avds`.
18. **If** `only === undefined && avd !== undefined && moreAvds.length === 0`:
   1. Returns result of: Calls `choose({ kind: "avd", name: avd })`.
19. **If** `only === undefined && avd === undefined`:
   1. **Throws** `new Refusal("--android found no device: create an AVD in Android Studio's Devic…`.
20. **Throws** `new Refusal(`Pass --target with the device to open (${listing}).`, 2)`.

<details>
<summary>Details & Provenance (`device.ts:L290-L317`, status: explained)</summary>

- Raw return type: `Promise<Choice>`
- Source span: `template/packages/cli/src/commands/device.ts:290-317` (offsets `11407..13803`, hash `a835ba5639fd`)

</details>

### `freeConsolePort` (function)

- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. **Loops (for)** over `let port = CONSOLE_PORTS.first; port <= CONSOLE_PORTS.last; port += 2`:
   1. **If** `!(await accepts("127.0.0.1", port)) && !(await accepts("127.0.0.1", port + 1))`:
      1. Returns `port`.
2. **Throws** `new Refusal(`Every emulator console port from ${String(CONSOLE_PORTS.first)} to…`.

<details>
<summary>Details & Provenance (`device.ts:L319-L324`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `template/packages/cli/src/commands/device.ts:319-324` (offsets `13805..14178`, hash `4bdd679abcf2`)

</details>

### `bootAvd` (function)

- **Inputs:** `sdk: AndroidSdk`, `name: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string>`

**Execution sequence:**
1. Stores as `port`: Awaits `freeConsolePort()`.
2. Sets `serial` to ``emulator-${String(port)}``.
3. Stores as `log`: Calls `path.join(fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-emulator-")), `${name}.log`)`.
4. Stores as `output`: Calls `fs.openSync(log, "wx")`.
5. Stores as `emulator`: Calls `spawn(sdk.emulator, ["-avd", name, "-port", String(port)], { detached: true, stdio: ["i…`.
6. Calls `fs.closeSync(output)`.
7. Calls `emulator.unref()`.
8. Sets `stop` to `() => undefined`.
9. Sets `failSpawn` to `() => undefined`.
10. Sets `ended` to `new Promise<{ readonly kind: "stopped" } | { readonly kind: "error"; readonly error…`.
11. Calls `emulator.once("exit", stop)`.
12. Calls `emulator.once("error", failSpawn)`.
13. Sets `waiting` to `new AbortController()`.
14. Stores as `booted`: **Races concurrently (first completion wins)**: `[execute(sdk.adb, ["-s", serial, "wait-for-device", "shell"…`
15. Calls `emulator.off("exit", stop)`.
16. Calls `emulator.off("error", failSpawn)`.
17. **If** `"kind" in booted`:
   1. Calls `waiting.abort()`.
   2. **If** `booted.kind === "error"`:
      1. **Throws** `new Refusal(`Could not start the Android emulator for ${name}: ${booted.error.m…`.
   3. **Throws** `new Refusal(`The emulator stopped before ${name} booted; its output is in ${log…`.
18. **If** `!booted.ok`:
   1. **Throws** `new Refusal(`${name} did not boot within ${String(BOOT_MS / 1000)} s: ${booted.…`.
19. Returns `serial`.

<details>
<summary>Details & Provenance (`device.ts:L326-L353`, status: explained)</summary>

- Raw return type: `Promise<string>`
- Source span: `template/packages/cli/src/commands/device.ts:326-353` (offsets `14180..15757`, hash `317b988ac01f`)

</details>

### `unlockByLaunching` (function)

- **Inputs:** `udid: string`, `app: string`
- **Contract (declared/inferred):** Returns `Promise<string>`

**Execution sequence:**
1. Returns result of: Calls `must("xcrun", ["simctl", "launch", udid, app])`.

<details>
<summary>Details & Provenance (`device.ts:L355-L357`, status: explained)</summary>

- Raw return type: `Promise<string>`
- Source span: `template/packages/cli/src/commands/device.ts:355-357` (offsets `15759..15890`, hash `ac64c5b739d5`)

</details>

### `boot` (function)

- **Inputs:** `choice: Choice`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Booted>`

**Execution sequence:**
1. **If** `choice.platform === "ios"`:
   1. Sets `{ udid, name, booted }` to `choice.simulator`.
   2. Awaits `must("xcrun", ["simctl", "bootstatus", udid, "-b"], BOOT_MS)`.
   3. Awaits `must("open", ["-a", "Simulator", "--args", "-CurrentDeviceUDID", udid])`.
   4. Returns `{ platform: "ios", device: udid, name, booted: !booted }`.
2. Sets `{ sdk, device }` to `choice`.
3. **If** `device.kind === "avd"`:
   1. Returns `{ platform: "android", sdk, device: await bootAvd(sdk, device.name), name: device.name, b…`.
4. Awaits `must(sdk.adb, ["-s", device.serial, "wait-for-device", "shell", ANDROID_BOOTED], BOOT_M…`.
5. Returns `{ platform: "android", sdk, device: device.serial, name: device.name, booted: false }`.

<details>
<summary>Details & Provenance (`device.ts:L359-L370`, status: explained)</summary>

- Raw return type: `Promise<Booted>`
- Source span: `template/packages/cli/src/commands/device.ts:359-370` (offsets `15892..16633`, hash `90689800332b`)

</details>

### `show` (function)

- **Inputs:** `booted: Booted`, `ports: NonEmpty<number>`, `url: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Opened>`

**Execution sequence:**
1. **If** `booted.platform === "ios"`:
   1. Awaits `unlockByLaunching(booted.device, IOS_BROWSER)`.
   2. Awaits `must("xcrun", ["simctl", "openurl", booted.device, url])`.
   **Otherwise:**
      1. **Loops (for-of)** over `const port of ports`:
         1. Awaits `must(booted.sdk.adb, reverseArgs(booted.device, port))`.
      2. Stores as `started`: Awaits `must(booted.sdk.adb, ["-s", booted.device, "shell", "am", "start", "-a", "android.inten…`.
      3. **If** `started.includes("Error")`:
         1. **Throws** `new Refusal(`${booted.device} could not open ${url}: ${started.trim()}`, 1)`.
2. Returns `{ platform: booted.platform, device: booted.device, name: booted.name, booted: booted.boo…`.

<details>
<summary>Details & Provenance (`device.ts:L372-L382`, status: explained)</summary>

- Raw return type: `Promise<Opened>`
- Source span: `template/packages/cli/src/commands/device.ts:372-382` (offsets `16635..17381`, hash `c76ef0b9a047`)

</details>

### `validateCapacitor` (function)

- **Inputs:** `flags: DeviceFlags`, `app: string`, `appDir: string`, `platforms: readonly Platform[]`
- **Contract (declared/inferred):** Returns `CommandResult | undefined`

**Execution sequence:**
1. **If** `!flags.capacitor`:
   1. Returns `undefined`.
2. **If** `platforms.length === 0`:
   1. Returns `{ ok: false, message: "--capacitor requires --ios or --android.", exitCode: 2 }`.
3. **If** `detectNativeMode(appDir) !== "capacitor"`:
   1. Returns `{ ok: false, message: `No Capacitor config (capacitor.config.{ts,js,json}) found in ${app…`.
4. **If** `flags.ios && process.platform !== "darwin"`:
   1. Returns `{ ok: false, message: "Capacitor --ios requires macOS with Xcode.", exitCode: 2 }`.
5. Returns `undefined`.

<details>
<summary>Details & Provenance (`device.ts:L384-L390`, status: explained)</summary>

- Raw return type: `CommandResult | undefined`
- Source span: `template/packages/cli/src/commands/device.ts:384-390` (offsets `17383..18005`, hash `7c9e4a5e68ca`)

</details>

### `showCapacitor` (function)

- **Inputs:** `booted: Booted`, `ports: NonEmpty<number>`, `url: string`, `appDir: string`, `rootDir: string`, `host: string | undefined`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Opened>`

**Execution sequence:**
1. **If** `booted.platform === "android"`:
   1. **Loops (for-of)** over `const port of ports`:
      1. Awaits `must(booted.sdk.adb, reverseArgs(booted.device, port))`.
2. **Runs protected scope** with failure handling:
   1. Awaits `runNativeDevice({ appDir, mode: "capacitor", platform: booted.platform, serverUrl: url,…`.
   **On failure** (`error (error)`):
      1. **If** `error instanceof NativeDeviceError`:
         1. **Throws** `new Refusal(error.message, error.code === "COMMAND_FAILED" ? 1 : 2)`.
      2. **Throws** `error`.
3. Returns `{ platform: booted.platform, device: booted.device, name: booted.name, booted: booted.boo…`.

<details>
<summary>Details & Provenance (`device.ts:L392-L420`, status: explained)</summary>

- Raw return type: `Promise<Opened>`
- Source span: `template/packages/cli/src/commands/device.ts:392-420` (offsets `18007..18874`, hash `52f233e147d0`)

</details>

### `portState` (function)

- **Inputs:** `baseUrl: string`, `host: string`, `port: number`, `root: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<PortState>`

**Execution sequence:**
1. **If** `!(await accepts(host, port))`:
   1. Returns `(await accepts("localhost", port)) ? "taken" : "free"`.
2. **If** `(await appDirAt(baseUrl)) !== root`:
   1. Returns `"taken"`.
3. **If** `!host.startsWith("127.")`:
   1. Returns `"ours"`.
4. Returns `(await Promise.all(lanAddresses().map((address) => accepts(address, port)))).some(Boolean…`.

<details>
<summary>Details & Provenance (`device.ts:L422-L427`, status: explained)</summary>

- Raw return type: `Promise<PortState>`
- Source span: `template/packages/cli/src/commands/device.ts:422-427` (offsets `18876..19308`, hash `267212a78f9e`)

</details>

### `choosePort` (function)

- **Inputs:** `candidates: readonly number[]`, `state: (port: number) => Promise<PortState>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Picked>`

**Execution sequence:**
1. Stores as `settled`: **Runs concurrently**: `candidates.map(state)`
2. Sets `ours` to `candidates[settled.indexOf("ours")]`.
3. **If** `ours !== undefined`:
   1. Returns `{ kind: "chosen", port: ours, reused: true }`.
4. Sets `free` to `candidates[settled.indexOf("free")]`.
5. Returns `free === undefined ? { kind: "none", states: settled } : { kind: "chosen", port: free, re…`.

<details>
<summary>Details & Provenance (`device.ts:L429-L435`, status: explained)</summary>

- Raw return type: `Promise<Picked>`
- Source span: `template/packages/cli/src/commands/device.ts:429-435` (offsets `19310..19788`, hash `677d5aa3e4a3`)

</details>

### `bonjourName` (function)

- **Contract (declared/inferred):** Asynchronously returns `Promise<string | undefined>`

**Execution sequence:**
1. Sets `named` to `process.platform === "darwin" ? (await execute("scutil", ["--get", "LocalHostName"]…`.
2. Returns `SAFE_BONJOUR_LABEL.test(named) ? `${named}.local` : undefined`.

<details>
<summary>Details & Provenance (`device.ts:L437-L440`, status: explained)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `template/packages/cli/src/commands/device.ts:437-440` (offsets `19790..20065`, hash `e5f253ee8b59`)

</details>

### `certificate` (function)

- **Inputs:** `rootDir: string`, `names: readonly string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Certificate>`

**Execution sequence:**
1. Stores as `dir`: Calls `path.join(rootDir, ".cache", "device-tls")`.
2. Stores as `keyFile`: Calls `path.join(dir, "key.pem")`.
3. Stores as `certFile`: Calls `path.join(dir, "cert.pem")`.
4. Sets `read` to `(): Certificate => ({ key: fs.readFileSync(keyFile), cert: fs.readFileSync(certFile…`.
5. Sets `covers` to `(made: X509Certificate) => made.ca && made.validToDate.getTime() > Date.now() + CER…`.
6. **If** `fs.existsSync(keyFile) && fs.existsSync(certFile)`:
   1. Sets `reusable` to `undefined`.
   2. **Runs protected scope** with failure handling:
      1. Mutates state: reusable = covers(new X509Certificate(fs.readFileSync(certFile))).
      **On failure** (`any exception`):
         1. Mutates state: reusable = false.
   3. **If** `reusable`:
      1. **If** `process.platform !== "win32"`:
         1. Calls `fs.chmodSync(keyFile, 0o600)`.
      2. Returns result of: Calls `read()`.
7. Calls `fs.mkdirSync(dir, { recursive: true, mode: 0o700 })`.
8. Stores as `alternatives`: Calls `names.map((name) => `${net.isIPv4(name) ? "IP" : "DNS"}:${name}`).join(",")`.
9. Stores as `made`: Awaits `execute("openssl", [ "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:pr…`.
10. **If** `!made.ok`:
   1. **Throws** `new Refusal(`--https needs openssl to make this computer's certificate: ${made.…`.
11. **If** `process.platform !== "win32"`:
   1. Calls `fs.chmodSync(keyFile, 0o600)`.
12. Returns result of: Calls `read()`.

<details>
<summary>Details & Provenance (`device.ts:L442-L491`, status: explained)</summary>

- Raw return type: `Promise<Certificate>`
- Source span: `template/packages/cli/src/commands/device.ts:442-491` (offsets `20067..21794`, hash `f22a7080ae5f`)

</details>

### `buildDependencies` (function)

- **Inputs:** `rootDir: string`, `name: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string | undefined>`

**Execution sequence:**
1. Stores as `turbo`: Calls `createRequire(path.join(rootDir, "package.json")).resolve("turbo/bin/turbo")`.
2. Sets `tasks` to `readJsonRecord(path.join(rootDir, "turbo.json"))?.tasks`.
3. Sets `generated` to `typeof tasks === "object" && tasks !== null && "//#gen" in tasks ? ["//#gen"] : []`.
4. Stores as `built`: Awaits `execute(process.execPath, [turbo, "run", ...generated, "build", `--filter=${name}^...`,…`.
5. Returns `built.ok ? undefined : `${built.out}${built.err}`.trim()`.

<details>
<summary>Details & Provenance (`device.ts:L493-L499`, status: explained)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `template/packages/cli/src/commands/device.ts:493-499` (offsets `21796..22432`, hash `9f0037171c81`)

</details>

### `fileDigest` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. **If** `!fs.statSync(file).isFile()`:
      1. Returns `undefined`.
   2. Returns result of: Calls `createHash("sha256").update(fs.readFileSync(file)).digest("hex")`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`device.ts:L501-L508`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `template/packages/cli/src/commands/device.ts:501-508` (offsets `22434..22669`, hash `3131ed2892b6`)

</details>

### `isWatchedSpecRelative` (function)

- **Inputs:** `relative: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `relative !== "" && !relative.startsWith("..") && !path.isAbsolute(relative) && relative !…`.

<details>
<summary>Details & Provenance (`device.ts:L510-L516`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `template/packages/cli/src/commands/device.ts:510-516` (offsets `22671..22892`, hash `efb6ee192c7a`)

</details>

### `snapshotSpecDigests` (function)

- **Inputs:** `specs: string`
- **Contract (declared/inferred):** Returns `Map<string, string>`

**Execution sequence:**
1. Sets `digests` to `new Map<string, string>()`.
2. **Loops (for-of)** over `const rel of fs.globSync("**/*", { cwd: specs })`:
   1. Stores as `normalized`: Calls `rel.split(path.sep).join("/")`.
   2. **If** `!isWatchedSpecRelative(normalized)`:
      1. **[Opaque expression]** `continue;` (`device.ts:L522`).
   3. Stores as `digest`: Calls `fileDigest(path.join(specs, rel))`.
   4. **If** `digest !== undefined`:
      1. Mutates state: Stores `normalized` → `digest` in `digests`.
3. Returns `digests`.

<details>
<summary>Details & Provenance (`device.ts:L518-L527`, status: explained)</summary>

- Raw return type: `Map<string, string>`
- Source span: `template/packages/cli/src/commands/device.ts:518-527` (offsets `22894..23313`, hash `533c14695c19`)

</details>

### `regenerateOnSave` (function)

- **Inputs:** `rootDir: string`, `dir: string`, `complain: (msg: string) => void`
- **Contract (declared/inferred):** Returns `{ readonly dir: string; readonly stop: () => void; } | undefined`

**Execution sequence:**
1. Stores as `specs`: Calls `path.join(rootDir, dir)`.
2. Stores as `spec`: Calls `resolveBinCommand(rootDir, "spec", "vibestack")`.
3. **If** `spec === undefined || !fs.existsSync(specs)`:
   1. Returns `undefined`.
4. Sets `running` to `undefined`.
5. Sets `queued` to `false`.
6. Sets `generate` to `() => { if (running !== undefined) { queued = true; return; } const generating = sp…`.
7. Stores as `known`: Calls `snapshotSpecDigests(specs)`.
8. Sets `pending` to `new Set<string | undefined>()`.
9. Sets `cancel` to `undefined`.
10. Stores as `settle`: Calls `Effect.sync(() => { const [relative] = pending.size === 1 ? pending : []; pending.clear…`.
11. Stores as `watcher`: Calls `fs.watch(specs, { recursive: true, persistent: false }, (event, file) => { const relati…`.
12. Calls `watcher.on("error", (error) => { complain(`spec watch: ${error.message}\n`); })`.
13. **Implements service methods:**
   **Method** `stop()`:
      1. Closes `watcher`.
      2. Calls `cancel?.()`.
      3. Mutates state: queued = false.
      4. Calls `running?.kill()`.

<details>
<summary>Details & Provenance (`device.ts:L529-L590`, status: explained)</summary>

- Raw return type: `{ readonly dir: string; readonly stop: () => void; } | undefined`
- Source span: `template/packages/cli/src/commands/device.ts:529-590` (offsets `23315..25698`, hash `164846b73799`)

</details>

### `unforward` (function)

- **Inputs:** `sdk: AndroidSdk`, `ports: NonEmpty<number>`, `serials: Iterable<string>`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for-of)** over `const serial of serials`:
   1. **Loops (for-of)** over `const port of ports`:
      1. Calls `spawnSync(sdk.adb, ["-s", serial, "reverse", "--remove", `tcp:${String(port)}`], { stdi…`.

<details>
<summary>Details & Provenance (`device.ts:L592-L596`, status: explained)</summary>

- Raw return type: `void`
- Source span: `template/packages/cli/src/commands/device.ts:592-596` (offsets `25700..25989`, hash `70b899ce41b0`)

</details>

### `keepForwarding` (function)

- **Inputs:** `{ sdk, ports, present }: Forwarding`, `complain: (msg: string) => void`
- **Contract (declared/inferred):** Returns `() => Promise<void>`

**Execution sequence:**
1. Stores as `forwards`: Calls `Promise.resolve(present)`.
2. Sets `stopped` to `false`.
3. Sets `why` to `""`.
4. Stores as `listings`: Calls `trackedListings()`.
5. Stores as `tracker`: Calls `spawn(sdk.adb, ["track-devices"], { stdio: ["ignore", "pipe", "ignore"] })`.
6. Calls `tracker.once("error", (error) => { why = `: ${error.message}`; })`.
7. Calls `tracker.once("close", () => { if (!stopped) complain(`adb track-devices stopped, so a p…`.
8. Calls `tracker.stdout.setEncoding("utf8").on("data", (chunk: string) => { for (const listing o…`.
9. Mutates state: stopped = true.
10. Calls `tracker.kill()`.
11. Returns result of: Calls `forwards.then((last) => { unforward(sdk, ports, last); })`.

<details>
<summary>Details & Provenance (`device.ts:L598-L618`, status: explained)</summary>

- Raw return type: `() => Promise<void>`
- Source span: `template/packages/cli/src/commands/device.ts:598-618` (offsets `25991..26957`, hash `0399fa47d9d2`)

</details>

### `own` (function)

- **Inputs:** `ctx: CliContext`, `inline: InlineConfig`, `specDir: string`, `forwarding: Forwarding`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Owned>`

**Execution sequence:**
1. Stores as `{ createServer }`: Awaits `import("vite")`.
2. Stores as `server`: Awaits `createServer(inline)`.
3. Sets `generating` to `undefined`.
4. Sets `forget` to `() => { unforward(forwarding.sdk, forwarding.ports, forwarding.present); }`.
5. Sets `stop` to `async () => { for (const signal of SIGNALS) process.off(signal, stopAndExit); gener…`.
6. Sets `stopAndExit` to `() => { void stop().finally(() => { process.exit(0); }); }`.
7. **Runs protected scope** with failure handling:
   1. Mutates state: generating = regenerateOnSave(ctx.rootDir, specDir, ctx.io.writeErr).
   2. Awaits `server.listen()`.
   **On failure** (`error (error)`):
      1. Awaits `stop()`.
      2. **Throws** `error`.
8. **Loops (for-of)** over `const signal of SIGNALS`:
   1. Calls `process.once(signal, stopAndExit)`.
9. **Implements service methods:**
   **Method** `track(complain)`:
      1. Mutates state: forget = keepForwarding(forwarding, complain).

<details>
<summary>Details & Provenance (`device.ts:L620-L648`, status: explained)</summary>

- Raw return type: `Promise<Owned>`
- Source span: `template/packages/cli/src/commands/device.ts:620-648` (offsets `26959..28003`, hash `273f6e9113a7`)

</details>

### `formatDevice` (function)

- **Inputs:** `server: DeviceServer`, `shown: Shown`
- **Contract (declared/inferred):** Returns `readonly string[]`

**Execution sequence:**
1. Sets `hinted` to `shown.hints ? PLATFORMS.filter((platform) => (platform !== "ios" || process.platfor…`.
2. Returns `[ shown.qr, "", ...server.urls, ...(server.bonjour === undefined ? [] : [`By this compute…`.

<details>
<summary>Details & Provenance (`device.ts:L650-L666`, status: explained)</summary>

- Raw return type: `readonly string[]`
- Source span: `template/packages/cli/src/commands/device.ts:650-666` (offsets `28005..29322`, hash `34e344833867`)

</details>

### `serve` (function)

- **Inputs:** `flags: DeviceFlags`, `ctx: CliContext`
- **Contract (declared/inferred):** Asynchronously returns `Promise<CommandResult>`

**Execution sequence:**
1. Sets `app` to `flags.app ?? "apps/app"`.
2. Stores as `appDir`: Calls `path.resolve(ctx.rootDir, app)`.
3. Sets `port` to `flags.port === undefined ? undefined : Number(flags.port)`.
4. **If** `port !== undefined && !(Number.isInteger(port) && port > 0 && port < 65536)`:
   1. Returns `{ ok: false, message: `--port takes a port number, not "${String(flags.port)}".`, exitCod…`.
5. **If** `flags.host !== undefined && !net.isIPv4(flags.host)`:
   1. Returns `{ ok: false, message: `--host takes an IPv4 address, not "${flags.host}".`, exitCode: 2 }`.
6. Sets `name` to `readJsonRecord(path.join(appDir, "package.json"))?.name`.
7. **If** `typeof name !== "string"`:
   1. Returns `{ ok: false, message: `No app package at ${app}.`, exitCode: 2 }`.
8. Stores as `platforms`: Calls `PLATFORMS.filter((platform) => flags[platform])`.
9. **If** `flags.target !== undefined && platforms.length !== 1`:
   1. Returns `{ ok: false, message: "--target names one device: pass it with --ios or with --android.",…`.
10. **If** `platforms.length > 0 && flags.host !== undefined && !answersLoopback(flags.host)`:
   1. Returns `{ ok: false, message: loopbackOnly(flags.host), exitCode: 2 }`.
11. **If** `platforms.length > 0 && flags.https`:
   1. Returns `{ ok: false, message: "--ios and --android open localhost, which a browser already treats…`.
12. Stores as `capError`: Calls `validateCapacitor(flags, app, appDir, platforms)`.
13. **If** `capError !== undefined`:
   1. Returns `capError`.
14. Sets `specDir` to `(await import("vibestack/config")).loadConfig(ctx.rootDir).spec.dir`.
15. Stores as `{ renderUnicodeCompact }`: Awaits `import("uqr")`.
16. Sets `choices` to `[]`.
17. **Loops (for-of)** over `const platform of platforms`:
   1. Calls `choices.push(platform === "ios" ? await chooseIos(flags.target) : await chooseAndroid(f…`.
18. Sets `everywhere` to `flags.host === undefined || flags.host === EVERY_ADDRESS`.
19. Sets `hosts` to `everywhere ? lanAddresses() : [flags.host]`.
20. Sets `[firstHost = "127.0.0.1", ...otherHosts]` to `hosts`.
21. Sets `bindHost` to `flags.host ?? (hosts.length === 0 ? "127.0.0.1" : EVERY_ADDRESS)`.
22. Sets `exposed` to `!bindHost.startsWith("127.")`.
23. Stores as `root`: Calls `fs.realpathSync(appDir)`.
24. Sets `logLevel` to `ctx.json ? "warn" : "info"`.
25. Stores as `config`: Awaits `(await import("vite")).resolveConfig({ root, logLevel }, "serve")`.
26. Stores as `answering`: Calls `answerAppDir()`.
27. Sets `protocol` to `flags.https || config.server.https ? "https" : "http"`.
28. Sets `url` to `(host: string, at: number) => `${protocol}://${host}:${String(at)}${config.base}``.
29. Stores as `lastTried`: Calls `Math.min(config.server.port + PORTS_TRIED - 1, LAST_PORT)`.
30. Sets `candidates` to `port === undefined ? Array.from({ length: lastTried - config.server.port + 1 }, (_,…`.
31. Stores as `chosen`: Awaits `choosePort(candidates, (at) => portState(url(firstHost, at), firstHost, at, root))`.
32. **If** `chosen.kind === "none"`:
   1. **If** `port !== undefined && chosen.states[0] === "exposed"`:
      1. Returns `{ ok: false, message: `The server on port ${String(port)} serves this app on every networ…`.
   2. Sets `tried` to `port === undefined ? `ports ${String(config.server.port)} to ${String(lastTried)} a…`.
   3. Returns `{ ok: false, message: `${tried} in use by another server: pass a free --port.`, exitCode:…`.
33. Sets `loopback` to `chosen.reused ? await accepts("127.0.0.1", chosen.port) : flags.host === undefined …`.
34. **If** `choices.length > 0 && !loopback`:
   1. Returns `{ ok: false, message: `The server already on port ${String(chosen.port)} answers only ${f…`.
35. Stores as `local`: Calls `url("localhost", chosen.port)`.
36. Sets `ports` to `[chosen.port, ...proxyPorts(config.server.proxy).filter((proxied) => proxied !== ch…`.
37. Stores as `sdk`: Calls `androidSdk()`.
38. Sets `usb` to `loopback && (path.isAbsolute(sdk.adb) || onPath(sdk.adb))`.
39. Sets `bonjour` to `everywhere && exposed ? await bonjourName() : undefined`.
40. Sets `secured` to `undefined`.
41. **If** `!chosen.reused`:
   1. Mutates state: secured = flags.https ? await certificate(ctx.rootDir, [...new Set(["….
   2. **If** `!ctx.json`:
      1. Calls `ctx.io.writeErr(`Building what ${app} uses...\n`)`.
   3. Stores as `failed`: Awaits `buildDependencies(ctx.rootDir, name)`.
   4. **If** `failed !== undefined`:
      1. Returns `{ ok: false, message: `Building what ${app} uses failed:\n${failed}`, exitCode: 1 }`.
42. Sets `devices` to `[]`.
43. **Loops (for-of)** over `const choice of choices`:
   1. Calls `devices.push(await boot(choice))`.
44. Sets `made` to `new Set(devices.flatMap((device) => (device.platform === "android" ? [device.device…`.
45. Sets `owned` to `undefined`.
46. **If** `!chosen.reused`:
   1. Mutates state: owned = await own(ctx, { root, clearScreen: false, logLevel, plugin….
47. **Runs protected scope** with failure handling:
   1. Sets `opened` to `[]`.
   2. **Loops (for-of)** over `const device of devices`:
      1. Calls `opened.push(await (flags.capacitor ? showCapacitor(device, ports, local, root, ctx.root…`.
   3. Sets `found` to `usb ? await forwardAttached(sdk, ports, serialsIn((await execute(sdk.adb, ["devices…`.
   4. **Loops (for-of)** over `const serial of found`:
      1. Calls `made.add(serial)`.
   5. **If** `usb`:
      1. Calls `owned?.track(ctx.io.writeErr)`.
   6. Sets `[first, ...moreOpened]` to `opened`.
   7. Stores as `[forwarded, ...moreForwarded]`: Calls `[...made].map((serial): Forwarded => ({ serial, ports, url: local }))`.
   8. Stores as `adbCmd`: Calls `quoteShellArg(sdk.adb)`.
   9. Stores as `usbCommand`: Calls `ports.map((p) => `${adbCmd} reverse tcp:${String(p)} tcp:${String(p)}`).join(" && ")`.
   10. Sets `data` to `{ app, reused: chosen.reused, port: chosen.port, urls: [url(firstHost, chosen.port)…`.
   11. Stores as `again`: Calls `[...(flags.app === undefined ? [] : [`--app ${flags.app}`]), `--port ${String(chosen.po…`.
   12. Returns `{ ok: true, data, lines: formatDevice(data, { qr: renderUnicodeCompact(data.urls[0]), aga…`.
   **On failure** (`error (error)`):
      1. Awaits `owned?.stop()`.
      2. **Throws** `error`.

<details>
<summary>Details & Provenance (`device.ts:L668-L781`, status: explained)</summary>

- Raw return type: `Promise<CommandResult>`
- Source span: `template/packages/cli/src/commands/device.ts:668-781` (offsets `29324..36544`, hash `49dae9608fa1`)

</details>

### `runDevice` (exported function)

- **Inputs:** `{ flags }: { readonly flags: DeviceFlags; readonly positio…`, `ctx: CliContext`
- **Contract (declared/inferred):** Returns `Promise<CommandResult>`

**Execution sequence:**
1. Returns result of: Calls `serve(flags, ctx).catch((error: unknown) => { if (error instanceof Refusal) return { ok…`.

<details>
<summary>Details & Provenance (`device.ts:L783-L788`, status: explained)</summary>

- Raw return type: `Promise<CommandResult>`
- Source span: `template/packages/cli/src/commands/device.ts:783-788` (offsets `36546..36885`, hash `35c4c77ff8e8`)

</details>
