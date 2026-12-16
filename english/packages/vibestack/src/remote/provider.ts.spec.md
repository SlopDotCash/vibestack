# provider.ts

*Source: [packages/vibestack/src/remote/provider.ts](../../../../../packages/vibestack/src/remote/provider.ts) · TypeScript · rev `c80f8ea79eaf`*

## Data Shapes & Contracts

### `Assignment` *(Data Shape)* · [provider.ts:8](../../../../../packages/vibestack/src/remote/provider.ts#L8)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **box** | text | required |

## Behavior

### `poolProvider(name, config)`

*Takes `name` (text) and `config` (`Extract<ProviderConfig, { kind: "ssh" }>`); returns `Provider`.*

- Helper **`targetOf(box)`** — Returns an object containing `name`, `ssh`, `host`, `port`, and `user`.
- Helper **`byName(boxName)`:**
  - Finds the entry in the config's boxes whose name matches the box name.
  - Throws an error (`provider ${name} has no box named ${boxName}`) if the box is missing.
  - Delegates to `targetOf(box)`.
- Helper **`freeMemory(box)`** — Awaits `sshRun(box.ssh, "awk '/MemAvailable/ {print $2}' /proc/meminfo", { timeoutMs: 15_000 })`, then returns whether the code is `0 ? Number(stdout.toString().trim()) * 1024 : -1`.
- **`acquire(want)`:**
  - Throws an error if the config's boxes is empty.
  - If `want.pinned`, delegates to `byName(want.pinned)`.
  - Calls `readState<Assignment>("assign", want.worktree.key)`.
  - If the assigned exists and `config.boxes.some((box) => box.name === assigned.box)`, delegates to `byName(assigned.box)`.
  - Transforms each item of the config's boxes.
  - Sets the free to `[0]` when the boxes' length is 1, otherwise `await Promise.all(boxes.map(freeMemory))`.
  - Sets the best to `boxes[free.indexOf(Math.max(...free))]` (falling back to `boxes[0]!`).
  - Calls `writeState("assign", want.worktree.key, { box: best.name } satisfies Assignment)`.
  - Returns the best.
- **`existing(want)`** — Returns a `"box"` record with `box`.
- **`recover(_want, failed)`** — Awaits `sshControl(failed.ssh, "exit")`, then returns the failed.
- **`keepAlive()`** — 
- **`stayOn()`** — Returns nothing (`null`).
- **`list()`** — Runs `config.boxes.map(async (box) => { const target = targetOf(b…` concurrently.
- **`stop()`** — Delegates to `Promise.reject(new Error("ssh boxes are always on; stop them with your hosting provider…`.
- **`destroy()`** — Delegates to `Promise.reject(new Error("ssh boxes are not created by vibestack; remove them from ~/.c…`.

*Source: [provider.ts:10–56](../../../../../packages/vibestack/src/remote/provider.ts#L10-L56)*

### `providerFor(machine, marker)`

*Takes `machine` (`MachineConfig`) and `marker` (`RepoMarker` or none); returns `Provider`.*

Sets the name to whether `marker?.provider` or `machine.defaultProvider` or `Object.keys(machine.providers)[0]`, sets the config to `machine.providers[name]` when the name exists, otherwise nothing (`undefined`), throws an error if the name is missing or the config is missing, and returns whether the config's kind is `"boat" ? boatProvider(name, config) : poolProvider(name, config)`.

*Source: [provider.ts:58–63](../../../../../packages/vibestack/src/remote/provider.ts#L58-L63)*
