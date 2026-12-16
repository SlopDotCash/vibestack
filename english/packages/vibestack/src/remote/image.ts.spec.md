# image.ts

*Source: [packages/vibestack/src/remote/image.ts](../../../../../packages/vibestack/src/remote/image.ts) · TypeScript · rev `1a0046d16f43`*

## Types & Contracts

- **`ImageFacts`** *(interface)* — What a saved image holds, recorded when it was saved. (readonly `name: string`, readonly `savedAt: string`) · [image.ts:35–40](../../../../../packages/vibestack/src/remote/image.ts#L35-L40)
- **`Stale`** *(type)* — "none" | "unknown" | "node" | "setup" | "provision" | "spec" | "age" · [image.ts:42](../../../../../packages/vibestack/src/remote/image.ts#L42)
- **`ImageDebt`** *(type)* — { readonly kind: "fresh" } | { readonly kind: "stale"; readonly why: Stale } · [image.ts:43](../../../../../packages/vibestack/src/remote/image.ts#L43)
- **`SaveState`** *(interface)* — readonly `attemptAt: number`, readonly `failure: { readonly at: number; readonly error: string; readonly told: boolean }…`, readonly `retired: readonly string[]`, readonly `kept: string | null`, readonly `saved: string | null` · [image.ts:45–55](../../../../../packages/vibestack/src/remote/image.ts#L45-L55)
- **`AfterRun`** *(interface)* — readonly `provider: Pick<Provider, "name" | "images">`, readonly `worktree: Worktree`, readonly `facts: BoxFacts`, readonly `say: (text: string) => void`, readonly `now?: number`, readonly `start?: (worktree: Worktree) => void` · [image.ts:157–165](../../../../../packages/vibestack/src/remote/image.ts#L157-L165)
- **`SaveWant`** *(interface)* — readonly `provider: Pick<Provider, "name" | "images">`, readonly `worktree: Worktree`, readonly `seal: () => Promise<{ readonly box: Box; readonly sealed: Sealed }>`, readonly `force: boolean`, readonly `now?: () => number` · [image.ts:191–199](../../../../../packages/vibestack/src/remote/image.ts#L191-L199)
- **`Saved`** *(type)* — { readonly kind: "saved"; readonly image: ImageFacts; readonly replaced: string | null;… | { readonly kind: "fresh"; readonly image: ImageFacts } | { readonly kind: "busy"; readonly jobs: number } · [image.ts:201–204](../../../../../packages/vibestack/src/remote/image.ts#L201-L204)

## Behavior

### `isRecord(value)`

*Takes `value`; returns `boolean`.*

Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

*Source: [image.ts:58](../../../../../packages/vibestack/src/remote/image.ts#L58)*

### `stateKey(provider, repoKey)`

*Takes `provider` (`string`) and `repoKey` (`string`); returns `string`.*

Returns ``${provider}.${repoKey}``.

*Source: [image.ts:59](../../../../../packages/vibestack/src/remote/image.ts#L59)*

### `readSave(key)`

*Takes `key` (`string`); returns `SaveState`.*

Returns `{ ...IDLE, ...readState<Partial<SaveState>>("image", key) }`.

*Source: [image.ts:60](../../../../../packages/vibestack/src/remote/image.ts#L60)*

### `debt(image, box, now)`

Pure. Stale when there is no image, when it was saved before images had facts, when Node, setup or provision differ, when the box holds 500 more spec results than the image or a fifth more, or when the image is older than three days.

*Takes `image` (`ImageFacts | null`), `box` (`BoxFacts`), and `now` (`number`); returns `ImageDebt`.*

- Sets `stale` to `(why: Stale): ImageDebt => ({ kind: "stale", why })`.
- If `image` is missing or false, returns the result of `stale("none")`.
- Calls `Date.parse(image.savedAt)` (as `savedAt`).
- If `Number.isNaN(savedAt)`, returns the result of `stale("unknown")`.
- If `image.node` is not `box.node`, returns the result of `stale("node")`.
- If `image.setup` is not `box.setup`, returns the result of `stale("setup")`.
- If `image.provision` is not `box.provision`, returns the result of `stale("provision")`.
- If `box.specResults - image.specResults` is at least `SPEC_BEHIND` or `box.specResults` exceeds `image.specResults * (1 + SPEC_BEHIND_SHARE)`, returns the result of `stale("spec")`.
- Returns `now - savedAt > MAX_AGE_MS ? stale("age") : { kind: "fresh" }`.

*Source: [image.ts:68–78](../../../../../packages/vibestack/src/remote/image.ts#L68-L78)*

### `saveDue(image, box, now, home)`

Pure. Why a save of `box` should start now, or null: the image is stale, none was saved in the last six hours, and the box's depot can stand in for the image's. Boxes keep their depot under the laptop's home path when they can mirror it; a box that could not never replaces the image of one that could, which is the one most new boxes can use.

*Takes `image` (`ImageFacts | null`), `box` (`BoxFacts`), `now` (`number`), and `home` (`string`); returns `Stale | null`.*

- Calls `debt(image, box, now)` — Pure. Stale when there is no image, when it was saved before images had facts, when Node, setup or provision differ, when the box holds 500 more spec results than the image or a fifth more, or when the image is older than three days. (as `due`).
- Returns `null` if `due.kind` is "fresh".
- Sets `shared` to `(depot: string) => depot.startsWith(`${home}${path.sep}`)`.
- Returns `null` if `image` and `now - (Date.parse(image.savedAt) || 0)` is below `SAVE_EVERY_MS`.
- Returns `image && shared(image.depot) && !shared(box.depot) ? null : due.why`.

*Source: [image.ts:87–93](../../../../../packages/vibestack/src/remote/image.ts#L87-L93)*

### `imageOf(machine, provider, repoKey)`

The repository's image as remote.json records it; null when it has none.

*Takes `machine` (`MachineConfig`), `provider` (`string`), and `repoKey` (`string`); returns `ImageFacts | null`.*

- Sets `entry` to `machine.providers[provider]`.
- Returns `null` if `entry?.kind` is not "boat".
- Sets `template` to `entry.templates?.[repoKey]`.
- Sets `facts` to `entry.templateFacts?.[repoKey]`.
- Sets `saved` to `typeof template === "string" && isRecord(facts) && facts.name === template ? facts …`.
- Sets `text` to `(value: unknown) => (typeof value === "string" ? value : "")`.
- Returns `{ name: saved, savedAt: "", setup: "", provision: "", node: "", specResults: 0, depot: ""…` if `saved` is a string and `saved`.
- Returns `null` if `!isRecord(saved)` or `saved.name` is not a string or `saved.name` is missing or false.
- Returns `{ name: saved.name, savedAt: text(saved.savedAt), setup: text(saved.setup), provision: te…`.

*Source: [image.ts:96–109](../../../../../packages/vibestack/src/remote/image.ts#L96-L109)*

### `recordImage(provider, repoKey, image, only?)`

Records the repository's image in remote.json, or forgets it (null), unless `only` names another image than the one recorded.

*Takes `provider` (`string`), `repoKey` (`string`), `image` (`ImageFacts | null`), and optional `only` (`string`).*

Returns the result of `withLocalLock("machine-config", () => { const machine = loadMachine(); const entry = ma…`.

*Source: [image.ts:112–127](../../../../../packages/vibestack/src/remote/image.ts#L112-L127)*

### `imageName(repoKey, now)`

A name no earlier save of the repository has: the repository's key and the time, in what boat accepts (lowercase letters, digits and dashes) and within its length.

*Takes `repoKey` (`string`) and `now` (`number`); returns `string`.*

Calls `Math.floor(now / 1000).toString(36)` (as `stamp`), then returns ``vs-${repoKey.toLowerCase().replace(/[^a-z0-9-]+/g, "-").slice(0, NAME_LENGTH - stamp.len…`.

*Source: [image.ts:130–133](../../../../../packages/vibestack/src/remote/image.ts#L130-L133)*

### `ago(ms)`

*Takes `ms` (`number`); returns `string`.*

Calls `Math.max(0, Math.round(ms / 60_000))` (as `minutes`), then returns `minutes < 120 ? `${minutes}m` : minutes < 48 * 60 ? `${Math.round(minutes / 60)}h` : `${M…`.

*Source: [image.ts:135–138](../../../../../packages/vibestack/src/remote/image.ts#L135-L138)*

### `reason(why, image, box)`

*Takes `why` (`Stale`), `image` (`ImageFacts | null`), and `box` (`BoxFacts`); returns `string`.*

Returns `why === "none" || !image ? "it has none yet" : BEHIND[why](image, box)`.

*Source: [image.ts:149](../../../../../packages/vibestack/src/remote/image.ts#L149)*

### `saveLater(worktree)`

Saves the image in a process of its own: a snapshot takes minutes, and the agent waits on this command's exit.

*Takes `worktree` (`Worktree`).*

Calls `path.join(import.meta.dirname, import.meta.filename.endsWith(".js") ? "cli.js" : "cli.t…` (as `cli`), then calls `spawn(process.execPath, [cli, "template", "--if-stale"], { cwd: worktree.path, detached…`.

*Source: [image.ts:152–155](../../../../../packages/vibestack/src/remote/image.ts#L152-L155)*

### `afterRun(provider, worktree, facts, say, now?, start?)`

After a run that exited 0. Says the last save's failure, once. Starts a detached save when the image is stale, none was saved in the last six hours and none was started, or failed, in the last hour.

*Accepts props `provider`, `worktree`, `facts`, `say`, optional `now`, and optional `start`.*

- Returns if `provider.images` is missing or false.
- Calls `writeState("facts", worktree.key, facts)`.
- Calls `stateKey(provider.name, worktree.repoKey)` (as `key`).
- Calls `readSave(key)` (as `state`).
- Calls `imageOf(loadMachine(), provider.name, worktree.repoKey)` — The repository's image as remote.json records it; null when it has none. (as `image`).
- **If** `state.failure` and `state.failure.told` is missing or false:
  - Calls `say(`the last save of this repository's image failed ${ago(now - state.failure.at)} ago…`.
  - Updates `state = { ...state, failure: { ...state.failure, told: true } }`.
  - Calls `writeState("image", key, state)`.
- Sets `why` to `null` when `now - state.attemptAt` is below `RETRY_MS`, otherwise `saveDue(image, facts, now, os.homedir())`.
- Returns if `why` is missing or false.
- Calls `writeState("image", key, { ...state, attemptAt: now })`.
- Calls `start(worktree)`.
- Calls `say(`saving this box as the repository's image in the background (${reason(why, image, …`.

*Source: [image.ts:172–189](../../../../../packages/vibestack/src/remote/image.ts#L172-L189)*

### `saveImage(provider, worktree, seal, force, now?)`

Seals the box, saves it under a new name, records the image, keeps the one it replaces and removes the one kept before. One at a time per repository on this machine. A failure anywhere is recorded for the next run to say, and thrown; the image recorded before stays in use. A box with jobs still writing is not saved: a green run ten minutes on tries again.

*Accepts props `provider`, `worktree`, `seal`, `force`, and optional `now`; returns `Promise<Saved>`.*

Sets `{ images }` to `provider`, if `images` is missing or false, returns the result of `Promise.reject(new Error(`${provider.name} boxes are always on and keep their own state…`, calls `stateKey(provider.name, worktree.repoKey)` (as `key`), and returns the result of `withLocalLock(`image-${worktree.repoKey}`, async () => { const started = now(); const b…`.

*Source: [image.ts:214–251](../../../../../packages/vibestack/src/remote/image.ts#L214-L251)*

### `describeImage(provider, worktree, now?)`

For `status` and `doctor`: the repository's image, its age and whether this worktree's box has moved on from it, and the last save's failure if it failed.

*Takes `provider` (`string`), `worktree` (`Pick<Worktree, "key" | "repoKey">`), and optional `now` (`number`); returns `{ readonly line: string; readonly failure: string | null; }`.*

- Calls `imageOf(loadMachine(), provider, worktree.repoKey)` — The repository's image as remote.json records it; null when it has none. (as `image`).
- Calls `readSave(stateKey(provider, worktree.repoKey))` (as `{ failure }`).
- Calls `readState("facts", worktree.key)` (as `held`).
- Sets `box` to `held` when `isBoxFacts(held)`, otherwise `null`.
- Sets `due` to `image && debt(image, box ?? image, now)`.
- Sets `line` to `"none yet; saved after this repository's next green run"` when `image` is missing or false, otherwise ``${image.name}$…`.
- Returns `{ line, failure: failure ? `the last save failed ${ago(now - failure.at)} ago: ${failure.…`.

*Source: [image.ts:254–264](../../../../../packages/vibestack/src/remote/image.ts#L254-L264)*
