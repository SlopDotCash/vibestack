# Module Specification: `boat.ts`

- **Source:** `packages/vibestack/src/remote/boat.ts` (TypeScript, rev `7f1a80a8ddfd`)
- **Coverage:** 27 explained · 1 partial · 0 opaque (28 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `BoatPlan` | `plan: string \| null`, `available: BoatType[]`, `remainingHours: number \| null`, `activeSandboxes: number \| null`, `maxActiveSandboxes: number \| null` | `boat.ts:L37` |
| export interface | `Sandbox` | `id: string`, `worktree: string`, `host: string \| null`, `port: number \| null`, `extendedAt: number`, `type: BoatType` | `boat.ts:L88` |

## Behaviors

### `rank` (function)

- **Inputs:** `type: BoatType`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns result of: Calls `BOAT_TYPES.findIndex((t) => t.type === type)`.

<details>
<summary>Details & Provenance (`boat.ts:L18`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/boat.ts:18-18` (offsets `860..938`, hash `62f4f4df2ed3`)

</details>

### `boatTypeFor` (exported function)

- **Author intent (jsdoc):** The smallest type whose runs' share of its RAM holds the run limit, capped by `maxType`.
- **Inputs:** `memoryBytes: number`, `cpus: number`, `maxType: BoatType`
- **Contract (declared/inferred):** Returns `BoatType`

**Execution sequence:**
1. Stores as `fits`: Calls `BOAT_TYPES.slice(0, rank(maxType) + 1).find((t) => t.memoryGb * 1024 ** 3 * BOX_SHARE >…`.
2. Returns `fits?.type ?? maxType`.

<details>
<summary>Details & Provenance (`boat.ts:L21-L24`, status: explained)</summary>

- Raw return type: `BoatType`
- Source span: `packages/vibestack/src/remote/boat.ts:21-24` (offsets `1036..1324`, hash `8a39b5727be8`)

</details>

### `boatTypesToTry` (exported function)

- **Author intent (jsdoc):** The types `boat new` tries, largest first: `preferred` capped at the largest type the plan makes available, then each smaller available one down to `default`. An empty `available` means the plan did not say: try them all.
- **Inputs:** `preferred: BoatType`, `available: readonly BoatType[]`
- **Contract (declared/inferred):** Returns `BoatType[]`

**Execution sequence:**
1. Stores as `types`: Calls `BOAT_TYPES.map((t) => t.type).filter((type) => !available.length || available.includes(…`.
2. Sets `top` to `types.findLast((type) => rank(type) <= rank(preferred)) ?? types[0]!`.
3. Returns result of: Calls `types.filter((type) => type === top || (rank(type) < rank(top) && rank(type) >= rank("d…`.

<details>
<summary>Details & Provenance (`boat.ts:L31-L35`, status: explained)</summary>

- Raw return type: `BoatType[]`
- Source span: `packages/vibestack/src/remote/boat.ts:31-35` (offsets `1565..1977`, hash `0e4dcc08b206`)

</details>

### `parseBoatLimits` (exported function)

- **Author intent (jsdoc):** The account's plan in `boat limits --json` output; every type counts as available when it lists none.
- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `BoatPlan`

**Execution sequence:**
1. Sets `top` to `typeof value === "object" && value !== null ? value : {}`.
2. Sets `numberOf` to `(...values: unknown[]) => values.find((v): v is number => typeof v === "number") ??…`.
3. Sets `machineTypes` to `Array.isArray(top.machineTypes) ? (top.machineTypes as unknown[]) : null`.
4. Returns `{ plan: [top.sandboxPlanKey, top.planName, top.plan].find((v): v is string => typeof v ==…`.

<details>
<summary>Details & Provenance (`boat.ts:L40-L51`, status: explained)</summary>

- Raw return type: `BoatPlan`
- Source span: `packages/vibestack/src/remote/boat.ts:40-51` (offsets `2260..3185`, hash `1a83de15946a`)

</details>

### `boatPlan` (exported function)

- **Author intent (jsdoc):** `boat limits --json`, cached for an hour in memory and in the cache dir: it costs a round trip on a slow link.
- **Contract (declared/inferred):** Asynchronously returns `Promise<BoatPlan>`

**Execution sequence:**
1. **If** `planMemo && Date.now() - planMemo.at < PLAN_TTL_MS`:
   1. Returns `planMemo.plan`.
2. Stores as `file`: Calls `path.join(cacheDir(), "boat-limits.json")`.
3. Sets `entry` to `{ at: Date.now() }`.
4. Sets `load` to `async (): Promise<BoatPlan> => { try { const cached = JSON.parse(fs.readFileSync(fi…`.
5. Stores as `pending`: Calls `load()`.
6. Mutates state: entry.plan = pending.
7. Mutates state: planMemo = entry as { at: number; plan: Promise<BoatPlan> }.
8. Calls `pending.catch(() => { if (planMemo === entry) planMemo = undefined; })`.
9. Returns `pending`.

<details>
<summary>Details & Provenance (`boat.ts:L62-L86`, status: explained)</summary>

- Raw return type: `Promise<BoatPlan>`
- Source span: `packages/vibestack/src/remote/boat.ts:62-86` (offsets `3698..4837`, hash `dfa17449ec63`)

</details>

### `note` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `process.stderr.write(`\u001b[2m[remote] ${text}\u001b[0m\n`)`.

<details>
<summary>Details & Provenance (`boat.ts:L90`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/boat.ts:90-90` (offsets `4976..5068`, hash `39781f41de45`)

</details>

### `KEY` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `KEY`: Calls `path.join(os.homedir(), ".ssh", "ascii_box_ed25519")`.

<details>
<summary>Details & Provenance (`boat.ts:L99`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/boat.ts:99-99` (offsets `5384..5449`, hash `e3b60fcefcf6`)

</details>

### `boatTimeoutMs` (function)

- **Author intent (jsdoc):** How long a boat command may take before it is given up: creating, resuming or saving a sandbox moves a disk; the rest only ask.
- **Inputs:** `command: string | undefined`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns `command === "new" || command === "resume" || command === "snapshot" ? 30 * 60_000 : 3 * 6…`.

<details>
<summary>Details & Provenance (`boat.ts:L102`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/boat.ts:102-102` (offsets `5586..5738`, hash `45b8101a68d7`)

</details>

### `runBoat` (function)

- **Inputs:** `args: readonly string[]`, `options: { quiet?: boolean }`
- **Contract (declared/inferred):** Returns `Promise<{ code: number; stdout: string; stderr: string; }>`

**Execution sequence:**
1. Returns `new Promise((resolve) => { const child = spawn("boat", [...args], { stdio: ["ignore", "pi…`.

<details>
<summary>Details & Provenance (`boat.ts:L104-L123`, status: explained)</summary>

- Raw return type: `Promise<{ code: number; stdout: string; stderr: string; }>`
- Source span: `packages/vibestack/src/remote/boat.ts:104-123` (offsets `5740..6959`, hash `8c46f41b93bc`)

</details>

### `failure` (function)

- **Author intent (jsdoc):** Why a boat command failed: its JSON error on stdout, else the last stderr line.
- **Inputs:** `result: { code: number; stdout: string; stderr: string }`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `error`: Calls `jsonValues(result.stdout).map((value) => findKey(value, "error") ?? findKey(value, "mes…`.
2. Returns `(error as string | undefined) ?? (result.stderr.trim().split("\n").at(-1) || `exit ${resu…`.

<details>
<summary>Details & Provenance (`boat.ts:L126-L129`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/boat.ts:126-129` (offsets `7048..7399`, hash `6d4ee2cc9fff`)

</details>

### `boat` (function)

- **Inputs:** `args: readonly string[]`, `options: { quiet?: boolean }`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string>`

**Execution sequence:**
1. Stores as `result`: Awaits `runBoat(args, options)`.
2. **If** `result.code !== 0`:
   1. **Throws** `new Error(`boat ${args[0]}: ${failure(result)}`)`.
3. Returns `result.stdout`.

<details>
<summary>Details & Provenance (`boat.ts:L131-L135`, status: explained)</summary>

- Raw return type: `Promise<string>`
- Source span: `packages/vibestack/src/remote/boat.ts:131-135` (offsets `7401..7653`, hash `65990beca6a5`)

</details>

### `whileUnreachable` (exported function)

- **Author intent (jsdoc):** `work`, tried again for up to UNREACHABLE_MS while it fails for want of a network; any other failure is thrown at once.
- **Inputs:** `work: () => Promise<T>`, `limitMs: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<T>`

**Execution sequence:**
1. Stores as `started`: Calls `Date.now()`.
2. **Loops (for)** over `let pollMs = 1000, told = fal…; ; pollMs = Math.min(UNREACHABLE…`:
   1. **Runs protected scope** with failure handling:
      1. Returns result of: Awaits `work()`.
      **On failure** (`error (error)`):
         1. Sets `message` to `(error as Error).message`.
         2. **If** `!UNREACHABLE.test(message) || Date.now() - started + pollMs > limitMs`:
            1. **Throws** `error`.
         3. **If** `!told`:
            1. Calls `note(`cannot reach boat (${message.split("\n")[0]}); trying again for a minute`)`.
         4. Mutates state: told = true.
         5. **[Opaque expression]** `new Promise((resolve) => setTimeout(resolve, pollMs))` (`boat.ts:L152`).

<details>
<summary>Details & Provenance (`boat.ts:L144-L155`, status: explained)</summary>

- Raw return type: `Promise<T>`
- Source span: `packages/vibestack/src/remote/boat.ts:144-155` (offsets `8228..8847`, hash `08709b333d53`)

</details>

### `jsonValues` (exported function)

- **Author intent (jsdoc):** Every JSON value in `--json` output, whether one object or JSON lines.
- **Inputs:** `stdout: string`
- **Contract (declared/inferred):** Returns `unknown[]`

**Execution sequence:**
1. Stores as `trimmed`: Calls `stdout.trim()`.
2. **If** `!trimmed`:
   1. Returns `[]`.
3. **Runs protected scope** with failure handling:
   1. Returns `[JSON.parse(trimmed)]`.
   **On failure** (`any exception`): handles via `undefined`.
4. Returns result of: Calls `trimmed.split("\n").flatMap((line) => { try { return [JSON.parse(line)]; } catch { retu…`.

<details>
<summary>Details & Provenance (`boat.ts:L158-L163`, status: explained)</summary>

- Raw return type: `unknown[]`
- Source span: `packages/vibestack/src/remote/boat.ts:158-163` (offsets `8927..9220`, hash `a89ac0f7b979`)

</details>

### `findKey` (exported function)

- **Author intent (jsdoc):** The first value under `key` anywhere in `value`, depth first.
- **Inputs:** `value: unknown`, `key: string`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. **If** `typeof value !== "object" || value === null`:
   1. Returns `undefined`.
2. **If** `key in value && (value as Record<string, unknown>)[key] !== null`:
   1. Returns `(value as Record<string, unknown>)[key]`.
3. **Loops (for-of)** over `const child of Object.values(value)`:
   1. Stores as `found`: Calls `findKey(child, key)`. *(callee intent: The first value under `key` anywhere in `value`, depth first.)*
   2. **If** `found !== undefined`:
      1. Returns `found`.
4. Returns `undefined`.

<details>
<summary>Details & Provenance (`boat.ts:L166-L174`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/vibestack/src/remote/boat.ts:166-174` (offsets `9291..9697`, hash `cdd8950c813d`)

</details>

### `addressOf` (exported function)

- **Author intent (jsdoc):** The SSH address in `boat info` output: `sshEndpoint` (host:port) when set, else `ip`.
- **Inputs:** `info: unknown`
- **Contract (declared/inferred):** Returns `{ host: string; port: number | null; } | null`

**Execution sequence:**
1. Stores as `endpoint`: Calls `findKey(info, "sshEndpoint")`. *(callee intent: The first value under `key` anywhere in `value`, depth first.)*
2. **If** `typeof endpoint === "string" && endpoint`:
   1. Stores as `match`: Calls `endpoint.match(/^\[?([^\]]+?)\]?:(\d+)$/)`.
   2. **If** `match`:
      1. Returns `{ host: match[1]!, port: Number(match[2]) }`.
   3. Returns `{ host: endpoint, port: null }`.
3. Stores as `ip`: Calls `findKey(info, "ip")`. *(callee intent: The first value under `key` anywhere in `value`, depth first.)*
4. Returns `typeof ip === "string" && ip ? { host: ip, port: null } : null`.

<details>
<summary>Details & Provenance (`boat.ts:L177-L186`, status: explained)</summary>

- Raw return type: `{ host: string; port: number | null; } | null`
- Source span: `packages/vibestack/src/remote/boat.ts:177-186` (offsets `9792..10263`, hash `c90c57af674f`)

</details>

### `boatProvider` (exported function)

- **Inputs:** `name: string`, `config: Extract<ProviderConfig, { kind: "boat" }>`
- **Contract (declared/inferred):** Returns `Provider`

**Execution sequence:**
1. Stores as `ttlSeconds`: Calls `Math.round((config.idleMinutes ?? 30) * 60)`.
2. Stores as `knownHosts`: Calls `path.join(ensureDir(cacheDir()), "boat_known_hosts")`.
3. Sets `targetOf` to `(sandbox: Sandbox): SshTarget => ({ host: sandbox.host ?? "", port: sandbox.port, u…`.
4. Sets `boxOf` to `(sandbox: Sandbox): Box => ({ name: sandbox.id, ssh: targetOf(sandbox) })`.
5. Sets `ttlMs` to `ttlSeconds * 1000`.
6. Sets `sleep` to `(ms: number) => new Promise((resolve) => setTimeout(resolve, ms))`.
7. Sets `info` to `async (id: string) => jsonValues(await boat(["info", id, "--json"], { quiet: true }…`.
8. Sets `stateOf` to `(value: unknown) => String(findKey(value, "state") ?? "")`.
9. Sets `on` to `async (sandbox: Sandbox) => Date.now() - sandbox.extendedAt < ttlMs || BOAT_ON.test…`.
10. Sets `typeOf` to `(value: unknown) => BOAT_TYPES.find((t) => t.type === findKey(value, "type"))?.type…`.
11. Sets `wantedType` to `async (want: BoxWant) => boatTypeFor(want.memoryBytes, want.cpus, boatTypesToTry(co…`.
12. **Defines helper** `infoOfNew(id)`:
   1. **Loops (for)** over `let waited = 0; ; waited += NEW_INFO_POLL_MS`:
      1. **Runs protected scope** with failure handling:
         1. Returns result of: Awaits `info(id)`.
         **On failure** (`error (error)`):
            1. **If** `waited >= NEW_INFO_MS`:
               1. **Throws** `error`.
      2. Awaits `sleep(NEW_INFO_POLL_MS)`.
13. **Defines helper** `gone(id)`:
   1. Stores as `result`: Awaits `runBoat(["info", id, "--json"], { quiet: true })`.
   2. Sets `value` to `jsonValues(result.stdout)[0]`.
   3. **If** `result.code !== 0`:
      1. Returns `findKey(value, "code") === "not_found" || findKey(value, "status") === 404`.
   4. Returns `/delet|destroy|error|fail|expired/i.test(stateOf(value)) || typeof findKey(value, "dataEx…`.
14. **Defines helper** `wake(want, id, justCreated)`:
   1. Stores as `[initial, wanted]`: **Runs concurrently**: `justCreated ? infoOfNew(id) : info(id)`, `wantedType(want)`
   2. Sets `current` to `initial`.
   3. Sets `pollMs` to `500`.
   4. **Loops (for)** over `let waited = 0; /ing$/i.test(stateOf(current)…; `:
      1. Awaits `sleep(pollMs)`.
      2. Mutates state: waited += pollMs.
      3. Mutates state: pollMs = Math.min(2000, pollMs * 2).
      4. Mutates state: current = await info(id).
   5. Stores as `have`: Calls `typeOf(current)`.
   6. Sets `grow` to `have !== null && rank(have) < rank(wanted)`.
   7. **If** `!BOAT_ON.test(stateOf(current))`:
      1. Calls `note(`resuming boat sandbox ${id} (${stateOf(current) || "unknown state"}${grow ? `, ${…`.
      2. Sets `resized` to `grow ? await runBoat(["resume", id, "--type", wanted, "--json"], { quiet: true }) :…`.
      3. **If** `resized && resized.code !== 0`:
         1. Calls `note(`boat refused to resume ${id} as ${wanted}: ${failure(resized)}`)`.
      4. **If** `resized?.code !== 0`:
         1. Awaits `boat(["resume", id, "--json"], { quiet: true })`.
      5. Mutates state: current = await info(id).
      **Otherwise:**
         1. **If** `grow`:
            1. Calls `note(`boat sandbox ${id} is ${have}; this project wants ${wanted} (\`vibestack-remote d…`.
   8. **If** `!justCreated`:
      1. Awaits `runBoat(["extend", id, "--ttl", String(ttlSeconds)], { quiet: true })`.
   9. Awaits `boat(["ssh", id, "true"], { quiet: true })`.
   10. Stores as `address`: Calls `addressOf(current)`. *(callee intent: The SSH address in `boat info` output: `sshEndpoint` (host:port) when set, else `ip`.)*
   11. **If** `!address`:
      1. **Throws** `new Error(`boat info ${id} has no ip or sshEndpoint`)`.
   12. Awaits `removeHostKey(`boat-${id}`)`.
   13. Sets `sandbox` to `{ id, worktree: want.worktree.path, ...address, extendedAt: Date.now(), type: typeO…`.
   14. Calls `writeState("boat", want.worktree.key, sandbox)`.
   15. Returns `sandbox`.
15. **Defines helper** `removeHostKey(alias)`:
   1. Returns result of: Calls `withLocalLock("boat-known-hosts", () => { if (!fs.existsSync(knownHosts)) return; const…`.
16. **Defines helper** `savedSnapshots()`:
   1. Stores as `listed`: Calls `findKey(jsonValues(await boat(["snapshots", "--limit", "1", "--json"], { quiet: true })…`. *(callee intent: The first value under `key` anywhere in `value`, depth first.)*
   2. Returns `new Map((Array.isArray(listed) ? listed as unknown[] : []).flatMap((saved) => { const sna…`.
17. **Defines helper** `saveSnapshot(box, snapshot)`:
   1. Awaits `boat(["snapshot", box.name, snapshot], { quiet: true })`.
   2. **Loops (for)** over `let waited = 0; ; waited += 5000`:
      1. Stores as `status`: Calls `(await savedSnapshots()).get(snapshot)`.
      2. **If** `status === "ready"`:
         1. Returns `void`.
      3. **If** `status !== undefined && /fail|error|delet/i.test(status)`:
         1. **Throws** `new Error(`boat snapshot ${snapshot}: ${status}`)`.
      4. **If** `waited >= SNAPSHOT_READY_MS`:
         1. **Throws** `new Error(`boat snapshot ${snapshot} was not ready after ${SNAPSHOT_READY_MS / …`.
      5. Awaits `sleep(5000)`.
18. **Defines helper** `labelled(label)`:
   1. Stores as `values`: Calls `jsonValues(await boat(["list", "--all", "--json"], { quiet: true }))`. *(callee intent: Every JSON value in `--json` output, whether one object or JSON lines.)*
   2. Stores as `items`: Calls `values.flatMap((value) => (Array.isArray(value) ? value : Array.isArray(findKey(value, …`.
   3. Stores as `found`: Calls `items.find((item) => findKey(item, "name") === label && !/delet|destroy|error|fail|expi…`.
   4. Stores as `id`: Calls `findKey(found, "id")`. *(callee intent: The first value under `key` anywhere in `value`, depth first.)*
   5. Returns `typeof id === "string" ? id : null`.
19. Sets `adopt` to `(want: BoxWant, id: string, type: BoatType) => writeState("boat", want.worktree.key…`.
20. **Defines helper** `create(want)`:
   1. Sets `image` to `imageOf(loadMachine(), name, want.worktree.repoKey)?.name`.
   2. Sets `label` to ``vs ${path.basename(want.worktree.path)} ${want.worktree.key.slice(-10)}``.
   3. Stores as `earlier`: Awaits `labelled(label).catch(() => null)`.
   4. **If** `earlier`:
      1. Calls `note(`adopting boat sandbox ${earlier}, which an earlier command made for this worktree…`.
      2. Calls `adopt(want, earlier, "default")`.
      3. Returns result of: Calls `wake(want, earlier)`.
   5. Stores as `types`: Calls `boatTypesToTry(boatTypeFor(want.memoryBytes, want.cpus, config.maxType), (await boatPla…`. *(callee intent: The types `boat new` tries, largest first: `preferred` capped at the largest type the plan makes available, then each smaller available one down to `default`. An empty `available` means the plan did not say: try them all.)*
   6. **Loops (for-of)** over `const type of types`:
      1. Sets `spec` to `BOAT_TYPES[rank(type)]`.
      2. Sets `make` to `(from: string | undefined) => { note(`creating boat sandbox (${type}: ${spec.cpus} …`.
      3. Stores as `result`: Awaits `make(image)`.
      4. **If** `result.code !== 0 && image && !(await savedSnapshots().catch(() => new Map([[im…`:
         1. Calls `note(`the image ${image} no longer exists (${failure(result)}); starting without one`)`.
         2. Awaits `recordImage(name, want.worktree.repoKey, null, image)`.
         3. Mutates state: image = undefined.
         4. Mutates state: result = await make(image).
      5. Sets `late` to `result.code === 124 ? await labelled(label).catch(() => null) : null`.
      6. **If** `result.code === 124 && !late`:
         1. **Throws** `new Error(`boat new: ${failure(result)}; the next command adopts the sandbox if…`.
      7. **If** `result.code !== 0 && !late`:
         1. **If** `type !== types.at(-1) && !UNREACHABLE.test(failure(result))`:
            1. Calls `note(`boat refused ${type}: ${failure(result)}`)`.
            2. **[Opaque expression]** `continue;` (`boat.ts:L339`).
         2. **Throws** `new Error(`boat new: ${failure(result)}`)`.
      8. Stores as `events`: Calls `jsonValues(result.stdout)`. *(callee intent: Every JSON value in `--json` output, whether one object or JSON lines.)*
      9. Sets `id` to `late ?? findKey(events.find((event) => findKey(event, "event") === "ready") ?? even…`.
      10. **If** `typeof id !== "string"`:
         1. **Throws** `new Error(`boat new did not report a sandbox id: ${result.stdout.slice(0, 200)}…`.
      11. Calls `adopt(want, id, type)`.
      12. **If** `spec.memoryGb * 1024 ** 3 * BOX_SHARE < want.memoryBytes`:
         1. Calls `note(`this project's largest command reserves ${Math.round(want.memoryBytes / 1024 ** 3…`.
      13. Returns result of: Calls `wake(want, id, true)`.
   7. **Throws** `new Error("boat refused every sandbox size")`.
21. **Implements service methods:**
   **Method** `acquire(want)`:
      1. Stores as `fast`: Calls `readState<Sandbox>("boat", want.worktree.key)`.
      2. **If** `fast?.host && (await sshControl(boxOf(fast).ssh, "check")) && (await on(fast))`:
         1. Returns result of: Calls `boxOf(fast)`.
      3. Returns result of: Calls `whileUnreachable(() => withLocalLock(`boat-${want.worktree.key}`, async () => { const k…`. *(callee intent: `work`, tried again for up to UNREACHABLE_MS while it fails for want of a network; any other failure is thrown at once.)*
   **Method** `existing(want, resume)`:
      1. Stores as `known`: Calls `readState<Sandbox>("boat", want.worktree.key)`.
      2. **If** `!known`:
         1. Returns `{ kind: "none" }`.
      3. **If** `resume`:
         1. **If** `known.host && (await sshControl(boxOf(known).ssh, "check")) && (await on(known))`:
            1. Returns `{ kind: "box", box: boxOf(known) }`.
         2. Returns result of: Calls `whileUnreachable(() => withLocalLock(`boat-${want.worktree.key}`, async () => ({ kind: …`. *(callee intent: `work`, tried again for up to UNREACHABLE_MS while it fails for want of a network; any other failure is thrown at once.)*
      4. Stores as `state`: Awaits `info(known.id).then(stateOf, async (error: unknown) => { if (await gone(known.id)) retu…`.
      5. **If** `state === null`:
         1. Returns `{ kind: "none" }`.
      6. Returns `known.host && BOAT_ON.test(state) ? { kind: "box", box: boxOf(known) } : { kind: "stopped…`.
   **Method** `recover(want, failed)`:
      1. Awaits `sshControl(failed.ssh, "exit")`.
      2. Returns result of: Calls `whileUnreachable(() => withLocalLock(`boat-${want.worktree.key}`, async () => boxOf(awa…`. *(callee intent: `work`, tried again for up to UNREACHABLE_MS while it fails for want of a network; any other failure is thrown at once.)*
   **Method** `stayOn(box)`:
      1. Returns `{ argv: ["boat", "extend", box.name, "--ttl", String(ttlSeconds)], everyMs: Math.min(ttlM…`.
   **Method** `keepAlive(box, want)`:
      1. Stores as `known`: Calls `readState<Sandbox>("boat", want.worktree.key)`.
      2. **If** `known && Date.now() - known.extendedAt < ttlMs / 3`:
         1. Returns `void`.
      3. Stores as `result`: Awaits `runBoat(["extend", box.name, "--ttl", String(ttlSeconds)], { quiet: true })`.
      4. **If** `known && result.code === 0`:
         1. Calls `writeState("boat", want.worktree.key, { ...known, extendedAt: Date.now() })`.
   **Method** `list()`:
      1. Stores as `values`: Calls `jsonValues(await boat(["list", "--all", "--json"], { quiet: true }))`. *(callee intent: Every JSON value in `--json` output, whether one object or JSON lines.)*
      2. Stores as `items`: Calls `values.flatMap((value) => (Array.isArray(value) ? value : Array.isArray(findKey(value, …`.
      3. Returns result of: Calls `items.map((item) => ({ name: String(findKey(item, "id") ?? "?"), state: String(findKey(…`.
   **Method** `stop(id)`:
      1. Awaits `boat(["stop", id, "--yes"])`.
   **Method** `destroy(id)`:
      1. Awaits `boat(["delete", id, "--yes"])`.
   **Method** `destroyIfStopped(id)`:
      1. **If** `!/^stopped$/i.test(stateOf(await info(id)))`:
         1. Returns `false`.
      2. Awaits `boat(["delete", id, "--yes"])`.
      3. Returns `true`.

<details>
<summary>Details & Provenance (`boat.ts:L188-L425`, status: explained)</summary>

- Raw return type: `Provider`
- Source span: `packages/vibestack/src/remote/boat.ts:188-425` (offsets `10265..25169`, hash `fa0b0e794966`)

</details>
