# Module Specification: `provider.ts`

- **Source:** `packages/vibestack/src/remote/provider.ts` (TypeScript, rev `c80f8ea79eaf`)
- **Coverage:** 3 explained · 0 partial · 0 opaque (3 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `Assignment` | `box: string` | `provider.ts:L8` |

## Behaviors

### `poolProvider` (function)

- **Inputs:** `name: string`, `config: Extract<ProviderConfig, { kind: "ssh" }>`
- **Contract (declared/inferred):** Returns `Provider`

**Execution sequence:**
1. Sets `targetOf` to `(box: PoolBox): Box => ({ name: box.name, ssh: { host: box.host, port: box.port ?? …`.
2. Sets `byName` to `(boxName: string) => { const box = config.boxes.find((candidate) => candidate.name …`.
3. Sets `freeMemory` to `async (box: Box) => { const { code, stdout } = await sshRun(box.ssh, "awk '/MemAvai…`.
4. **Implements service methods:**
   **Method** `acquire(want)`:
      1. **If** `config.boxes.length === 0`:
         1. **Throws** `new Error(`provider ${name} lists no boxes; add one with \`vibestack-remote add…`.
      2. **If** `want.pinned`:
         1. Returns result of: Calls `byName(want.pinned)`.
      3. Stores as `assigned`: Calls `readState<Assignment>("assign", want.worktree.key)`.
      4. **If** `assigned && config.boxes.some((box) => box.name === assigned.box)`:
         1. Returns result of: Calls `byName(assigned.box)`.
      5. Stores as `boxes`: Calls `config.boxes.map(targetOf)`.
      6. Sets `free` to `boxes.length === 1 ? [0] : await Promise.all(boxes.map(freeMemory))`.
      7. Sets `best` to `boxes[free.indexOf(Math.max(...free))] ?? boxes[0]!`.
      8. Calls `writeState("assign", want.worktree.key, { box: best.name } satisfies Assignment)`.
      9. Returns `best`.
   **Method** `existing(want)`:
      1. Returns `{ kind: "box", box: await this.acquire(want) }`.
   **Method** `recover(_want, failed)`:
      1. Awaits `sshControl(failed.ssh, "exit")`.
      2. Returns `failed`.
   **Method** `keepAlive()`:
   **Method** `stayOn()`:
      1. Returns `null`.
   **Method** `list()`:
      1. Returns result of: **Runs concurrently**: `config.boxes.map(async (box) => { const target = targetOf(b…`
   **Method** `stop()`:
      1. Returns result of: Calls `Promise.reject(new Error("ssh boxes are always on; stop them with your hosting provider…`.
   **Method** `destroy()`:
      1. Returns result of: Calls `Promise.reject(new Error("ssh boxes are not created by vibestack; remove them from ~/.c…`.

<details>
<summary>Details & Provenance (`provider.ts:L10-L56`, status: explained)</summary>

- Raw return type: `Provider`
- Source span: `packages/vibestack/src/remote/provider.ts:10-56` (offsets `517..2970`, hash `3fe1af6291db`)

</details>

### `providerFor` (exported function)

- **Inputs:** `machine: MachineConfig`, `marker: RepoMarker | null`
- **Contract (declared/inferred):** Returns `Provider`

**Execution sequence:**
1. Sets `name` to `marker?.provider || machine.defaultProvider || Object.keys(machine.providers)[0]`.
2. Sets `config` to `name ? machine.providers[name] : undefined`.
3. **If** `!name || !config`:
   1. **Throws** `new Error("no remote provider is configured; run `vibestack-remote add boat` or…`.
4. Returns `config.kind === "boat" ? boatProvider(name, config) : poolProvider(name, config)`.

<details>
<summary>Details & Provenance (`provider.ts:L58-L63`, status: explained)</summary>

- Raw return type: `Provider`
- Source span: `packages/vibestack/src/remote/provider.ts:58-63` (offsets `2972..3460`, hash `9f18d2d82ee8`)

</details>
