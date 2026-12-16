# Module Specification: `runtime.ts`

- **Source:** `packages/vibestack/src/emulate/runtime.ts` (TypeScript, rev `e06d9fd623e4`)
- **Coverage:** 32 explained · 0 partial · 0 opaque (32 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `ParsedEmulatorCommand` | readonly `command: string`, readonly `args: readonly string[]`, readonly `env: Readonly<Record<string, string>>` | `runtime.ts:L13-L17` |
| export interface | `ManagedEmulatorProcess` | readonly `service: string`, readonly `pid: number`, readonly `startCommand: string`, readonly `baseUrlEnv: string`, readonly `port?: number`, readonly `healthPath?: string`, readonly `url?: string`, readonly `logFile: string`, readonly `startedAt: string` | `runtime.ts:L19-L29` |
| export interface | `StartedEmulatorProcess` | readonly `running: true`, readonly `healthy: boolean`, readonly `alreadyRunning: boolean` | `runtime.ts:L31-L35` |
| export interface | `EmulatorProcessStatus` | readonly `running: boolean`, readonly `healthy: boolean` | `runtime.ts:L37-L40` |
| export interface | `StoppedEmulatorProcess` | readonly `service: string`, readonly `pid?: number`, readonly `stopped: boolean`, readonly `wasRunning: boolean` | `runtime.ts:L42-L47` |
| export interface | `StartEmulatorsOptions` | readonly `service?: string`, readonly `manifestPath?: string`, readonly `timeoutMs?: number`, readonly `fetchImpl?: typeof fetch` | `runtime.ts:L49-L54` |
| export interface | `StopEmulatorsOptions` | readonly `service?: string`, readonly `timeoutMs?: number` | `runtime.ts:L56-L59` |
| export interface | `ListEmulatorProcessesOptions` | readonly `service?: string`, readonly `fetchImpl?: typeof fetch` | `runtime.ts:L61-L64` |
| export interface | `ListEmulatorProcessesResult` | readonly `running: readonly EmulatorProcessStatus[]`, readonly `pruned: readonly string[]` | `runtime.ts:L66-L69` |

## Behaviors

### `EMULATE_STATE_DIR` (exported value)

- **Contract (declared/inferred):** Returns `".spec-cache/emulate"`

**Execution sequence:**
1. Sets `EMULATE_STATE_DIR` to `".spec-cache/emulate"`.

<details>
<summary>Details & Provenance (`runtime.ts:L9`, status: explained)</summary>

- Raw return type: `".spec-cache/emulate"`
- Source span: `packages/vibestack/src/emulate/runtime.ts:9-9` (offsets `312..367`, hash `b444ba84262f`)

</details>

### `sanitizeServiceSlug` (function)

- **Inputs:** `service: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `service .toLowerCase() .replace(/[^a-z0-9_-]+/g, "-") .replace(/^-+|-+$/g, "") || "emulat…`.

<details>
<summary>Details & Provenance (`runtime.ts:L71-L78`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/runtime.ts:71-78` (offsets `1905..2093`, hash `fbfa318fcbc3`)

</details>

### `pidsDir` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `path.join(path.resolve(root), EMULATE_STATE_DIR, "pids")`.

<details>
<summary>Details & Provenance (`runtime.ts:L80-L82`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/runtime.ts:80-82` (offsets `2095..2204`, hash `72d0a44b8936`)

</details>

### `logsDir` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `path.join(path.resolve(root), EMULATE_STATE_DIR, "logs")`.

<details>
<summary>Details & Provenance (`runtime.ts:L84-L86`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/runtime.ts:84-86` (offsets `2206..2315`, hash `204e7df3d5e9`)

</details>

### `pidFileFor` (function)

- **Inputs:** `root: string`, `service: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `path.join(pidsDir(root), `${sanitizeServiceSlug(service)}.json`)`.

<details>
<summary>Details & Provenance (`runtime.ts:L88-L90`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/runtime.ts:88-90` (offsets `2317..2454`, hash `4de9200a2c04`)

</details>

### `logFileFor` (function)

- **Inputs:** `root: string`, `service: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `path.join(logsDir(root), `${sanitizeServiceSlug(service)}.log`)`.

<details>
<summary>Details & Provenance (`runtime.ts:L92-L94`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/runtime.ts:92-94` (offsets `2456..2592`, hash `b3bebbdff6a3`)

</details>

### `parseEmulatorStartCommand` (exported function)

- **Inputs:** `raw: string`
- **Contract (declared/inferred):** Returns `ParsedEmulatorCommand | undefined`

**Execution sequence:**
1. Returns result of: Calls `parseCommandString(raw)`.

<details>
<summary>Details & Provenance (`runtime.ts:L96-L98`, status: explained)</summary>

- Raw return type: `ParsedEmulatorCommand | undefined`
- Source span: `packages/vibestack/src/emulate/runtime.ts:96-98` (offsets `2594..2721`, hash `06d05f1694c4`)

</details>

### `isPidAlive` (exported function)

- **Inputs:** `pid: number`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!Number.isInteger(pid) || pid <= 0`:
   1. Returns `false`.
2. **Runs protected scope** with failure handling:
   1. Calls `process.kill(pid, 0)`.
   2. Returns `true`.
   **On failure** (`error (error)`):
      1. Sets `code` to `(error as NodeJS.ErrnoException).code`.
      2. Returns `code === "EPERM"`.

<details>
<summary>Details & Provenance (`runtime.ts:L100-L109`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/emulate/runtime.ts:100-109` (offsets `2723..2991`, hash `eebda28b5df7`)

</details>

### `sendSignal` (function)

- **Inputs:** `pid: number`, `signal: NodeJS.Signals`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `process.platform !== "win32"`:
   1. **Runs protected scope** with failure handling:
      1. Calls `process.kill(-pid, signal)`.
      2. Returns `void`.
      **On failure** (`any exception`): handles via `undefined`.
2. **Runs protected scope** with failure handling:
   1. Calls `process.kill(pid, signal)`.
   **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`runtime.ts:L111-L125`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/emulate/runtime.ts:111-125` (offsets `2993..3351`, hash `407028715635`)

</details>

### `sleep` (function)

- **Inputs:** `ms: number`
- **Contract (declared/inferred):** Returns `Promise<void>`

**Execution sequence:**
1. Returns `new Promise((resolve) => setTimeout(resolve, ms))`.

<details>
<summary>Details & Provenance (`runtime.ts:L127-L129`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/emulate/runtime.ts:127-129` (offsets `3353..3458`, hash `efc4dd325f33`)

</details>

### `terminatePid` (function)

- **Inputs:** `pid: number`, `timeoutMs: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. **If** `!isPidAlive(pid)`:
   1. Returns `void`.
2. Calls `sendSignal(pid, "SIGTERM")`.
3. Sets `deadline` to `Date.now() + Math.max(200, timeoutMs)`.
4. **Loops (while)** over `Date.now() < deadline`:
   1. **If** `!isPidAlive(pid)`:
      1. Returns `void`.
   2. Awaits `sleep(40)`.
5. **If** `isPidAlive(pid)`:
   1. Calls `sendSignal(pid, "SIGKILL")`.
   2. Sets `killDeadline` to `Date.now() + 1_000`.
   3. **Loops (while)** over `Date.now() < killDeadline`:
      1. **If** `!isPidAlive(pid)`:
         1. Returns `void`.
      2. Awaits `sleep(30)`.

<details>
<summary>Details & Provenance (`runtime.ts:L131-L147`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/emulate/runtime.ts:131-147` (offsets `3460..3980`, hash `9dd8893628b5`)

</details>

### `probeTcpPort` (function)

- **Inputs:** `port: number`, `host: string`, `timeoutMs: number`
- **Contract (declared/inferred):** Returns `Promise<boolean>`

**Execution sequence:**
1. Returns `new Promise((resolve) => { let settled = false; const done = (ok: boolean): void => { if …`.

<details>
<summary>Details & Provenance (`runtime.ts:L149-L164`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/emulate/runtime.ts:149-164` (offsets `3982..4513`, hash `82b503e57b29`)

</details>

### `probeReadiness` (function)

- **Inputs:** `port: number | undefined`, `healthPath: string | undefined`, `fetchImpl: typeof fetch`
- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. **If** `port === undefined`:
   1. Returns `true`.
2. **If** `healthPath`:
   1. Sets `normalized` to `healthPath.startsWith("/") ? healthPath : `/${healthPath}``.
   2. **Runs protected scope** with failure handling:
      1. Stores as `res`: Awaits `fetchImpl(`http://127.0.0.1:${port}${normalized}`, { method: "GET", signal: AbortSignal…`.
      2. Returns `res.status >= 200 && res.status < 400`.
      **On failure** (`any exception`):
         1. Returns `false`.
3. Returns result of: Calls `probeTcpPort(port)`.

<details>
<summary>Details & Provenance (`runtime.ts:L166-L185`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/emulate/runtime.ts:166-185` (offsets `4515..5087`, hash `559cc35a7d42`)

</details>

### `urlForEntry` (function)

- **Inputs:** `entry: Pick<EmulatorEntry, "kind" | "port">`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `entry.port === undefined`:
   1. Returns `undefined`.
2. **If** `entry.kind === "ws"`:
   1. Returns ``ws://127.0.0.1:${entry.port}``.
3. **If** `entry.kind === "grpc"`:
   1. Returns ``grpc://127.0.0.1:${entry.port}``.
4. Returns ``http://127.0.0.1:${entry.port}``.

<details>
<summary>Details & Provenance (`runtime.ts:L187-L192`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/emulate/runtime.ts:187-192` (offsets `5089..5407`, hash `91c623f2a359`)

</details>

### `readLogTail` (function)

- **Inputs:** `logPath: string`, `maxChars: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `raw`: Calls `fs.readFileSync(logPath, "utf8").trim()`.
   2. Returns `raw.length > maxChars ? raw.slice(-maxChars) : raw`.
   **On failure** (`any exception`):
      1. Returns `""`.

<details>
<summary>Details & Provenance (`runtime.ts:L194-L201`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/runtime.ts:194-201` (offsets `5409..5633`, hash `ec0b9e2d2631`)

</details>

### `readProcessRecord` (function)

- **Inputs:** `filePath: string`
- **Contract (declared/inferred):** Returns `ManagedEmulatorProcess | undefined`

**Execution sequence:**
1. **If** `!fs.existsSync(filePath)`:
   1. Returns `undefined`.
2. **Runs protected scope** with failure handling:
   1. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(filePath, "utf8"))`.
   2. **If** `typeof parsed.service !== "string" || typeof parsed.pid !== "number" || typeof …`:
      1. Returns `undefined`.
   3. Returns `{ service: parsed.service, pid: parsed.pid, startCommand: parsed.startCommand, baseUrlEnv…`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`runtime.ts:L203-L231`, status: explained)</summary>

- Raw return type: `ManagedEmulatorProcess | undefined`
- Source span: `packages/vibestack/src/emulate/runtime.ts:203-231` (offsets `5635..6674`, hash `2925616fc6bf`)

</details>

### `loadAllRecords` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `{ readonly filePath: string; readonly record: ManagedEmulatorProcess; }[]`

**Execution sequence:**
1. Stores as `dir`: Calls `pidsDir(root)`.
2. **If** `!fs.existsSync(dir)`:
   1. Returns `[]`.
3. Sets `items` to `[]`.
4. **Loops (for-of)** over `const entry of fs.readdirSync(dir, { withFileTypes: true })`:
   1. **If** `!entry.isFile() || !entry.name.endsWith(".json")`:
      1. **[Opaque expression]** `continue;` (`runtime.ts:L238`).
   2. Stores as `filePath`: Calls `path.join(dir, entry.name)`.
   3. Stores as `record`: Calls `readProcessRecord(filePath)`.
   4. **If** `record`:
      1. Calls `items.push({ filePath, record })`.
5. Returns result of: Calls `items.sort((a, b) => a.record.service.localeCompare(b.record.service))`.

<details>
<summary>Details & Provenance (`runtime.ts:L233-L244`, status: explained)</summary>

- Raw return type: `{ readonly filePath: string; readonly record: ManagedEmulatorProcess; }[]`
- Source span: `packages/vibestack/src/emulate/runtime.ts:233-244` (offsets `6676..7332`, hash `a6c1a596d961`)

</details>

### `startSingleEmulator` (function)

- **Inputs:** `resolvedRoot: string`, `entry: EmulatorEntry`, `timeoutMs: number`, `fetchImpl: typeof fetch`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StartedEmulatorProcess>`

**Execution sequence:**
1. **If** `!entry.startCommand`:
   1. **Throws** `new Error(`Emulator "${entry.service}" has no startCommand configured in emulat…`.
2. Stores as `pidPath`: Calls `pidFileFor(resolvedRoot, entry.service)`.
3. Stores as `existing`: Calls `readProcessRecord(pidPath)`.
4. **If** `existing && isPidAlive(existing.pid)`:
   1. Stores as `healthy`: Awaits `probeReadiness(existing.port, existing.healthPath, fetchImpl)`.
   2. Returns `{ ...existing, running: true, healthy, alreadyRunning: true }`.
5. **If** `existing`:
   1. Calls `fs.rmSync(pidPath, { force: true })`.
6. Stores as `parsed`: Calls `parseEmulatorStartCommand(entry.startCommand)`.
7. **If** `!parsed`:
   1. **Throws** `new Error(`Emulator "${entry.service}" has an invalid startCommand: ${entry.sta…`.
8. Calls `fs.mkdirSync(pidsDir(resolvedRoot), { recursive: true })`.
9. Calls `fs.mkdirSync(logsDir(resolvedRoot), { recursive: true })`.
10. Stores as `logAbs`: Calls `logFileFor(resolvedRoot, entry.service)`.
11. Stores as `logRel`: Calls `path.relative(resolvedRoot, logAbs).split(path.sep).join("/")`.
12. Stores as `logFd`: Calls `fs.openSync(logAbs, "a")`.
13. Sets `child` to `undefined`.
14. **Ensures cleanup afterwards** around:
   1. Mutates state: child = spawn(parsed.command, [...parsed.args], { cwd: resolvedRoot….
   **Always afterwards (finally):**
      1. Calls `fs.closeSync(logFd)`.
15. Sets `spawnError` to `undefined`.
16. Sets `exited` to `undefined`.
17. Calls `child.once("error", (err) => { spawnError = err; })`.
18. Calls `child.once("exit", (code, signal) => { exited = { code, signal }; })`.
19. Sets `pid` to `child.pid`.
20. **If** `!pid`:
   1. Awaits `sleep(20)`.
   2. **Throws** `new Error( `Failed to spawn emulator "${entry.service}": ${spawnError?.message …`.
21. Sets `deadline` to `Date.now() + Math.max(200, timeoutMs)`.
22. Sets `ready` to `false`.
23. **If** `entry.port !== undefined`:
   1. **Loops (while)** over `Date.now() < deadline`:
      1. **If** `spawnError`:
         1. **[Opaque expression]** `break;` (`runtime.ts:L310`).
      2. **If** `exited`:
         1. **[Opaque expression]** `break;` (`runtime.ts:L311`).
      3. **If** `await probeReadiness(entry.port, entry.healthPath, fetchImpl)`:
         1. Mutates state: ready = true.
         2. **[Opaque expression]** `break;` (`runtime.ts:L314`).
      4. Awaits `sleep(50)`.
   **Otherwise:**
      1. Awaits `sleep(Math.min(120, Math.max(40, timeoutMs)))`.
      2. Mutates state: ready = !spawnError && !exited && isPidAlive(pid).
24. **If** `spawnError`:
   1. **Throws** `new Error(`Failed to spawn emulator "${entry.service}": ${spawnError.message}`)`.
25. **If** `exited`:
   1. Stores as `tail`: Calls `readLogTail(logAbs)`.
   2. Sets `detail` to `tail ? `\n${tail}` : ""`.
   3. **Throws** `new Error( `Emulator "${entry.service}" exited before becoming ready (code=${St…`.
26. **If** `!ready`:
   1. Awaits `terminatePid(pid, 1_500)`.
   2. Stores as `tail`: Calls `readLogTail(logAbs)`.
   3. Sets `detail` to `tail ? `\n${tail}` : ""`.
   4. Sets `target` to `entry.port !== undefined ? `127.0.0.1:${entry.port}${entry.healthPath ?? ""}` : "pr…`.
   5. **Throws** `new Error(`Timed out after ${timeoutMs}ms waiting for emulator "${entry.service…`.
27. Calls `child.unref()`.
28. Stores as `url`: Calls `urlForEntry(entry)`.
29. Sets `record` to `{ service: entry.service, pid, startCommand: entry.startCommand, baseUrlEnv: entry.…`.
30. Calls `saveJsonAtomic(pidPath, record)`.
31. Returns `{ ...record, running: true, healthy: true, alreadyRunning: false }`.

<details>
<summary>Details & Provenance (`runtime.ts:L246-L358`, status: explained)</summary>

- Raw return type: `Promise<StartedEmulatorProcess>`
- Source span: `packages/vibestack/src/emulate/runtime.ts:246-358` (offsets `7334..11105`, hash `32b51d2a0789`)

</details>

### `startEmulators` (exported function)

- **Author intent (jsdoc):** Start one named emulator or all emulators with `startCommand` in `emulators/manifest.json`.
- **Inputs:** `root: string`, `options?: StartEmulatorsOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<readonly StartedEmulatorProcess[]>`

**Execution sequence:**
1. Stores as `resolvedRoot`: Calls `path.resolve(root)`.
2. Sets `manifestPath` to `options?.manifestPath ?? DEFAULT_MANIFEST_PATH`.
3. Stores as `manifest`: Calls `loadManifest(resolvedRoot, manifestPath)`.
4. Sets `timeoutMs` to `options?.timeoutMs ?? DEFAULT_START_TIMEOUT_MS`.
5. Sets `fetchImpl` to `options?.fetchImpl ?? fetch`.
6. Sets `targets` to `undefined`.
7. **If** `options?.service`:
   1. Stores as `entry`: Calls `manifest.entries.find((e) => e.service === options.service)`.
   2. **If** `!entry`:
      1. **Throws** `new Error(`Emulator "${options.service}" not found in ${manifestPath}`)`.
   3. **If** `!entry.startCommand`:
      1. **Throws** `new Error(`Emulator "${options.service}" has no startCommand configured in ${ma…`.
   4. Mutates state: targets = [entry].
   **Otherwise:**
      1. Mutates state: targets = manifest.entries.filter((e) => Boolean(e.startCommand)).
      2. **If** `targets.length === 0`:
         1. **Throws** `new Error(`No emulators with startCommand configured in ${manifestPath}`)`.
8. Sets `started` to `[]`.
9. **Loops (for-of)** over `const entry of targets`:
   1. Calls `started.push(await startSingleEmulator(resolvedRoot, entry, timeoutMs, fetchImpl))`.
10. Returns `started`.

<details>
<summary>Details & Provenance (`runtime.ts:L361-L393`, status: explained)</summary>

- Raw return type: `Promise<readonly StartedEmulatorProcess[]>`
- Source span: `packages/vibestack/src/emulate/runtime.ts:361-393` (offsets `11206..12461`, hash `a13886e8cf97`)

</details>

### `stopEmulators` (exported function)

- **Author intent (jsdoc):** Stop one named emulator or all tracked emulators under `.spec-cache/emulate/`.
- **Inputs:** `root: string`, `options?: StopEmulatorsOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<readonly StoppedEmulatorProcess[]>`

**Execution sequence:**
1. Stores as `resolvedRoot`: Calls `path.resolve(root)`.
2. Sets `timeoutMs` to `options?.timeoutMs ?? DEFAULT_STOP_TIMEOUT_MS`.
3. **If** `options?.service`:
   1. Stores as `pidPath`: Calls `pidFileFor(resolvedRoot, options.service)`.
   2. Stores as `record`: Calls `readProcessRecord(pidPath)`.
   3. **If** `!record`:
      1. Returns `[{ service: options.service, stopped: false, wasRunning: false }]`.
   4. Stores as `alive`: Calls `isPidAlive(record.pid)`.
   5. **If** `alive`:
      1. Awaits `terminatePid(record.pid, timeoutMs)`.
   6. Calls `fs.rmSync(pidPath, { force: true })`.
   7. Returns `[{ service: record.service, pid: record.pid, stopped: true, wasRunning: alive }]`.
4. Stores as `all`: Calls `loadAllRecords(resolvedRoot)`.
5. Sets `results` to `[]`.
6. **Loops (for-of)** over `const { filePath, record } of all`:
   1. Stores as `alive`: Calls `isPidAlive(record.pid)`.
   2. **If** `alive`:
      1. Awaits `terminatePid(record.pid, timeoutMs)`.
   3. Calls `fs.rmSync(filePath, { force: true })`.
   4. Calls `results.push({ service: record.service, pid: record.pid, stopped: true, wasRunning: ali…`.
7. Returns `results`.

<details>
<summary>Details & Provenance (`runtime.ts:L396-L424`, status: explained)</summary>

- Raw return type: `Promise<readonly StoppedEmulatorProcess[]>`
- Source span: `packages/vibestack/src/emulate/runtime.ts:396-424` (offsets `12549..13674`, hash `e9aa22199340`)

</details>

### `listEmulatorProcesses` (exported function)

- **Author intent (jsdoc):** List running tracked emulators, probing readiness and pruning dead PID records.
- **Inputs:** `root: string`, `options?: ListEmulatorProcessesOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<ListEmulatorProcessesResult>`

**Execution sequence:**
1. Stores as `resolvedRoot`: Calls `path.resolve(root)`.
2. Sets `fetchImpl` to `options?.fetchImpl ?? fetch`.
3. Stores as `all`: Calls `loadAllRecords(resolvedRoot)`.
4. Sets `running` to `[]`.
5. Sets `pruned` to `[]`.
6. **Loops (for-of)** over `const { filePath, record } of all`:
   1. **If** `options?.service && record.service !== options.service`:
      1. **[Opaque expression]** `continue;` (`runtime.ts:L438`).
   2. **If** `!isPidAlive(record.pid)`:
      1. Calls `fs.rmSync(filePath, { force: true })`.
      2. Calls `pruned.push(record.service)`.
      3. **[Opaque expression]** `continue;` (`runtime.ts:L442`).
   3. Stores as `healthy`: Awaits `probeReadiness(record.port, record.healthPath, fetchImpl)`.
   4. Calls `running.push({ ...record, running: true, healthy })`.
7. Returns `{ running, pruned }`.

<details>
<summary>Details & Provenance (`runtime.ts:L427-L448`, status: explained)</summary>

- Raw return type: `Promise<ListEmulatorProcessesResult>`
- Source span: `packages/vibestack/src/emulate/runtime.ts:427-448` (offsets `13763..14554`, hash `7fb0863734eb`)

</details>
