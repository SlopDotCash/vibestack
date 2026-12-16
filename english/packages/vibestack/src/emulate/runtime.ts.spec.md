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

Sets the emulate state directory (`EMULATE_STATE_DIR`) to ".spec-cache/emulate".

*Source: [runtime.ts:9](../../../../../packages/vibestack/src/emulate/runtime.ts#L9)*

### `sanitizeServiceSlug(service)`

*Takes `service` (`string`); returns `string`.*

Returns whether `service .toLowerCase() .replace(/[^a-z0-9_-]+/g, "-") .replace(/^-+|-+$/g, "")` or `"emulat…`.

*Source: [runtime.ts:71–78](../../../../../packages/vibestack/src/emulate/runtime.ts#L71-L78)*

### `pidsDir(root)`

*Takes `root` (`string`); returns `string`.*

Delegates to `path.join(path.resolve(root), EMULATE_STATE_DIR, "pids")`.

*Source: [runtime.ts:80–82](../../../../../packages/vibestack/src/emulate/runtime.ts#L80-L82)*

### `logsDir(root)`

*Takes `root` (`string`); returns `string`.*

Delegates to `path.join(path.resolve(root), EMULATE_STATE_DIR, "logs")`.

*Source: [runtime.ts:84–86](../../../../../packages/vibestack/src/emulate/runtime.ts#L84-L86)*

### `pidFileFor(root, service)`

*Takes `root` (`string`) and `service` (`string`); returns `string`.*

Delegates to `path.join(pidsDir(root), `${sanitizeServiceSlug(service)}.json`)`.

*Source: [runtime.ts:88–90](../../../../../packages/vibestack/src/emulate/runtime.ts#L88-L90)*

### `logFileFor(root, service)`

*Takes `root` (`string`) and `service` (`string`); returns `string`.*

Delegates to `path.join(logsDir(root), `${sanitizeServiceSlug(service)}.log`)`.

*Source: [runtime.ts:92–94](../../../../../packages/vibestack/src/emulate/runtime.ts#L92-L94)*

### `parseEmulatorStartCommand(raw)`

*Takes `raw` (`string`); returns `ParsedEmulatorCommand | undefined`.*

Delegates to `parseCommandString(raw)`.

*Source: [runtime.ts:96–98](../../../../../packages/vibestack/src/emulate/runtime.ts#L96-L98)*

### `isPidAlive(pid)`

*Takes `pid` (`number`); returns `boolean`.*

- Returns false if `!Number.isInteger(pid)` or the pid is at most 0.
- Tries the following:
  - Calls `process.kill(pid, 0)`.
  - Returns true.
  If `error (error)` occurs:
    - Sets the code to `(error as NodeJS.ErrnoException).code`.
    - Returns code === "EPERM.

*Source: [runtime.ts:100–109](../../../../../packages/vibestack/src/emulate/runtime.ts#L100-L109)*

### `sendSignal(pid, signal)`

*Takes `pid` (`number`) and `signal` (`NodeJS.Signals`).*

- When the process' platform is not "win32":
  - Tries the following:
    - Calls `process.kill(-pid, signal)`.
    - Returns.
    On failure: handles it with ``.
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
- Sets the deadline to `Date.now() + Math.max(200, timeoutMs)`.
- While the current time is below the deadline:
  - Returns if `!isPidAlive(pid)`.
  - Awaits `sleep(40)`.
- When `isPidAlive(pid)`:
  - Calls `sendSignal(pid, "SIGKILL")`.
  - Sets the kill deadline to `Date.now() + 1_000`.
  - While the current time is below the kill deadline:
    - Returns if `!isPidAlive(pid)`.
    - Awaits `sleep(30)`.

*Source: [runtime.ts:131–147](../../../../../packages/vibestack/src/emulate/runtime.ts#L131-L147)*

### `probeTcpPort(port, host?, timeoutMs?)`

*Takes `port` (`number`), optional `host` (`string`), and optional `timeoutMs` (`number`); returns `Promise<boolean>`.*

Returns `new Promise((resolve) => { let settled = false; const done = (ok: boolean): void => { if …`.

*Source: [runtime.ts:149–164](../../../../../packages/vibestack/src/emulate/runtime.ts#L149-L164)*

### `probeReadiness(port, healthPath, fetchImpl)`

*Takes `port` (`number | undefined`), `healthPath` (`string | undefined`), and `fetchImpl` (`typeof fetch`); asynchronously returns `Promise<boolean>`.*

- Returns true if the port is missing.
- When the health path exists:
  - Sets the normalized to the health path when the health path starts with "/", otherwise ``/${healthPath}``.
  - Tries the following:
    - Awaits `fetchImpl(`http://127.0.0.1:${port}${normalized}`, { method: "GET", signal: AbortSignal…`.
    - Returns whether the response's status is at least 200 and the response's status is below 400.
    On failure:
      - Returns false.
- Delegates to `probeTcpPort(port)`.

*Source: [runtime.ts:166–185](../../../../../packages/vibestack/src/emulate/runtime.ts#L166-L185)*

### `urlForEntry(entry)`

*Takes `entry` (`Pick<EmulatorEntry, "kind" | "port">`); returns `string | undefined`.*

Returns nothing (`undefined`) if the entry's port is missing, returns ``ws://127.0.0.1:${entry.port}`` if the entry is a ws, and returns ``grpc://127.0.0.1:${entry.port}`` when the entry is a grpc, otherwise returns ``http://127.0.0.1:${entry.port}``.

*Source: [runtime.ts:187–192](../../../../../packages/vibestack/src/emulate/runtime.ts#L187-L192)*

### `readLogTail(logPath, maxChars?)`

*Takes `logPath` (`string`) and optional `maxChars` (`number`); returns `string`.*

- Tries the following:
  - Calls `fs.readFileSync(logPath, "utf8").trim()`.
  - Returns whether the raw's length exceeds `maxChars ? raw.slice(-maxChars) : raw`.
  On failure:
    - Returns "".

*Source: [runtime.ts:194–201](../../../../../packages/vibestack/src/emulate/runtime.ts#L194-L201)*

### `readProcessRecord(filePath)`

*Takes `filePath` (`string`); returns `ManagedEmulatorProcess | undefined`.*

- Returns nothing (`undefined`) if `!fs.existsSync(filePath)`.
- Tries the following:
  - Calls `JSON.parse(fs.readFileSync(filePath, "utf8"))`.
  - Returns nothing (`undefined`) when the parsed's service is not a string or the parsed's pid is not a number or the parsed's start command is not a string or `typeof parsed.baseUrlEnv…`, otherwise returns `{ service: parsed.service, pid: parsed.pid, startCommand: parsed.startCommand, baseUrlEnv…`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [runtime.ts:203–231](../../../../../packages/vibestack/src/emulate/runtime.ts#L203-L231)*

### `loadAllRecords(root)`

*Takes `root` (`string`); returns `{ readonly filePath: string; readonly record: ManagedEmulatorProcess; }[]`.*

- Calls `pidsDir(root)`.
- Returns an empty list if `!fs.existsSync(dir)`.
- Sets the items to an empty list.
- Walks through each entry in `fs.readdirSync(dir, { withFileTypes: true })`:
  - When `entry.isFile()` or its name does not end with ".json":
    - Calls `path.join(dir, entry.name)`.
    - Calls `readProcessRecord(filePath)`.
    - If the record exists, appends `filePath` and `record` to the items.
- Delegates to `items.sort((a, b) => a.record.service.localeCompare(b.record.service))`.

*Source: [runtime.ts:233–244](../../../../../packages/vibestack/src/emulate/runtime.ts#L233-L244)*

### `startSingleEmulator(resolvedRoot, entry, timeoutMs, fetchImpl)`

*Takes `resolvedRoot` (`string`), `entry` (`EmulatorEntry`), `timeoutMs` (`number`), and `fetchImpl` (`typeof fetch`); asynchronously returns `Promise<StartedEmulatorProcess>`.*

- Throws an error if the entry's start command is missing.
- Calls `pidFileFor(resolvedRoot, entry.service)`.
- Calls `readProcessRecord(pidPath)`.
- When the existing exists and `isPidAlive(existing.pid)`:
  - Awaits `probeReadiness(existing.port, existing.healthPath, fetchImpl)`.
  - Returns `{ ...existing, running: true, healthy, alreadyRunning: true }`.
- If the existing exists, calls `fs.rmSync(pidPath, { force: true })`.
- Calls `parseEmulatorStartCommand(entry.startCommand)`.
- Throws an error if the parsed is missing.
- Calls `fs.mkdirSync(pidsDir(resolvedRoot), { recursive: true })`.
- Calls `fs.mkdirSync(logsDir(resolvedRoot), { recursive: true })`.
- Calls `logFileFor(resolvedRoot, entry.service)`.
- Calls `path.relative(resolvedRoot, logAbs).split(path.sep).join("/")`.
- Calls `fs.openSync(logAbs, "a")`.
- Sets the child to nothing (`undefined`).
- Runs with guaranteed cleanup:
  - Updates the child to `spawn(parsed.command, [...parsed.args], { cwd: resolvedRoot…`.
  Always afterwards: calls `fs.closeSync(logFd)`.
- Sets the spawn error to nothing (`undefined`).
- Sets the exited to nothing (`undefined`).
- Calls `child.once("error", (err) => { spawnError = err; })`.
- Calls `child.once("exit", (code, signal) => { exited = { code, signal }; })`.
- Sets the pid to the child's pid.
- When the pid is missing:
  - Awaits `sleep(20)`.
  - Throws an error.
- Sets the deadline to `Date.now() + Math.max(200, timeoutMs)`.
- Sets the ready to false.
- When the entry's port is present:
  - While the current time is below the deadline:
    - If the spawn error exists, exits the loop.
    - If the exited exists, exits the loop.
    - When `await probeReadiness(entry.port, entry.healthPath, fetchImpl)`:
      - Updates the ready to true.
      - Exits the loop.
    - Awaits `sleep(50)`.
- Otherwise:
  - Awaits `sleep(Math.min(120, Math.max(40, timeoutMs)))`.
  - Updates the ready to whether the spawn error is missing and the exited is missing and `isPidAlive(pid)`.
- Throws an error (`Failed to spawn emulator "${entry.service}": ${spawnError.message}`) if the spawn error exists.
- When the exited exists:
  - Calls `readLogTail(logAbs)`.
  - Sets the detail to ``\n${tail}`` when the tail exists, otherwise "".
  - Throws an error.
- When the ready is missing:
  - Awaits `terminatePid(pid, 1_500)`.
  - Calls `readLogTail(logAbs)`.
  - Sets the detail to ``\n${tail}`` when the tail exists, otherwise "".
  - Sets the target to ``127.0.0.1:${entry.port}${entry.healthPath ?? ""}`` when the entry's port is present, otherwise pr….
  - Throws an error.
- Calls `child.unref()`.
- Calls `urlForEntry(entry)`.
- Sets the record to `{ service: entry.service, pid, startCommand: entry.startCommand, baseUrlEnv: entry.…`.
- Calls `saveJsonAtomic(pidPath, record)`.
- Returns `{ ...record, running: true, healthy: true, alreadyRunning: false }`.

*Source: [runtime.ts:246–358](../../../../../packages/vibestack/src/emulate/runtime.ts#L246-L358)*

### `startEmulators(root, options?)`

Start one named emulator or all emulators with `startCommand` in `emulators/manifest.json`.

*Takes `root` (`string`) and optional `options` (`StartEmulatorsOptions`); asynchronously returns `Promise<readonly StartedEmulatorProcess[]>`.*

- Calls `path.resolve(root)`.
- Sets the manifest path to `options?.manifestPath ?? DEFAULT_MANIFEST_PATH`.
- Calls `loadManifest(resolvedRoot, manifestPath)`.
- Sets the timeout milliseconds to `options?.timeoutMs ?? DEFAULT_START_TIMEOUT_MS`.
- Sets the fetch impl to `options?.fetchImpl ?? fetch`.
- Sets the targets to nothing (`undefined`).
- When `options?.service`:
  - Finds the entry in the manifest's entries whose service matches the options' service.
  - Throws an error (`Emulator "${options.service}" not found in ${manifestPath}`) if the entry is missing.
  - Throws an error if the entry's start command is missing.
  - Updates the targets to `[entry]`.
- Otherwise:
  - Updates the targets to `manifest.entries.filter((e) => Boolean(e.startCommand))`.
  - Throws an error (`No emulators with startCommand configured in ${manifestPath}`) if the targets is empty.
- Sets the started to an empty list.
- Walks through each entry in the targets:
  - Appends `await startSingleEmulator(resolvedRoot, entry, timeoutMs, f…` to the started.
- Returns the started.

*Source: [runtime.ts:361–393](../../../../../packages/vibestack/src/emulate/runtime.ts#L361-L393)*

### `stopEmulators(root, options?)`

Stop one named emulator or all tracked emulators under `.spec-cache/emulate/`.

*Takes `root` (`string`) and optional `options` (`StopEmulatorsOptions`); asynchronously returns `Promise<readonly StoppedEmulatorProcess[]>`.*

- Calls `path.resolve(root)`.
- Sets the timeout milliseconds to `options?.timeoutMs ?? DEFAULT_STOP_TIMEOUT_MS`.
- When `options?.service`:
  - Calls `pidFileFor(resolvedRoot, options.service)`.
  - Calls `readProcessRecord(pidPath)`.
  - Returns `[{ service: options.service, stopped: false, wasRunning: false }]` if the record is missing.
  - Calls `isPidAlive(record.pid)`.
  - If the alive exists, awaits `terminatePid(record.pid, timeoutMs)`.
  - Calls `fs.rmSync(pidPath, { force: true })`.
  - Returns `[{ service: record.service, pid: record.pid, stopped: true, wasRunning: alive }]`.
- Calls `loadAllRecords(resolvedRoot)`.
- Sets the results to an empty list.
- For each `{ filePath, record }` in `all`:
  - Calls `isPidAlive(record.pid)`.
  - If the alive exists, awaits `terminatePid(record.pid, timeoutMs)`.
  - Calls `fs.rmSync(filePath, { force: true })`.
  - Appends `{ service: record.service, pid: record.pid, stopped: true, …` to the results.
- Returns the results.

*Source: [runtime.ts:396–424](../../../../../packages/vibestack/src/emulate/runtime.ts#L396-L424)*

### `listEmulatorProcesses(root, options?)`

List running tracked emulators, probing readiness and pruning dead PID records.

*Takes `root` (`string`) and optional `options` (`ListEmulatorProcessesOptions`); asynchronously returns `Promise<ListEmulatorProcessesResult>`.*

- Calls `path.resolve(root)`.
- Sets the fetch impl to `options?.fetchImpl ?? fetch`.
- Calls `loadAllRecords(resolvedRoot)`.
- Sets the running to an empty list.
- Sets the pruned to an empty list.
- For each `{ filePath, record }` in `all`:
  - When `options?.service` and the record's service is the options' service:
    - When `!isPidAlive(record.pid)`:
      - Calls `fs.rmSync(filePath, { force: true })`.
      - Appends the record's service to the pruned.
      - Skips to the next iteration.
    - Awaits `probeReadiness(record.port, record.healthPath, fetchImpl)`.
    - Appends `{ ...record, running: true, healthy }` to the running.
- Returns `running` and `pruned`.

*Source: [runtime.ts:427–448](../../../../../packages/vibestack/src/emulate/runtime.ts#L427-L448)*
