# boat.ts

*Source: [packages/vibestack/src/remote/boat.ts](../../../../../packages/vibestack/src/remote/boat.ts) · TypeScript · rev `7f1a80a8ddfd`*

## Types & Contracts

- **`BoatPlan`** *(interface)* — `plan: string | null`, `available: BoatType[]`, `remainingHours: number | null`, `activeSandboxes: number | null`, `maxActiveSandboxes: number | null` · [boat.ts:37](../../../../../packages/vibestack/src/remote/boat.ts#L37)
- **`Sandbox`** *(interface)* — `id: string`, `worktree: string`, `host: string | null`, `port: number | null`, `extendedAt: number`, `type: BoatType` · [boat.ts:88](../../../../../packages/vibestack/src/remote/boat.ts#L88)

## Behavior

### `rank(type)`

*Takes `type` (`BoatType`); returns `number`.*

Finds the index in `BOAT_TYPES` ((t) => t.type === type).

*Source: [boat.ts:18](../../../../../packages/vibestack/src/remote/boat.ts#L18)*

### `boatTypeFor(memoryBytes, cpus, maxType?)`

The smallest type whose runs' share of its RAM holds the run limit, capped by `maxType`.

*Takes `memoryBytes` (`number`), `cpus` (`number`), and optional `maxType` (`BoatType`); returns `BoatType`.*

Finds the matching item in `BOAT_TYPES.slice(0, rank(maxType) + 1)` ((t) => t.memoryGb * 1024 ** 3 * BOX_SHARE >= memoryBytes &&…) (as `fits`), then returns `fits?.type ?? maxType`.

*Source: [boat.ts:21–24](../../../../../packages/vibestack/src/remote/boat.ts#L21-L24)*

### `boatTypesToTry(preferred, available)`

The types `boat new` tries, largest first: `preferred` capped at the largest type the plan makes available, then each smaller available one down to `default`. An empty `available` means the plan did not say: try them all.

*Takes `preferred` (`BoatType`) and `available` (`readonly BoatType[]`); returns `BoatType[]`.*

Calls `BOAT_TYPES.map((t) => t.type).filter((type) => !available.length || available.includes(…` (as `types`), sets `top` to `types.findLast((type) => rank(type) <= rank(preferred)) ?? types[0]!`, and returns the result of `types.filter((type) => type === top || (rank(type) < rank(top) && rank(type) >= rank("d…`.

*Source: [boat.ts:31–35](../../../../../packages/vibestack/src/remote/boat.ts#L31-L35)*

### `parseBoatLimits(value)`

The account's plan in `boat limits --json` output; every type counts as available when it lists none.

*Takes `value`; returns `BoatPlan`.*

Sets `top` to `value` when `value` is an object and `value` is not null, otherwise `{}`, sets `numberOf` to `(...values: unknown[]) => values.find((v): v is number => typeof v === "number") ??…`, sets `machineTypes` to `(top.machineTypes as unknown[])` when `Array.isArray(top.machineTypes)`, otherwise `null`, and returns `{ plan: [top.sandboxPlanKey, top.planName, top.plan].find((v): v is string => typeof v ==…`.

*Source: [boat.ts:40–51](../../../../../packages/vibestack/src/remote/boat.ts#L40-L51)*

### `boatPlan()`

`boat limits --json`, cached for an hour in memory and in the cache dir: it costs a round trip on a slow link.

*Asynchronously returns `Promise<BoatPlan>`.*

- Returns `planMemo.plan` if `planMemo` and `Date.now() - planMemo.at` is below `PLAN_TTL_MS`.
- Calls `path.join(cacheDir(), "boat-limits.json")` (as `file`).
- Sets `entry` to `{ at: Date.now() }`.
- Sets `load` to `async (): Promise<BoatPlan> => { try { const cached = JSON.parse(fs.readFileSync(fi…`.
- Calls `load()` (as `pending`).
- Updates `entry.plan = pending`.
- Updates `planMemo = entry as { at: number; plan: Promise<BoatPlan> }`.
- Calls `pending.catch(() => { if (planMemo === entry) planMemo = undefined; })`.
- Returns `pending`.

*Source: [boat.ts:62–86](../../../../../packages/vibestack/src/remote/boat.ts#L62-L86)*

### `note(text)`

*Takes `text` (`string`).*

Returns the result of `process.stderr.write(`\u001b[2m[remote] ${text}\u001b[0m\n`)`.

*Source: [boat.ts:90](../../../../../packages/vibestack/src/remote/boat.ts#L90)*

### `KEY`

Calls `path.join(os.homedir(), ".ssh", "ascii_box_ed25519")` (as `KEY`).

*Source: [boat.ts:99](../../../../../packages/vibestack/src/remote/boat.ts#L99)*

### `boatTimeoutMs(command)`

How long a boat command may take before it is given up: creating, resuming or saving a sandbox moves a disk; the rest only ask.

*Takes `command` (`string | undefined`); returns `number`.*

Returns `command === "new" || command === "resume" || command === "snapshot" ? 30 * 60_000 : 3 * 6…`.

*Source: [boat.ts:102](../../../../../packages/vibestack/src/remote/boat.ts#L102)*

### `runBoat(args, options?)`

*Takes `args` (`readonly string[]`) and optional `options` (`{ quiet?: boolean }`); returns `Promise<{ code: number; stdout: string; stderr: string; }>`.*

Returns `new Promise((resolve) => { const child = spawn("boat", [...args], { stdio: ["ignore", "pi…`.

*Source: [boat.ts:104–123](../../../../../packages/vibestack/src/remote/boat.ts#L104-L123)*

### `failure(result)`

Why a boat command failed: its JSON error on stdout, else the last stderr line.

*Takes `result` (`{ code: number; stdout: string; stderr: string }`); returns `string`.*

Finds the matching item in `jsonValues(result.stdout).map((value) => findKey(value, "error") ?? findKey(value, "message"))` ((value) => typeof value === "string") (as `error`), then returns `(error as string | undefined) ?? (result.stderr.trim().split("\n").at(-1) || `exit ${resu…`.

*Source: [boat.ts:126–129](../../../../../packages/vibestack/src/remote/boat.ts#L126-L129)*

### `boat(args, options?)`

*Takes `args` (`readonly string[]`) and optional `options` (`{ quiet?: boolean }`); asynchronously returns `Promise<string>`.*

Awaits `runBoat(args, options)` (as `result`), throws `Error` (``boat ${args[0]}: ${failure(result)}``) if `result.code` is not `0`, and returns `result.stdout`.

*Source: [boat.ts:131–135](../../../../../packages/vibestack/src/remote/boat.ts#L131-L135)*

### `whileUnreachable(work, limitMs?)`

`work`, tried again for up to UNREACHABLE_MS while it fails for want of a network; any other failure is thrown at once.

*Takes `work` (`() => Promise<T>`) and optional `limitMs` (`number`); asynchronously returns `Promise<T>`.*

- Calls `Date.now()` (as `started`).
- **For let pollMs = 1000, told = fal…; ; pollMs = Math.min(UNREACHABLE…:**
  - **Tries the following:**
    - Returns the result of `work()`.
    **If `error (error)` occurs:**
      - Sets `message` to `(error as Error).message`.
      - Throws `error` if `!UNREACHABLE.test(message)` or `Date.now() - started + pollMs` exceeds `limitMs`.
      - If `told` is missing or false, calls `note(`cannot reach boat (${message.split("\n")[0]}); trying again for a minute`)`.
      - Updates `told = true`.
      - Reads `new Promise((resolve) => setTimeout(resolve, pollMs))`.

*Source: [boat.ts:144–155](../../../../../packages/vibestack/src/remote/boat.ts#L144-L155)*

### `jsonValues(stdout)`

Every JSON value in `--json` output, whether one object or JSON lines.

*Takes `stdout` (`string`); returns `unknown[]`.*

- Calls `stdout.trim()` (as `trimmed`).
- Returns `[]` if `trimmed` is missing or false.
- Tries to returns `[JSON.parse(trimmed)]`; if that fails, handles it with ``.
- Returns the result of `trimmed.split("\n").flatMap((line) => { try { return [JSON.parse(line)]; } catch { retu…`.

*Source: [boat.ts:158–163](../../../../../packages/vibestack/src/remote/boat.ts#L158-L163)*

### `findKey(value, key)`

The first value under `key` anywhere in `value`, depth first.

*Takes `value` and `key` (`string`).*

- Returns `undefined` if `value` is not an object or `value` is null.
- Returns `(value as Record<string, unknown>)[key]` if `key in value` and `(value as Record<string, unknown>)[key] !== null`.
- **For each `child` in `Object.values(value)`:**
  - Calls `findKey(child, key)` — The first value under `key` anywhere in `value`, depth first. (as `found`).
  - Returns `found` if `found` is present.
- Returns `undefined`.

*Source: [boat.ts:166–174](../../../../../packages/vibestack/src/remote/boat.ts#L166-L174)*

### `addressOf(info)`

The SSH address in `boat info` output: `sshEndpoint` (host:port) when set, else `ip`.

*Takes `info`; returns `{ host: string; port: number | null; } | null`.*

- Calls `findKey(info, "sshEndpoint")` — The first value under `key` anywhere in `value`, depth first. (as `endpoint`).
- **If** `endpoint` is a string and `endpoint`:
  - Calls `endpoint.match(/^\[?([^\]]+?)\]?:(\d+)$/)` (as `match`).
  - Returns `{ host: match[1]!, port: Number(match[2]) }` if `match`.
  - Returns `{ host: endpoint, port: null }`.
- Calls `findKey(info, "ip")` — The first value under `key` anywhere in `value`, depth first. (as `ip`).
- Returns `typeof ip === "string" && ip ? { host: ip, port: null } : null`.

*Source: [boat.ts:177–186](../../../../../packages/vibestack/src/remote/boat.ts#L177-L186)*

### `boatProvider(name, config)`

*Takes `name` (`string`) and `config` (`Extract<ProviderConfig, { kind: "boat" }>`); returns `Provider`.*

- Calls `Math.round((config.idleMinutes ?? 30) * 60)` (as `ttlSeconds`).
- Calls `path.join(ensureDir(cacheDir()), "boat_known_hosts")` (as `knownHosts`).
- Sets `targetOf` to `(sandbox: Sandbox): SshTarget => ({ host: sandbox.host ?? "", port: sandbox.port, u…`.
- Sets `boxOf` to `(sandbox: Sandbox): Box => ({ name: sandbox.id, ssh: targetOf(sandbox) })`.
- Sets `ttlMs` to `ttlSeconds * 1000`.
- Sets `sleep` to `(ms: number) => new Promise((resolve) => setTimeout(resolve, ms))`.
- Sets `info` to `async (id: string) => jsonValues(await boat(["info", id, "--json"], { quiet: true }…`.
- Sets `stateOf` to `(value: unknown) => String(findKey(value, "state") ?? "")`.
- Sets `on` to `async (sandbox: Sandbox) => Date.now() - sandbox.extendedAt < ttlMs || BOAT_ON.test…`.
- Sets `typeOf` to `(value: unknown) => BOAT_TYPES.find((t) => t.type === findKey(value, "type"))?.type…`.
- Sets `wantedType` to `async (want: BoxWant) => boatTypeFor(want.memoryBytes, want.cpus, boatTypesToTry(co…`.
- Helper **`infoOfNew(id)`:**
  - **For let waited = 0; ; waited += NEW_INFO_POLL_MS:**
    - Tries to returns the result of `info(id)`; if that fails, throws `error` if `waited` is at least `NEW_INFO_MS`.
    - Awaits `sleep(NEW_INFO_POLL_MS)`.
- Helper **`gone(id)`:**
  - Awaits `runBoat(["info", id, "--json"], { quiet: true })` (as `result`).
  - Sets `value` to `jsonValues(result.stdout)[0]`.
  - Returns `findKey(value, "code") === "not_found" || findKey(value, "status") === 404` if `result.code` is not `0`.
  - Returns `/delet|destroy|error|fail|expired/i.test(stateOf(value)) || typeof findKey(value, "dataEx…`.
- Helper **`wake(want, id, justCreated)`:**
  - Runs `justCreated ? infoOfNew(id) : info(id)` and `wantedType(want)` concurrently (as `[initial, wanted]`).
  - Sets `current` to `initial`.
  - Sets `pollMs` to `500`.
  - **For let waited = 0; /ing$/i.test(stateOf(current)…; :**
    - Awaits `sleep(pollMs)`.
    - Updates `waited += pollMs`.
    - Updates `pollMs = Math.min(2000, pollMs * 2)`.
    - Updates `current = await info(id)`.
  - Calls `typeOf(current)` (as `have`).
  - Sets `grow` to `have !== null && rank(have) < rank(wanted)`.
  - **If** `!BOAT_ON.test(stateOf(current))`:
    - Calls `note(`resuming boat sandbox ${id} (${stateOf(current) || "unknown state"}${grow ? `, ${…`.
    - Sets `resized` to `await runBoat(["resume", id, "--type", wanted, "--json"], { quiet: true })` when `grow`, otherwise `…`.
    - If `resized` and `resized.code` is not `0`, calls `note(`boat refused to resume ${id} as ${wanted}: ${failure(resized)}`)`.
    - If `resized?.code` is not `0`, awaits `boat(["resume", id, "--json"], { quiet: true })`.
    - Updates `current = await info(id)`.
  - **Otherwise:**
    - If `grow`, calls `note(`boat sandbox ${id} is ${have}; this project wants ${wanted} (\`vibestack-remote d…`.
  - If `justCreated` is missing or false, awaits `runBoat(["extend", id, "--ttl", String(ttlSeconds)], { quiet: true })`.
  - Awaits `boat(["ssh", id, "true"], { quiet: true })`.
  - Calls `addressOf(current)` — The SSH address in `boat info` output: `sshEndpoint` (host:port) when set, else `ip`. (as `address`).
  - Throws `Error` (``boat info ${id} has no ip or sshEndpoint``) if `address` is missing or false.
  - Awaits `removeHostKey(`boat-${id}`)`.
  - Sets `sandbox` to `{ id, worktree: want.worktree.path, ...address, extendedAt: Date.now(), type: typeO…`.
  - Calls `writeState("boat", want.worktree.key, sandbox)`.
  - Returns `sandbox`.
- Helper **`removeHostKey(alias)`** — Returns the result of `withLocalLock("boat-known-hosts", () => { if (!fs.existsSync(knownHosts)) return; const…`.
- Helper **`savedSnapshots()`** — Calls `findKey(jsonValues(await boat(["snapshots", "--limit", "1", "--json"], { quiet: true })…` — The first value under `key` anywhere in `value`, depth first. (as `listed`), then returns `new Map((Array.isArray(listed) ? listed as unknown[] : []).flatMap((saved) => { const sna…`.
- Helper **`saveSnapshot(box, snapshot)`:**
  - Awaits `boat(["snapshot", box.name, snapshot], { quiet: true })`.
  - **For let waited = 0; ; waited += 5000:**
    - Calls `(await savedSnapshots()).get(snapshot)` (as `status`).
    - Returns if `status` is "ready".
    - Throws `Error` (``boat snapshot ${snapshot}: ${status}``) if `status` is present and `/fail|error|delet/i.test(status)`.
    - Throws `Error` if `waited` is at least `SNAPSHOT_READY_MS`.
    - Awaits `sleep(5000)`.
- Helper **`labelled(label)`:**
  - Calls `jsonValues(await boat(["list", "--all", "--json"], { quiet: true }))` — Every JSON value in `--json` output, whether one object or JSON lines. (as `values`).
  - Calls `values.flatMap((value) => (Array.isArray(value) ? value : Array.isArray(findKey(value, …` (as `items`).
  - Finds the matching item in `items` ((item) => findKey(item, "name") === label && !/delet|destro…) (as `found`).
  - Calls `findKey(found, "id")` — The first value under `key` anywhere in `value`, depth first. (as `id`).
  - Returns `typeof id === "string" ? id : null`.
- Sets `adopt` to `(want: BoxWant, id: string, type: BoatType) => writeState("boat", want.worktree.key…`.
- Helper **`create(want)`:**
  - Sets `image` to `imageOf(loadMachine(), name, want.worktree.repoKey)?.name`.
  - Sets `label` to ``vs ${path.basename(want.worktree.path)} ${want.worktree.key.slice(-10)}``.
  - Awaits `labelled(label).catch(() => null)` (as `earlier`).
  - **If** `earlier`:
    - Calls `note(`adopting boat sandbox ${earlier}, which an earlier command made for this worktree…`.
    - Calls `adopt(want, earlier, "default")`.
    - Returns the result of `wake(want, earlier)`.
  - Calls `boatTypesToTry(boatTypeFor(want.memoryBytes, want.cpus, config.maxType), (await boatPla…` — The types `boat new` tries, largest first: `preferred` capped at the largest type the plan makes available, then each smaller available one down to `default`. An empty `available` means the plan did not say: try them all. (as `types`).
  - **For each `type` in `types`:**
    - Sets `spec` to `BOAT_TYPES[rank(type)]`.
    - Sets `make` to `(from: string | undefined) => { note(`creating boat sandbox (${type}: ${spec.cpus} …`.
    - Awaits `make(image)` (as `result`).
    - **If** `result.code` is not `0` and `image` and `!(await savedSnapshots().catch(() => new Map([[image, ""]]))).has(image)`:
      - Calls `note(`the image ${image} no longer exists (${failure(result)}); starting without one`)`.
      - Awaits `recordImage(name, want.worktree.repoKey, null, image)`.
      - Updates `image = undefined`.
      - Updates `result = await make(image)`.
    - Sets `late` to `await labelled(label).catch(() => null)` when `result.code` is `124`, otherwise `null`.
    - Throws `Error` if `result.code` is `124` and `late` is missing or false.
    - **If** `result.code` is not `0` and `late` is missing or false:
      - **If** `type` is not `types.at(-1)` and `!UNREACHABLE.test(failure(result))`:
        - Calls `note(`boat refused ${type}: ${failure(result)}`)`.
        - Skips to the next iteration.
      - Throws `Error` (``boat new: ${failure(result)}``).
    - Calls `jsonValues(result.stdout)` — Every JSON value in `--json` output, whether one object or JSON lines. (as `events`).
    - Sets `id` to `late ?? findKey(events.find((event) => findKey(event, "event") === "ready") ?? even…`.
    - Throws `Error` if `id` is not a string.
    - Calls `adopt(want, id, type)`.
    - If `spec.memoryGb * 1024 ** 3 * BOX_SHARE` is below `want.memoryBytes`, calls `note(`this project's largest command reserves ${Math.round(want.memoryBytes / 1024 ** 3…`.
    - Returns the result of `wake(want, id, true)`.
  - Throws `Error` (`"boat refused every sandbox size"`).
- **`acquire(want)`:**
  - Calls `readState<Sandbox>("boat", want.worktree.key)` (as `fast`).
  - If `fast?.host` and `await sshControl(boxOf(fast).ssh, "check")` and `await on(fast)`, returns the result of `boxOf(fast)`.
  - Returns the result of `whileUnreachable(() => withLocalLock(`boat-${want.worktree.key}`, async () => { const k…` — `work`, tried again for up to UNREACHABLE_MS while it fails for want of a network; any other failure is thrown at once..
- **`existing(want, resume)`:**
  - Calls `readState<Sandbox>("boat", want.worktree.key)` (as `known`).
  - Returns `{ kind: "none" }` if `known` is missing or false.
  - **If** `resume`:
    - Returns `{ kind: "box", box: boxOf(known) }` if `known.host` and `await sshControl(boxOf(known).ssh, "check")` and `await on(known)`.
    - Returns the result of `whileUnreachable(() => withLocalLock(`boat-${want.worktree.key}`, async () => ({ kind: …` — `work`, tried again for up to UNREACHABLE_MS while it fails for want of a network; any other failure is thrown at once..
  - Awaits `info(known.id).then(stateOf, async (error: unknown) => { if (await gone(known.id)) retu…` (as `state`).
  - Returns `{ kind: "none" }` if `state` is null.
  - Returns `known.host && BOAT_ON.test(state) ? { kind: "box", box: boxOf(known) } : { kind: "stopped…`.
- **`recover(want, failed)`** — Awaits `sshControl(failed.ssh, "exit")`, then returns the result of `whileUnreachable(() => withLocalLock(`boat-${want.worktree.key}`, async () => boxOf(awa…` — `work`, tried again for up to UNREACHABLE_MS while it fails for want of a network; any other failure is thrown at once.
- **`stayOn(box)`** — Returns `{ argv: ["boat", "extend", box.name, "--ttl", String(ttlSeconds)], everyMs: Math.min(ttlM…`.
- **`keepAlive(box, want)`:**
  - Calls `readState<Sandbox>("boat", want.worktree.key)` (as `known`).
  - Returns if `known` and `Date.now() - known.extendedAt` is below `ttlMs / 3`.
  - Awaits `runBoat(["extend", box.name, "--ttl", String(ttlSeconds)], { quiet: true })` (as `result`).
  - If `known` and `result.code` is `0`, calls `writeState("boat", want.worktree.key, { ...known, extendedAt: Date.now() })`.
- **`list()`:**
  - Calls `jsonValues(await boat(["list", "--all", "--json"], { quiet: true }))` — Every JSON value in `--json` output, whether one object or JSON lines. (as `values`).
  - Calls `values.flatMap((value) => (Array.isArray(value) ? value : Array.isArray(findKey(value, …` (as `items`).
  - Returns the result of `items.map((item) => ({ name: String(findKey(item, "id") ?? "?"), state: String(findKey(…`.
- **`stop(id)`** — Awaits `boat(["stop", id, "--yes"])`.
- **`destroy(id)`** — Awaits `boat(["delete", id, "--yes"])`.
- **`destroyIfStopped(id)`:**
  - Returns `false` if `!/^stopped$/i.test(stateOf(await info(id)))`.
  - Awaits `boat(["delete", id, "--yes"])`.
  - Returns `true`.

*Source: [boat.ts:188–425](../../../../../packages/vibestack/src/remote/boat.ts#L188-L425)*
