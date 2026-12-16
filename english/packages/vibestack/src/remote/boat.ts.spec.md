# boat.ts

*Source: [packages/vibestack/src/remote/boat.ts](../../../../../packages/vibestack/src/remote/boat.ts) · TypeScript · rev `7f1a80a8ddfd`*

## Overview

```mermaid
flowchart LR
    boatTypeFor["boatTypeFor"]
    rank["rank"]
    boatTypesToTry["boatTypesToTry"]
    boatPlan["boatPlan"]
    boat["boat"]
    runBoat["runBoat"]
    parseBoatLimits["parseBoatLimits"]
    jsonValues["jsonValues"]
    BoatPlan["BoatPlan"]
    failure["failure"]
    findKey["findKey"]
    whileUnreachable["whileUnreachable"]
    note["note"]
    addressOf["addressOf"]
    boatProvider["boatProvider"]
    Sandbox["Sandbox"]
    boatTypeFor --> rank
    boatTypesToTry --> rank
    boatPlan --> boat
    boatPlan --> runBoat
    boatPlan --> parseBoatLimits
    boatPlan --> jsonValues
    boatPlan --> BoatPlan
    failure --> jsonValues
    failure --> findKey
    boat --> runBoat
    boat --> failure
    whileUnreachable --> note
    whileUnreachable --> boat
    addressOf --> findKey
    boatProvider --> findKey
    boatProvider --> boatTypeFor
    boatProvider --> boatTypesToTry
    boatProvider --> runBoat
    boatProvider --> note
    boatProvider --> boat
    boatProvider --> failure
    boatProvider --> addressOf
    boatProvider --> jsonValues
    boatProvider --> Sandbox
    boatProvider --> whileUnreachable
```

## Data Shapes & Contracts

### `BoatPlan` *(Data Shape)* · [boat.ts:37](../../../../../packages/vibestack/src/remote/boat.ts#L37)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **plan** | text or none | required |
| **available** | list of `BoatType` | required |
| **remainingHours** | number or none | required |
| **activeSandboxes** | number or none | required |
| **maxActiveSandboxes** | number or none | required |

### `Sandbox` *(Data Shape)* · [boat.ts:88](../../../../../packages/vibestack/src/remote/boat.ts#L88)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | required |
| **worktree** | text | required |
| **host** | text or none | required |
| **port** | number or none | required |
| **extendedAt** | number | required |
| **type** | `BoatType` | required |

## Behavior

### `rank(type)`

*Takes `type` (`BoatType`); returns number.*

Finds the position in the boat types (`BOAT_TYPES`) whose type matches the type.

*Source: [boat.ts:18](../../../../../packages/vibestack/src/remote/boat.ts#L18)*

### `boatTypeFor(memoryBytes, cpus, maxType?)`

The smallest type whose runs' share of its RAM holds the run limit, capped by `maxType`.

*Takes `memoryBytes` (number), `cpus` (number), and optional `maxType` (`BoatType`); returns `BoatType`.*

Finds the entry in `BOAT_TYPES.slice(0, rank(maxType) + 1)` where `t.memoryGb * 1024 ** 3 * BOX_SHARE` is at least the memory bytes and `…`, then returns `fits?.type` (falling back to the maximum type).

*Source: [boat.ts:21–24](../../../../../packages/vibestack/src/remote/boat.ts#L21-L24)*

### `boatTypesToTry(preferred, available)`

The types `boat new` tries, largest first: `preferred` capped at the largest type the plan makes available, then each smaller available one down to `default`. An empty `available` means the plan did not say: try them all.

*Takes `preferred` (`BoatType`) and `available` (list of `BoatType`); returns list of `BoatType`.*

Filters `BOAT_TYPES.map((t) => t.type)` to items where the available's length is missing or `available.includes(type)`, sets the top to `types.findLast((type) => rank(type) <= rank(preferred))` (falling back to `types[0]!`), and delegates to `types.filter((type) => type === top || (rank(type) < rank(top) && rank(type) >= rank("d…`.

*Source: [boat.ts:31–35](../../../../../packages/vibestack/src/remote/boat.ts#L31-L35)*

### `parseBoatLimits(value)`

The account's plan in `boat limits --json` output; every type counts as available when it lists none.

*Takes `value`; returns `BoatPlan`.*

- Sets the top to the value when the value is an object and the value is set, otherwise an empty object.
- Helper **`numberOf(values)`** — Returns `values.find((v): v is number => typeof v === "number")` (falling back to nothing (`null`)).
- Sets the machine types to `(top.machineTypes as unknown[])` when the top's machine types is an array, otherwise nothing (`null`).
- Returns `{ plan: [top.sandboxPlanKey, top.planName, top.plan].find((v): v is string => typeof v ==…`.

*Source: [boat.ts:40–51](../../../../../packages/vibestack/src/remote/boat.ts#L40-L51)*

### `boatPlan()`

`boat limits --json`, cached for an hour in memory and in the cache dir: it costs a round trip on a slow link.

*Asynchronously returns `BoatPlan`.*

```mermaid
flowchart TD
    s1(["boatPlan"])
    s2{"the plan memo exists and the current time m…?"}
    s1 --> s2
    s3["Return planMemo.plan"]
    s2 -- "Yes" --> s3
    s4["Builds path from cacheDir() / boat-limits.json"]
    s2 --> s4
    s5["Set entry"]
    s4 --> s5
    s6["Set load()"]
    s5 --> s6
    s7["load()"]
    s6 --> s7
    s8["entry.plan = pending"]
    s7 --> s8
    s9["planMemo = entry as { at: number; plan: Promi…"]
    s8 --> s9
    s10["pending.catch(() = { if (planMemo === entry) …"]
    s9 --> s10
    s11(["Return pending"])
    s10 --> s11
```

- Returns the plan memo's plan if the plan memo exists and the current time minus the plan memo's at is below the plan ttl milliseconds (`PLAN_TTL_MS`).
- Builds a temporary path alongside the destination.
- Sets the entry to `{ at: Date.now() }`.
- Helper **`load()`:**
  - Tries the following:
    - Parses `fs.readFileSync(file, "utf8")` as JSON.
    - Returns the cached's plan if the current time minus the cached's at is below the plan ttl milliseconds (`PLAN_TTL_MS`).
    On failure: handles it with ``.
  - Awaits `runBoat(["limits", "--json"], { quiet: true })`.
  - Calls `parseBoatLimits(result.code === 0 ? jsonValues(result.stdout)[0] : undefined)` (The account's plan in `boat limits --json` output; every type counts as available when it lists none.).
  - When the result's code is 0:
    - Calls `ensureDir(cacheDir())`.
    - Calls `writeAtomically(file, JSON.stringify({ at: Date.now(), plan }))`.
  - Otherwise:
    - If the plan memo is the entry, updates the plan memo to nothing (`undefined`).
  - Returns the plan.
- Calls `load()`.
- Updates `entry.plan = pending`.
- Updates the plan memo to `entry as { at: number; plan: Promise<BoatPlan> }`.
- Calls `pending.catch(() => { if (planMemo === entry) planMemo = undefined; })`.
- Returns the pending.

*Source: [boat.ts:62–86](../../../../../packages/vibestack/src/remote/boat.ts#L62-L86)*

### `note(text)`

*Takes `text` (text).*

Delegates to `process.stderr.write(`\u001b[2m[remote] ${text}\u001b[0m\n`)`.

*Source: [boat.ts:90](../../../../../packages/vibestack/src/remote/boat.ts#L90)*

### `KEY`

Builds a temporary path alongside the destination.

*Source: [boat.ts:99](../../../../../packages/vibestack/src/remote/boat.ts#L99)*

### `boatTimeoutMs(command)`

How long a boat command may take before it is given up: creating, resuming or saving a sandbox moves a disk; the rest only ask.

*Takes `command` (optional text); returns number.*

Returns whether the command is "new" or the command is "resume" or the command is `"snapshot" ? 30 * 60_000 : 3 * 6…`.

*Source: [boat.ts:102](../../../../../packages/vibestack/src/remote/boat.ts#L102)*

### `runBoat(args, options?)`

*Takes `args` (list of text) and optional `options` (`{ quiet?: boolean }`); asynchronously returns `{ code: number; stdout: string; stderr: string; }`.*

Returns `new Promise((resolve) => { const child = spawn("boat", [...args], { stdio: ["ignore", "pi…`.

*Source: [boat.ts:104–123](../../../../../packages/vibestack/src/remote/boat.ts#L104-L123)*

### `failure(result)`

Why a boat command failed: its JSON error on stdout, else the last stderr line.

*Takes `result` (`{ code: number; stdout: string; stderr: string }`); returns text.*

Finds the entry in `jsonValues(result.stdout).map((value) => findKey(value, "error") ?? findKey(value, "message"))` where the value is a string, then returns `(error as string | undefined)` (falling back to whether `(result.stderr.trim().split("\n").at(-1) || `exit ${resu…`).

*Source: [boat.ts:126–129](../../../../../packages/vibestack/src/remote/boat.ts#L126-L129)*

### `boat(args, options?)`

*Takes `args` (list of text) and optional `options` (`{ quiet?: boolean }`); asynchronously returns text.*

Awaits `runBoat(args, options)`, throws an error (`boat ${args[0]}: ${failure(result)}`) if the result's code is not 0, and returns the result's stdout.

*Source: [boat.ts:131–135](../../../../../packages/vibestack/src/remote/boat.ts#L131-L135)*

### `whileUnreachable(work, limitMs?)`

`work`, tried again for up to UNREACHABLE_MS while it fails for want of a network; any other failure is thrown at once.

*Takes `work` (function returning async `T`) and optional `limitMs` (number); asynchronously returns `T`.*

- Calls `Date.now()`.
- For let pollMs = 1000, told = fal…; ; pollMs = Math.min(UNREACHABLE…:
  - Tries the following:
    - Delegates to `work()`.
    If `error (error)` occurs:
      - Sets the message to `(error as Error).message`.
      - Throws `error` if `!UNREACHABLE.test(message)` or `Date.now() - started + pollMs` exceeds the limit milliseconds.
      - If the told is missing, calls `note(`cannot reach boat (${message.split("\n")[0]}); trying again for a minute`)`.
      - Updates the told to true.
      - Reads `new Promise((resolve) => setTimeout(resolve, pollMs))`.

*Source: [boat.ts:144–155](../../../../../packages/vibestack/src/remote/boat.ts#L144-L155)*

### `jsonValues(stdout)`

Every JSON value in `--json` output, whether one object or JSON lines.

*Takes `stdout` (text); returns list of any value.*

- Trims whitespace from `stdout`.
- Returns an empty list if the trimmed is missing.
- Tries to returns `[JSON.parse(trimmed)]`; if that fails, handles it with ``.
- Delegates to `trimmed.split("\n").flatMap((line) => { try { return [JSON.parse(line)]; } catch { retu…`.

*Source: [boat.ts:158–163](../../../../../packages/vibestack/src/remote/boat.ts#L158-L163)*

### `findKey(value, key)`

The first value under `key` anywhere in `value`, depth first.

*Takes `value` and `key` (text).*

```mermaid
flowchart TD
    s1(["findKey"])
    s2{"the value is not an object or the value is …?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4{"key in value and (value as Recordstring, un…?"}
    s2 --> s4
    s5["Return (value as Recordstring, unknown)[key]"]
    s4 -- "Yes" --> s5
    s6["For each child in Object.values(value)"]
    s4 --> s6
    s7(["Return undefined"])
    s6 --> s7
```

- Returns nothing (`undefined`) if the value is not an object or the value is not set.
- Returns `(value as Record<string, unknown>)[key]` if `key in value` and `(value as Record<string, unknown>)[key] !== null`.
- Walks through each child in `Object.values(value)`:
  - Calls `findKey(child, key)` (The first value under `key` anywhere in `value`, depth first.).
  - Returns the found if the found is present.
- Returns nothing (`undefined`).

*Source: [boat.ts:166–174](../../../../../packages/vibestack/src/remote/boat.ts#L166-L174)*

### `addressOf(info)`

The SSH address in `boat info` output: `sshEndpoint` (host:port) when set, else `ip`.

*Takes `info`; returns `{ host: string; port: number | null; }` or none.*

- Calls `findKey(info, "sshEndpoint")` (The first value under `key` anywhere in `value`, depth first.).
- When the endpoint is a string and the endpoint exists:
  - Calls `endpoint.match(/^\[?([^\]]+?)\]?:(\d+)$/)`.
  - Returns `{ host: match[1]!, port: Number(match[2]) }` when the match exists, otherwise returns `{ host: endpoint, port: null }`.
- Calls `findKey(info, "ip")` (The first value under `key` anywhere in `value`, depth first.).
- Returns whether the ip is a string and `ip ? { host: ip, port: null } : null`.

*Source: [boat.ts:177–186](../../../../../packages/vibestack/src/remote/boat.ts#L177-L186)*

### `boatProvider(name, config)`

*Takes `name` (text) and `config` (`Extract<ProviderConfig, { kind: "boat" }>`); returns `Provider`.*

- Calls `Math.round((config.idleMinutes ?? 30) * 60)`.
- Builds a temporary path alongside the destination.
- Helper **`targetOf(sandbox)`** — Returns an object containing `host`, `port`, `user`, and `identityFile`.
- Helper **`boxOf(sandbox)`** — Returns `{ name: sandbox.id, ssh: targetOf(sandbox) }`.
- Sets the ttl milliseconds to `ttlSeconds * 1000`.
- Helper **`sleep(ms)`** — Returns `new Promise((resolve) => setTimeout(resolve, ms))`.
- Helper **`info(id)`** — Returns `jsonValues(await boat(["info", id, "--json"], { quiet: true }))[0]`.
- Helper **`stateOf(value)`** — Delegates to `String(findKey(value, "state") ?? "")`.
- Helper **`on(sandbox)`** — Returns whether the current time minus the sandbox's extended at is below the ttl milliseconds or `BOAT_ON.test(stateOf(await info(sandbox.id).ca…`.
- Helper **`typeOf(value)`** — Returns `BOAT_TYPES.find((t) => t.type === findKey(value, "type"))?.type` (falling back to nothing (`null`)).
- Helper **`wantedType(want)`** — Delegates to `boatTypeFor(want.memoryBytes, want.cpus, boatTypesToTry(config.maxType ?? "xlarge", (aw…` (The smallest type whose runs' share of its RAM holds the run limit, capped by `maxType`.).
- Helper **`infoOfNew(id)`:**
  - For let waited = 0; ; waited += NEW_INFO_POLL_MS:
    - Tries to delegates to `info(id)`; if that fails, throws `error` if the waited is at least the new info milliseconds (`NEW_INFO_MS`).
    - Awaits `sleep(NEW_INFO_POLL_MS)`.
- Helper **`gone(id)`:**
  - Awaits `runBoat(["info", id, "--json"], { quiet: true })`.
  - Sets the value to `jsonValues(result.stdout)[0]`.
  - Returns whether `findKey(value, "code")` is "not_found" or `findKey(value, "status")` is 404 when the result's code is not 0, otherwise returns whether `/delet|destroy|error|fail|expired/i.test(stateOf(value))` or `typeof findKey(value, "dataEx…`.
- Helper **`wake(want, id, justCreated)`:**
  - Runs `justCreated ? infoOfNew(id) : info(id)` and `wantedType(want)` concurrently.
  - Sets the current to the initial.
  - Sets the poll milliseconds to 500.
  - For let waited = 0; /ing$/i.test(stateOf(current)…; :
    - Awaits `sleep(pollMs)`.
    - Updates `waited += pollMs`.
    - Updates the poll milliseconds to `Math.min(2000, pollMs * 2)`.
    - Updates the current to `await info(id)`.
  - Calls `typeOf(current)`.
  - Sets the grow to whether the have is set and `rank(have)` is below `rank(wanted)`.
  - When `!BOAT_ON.test(stateOf(current))`:
    - Calls `note(`resuming boat sandbox ${id} (${stateOf(current) || "unknown state"}${grow ? `, ${…`.
    - Sets the resized to `await runBoat(["resume", id, "--type", wanted, "--json"], { quiet: true })` when the grow exists, otherwise `…`.
    - If the resized exists and the resized's code is not 0, calls `note(`boat refused to resume ${id} as ${wanted}: ${failure(resized)}`)`.
    - If the resized's code is not 0, awaits `boat(["resume", id, "--json"], { quiet: true })`.
    - Updates the current to `await info(id)`.
  - Otherwise:
    - If the grow exists, calls `note(`boat sandbox ${id} is ${have}; this project wants ${wanted} (\`vibestack-remote d…`.
  - If the just created is missing, awaits `runBoat(["extend", id, "--ttl", String(ttlSeconds)], { quiet: true })`.
  - Awaits `boat(["ssh", id, "true"], { quiet: true })`.
  - Calls `addressOf(current)` (The SSH address in `boat info` output: `sshEndpoint` (host:port) when set, else `ip`.).
  - Throws an error (`boat info ${id} has no ip or sshEndpoint`) if the address is missing.
  - Awaits `removeHostKey(`boat-${id}`)`.
  - Sets the sandbox to an object containing `id` and `extendedAt`.
  - Calls `writeState("boat", want.worktree.key, sandbox)`.
  - Returns the sandbox.
- Helper **`removeHostKey(alias)`:**
  - Helper **`withLocalLock("boat-known-hosts")`:**
    - Returns if `!fs.existsSync(knownHosts)`.
    - Filters `fs.readFileSync(knownHosts, "utf8").split("\n")` to items where the line exists and the line does not start with `${alias} ` and `!line.st…`.
    - Calls `writeAtomically(knownHosts, lines.length ? lines.join("\n") + "\n" : "", { mode: 0o600 …`.
- Helper **`savedSnapshots()`** — Calls `findKey(jsonValues(await boat(["snapshots", "--limit", "1", "--json"], { quiet: true })…` (The first value under `key` anywhere in `value`, depth first.), then returns `new Map((Array.isArray(listed) ? listed as unknown[] : []).flatMap((saved) => { const sna…`.
- Helper **`saveSnapshot(box, snapshot)`:**
  - Awaits `boat(["snapshot", box.name, snapshot], { quiet: true })`.
  - For let waited = 0; ; waited += 5000:
    - Calls `(await savedSnapshots()).get(snapshot)`.
    - Returns if the status is "ready".
    - Throws an error (`boat snapshot ${snapshot}: ${status}`) if the status is set and `/fail|error|delet/i.test(status)`.
    - Throws an error if the waited is at least the snapshot ready milliseconds (`SNAPSHOT_READY_MS`).
    - Awaits `sleep(5000)`.
- Helper **`labelled(label)`:**
  - Calls `jsonValues(await boat(["list", "--all", "--json"], { quiet: true }))` (Every JSON value in `--json` output, whether one object or JSON lines.).
  - Calls `values.flatMap((value) => (Array.isArray(value) ? value : Array.isArray(findKey(value, …`.
  - Finds the entry in the items where `findKey(item, "name")` is the label and `!/delet|destro…`.
  - Calls `findKey(found, "id")` (The first value under `key` anywhere in `value`, depth first.).
  - Returns whether `typeof id` is `"string" ? id : null`.
- Helper **`adopt(want, id, type)`** — Delegates to `writeState("boat", want.worktree.key, { id, worktree: want.worktree.path, host: null, p…`.
- Helper **`create(want)`:**
  - Sets the image to `imageOf(loadMachine(), name, want.worktree.repoKey)?.name`.
  - Sets the label to ``vs ${path.basename(want.worktree.path)} ${want.worktree.key.slice(-10)}``.
  - Awaits `labelled(label).catch(() => null)`.
  - When the earlier exists:
    - Calls `note(`adopting boat sandbox ${earlier}, which an earlier command made for this worktree…`.
    - Calls `adopt(want, earlier, "default")`.
    - Delegates to `wake(want, earlier)`.
  - Calls `boatTypesToTry(boatTypeFor(want.memoryBytes, want.cpus, config.maxType), (await boatPla…` (The types `boat new` tries, largest first: `preferred` capped at the largest type the plan makes available, then each smaller available one down to `default`. An empty `available` means the plan did not say: try them all.).
  - Walks through each type in the types:
    - Sets the spec to `BOAT_TYPES[rank(type)]`.
    - Helper **`make(from)`** — Calls `note(`creating boat sandbox (${type}: ${spec.cpus} vCPU, ${spec.memoryGb} GB${spec.rate…`, then delegates to `runBoat(["new", "--type", type, "--name", label, "--ttl", String(ttlSeconds), ...(from …`.
    - Awaits `make(image)`.
    - When the result's code is not 0 and the image exists and `!(await savedSnapshots().catch(() => new Map([[image, ""]]))).has(image)`:
      - Calls `note(`the image ${image} no longer exists (${failure(result)}); starting without one`)`.
      - Awaits `recordImage(name, want.worktree.repoKey, null, image)`.
      - Updates the image to nothing (`undefined`).
      - Updates the result to `await make(image)`.
    - Sets the late to `await labelled(label).catch(() => null)` when the result's code is 124, otherwise nothing (`null`).
    - Throws an error if the result's code is 124 and the late is missing.
    - When the result's code is not 0 and the late is missing:
      - When the type is not `types.at(-1)` and `!UNREACHABLE.test(failure(result))`:
        - Calls `note(`boat refused ${type}: ${failure(result)}`)`.
        - Skips to the next iteration.
      - Throws an error (`boat new: ${failure(result)}`).
    - Calls `jsonValues(result.stdout)` (Every JSON value in `--json` output, whether one object or JSON lines.).
    - Sets the ID to the late (falling back to `findKey(events.find((event) => findKey(event, "event") === "ready") ?? even…`).
    - Throws an error if the ID is not a string.
    - Calls `adopt(want, id, type)`.
    - If `spec.memoryGb * 1024 ** 3 * BOX_SHARE` is below the want's memory bytes, calls `note(`this project's largest command reserves ${Math.round(want.memoryBytes / 1024 ** 3…`.
    - Delegates to `wake(want, id, true)`.
  - Throws an error ("boat refused every sandbox size").
- **`acquire(want)`:**
  - Calls `readState<Sandbox>("boat", want.worktree.key)`.
  - If `fast?.host` and `await sshControl(boxOf(fast).ssh, "check")` and `await on(fast)`, delegates to `boxOf(fast)`.
  - Delegates to `whileUnreachable(() => withLocalLock(`boat-${want.worktree.key}`, async () => { const k…` (`work`, tried again for up to UNREACHABLE_MS while it fails for want of a network; any other failure is thrown at once.).
- **`existing(want, resume)`:**
  - Calls `readState<Sandbox>("boat", want.worktree.key)`.
  - Returns a `"none"` record if the known is missing.
  - When the resume exists:
    - Returns a `"box"` record with `box` if `known.host` and `await sshControl(boxOf(known).ssh, "check")` and `await on(known)`.
    - Delegates to `whileUnreachable(() => withLocalLock(`boat-${want.worktree.key}`, async () => ({ kind: …` (`work`, tried again for up to UNREACHABLE_MS while it fails for want of a network; any other failure is thrown at once.).
  - Awaits `info(known.id).then(stateOf, async (error: unknown) => { if (await gone(known.id)) retu…`.
  - Returns a `"none"` record when the state is not set, otherwise returns whether `known.host` and `BOAT_ON.test(state) ? { kind: "box", box: boxOf(known) } : { kind: "stopped…`.
- **`recover(want, failed)`** — Awaits `sshControl(failed.ssh, "exit")`, then delegates to `whileUnreachable(() => withLocalLock(`boat-${want.worktree.key}`, async () => boxOf(awa…` (`work`, tried again for up to UNREACHABLE_MS while it fails for want of a network; any other failure is thrown at once.).
- **`stayOn(box)`** — Returns an object containing `argv` and `everyMs`.
- **`keepAlive(box, want)`:**
  - Calls `readState<Sandbox>("boat", want.worktree.key)`.
  - Returns if the known exists and the current time minus the known's extended at is below `ttlMs / 3`.
  - Awaits `runBoat(["extend", box.name, "--ttl", String(ttlSeconds)], { quiet: true })`.
  - If the known exists and the result's code is 0, calls `writeState("boat", want.worktree.key, { ...known, extendedAt: Date.now() })`.
- **`list()`:**
  - Calls `jsonValues(await boat(["list", "--all", "--json"], { quiet: true }))` (Every JSON value in `--json` output, whether one object or JSON lines.).
  - Calls `values.flatMap((value) => (Array.isArray(value) ? value : Array.isArray(findKey(value, …`.
  - Transforms each item of the items.
- **`stop(id)`** — Awaits `boat(["stop", id, "--yes"])`.
- **`destroy(id)`** — Awaits `boat(["delete", id, "--yes"])`.
- **`destroyIfStopped(id)`:**
  - Returns false if `!/^stopped$/i.test(stateOf(await info(id)))`.
  - Awaits `boat(["delete", id, "--yes"])`.
  - Returns true.

*Source: [boat.ts:188–425](../../../../../packages/vibestack/src/remote/boat.ts#L188-L425)*
