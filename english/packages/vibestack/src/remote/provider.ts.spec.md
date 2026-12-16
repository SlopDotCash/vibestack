# provider.ts

*Source: [packages/vibestack/src/remote/provider.ts](../../../../../packages/vibestack/src/remote/provider.ts) · TypeScript · rev `c80f8ea79eaf`*

## Types & Contracts

- **`Assignment`** *(interface)* — `box: string` · [provider.ts:8](../../../../../packages/vibestack/src/remote/provider.ts#L8)

## Behavior

### `poolProvider(name, config)`

*Takes `name` (`string`) and `config` (`Extract<ProviderConfig, { kind: "ssh" }>`); returns `Provider`.*

- Sets `targetOf` to `(box: PoolBox): Box => ({ name: box.name, ssh: { host: box.host, port: box.port ?? …`.
- Sets `byName` to `(boxName: string) => { const box = config.boxes.find((candidate) => candidate.name …`.
- Sets `freeMemory` to `async (box: Box) => { const { code, stdout } = await sshRun(box.ssh, "awk '/MemAvai…`.
- **`acquire(want)`:**
  - Throws `Error` if `config.boxes` is empty.
  - If `want.pinned`, returns the result of `byName(want.pinned)`.
  - Calls `readState<Assignment>("assign", want.worktree.key)` (as `assigned`).
  - If `assigned` and `config.boxes.some((box) => box.name === assigned.box)`, returns the result of `byName(assigned.box)`.
  - Calls `config.boxes.map(targetOf)` (as `boxes`).
  - Sets `free` to `[0]` when `boxes.length` is `1`, otherwise `await Promise.all(boxes.map(freeMemory))`.
  - Sets `best` to `boxes[free.indexOf(Math.max(...free))] ?? boxes[0]!`.
  - Calls `writeState("assign", want.worktree.key, { box: best.name } satisfies Assignment)`.
  - Returns `best`.
- **`existing(want)`** — Returns `{ kind: "box", box: await this.acquire(want) }`.
- **`recover(_want, failed)`** — Awaits `sshControl(failed.ssh, "exit")`, then returns `failed`.
- **`keepAlive()`** — 
- **`stayOn()`** — Returns `null`.
- **`list()`** — Runs `config.boxes.map(async (box) => { const target = targetOf(b…` concurrently.
- **`stop()`** — Returns the result of `Promise.reject(new Error("ssh boxes are always on; stop them with your hosting provider…`.
- **`destroy()`** — Returns the result of `Promise.reject(new Error("ssh boxes are not created by vibestack; remove them from ~/.c…`.

*Source: [provider.ts:10–56](../../../../../packages/vibestack/src/remote/provider.ts#L10-L56)*

### `providerFor(machine, marker)`

*Takes `machine` (`MachineConfig`) and `marker` (`RepoMarker | null`); returns `Provider`.*

Sets `name` to `marker?.provider || machine.defaultProvider || Object.keys(machine.providers)[0]`, sets `config` to `machine.providers[name]` when `name`, otherwise `undefined`, throws `Error` if `name` is missing or false or `config` is missing or false, and returns `config.kind === "boat" ? boatProvider(name, config) : poolProvider(name, config)`.

*Source: [provider.ts:58–63](../../../../../packages/vibestack/src/remote/provider.ts#L58-L63)*
