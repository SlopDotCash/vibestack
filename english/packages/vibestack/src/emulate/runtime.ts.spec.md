# runtime.ts

*Source: [packages/vibestack/src/emulate/runtime.ts](../../../../../packages/vibestack/src/emulate/runtime.ts) · TypeScript · rev `e06d9fd623e4`*

## Types & Contracts

- **`ParsedEmulatorCommand`** *(interface)* — readonly `command: string`, readonly `args: readonly string[]`, readonly `env: Readonly<Record<string, string>>` · [runtime.ts:13–17](../../../../../packages/vibestack/src/emulate/runtime.ts#L13-L17)
- **`ManagedEmulatorProcess`** *(interface)* — readonly `service: string`, readonly `pid: number`, readonly `startCommand: string`, readonly `baseUrlEnv: string`, readonly `port?: number`, readonly `healthPath?: string`, readonly `url?: string`, readonly `logFile: string`, readonly `startedAt: string` · [runtime.ts:19–29](../../../../../packages/vibestack/src/emulate/runtime.ts#L19-L29)
- **`StartedEmulatorProcess`** *(interface)* — readonly `running: true`, readonly `healthy: boolean`, readonly `alreadyRunning: boolean` · [runtime.ts:31–35](../../../../../packages/vibestack/src/emulate/runtime.ts#L31-L35)
- **`EmulatorProcessStatus`** *(interface)* — readonly `running: boolean`, readonly `healthy: boolean` · [runtime.ts:37–40](../../../../../packages/vibestack/src/emulate/runtime.ts#L37-L40)
- **`StoppedEmulatorProcess`** *(interface)* — readonly `service: string`, readonly `pid?: number`, readonly `stopped: boolean`, readonly `wasRunning: boolean` · [runtime.ts:42–47](../../../../../packages/vibestack/src/emulate/runtime.ts#L42-L47)
- **`StartEmulatorsOptions`** *(interface)* — readonly `service?: string`, readonly `manifestPath?: string`, readonly `timeoutMs?: number`, readonly `fetchImpl?: typeof fetch` · [runtime.ts:49–54](../../../../../packages/vibestack/src/emulate/runtime.ts#L49-L54)
- **`StopEmulatorsOptions`** *(interface)* — readonly `service?: string`, readonly `timeoutMs?: number` · [runtime.ts:56–59](../../../../../packages/vibestack/src/emulate/runtime.ts#L56-L59)
- **`ListEmulatorProcessesOptions`** *(interface)* — readonly `service?: string`, readonly `fetchImpl?: typeof fetch` · [runtime.ts:61–64](../../../../../packages/vibestack/src/emulate/runtime.ts#L61-L64)
- **`ListEmulatorProcessesResult`** *(interface)* — readonly `running: readonly EmulatorProcessStatus[]`, readonly `pruned: readonly string[]` · [runtime.ts:66–69](../../../../../packages/vibestack/src/emulate/runtime.ts#L66-L69)

## Behavior

### `EMULATE_STATE_DIR`

*Returns `".spec-cache/emulate"`.*

Sets `EMULATE_STATE_DIR` to `".spec-cache/emulate"`.

*Source: [runtime.ts:9](../../../../../packages/vibestack/src/emulate/runtime.ts#L9)*

### `sanitizeServiceSlug(service)`

*Takes `service` (`string`); returns `string`.*

Returns `service .toLowerCase() .replace(/[^a-z0-9_-]+/g, "-") .replace(/^-+|-+$/g, "") || "emulat…`.

*Source: [runtime.ts:71–78](../../../../../packages/vibestack/src/emulate/runtime.ts#L71-L78)*

### `pidsDir(root)`

*Takes `root` (`string`); returns `string`.*

Returns the result of `path.join(path.resolve(root), EMULATE_STATE_DIR, "pids")`.

*Source: [runtime.ts:80–82](../../../../../packages/vibestack/src/emulate/runtime.ts#L80-L82)*

### `logsDir(root)`

*Takes `root` (`string`); returns `string`.*

Returns the result of `path.join(path.resolve(root), EMULATE_STATE_DIR, "logs")`.

*Source: [runtime.ts:84–86](../../../../../packages/vibestack/src/emulate/runtime.ts#L84-L86)*

### `pidFileFor(root, service)`

*Takes `root` (`string`) and `service` (`string`); returns `string`.*

Returns the result of `path.join(pidsDir(root), `${sanitizeServiceSlug(service)}.json`)`.

*Source: [runtime.ts:88–90](../../../../../packages/vibestack/src/emulate/runtime.ts#L88-L90)*

### `logFileFor(root, service)`

*Takes `root` (`string`) and `service` (`string`); returns `string`.*

Returns the result of `path.join(logsDir(root), `${sanitizeServiceSlug(service)}.log`)`.

*Source: [runtime.ts:92–94](../../../../../packages/vibestack/src/emulate/runtime.ts#L92-L94)*

### `parseEmulatorStartCommand(raw)`

*Takes `raw` (`string`); returns `ParsedEmulatorCommand | undefined`.*

Returns the result of `parseCommandString(raw)`.

*Source: [runtime.ts:96–98](../../../../../packages/vibestack/src/emulate/runtime.ts#L96-L98)*

### `isPidAlive(pid)`

*Takes `pid` (`number`); returns `boolean`.*

- Returns `false` if `!Number.isInteger(pid)` or `pid` is at most `0`.
- **Tries the following:**
  - Calls `process.kill(pid, 0)`.
  - Returns `true`.
  **If `error (error)` occurs:**
    - Sets `code` to `(error as NodeJS.ErrnoException).code`.
    - Returns `code === "EPERM"`.

*Source: [runtime.ts:100–109](../../../../../packages/vibestack/src/emulate/runtime.ts#L100-L109)*

### `sendSignal(pid, signal)`

*Takes `pid` (`number`) and `signal` (`NodeJS.Signals`).*

- **If** `process.platform` is not "win32":
  - **Tries the following:**
    - Calls `process.kill(-pid, signal)`.
    - Returns.
    **On failure:** handles it with ``.
- Tries to call `process.kill(pid, signal)`; if that fails, handles it with ``.

*Source: [runtime.ts:111–125](../../../../../packages/vibestack/src/emulate/runtime.ts#L111-L125)*

### `sleep(ms)`

*Takes `ms` (`number`).*

Returns `new Promise((resolve) => setTimeout(resolve, ms))`.

*Source: [runtime.ts:127–129](../../../../../packages/vibestack/src/emulate/runtime.ts#L127-L129)*

### `terminatePid(pid, timeoutMs?)`

*Takes `pid` (`number`) and optional `timeoutMs` (`number`).*

- Returns if `!isPidAlive(pid)`.
- Calls `sendSignal(pid, "SIGTERM")`.
- Sets `deadline` to `Date.now() + Math.max(200, timeoutMs)`.
- **For Date.now() < deadline:**
  - Returns if `!isPidAlive(pid)`.
  - Awaits `sleep(40)`.
- **If** `isPidAlive(pid)`:
  - Calls `sendSignal(pid, "SIGKILL")`.
  - Sets `killDeadline` to `Date.now() + 1_000`.
  - **For Date.now() < killDeadline:**
    - Returns if `!isPidAlive(pid)`.
    - Awaits `sleep(30)`.

*Source: [runtime.ts:131–147](../../../../../packages/vibestack/src/emulate/runtime.ts#L131-L147)*

### `probeTcpPort(port, host?, timeoutMs?)`

*Takes `port` (`number`), optional `host` (`string`), and optional `timeoutMs` (`number`); returns `Promise<boolean>`.*

Returns `new Promise((resolve) => { let settled = false; const done = (ok: boolean): void => { if …`.

*Source: [runtime.ts:149–164](../../../../../packages/vibestack/src/emulate/runtime.ts#L149-L164)*

### `probeReadiness(port, healthPath, fetchImpl)`

*Takes `port` (`number | undefined`), `healthPath` (`string | undefined`), and `fetchImpl` (`typeof fetch`); asynchronously returns `Promise<boolean>`.*

- Returns `true` if `port` is missing.
- **If** `healthPath`:
  - Sets `normalized` to `healthPath` when `healthPath` starts with `"/"`, otherwise ``/${healthPath}``.
  - **Tries the following:**
    - Awaits `fetchImpl(`http://127.0.0.1:${port}${normalized}`, { method: "GET", signal: AbortSignal…` (as `res`).
    - Returns `res.status >= 200 && res.status < 400`.
    **On failure:**
      - Returns `false`.
- Returns the result of `probeTcpPort(port)`.

*Source: [runtime.ts:166–185](../../../../../packages/vibestack/src/emulate/runtime.ts#L166-L185)*

### `urlForEntry(entry)`

*Takes `entry` (`Pick<EmulatorEntry, "kind" | "port">`); returns `string | undefined`.*

Returns `undefined` if `entry.port` is missing, returns ``ws://127.0.0.1:${entry.port}`` if `entry.kind` is "ws", returns ``grpc://127.0.0.1:${entry.port}`` if `entry.kind` is "grpc", and returns ``http://127.0.0.1:${entry.port}``.

*Source: [runtime.ts:187–192](../../../../../packages/vibestack/src/emulate/runtime.ts#L187-L192)*

### `readLogTail(logPath, maxChars?)`

*Takes `logPath` (`string`) and optional `maxChars` (`number`); returns `string`.*

- **Tries the following:**
  - Calls `fs.readFileSync(logPath, "utf8").trim()` (as `raw`).
  - Returns `raw.length > maxChars ? raw.slice(-maxChars) : raw`.
  **On failure:**
    - Returns `""`.

*Source: [runtime.ts:194–201](../../../../../packages/vibestack/src/emulate/runtime.ts#L194-L201)*

### `readProcessRecord(filePath)`

*Takes `filePath` (`string`); returns `ManagedEmulatorProcess | undefined`.*

- Returns `undefined` if `!fs.existsSync(filePath)`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(filePath, "utf8"))` (as `parsed`).
  - Returns `undefined` if `parsed.service` is not a string or `parsed.pid` is not a number or `parsed.startCommand` is not a string or `typeof parsed.baseUrlEnv…`.
  - Returns `{ service: parsed.service, pid: parsed.pid, startCommand: parsed.startCommand, baseUrlEnv…`.
  **On failure:**
    - Returns `undefined`.

*Source: [runtime.ts:203–231](../../../../../packages/vibestack/src/emulate/runtime.ts#L203-L231)*

### `loadAllRecords(root)`

*Takes `root` (`string`); returns `{ readonly filePath: string; readonly record: ManagedEmulatorProcess; }[]`.*

- Calls `pidsDir(root)` (as `dir`).
- Returns `[]` if `!fs.existsSync(dir)`.
- Sets `items` to `[]`.
- **For each `entry` in `fs.readdirSync(dir, { withFileTypes: true })`:**
  - If `!entry.isFile()` or `entry.name` does not end with `".json"`, skips to the next iteration.
  - Calls `path.join(dir, entry.name)` (as `filePath`).
  - Calls `readProcessRecord(filePath)` (as `record`).
  - If `record`, appends `{ filePath, record }` to `items`.
- Returns the result of `items.sort((a, b) => a.record.service.localeCompare(b.record.service))`.

*Source: [runtime.ts:233–244](../../../../../packages/vibestack/src/emulate/runtime.ts#L233-L244)*

### `startSingleEmulator(resolvedRoot, entry, timeoutMs, fetchImpl)`

*Takes `resolvedRoot` (`string`), `entry` (`EmulatorEntry`), `timeoutMs` (`number`), and `fetchImpl` (`typeof fetch`); asynchronously returns `Promise<StartedEmulatorProcess>`.*

- Throws `Error` if `entry.startCommand` is missing or false.
- Calls `pidFileFor(resolvedRoot, entry.service)` (as `pidPath`).
- Calls `readProcessRecord(pidPath)` (as `existing`).
- **If** `existing` and `isPidAlive(existing.pid)`:
  - Awaits `probeReadiness(existing.port, existing.healthPath, fetchImpl)` (as `healthy`).
  - Returns `{ ...existing, running: true, healthy, alreadyRunning: true }`.
- If `existing`, calls `fs.rmSync(pidPath, { force: true })`.
- Calls `parseEmulatorStartCommand(entry.startCommand)` (as `parsed`).
- Throws `Error` if `parsed` is missing or false.
- Calls `fs.mkdirSync(pidsDir(resolvedRoot), { recursive: true })`.
- Calls `fs.mkdirSync(logsDir(resolvedRoot), { recursive: true })`.
- Calls `logFileFor(resolvedRoot, entry.service)` (as `logAbs`).
- Calls `path.relative(resolvedRoot, logAbs).split(path.sep).join("/")` (as `logRel`).
- Calls `fs.openSync(logAbs, "a")` (as `logFd`).
- Sets `child` to `undefined`.
- **Runs with guaranteed cleanup:**
  - Updates `child = spawn(parsed.command, [...parsed.args], { cwd: resolvedRoot…`.
  **Always afterwards:** calls `fs.closeSync(logFd)`.
- Sets `spawnError` to `undefined`.
- Sets `exited` to `undefined`.
- Calls `child.once("error", (err) => { spawnError = err; })`.
- Calls `child.once("exit", (code, signal) => { exited = { code, signal }; })`.
- Sets `pid` to `child.pid`.
- **If** `pid` is missing or false:
  - Awaits `sleep(20)`.
  - Throws `Error`.
- Sets `deadline` to `Date.now() + Math.max(200, timeoutMs)`.
- Sets `ready` to `false`.
- **If** `entry.port` is present:
  - **For Date.now() < deadline:**
    - If `spawnError`, exits the loop.
    - If `exited`, exits the loop.
    - **If** `await probeReadiness(entry.port, entry.healthPath, fetchImpl)`:
      - Updates `ready = true`.
      - Exits the loop.
    - Awaits `sleep(50)`.
- **Otherwise:**
  - Awaits `sleep(Math.min(120, Math.max(40, timeoutMs)))`.
  - Updates `ready = !spawnError && !exited && isPidAlive(pid)`.
- Throws `Error` if `spawnError`.
- **If** `exited`:
  - Calls `readLogTail(logAbs)` (as `tail`).
  - Sets `detail` to ``\n${tail}`` when `tail`, otherwise `""`.
  - Throws `Error`.
- **If** `ready` is missing or false:
  - Awaits `terminatePid(pid, 1_500)`.
  - Calls `readLogTail(logAbs)` (as `tail`).
  - Sets `detail` to ``\n${tail}`` when `tail`, otherwise `""`.
  - Sets `target` to ``127.0.0.1:${entry.port}${entry.healthPath ?? ""}`` when `entry.port` is present, otherwise `"pr…`.
  - Throws `Error`.
- Calls `child.unref()`.
- Calls `urlForEntry(entry)` (as `url`).
- Sets `record` to `{ service: entry.service, pid, startCommand: entry.startCommand, baseUrlEnv: entry.…`.
- Calls `saveJsonAtomic(pidPath, record)`.
- Returns `{ ...record, running: true, healthy: true, alreadyRunning: false }`.

*Source: [runtime.ts:246–358](../../../../../packages/vibestack/src/emulate/runtime.ts#L246-L358)*

### `startEmulators(root, options?)`

Start one named emulator or all emulators with `startCommand` in `emulators/manifest.json`.

*Takes `root` (`string`) and optional `options` (`StartEmulatorsOptions`); asynchronously returns `Promise<readonly StartedEmulatorProcess[]>`.*

- Calls `path.resolve(root)` (as `resolvedRoot`).
- Sets `manifestPath` to `options?.manifestPath ?? DEFAULT_MANIFEST_PATH`.
- Calls `loadManifest(resolvedRoot, manifestPath)` (as `manifest`).
- Sets `timeoutMs` to `options?.timeoutMs ?? DEFAULT_START_TIMEOUT_MS`.
- Sets `fetchImpl` to `options?.fetchImpl ?? fetch`.
- Sets `targets` to `undefined`.
- **If** `options?.service`:
  - Finds the matching item in `manifest.entries` ((e) => e.service === options.service) (as `entry`).
  - Throws `Error` if `entry` is missing or false.
  - Throws `Error` if `entry.startCommand` is missing or false.
  - Updates `targets = [entry]`.
- **Otherwise:**
  - Updates `targets = manifest.entries.filter((e) => Boolean(e.startCommand))`.
  - Throws `Error` if `targets` is empty.
- Sets `started` to `[]`.
- **For each `entry` in `targets`:**
  - Appends `await startSingleEmulator(resolvedRoot, entry, timeoutMs, f…` to `started`.
- Returns `started`.

*Source: [runtime.ts:361–393](../../../../../packages/vibestack/src/emulate/runtime.ts#L361-L393)*

### `stopEmulators(root, options?)`

Stop one named emulator or all tracked emulators under `.spec-cache/emulate/`.

*Takes `root` (`string`) and optional `options` (`StopEmulatorsOptions`); asynchronously returns `Promise<readonly StoppedEmulatorProcess[]>`.*

- Calls `path.resolve(root)` (as `resolvedRoot`).
- Sets `timeoutMs` to `options?.timeoutMs ?? DEFAULT_STOP_TIMEOUT_MS`.
- **If** `options?.service`:
  - Calls `pidFileFor(resolvedRoot, options.service)` (as `pidPath`).
  - Calls `readProcessRecord(pidPath)` (as `record`).
  - Returns `[{ service: options.service, stopped: false, wasRunning: false }]` if `record` is missing or false.
  - Calls `isPidAlive(record.pid)` (as `alive`).
  - If `alive`, awaits `terminatePid(record.pid, timeoutMs)`.
  - Calls `fs.rmSync(pidPath, { force: true })`.
  - Returns `[{ service: record.service, pid: record.pid, stopped: true, wasRunning: alive }]`.
- Calls `loadAllRecords(resolvedRoot)` (as `all`).
- Sets `results` to `[]`.
- **For each `{ filePath, record }` in `all`:**
  - Calls `isPidAlive(record.pid)` (as `alive`).
  - If `alive`, awaits `terminatePid(record.pid, timeoutMs)`.
  - Calls `fs.rmSync(filePath, { force: true })`.
  - Appends `{ service: record.service, pid: record.pid, stopped: true, …` to `results`.
- Returns `results`.

*Source: [runtime.ts:396–424](../../../../../packages/vibestack/src/emulate/runtime.ts#L396-L424)*

### `listEmulatorProcesses(root, options?)`

List running tracked emulators, probing readiness and pruning dead PID records.

*Takes `root` (`string`) and optional `options` (`ListEmulatorProcessesOptions`); asynchronously returns `Promise<ListEmulatorProcessesResult>`.*

- Calls `path.resolve(root)` (as `resolvedRoot`).
- Sets `fetchImpl` to `options?.fetchImpl ?? fetch`.
- Calls `loadAllRecords(resolvedRoot)` (as `all`).
- Sets `running` to `[]`.
- Sets `pruned` to `[]`.
- **For each `{ filePath, record }` in `all`:**
  - If `options?.service` and `record.service` is not `options.service`, skips to the next iteration.
  - **If** `!isPidAlive(record.pid)`:
    - Calls `fs.rmSync(filePath, { force: true })`.
    - Appends `record.service` to `pruned`.
    - Skips to the next iteration.
  - Awaits `probeReadiness(record.port, record.healthPath, fetchImpl)` (as `healthy`).
  - Appends `{ ...record, running: true, healthy }` to `running`.
- Returns `{ running, pruned }`.

*Source: [runtime.ts:427–448](../../../../../packages/vibestack/src/emulate/runtime.ts#L427-L448)*
