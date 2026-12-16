# provider.ts

*Source: [packages/vibestack/src/remote/provider.ts](../../../../../packages/vibestack/src/remote/provider.ts) · TypeScript · rev `c80f8ea79eaf`*

## Types & Contracts

- **`Assignment`** *(interface)* — `box: string` · [provider.ts:8](../../../../../packages/vibestack/src/remote/provider.ts#L8)

## Behavior

### `poolProvider(name, config)`

*Takes `name` (`string`) and `config` (`Extract<ProviderConfig, { kind: "ssh" }>`); returns `Provider`.*

- Sets the target of to `(box: PoolBox): Box => ({ name: box.name, ssh: { host: box.host, port: box.port ?? …`.
- Sets the by name to `(boxName: string) => { const box = config.boxes.find((candidate) => candidate.name …`.
- Sets the free memory to `async (box: Box) => { const { code, stdout } = await sshRun(box.ssh, "awk '/MemAvai…`.
- **`acquire(want)`:**
  - Throws an error if the config's boxes is empty.
  - If `want.pinned`, delegates to `byName(want.pinned)`.
  - Calls `readState<Assignment>("assign", want.worktree.key)`.
  - If the assigned exists and `config.boxes.some((box) => box.name === assigned.box)`, delegates to `byName(assigned.box)`.
  - Calls `config.boxes.map(targetOf)`.
  - Sets the free to `[0]` when the boxes' length is 1, otherwise `await Promise.all(boxes.map(freeMemory))`.
  - Sets the best to `boxes[free.indexOf(Math.max(...free))] ?? boxes[0]!`.
  - Calls `writeState("assign", want.worktree.key, { box: best.name } satisfies Assignment)`.
  - Returns the best.
- **`existing(want)`** — Returns `{ kind: "box", box: await this.acquire(want) }`.
- **`recover(_want, failed)`** — Awaits `sshControl(failed.ssh, "exit")`, then returns the failed.
- **`keepAlive()`** — 
- **`stayOn()`** — Returns nothing (`null`).
- **`list()`** — Runs `config.boxes.map(async (box) => { const target = targetOf(b…` concurrently.
- **`stop()`** — Delegates to `Promise.reject(new Error("ssh boxes are always on; stop them with your hosting provider…`.
- **`destroy()`** — Delegates to `Promise.reject(new Error("ssh boxes are not created by vibestack; remove them from ~/.c…`.

*Source: [provider.ts:10–56](../../../../../packages/vibestack/src/remote/provider.ts#L10-L56)*

### `providerFor(machine, marker)`

*Takes `machine` (`MachineConfig`) and `marker` (`RepoMarker | null`); returns `Provider`.*

Sets the name to whether `marker?.provider` or `machine.defaultProvider` or `Object.keys(machine.providers)[0]`, sets the config to `machine.providers[name]` when the name exists, otherwise nothing (`undefined`), throws an error if the name is missing or the config is missing, and returns whether the config's kind is `"boat" ? boatProvider(name, config) : poolProvider(name, config)`.

*Source: [provider.ts:58–63](../../../../../packages/vibestack/src/remote/provider.ts#L58-L63)*
