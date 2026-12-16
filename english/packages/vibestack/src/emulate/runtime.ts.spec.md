# runtime.ts

*Source: [packages/vibestack/src/emulate/runtime.ts](../../../../../packages/vibestack/src/emulate/runtime.ts) · TypeScript · rev `e06d9fd623e4`*

## Data Shapes & Contracts

### `ParsedEmulatorCommand` *(Data Shape)* · [runtime.ts:13–17](../../../../../packages/vibestack/src/emulate/runtime.ts#L13-L17)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **command** | text | required, read-only |
| **args** | list of text | required, read-only |
| **env** | `Readonly<Record<string, string>>` | required, read-only |

### `ManagedEmulatorProcess` *(Data Shape)* · [runtime.ts:19–29](../../../../../packages/vibestack/src/emulate/runtime.ts#L19-L29)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **service** | text | required, read-only |
| **pid** | number | required, read-only |
| **startCommand** | text | required, read-only |
| **baseUrlEnv** | text | required, read-only |
| **port** | number | optional, read-only |
| **healthPath** | text | optional, read-only |
| **url** | text | optional, read-only |
| **logFile** | text | required, read-only |
| **startedAt** | text | required, read-only |

### `StartedEmulatorProcess` *(Data Shape)* · [runtime.ts:31–35](../../../../../packages/vibestack/src/emulate/runtime.ts#L31-L35)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **running** | `true` | required, read-only |
| **healthy** | yes/no flag | required, read-only |
| **alreadyRunning** | yes/no flag | required, read-only |

### `EmulatorProcessStatus` *(Data Shape)* · [runtime.ts:37–40](../../../../../packages/vibestack/src/emulate/runtime.ts#L37-L40)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **running** | yes/no flag | required, read-only |
| **healthy** | yes/no flag | required, read-only |

### `StoppedEmulatorProcess` *(Data Shape)* · [runtime.ts:42–47](../../../../../packages/vibestack/src/emulate/runtime.ts#L42-L47)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **service** | text | required, read-only |
| **pid** | number | optional, read-only |
| **stopped** | yes/no flag | required, read-only |
| **wasRunning** | yes/no flag | required, read-only |

### `StartEmulatorsOptions` *(Data Shape)* · [runtime.ts:49–54](../../../../../packages/vibestack/src/emulate/runtime.ts#L49-L54)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **service** | text | optional, read-only |
| **manifestPath** | text | optional, read-only |
| **timeoutMs** | number | optional, read-only |
| **fetchImpl** | same type as `fetch` | optional, read-only |

### `StopEmulatorsOptions` *(Data Shape)* · [runtime.ts:56–59](../../../../../packages/vibestack/src/emulate/runtime.ts#L56-L59)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **service** | text | optional, read-only |
| **timeoutMs** | number | optional, read-only |

### `ListEmulatorProcessesOptions` *(Data Shape)* · [runtime.ts:61–64](../../../../../packages/vibestack/src/emulate/runtime.ts#L61-L64)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **service** | text | optional, read-only |
| **fetchImpl** | same type as `fetch` | optional, read-only |

### `ListEmulatorProcessesResult` *(Data Shape)* · [runtime.ts:66–69](../../../../../packages/vibestack/src/emulate/runtime.ts#L66-L69)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **running** | list of `EmulatorProcessStatus` | required, read-only |
| **pruned** | list of text | required, read-only |

## Behavior

### `EMULATE_STATE_DIR`

*Returns `".spec-cache/emulate"`.*

Sets the emulate state directory (`EMULATE_STATE_DIR`) to ".spec-cache/emulate".

*Source: [runtime.ts:9](../../../../../packages/vibestack/src/emulate/runtime.ts#L9)*

### `sanitizeServiceSlug(service)`

*Takes `service` (text); returns text.*

Returns whether `service .toLowerCase() .replace(/[^a-z0-9_-]+/g, "-") .replace(/^-+|-+$/g, "")` or `"emulat…`.

*Source: [runtime.ts:71–78](../../../../../packages/vibestack/src/emulate/runtime.ts#L71-L78)*

### `pidsDir(root)`

*Takes `root` (text); returns text.*

Builds a temporary path alongside the destination.

*Source: [runtime.ts:80–82](../../../../../packages/vibestack/src/emulate/runtime.ts#L80-L82)*

### `logsDir(root)`

*Takes `root` (text); returns text.*

Builds a temporary path alongside the destination.

*Source: [runtime.ts:84–86](../../../../../packages/vibestack/src/emulate/runtime.ts#L84-L86)*

### `pidFileFor(root, service)`

*Takes `root` (text) and `service` (text); returns text.*

Builds a temporary path alongside the destination.

*Source: [runtime.ts:88–90](../../../../../packages/vibestack/src/emulate/runtime.ts#L88-L90)*

### `logFileFor(root, service)`

*Takes `root` (text) and `service` (text); returns text.*

Builds a temporary path alongside the destination.

*Source: [runtime.ts:92–94](../../../../../packages/vibestack/src/emulate/runtime.ts#L92-L94)*

### `parseEmulatorStartCommand(raw)`

*Takes `raw` (text); returns optional `ParsedEmulatorCommand`.*

Delegates to `parseCommandString(raw)`.

*Source: [runtime.ts:96–98](../../../../../packages/vibestack/src/emulate/runtime.ts#L96-L98)*

### `isPidAlive(pid)`

*Takes `pid` (number); returns yes/no flag.*

- Returns false if the pid is not an integer or the pid is at most 0.
- Tries the following:
  - Calls `process.kill(pid, 0)`.
  - Returns true.
  If `error (error)` occurs:
    - Sets the code to `(error as NodeJS.ErrnoException).code`.
    - Returns code === "EPERM.

*Source: [runtime.ts:100–109](../../../../../packages/vibestack/src/emulate/runtime.ts#L100-L109)*

### `sendSignal(pid, signal)`

*Takes `pid` (number) and `signal` (`NodeJS.Signals`).*

```mermaid
flowchart TD
    s1(["sendSignal"])
    s2{"the process' platform is not win32?"}
    s1 --> s2
    s3["Handle branch"]
    s2 -- "Yes" --> s3
    s4["Protected scope + error handlers"]
    s2 --> s4
```

- When the process' platform is not "win32":
  - Tries the following:
    - Calls `process.kill(-pid, signal)`.
    - Returns.
    On failure: handles it with ``.
- Tries to call `process.kill(pid, signal)`; if that fails, handles it with ``.

*Source: [runtime.ts:111–125](../../../../../packages/vibestack/src/emulate/runtime.ts#L111-L125)*

### `sleep(ms)`

*Takes `ms` (number).*

Returns `new Promise((resolve) => setTimeout(resolve, ms))`.

*Source: [runtime.ts:127–129](../../../../../packages/vibestack/src/emulate/runtime.ts#L127-L129)*

### `terminatePid(pid, timeoutMs?)`

*Takes `pid` (number) and optional `timeoutMs` (number).*

```mermaid
flowchart TD
    s1(["terminatePid"])
    s2{"the pid is not a pid alive?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["sendSignal(pid, SIGTERM)"]
    s2 --> s4
    s5["Set deadline"]
    s4 --> s5
    s6["For Date.now() deadline"]
    s5 --> s6
    s7{"the pid is a pid alive?"}
    s6 --> s7
    s8["sendSignal(pid, SIGKILL)"]
    s7 -- "Yes" --> s8
```

- Returns if the pid is not a pid alive.
- Calls `sendSignal(pid, "SIGTERM")`.
- Sets the deadline to `Date.now() + Math.max(200, timeoutMs)`.
- While the current time is below the deadline:
  - Returns if the pid is not a pid alive.
  - Awaits `sleep(40)`.
- When the pid is a pid alive:
  - Calls `sendSignal(pid, "SIGKILL")`.
  - Sets the kill deadline to `Date.now() + 1_000`.
  - While the current time is below the kill deadline:
    - Returns if the pid is not a pid alive.
    - Awaits `sleep(30)`.

*Source: [runtime.ts:131–147](../../../../../packages/vibestack/src/emulate/runtime.ts#L131-L147)*

### `probeTcpPort(port, host?, timeoutMs?)`

*Takes `port` (number), optional `host` (text), and optional `timeoutMs` (number); asynchronously returns yes/no flag.*

Returns `new Promise((resolve) => { let settled = false; const done = (ok: boolean): void => { if …`.

*Source: [runtime.ts:149–164](../../../../../packages/vibestack/src/emulate/runtime.ts#L149-L164)*

### `probeReadiness(port, healthPath, fetchImpl)`

*Takes `port` (optional number), `healthPath` (optional text), and `fetchImpl` (same type as `fetch`); asynchronously returns yes/no flag.*

```mermaid
flowchart TD
    s1(["probeReadiness"])
    s2{"the port is missing?"}
    s1 --> s2
    s3["Return true"]
    s2 -- "Yes" --> s3
    s4{"the health path exists?"}
    s2 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6["probeTcpPort(port)"]
    s4 --> s6
```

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

*Takes `entry` (`Pick<EmulatorEntry, "kind"` or `"port">`); returns optional text.*

```mermaid
flowchart TD
    s1(["urlForEntry"])
    s2{"the entry's port is missing?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4{"the entry is a ws?"}
    s2 --> s4
    s5["Return ws://127.0.0.1:${entry.port}"]
    s4 -- "Yes" --> s5
    s6{"the entry is a grpc?"}
    s4 --> s6
    s7["Return grpc://127.0.0.1:${entry.port}"]
    s6 -- "Yes" --> s7
    s8(["Return http://127.0.0.1:${entry.port}"])
    s6 --> s8
```

Returns nothing (`undefined`) if the entry's port is missing, returns ``ws://127.0.0.1:${entry.port}`` if the entry is a ws, and returns ``grpc://127.0.0.1:${entry.port}`` when the entry is a grpc, otherwise returns ``http://127.0.0.1:${entry.port}``.

*Source: [runtime.ts:187–192](../../../../../packages/vibestack/src/emulate/runtime.ts#L187-L192)*

### `readLogTail(logPath, maxChars?)`

*Takes `logPath` (text) and optional `maxChars` (number); returns text.*

- Tries the following:
  - Trims whitespace from `fs.readFileSync(logPath, "utf8")`.
  - Returns whether the raw's length exceeds `maxChars ? raw.slice(-maxChars) : raw`.
  On failure:
    - Returns "".

*Source: [runtime.ts:194–201](../../../../../packages/vibestack/src/emulate/runtime.ts#L194-L201)*

### `readProcessRecord(filePath)`

*Takes `filePath` (text); returns optional `ManagedEmulatorProcess`.*

```mermaid
flowchart TD
    s1(["readProcessRecord"])
    s2{"!fs.existsSync(filePath)?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Protected scope + error handlers"]
    s2 --> s4
```

- Returns nothing (`undefined`) if `!fs.existsSync(filePath)`.
- Tries the following:
  - Parses `fs.readFileSync(filePath, "utf8")` as JSON.
  - Returns nothing (`undefined`) when the parsed's service is not a string or the parsed's pid is not a number or the parsed's start command is not a string or `typeof parsed.baseUrlEnv…`, otherwise returns an object containing `service`, `pid`, and `startCommand`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [runtime.ts:203–231](../../../../../packages/vibestack/src/emulate/runtime.ts#L203-L231)*

### `loadAllRecords(root)`

*Takes `root` (text); returns list of `{ readonly filePath: string; readonly record: ManagedEmulatorProcess; }`.*

```mermaid
flowchart TD
    s1(["loadAllRecords"])
    s2["pidsDir(root)"]
    s1 --> s2
    s3{"!fs.existsSync(dir)?"}
    s2 --> s3
    s4["Return []"]
    s3 -- "Yes" --> s4
    s5["Set items"]
    s3 --> s5
    s6["For each entry in fs.readdirSync(dir, { withF…"]
    s5 --> s6
    s7["Sorts items"]
    s6 --> s7
```

- Calls `pidsDir(root)`.
- Returns an empty list if `!fs.existsSync(dir)`.
- Sets the items to an empty list.
- Walks through each entry in `fs.readdirSync(dir, { withFileTypes: true })`:
  - When `entry.isFile()` or its name does not end with ".json":
    - Builds a temporary path alongside the destination.
    - Calls `readProcessRecord(filePath)`.
    - If the record exists, appends `filePath` and `record` to the items.
- Sorts `items`.

*Source: [runtime.ts:233–244](../../../../../packages/vibestack/src/emulate/runtime.ts#L233-L244)*

### `startSingleEmulator(resolvedRoot, entry, timeoutMs, fetchImpl)`

*Takes `resolvedRoot` (text), `entry` (`EmulatorEntry`), `timeoutMs` (number), and `fetchImpl` (same type as `fetch`); asynchronously returns `StartedEmulatorProcess`.*

```mermaid
flowchart TD
    s1(["startSingleEmulator"])
    s2{"the entry's start command is missing?"}
    s1 --> s2
    s3["Fail: an error"]
    s2 -- "Yes" --> s3
    s4["pidFileFor(resolvedRoot, entry.service)"]
    s2 --> s4
    s5["readProcessRecord(pidPath)"]
    s4 --> s5
    s6{"the existing exists and the existing's pid …?"}
    s5 --> s6
    s7["probeReadiness(existing.port, existing.heal…"]
    s6 -- "Yes" --> s7
    s8{"the existing exists?"}
    s6 --> s8
    s9["fs.rmSync(pidPath, { force: true })"]
    s8 -- "Yes" --> s9
    s10["parseEmulatorStartCommand(entry.startCommand)"]
    s8 --> s10
    s11{"the parsed is missing?"}
    s10 --> s11
    s12["Fail: an error"]
    s11 -- "Yes" --> s12
    s13["Creates directory pidsDir(resolvedRoot)"]
    s11 --> s13
    s14["Creates directory logsDir(resolvedRoot)"]
    s13 --> s14
    s15["logFileFor(resolvedRoot, entry.service)"]
    s14 --> s15
    s16["Joins path.relative(resolvedRoot, logAbs).spl…"]
    s15 --> s16
    s17["fs.openSync(logAbs, a)"]
    s16 --> s17
    s18["Set child"]
    s17 --> s18
    s19["Guaranteed cleanup block"]
    s18 --> s19
    s20["Set spawn error"]
    s19 --> s20
    s21["Set exited"]
    s20 --> s21
    s22["Set child.once(error)"]
    s21 --> s22
    s23["Set child.once(exit)"]
    s22 --> s23
    s24["Set pid"]
    s23 --> s24
    s25{"the pid is missing?"}
    s24 --> s25
    s26["sleep(20)"]
    s25 -- "Yes" --> s26
```

- Throws an error if the entry's start command is missing.
- Calls `pidFileFor(resolvedRoot, entry.service)`.
- Calls `readProcessRecord(pidPath)`.
- When the existing exists and the existing's pid is a pid alive:
  - Awaits `probeReadiness(existing.port, existing.healthPath, fetchImpl)`.
  - Returns an object containing `running` and `healthy`.
- If the existing exists, calls `fs.rmSync(pidPath, { force: true })`.
- Calls `parseEmulatorStartCommand(entry.startCommand)`.
- Throws an error if the parsed is missing.
- Creates directory `pidsDir(resolvedRoot)`.
- Creates directory `logsDir(resolvedRoot)`.
- Calls `logFileFor(resolvedRoot, entry.service)`.
- Joins `path.relative(resolvedRoot, logAbs).split(path.sep)` with "/".
- Calls `fs.openSync(logAbs, "a")`.
- Sets the child to nothing (`undefined`).
- Runs with guaranteed cleanup:
  - Updates the child to `spawn(parsed.command, [...parsed.args], { cwd: resolvedRoot…`.
  Always afterwards: calls `fs.closeSync(logFd)`.
- Sets the spawn error to nothing (`undefined`).
- Sets the exited to nothing (`undefined`).
- Helper **`child.once("error")`** — Updates the spawn error to the error.
- Helper **`child.once("exit")`** — Updates the exited to `code` and `signal`.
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
  - Updates the ready to whether the spawn error is missing and the exited is missing and the pid is a pid alive.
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
- Sets the record to an object containing `service`, `pid`, and `baseUrlEnv`.
- Calls `saveJsonAtomic(pidPath, record)`.
- Returns an object containing `running`, `healthy`, and `alreadyRunning`.

*Source: [runtime.ts:246–358](../../../../../packages/vibestack/src/emulate/runtime.ts#L246-L358)*

### `startEmulators(root, options?)`

Start one named emulator or all emulators with `startCommand` in `emulators/manifest.json`.

*Takes `root` (text) and optional `options` (`StartEmulatorsOptions`); asynchronously returns list of `StartedEmulatorProcess`.*

```mermaid
flowchart TD
    s1(["startEmulators"])
    s2["Resolves path from root"]
    s1 --> s2
    s3["Set manifest path"]
    s2 --> s3
    s4["loadManifest(resolvedRoot, manifestPath)"]
    s3 --> s4
    s5["Set timeout milliseconds"]
    s4 --> s5
    s6["Set fetch impl"]
    s5 --> s6
    s7["Set targets"]
    s6 --> s7
    s8{"options?.service?"}
    s7 --> s8
    s9["Finds the matching item in manifest.entries…"]
    s8 -- "Yes" --> s9
    s10["Set started"]
    s8 --> s10
    s11["For each entry in targets"]
    s10 --> s11
    s12(["Return started"])
    s11 --> s12
```

- Resolves path from `root`.
- Sets the manifest path to `options?.manifestPath` (falling back to the default manifest path (`DEFAULT_MANIFEST_PATH`)).
- Calls `loadManifest(resolvedRoot, manifestPath)`.
- Sets the timeout milliseconds to `options?.timeoutMs` (falling back to the default start timeout milliseconds (`DEFAULT_START_TIMEOUT_MS`)).
- Sets the fetch impl to `options?.fetchImpl` (falling back to the fetch).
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

*Takes `root` (text) and optional `options` (`StopEmulatorsOptions`); asynchronously returns list of `StoppedEmulatorProcess`.*

```mermaid
flowchart TD
    s1(["stopEmulators"])
    s2["Resolves path from root"]
    s1 --> s2
    s3["Set timeout milliseconds"]
    s2 --> s3
    s4{"options?.service?"}
    s3 --> s4
    s5["pidFileFor(resolvedRoot, options.service)"]
    s4 -- "Yes" --> s5
    s6["loadAllRecords(resolvedRoot)"]
    s4 --> s6
    s7["Set results"]
    s6 --> s7
    s8["For each { filePath, record } in all"]
    s7 --> s8
    s9(["Return results"])
    s8 --> s9
```

- Resolves path from `root`.
- Sets the timeout milliseconds to `options?.timeoutMs` (falling back to the default stop timeout milliseconds (`DEFAULT_STOP_TIMEOUT_MS`)).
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
- Walks through each item in the all:
  - Calls `isPidAlive(record.pid)`.
  - If the alive exists, awaits `terminatePid(record.pid, timeoutMs)`.
  - Calls `fs.rmSync(filePath, { force: true })`.
  - Appends an object containing `service`, `pid`, and `stopped` to the results.
- Returns the results.

*Source: [runtime.ts:396–424](../../../../../packages/vibestack/src/emulate/runtime.ts#L396-L424)*

### `listEmulatorProcesses(root, options?)`

List running tracked emulators, probing readiness and pruning dead PID records.

*Takes `root` (text) and optional `options` (`ListEmulatorProcessesOptions`); asynchronously returns `ListEmulatorProcessesResult`.*

```mermaid
flowchart TD
    s1(["listEmulatorProcesses"])
    s2["Resolves path from root"]
    s1 --> s2
    s3["Set fetch impl"]
    s2 --> s3
    s4["loadAllRecords(resolvedRoot)"]
    s3 --> s4
    s5["Set running"]
    s4 --> s5
    s6["Set pruned"]
    s5 --> s6
    s7["For each { filePath, record } in all"]
    s6 --> s7
    s8(["Return { running, pruned }"])
    s7 --> s8
```

- Resolves path from `root`.
- Sets the fetch impl to `options?.fetchImpl` (falling back to the fetch).
- Calls `loadAllRecords(resolvedRoot)`.
- Sets the running to an empty list.
- Sets the pruned to an empty list.
- Walks through each item in the all:
  - When `options?.service` and the record's service is the options' service:
    - When the record's pid is not a pid alive:
      - Calls `fs.rmSync(filePath, { force: true })`.
      - Appends the record's service to the pruned.
      - Skips to the next iteration.
    - Awaits `probeReadiness(record.port, record.healthPath, fetchImpl)`.
    - Appends `{ ...record, running: true, healthy }` to the running.
- Returns `running` and `pruned`.

*Source: [runtime.ts:427–448](../../../../../packages/vibestack/src/emulate/runtime.ts#L427-L448)*
