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

Returns whether the value is an object and the value is set and `!Array.isArray(value)`.

*Source: [image.ts:58](../../../../../packages/vibestack/src/remote/image.ts#L58)*

### `stateKey(provider, repoKey)`

*Takes `provider` (`string`) and `repoKey` (`string`); returns `string`.*

Returns ``${provider}.${repoKey}``.

*Source: [image.ts:59](../../../../../packages/vibestack/src/remote/image.ts#L59)*

### `readSave(key)`

*Takes `key` (`string`); returns `SaveState`.*

Returns whether `{ ...IDLE, ...readState<Partial<SaveState>>("image", key) }`.

*Source: [image.ts:60](../../../../../packages/vibestack/src/remote/image.ts#L60)*

### `debt(image, box, now)`

Pure. Stale when there is no image, when it was saved before images had facts, when Node, setup or provision differ, when the box holds 500 more spec results than the image or a fifth more, or when the image is older than three days.

*Takes `image` (`ImageFacts | null`), `box` (`BoxFacts`), and `now` (`number`); returns `ImageDebt`.*

- Sets the stale to `(why: Stale): ImageDebt => ({ kind: "stale", why })`.
- If the image is missing, delegates to `stale("none")`.
- Calls `Date.parse(image.savedAt)`.
- If `Number.isNaN(savedAt)`, delegates to `stale("unknown")`.
- If the image's node is not the box's node, delegates to `stale("node")`.
- If the image's setup is not the box's setup, delegates to `stale("setup")`.
- If the image's provision is not the box's provision, delegates to `stale("provision")`.
- If the box's spec results minus the image's spec results is at least the spec behind (`SPEC_BEHIND`) or the box's spec results exceeds `image.specResults * (1 + SPEC_BEHIND_SHARE)`, delegates to `stale("spec")`.
- Returns whether the now minus the saved at exceeds `MAX_AGE_MS ? stale("age") : { kind: "fresh" }`.

*Source: [image.ts:68–78](../../../../../packages/vibestack/src/remote/image.ts#L68-L78)*

### `saveDue(image, box, now, home)`

Pure. Why a save of `box` should start now, or null: the image is stale, none was saved in the last six hours, and the box's depot can stand in for the image's. Boxes keep their depot under the laptop's home path when they can mirror it; a box that could not never replaces the image of one that could, which is the one most new boxes can use.

*Takes `image` (`ImageFacts | null`), `box` (`BoxFacts`), `now` (`number`), and `home` (`string`); returns `Stale | null`.*

Calls `debt(image, box, now)` (Pure. Stale when there is no image, when it was saved before images had facts, when Node, setup or provision differ, when the box holds 500 more spec results than the image or a fifth more, or when the image is older than three days.), returns nothing (`null`) if the due is a fresh, sets the shared to `(depot: string) => depot.startsWith(`${home}${path.sep}`)`, and returns nothing (`null`) when the image exists and `now - (Date.parse(image.savedAt) || 0)` is below the save every milliseconds (`SAVE_EVERY_MS`), otherwise returns whether the image exists and `shared(image.depot)` and `!shared(box.depot) ? null : due.why`.

*Source: [image.ts:87–93](../../../../../packages/vibestack/src/remote/image.ts#L87-L93)*

### `imageOf(machine, provider, repoKey)`

The repository's image as remote.json records it; null when it has none.

*Takes `machine` (`MachineConfig`), `provider` (`string`), and `repoKey` (`string`); returns `ImageFacts | null`.*

- Sets the entry to `machine.providers[provider]`.
- Returns nothing (`null`) if the entry's kind is not "boat".
- Sets the template to `entry.templates?.[repoKey]`.
- Sets the facts to `entry.templateFacts?.[repoKey]`.
- Sets the saved to whether the template is a string and `isRecord(facts)` and the facts' name is `template ? facts …`.
- Sets the text to `(value: unknown) => (typeof value === "string" ? value : "")`.
- Returns `{ name: saved, savedAt: "", setup: "", provision: "", node: "", specResults: 0, depot: ""…` if the saved is a string and the saved exists.
- Returns nothing (`null`) when `!isRecord(saved)` or the saved's name is not a string or the saved's name is missing, otherwise returns `{ name: saved.name, savedAt: text(saved.savedAt), setup: text(saved.setup), provision: te…`.

*Source: [image.ts:96–109](../../../../../packages/vibestack/src/remote/image.ts#L96-L109)*

### `recordImage(provider, repoKey, image, only?)`

Records the repository's image in remote.json, or forgets it (null), unless `only` names another image than the one recorded.

*Takes `provider` (`string`), `repoKey` (`string`), `image` (`ImageFacts | null`), and optional `only` (`string`).*

Delegates to `withLocalLock("machine-config", () => { const machine = loadMachine(); const entry = ma…`.

*Source: [image.ts:112–127](../../../../../packages/vibestack/src/remote/image.ts#L112-L127)*

### `imageName(repoKey, now)`

A name no earlier save of the repository has: the repository's key and the time, in what boat accepts (lowercase letters, digits and dashes) and within its length.

*Takes `repoKey` (`string`) and `now` (`number`); returns `string`.*

Calls `Math.floor(now / 1000).toString(36)`, then returns ``vs-${repoKey.toLowerCase().replace(/[^a-z0-9-]+/g, "-").slice(0, NAME_LENGTH - stamp.len…`.

*Source: [image.ts:130–133](../../../../../packages/vibestack/src/remote/image.ts#L130-L133)*

### `ago(ms)`

*Takes `ms` (`number`); returns `string`.*

Calls `Math.max(0, Math.round(ms / 60_000))`, then returns whether `minutes < 120 ? `${minutes}m` : minutes < 48 * 60 ? `${Math.round(minutes / 60)}h` : `${M…`.

*Source: [image.ts:135–138](../../../../../packages/vibestack/src/remote/image.ts#L135-L138)*

### `reason(why, image, box)`

*Takes `why` (`Stale`), `image` (`ImageFacts | null`), and `box` (`BoxFacts`); returns `string`.*

Returns whether the why is "none" or `!image ? "it has none yet" : BEHIND[why](image, box)`.

*Source: [image.ts:149](../../../../../packages/vibestack/src/remote/image.ts#L149)*

### `saveLater(worktree)`

Saves the image in a process of its own: a snapshot takes minutes, and the agent waits on this command's exit.

*Takes `worktree` (`Worktree`).*

Calls `path.join(import.meta.dirname, import.meta.filename.endsWith(".js") ? "cli.js" : "cli.t…`, then calls `spawn(process.execPath, [cli, "template", "--if-stale"], { cwd: worktree.path, detached…`.

*Source: [image.ts:152–155](../../../../../packages/vibestack/src/remote/image.ts#L152-L155)*

### `afterRun(provider, worktree, facts, say, now?, start?)`

After a run that exited 0. Says the last save's failure, once. Starts a detached save when the image is stale, none was saved in the last six hours and none was started, or failed, in the last hour.

*Accepts props `provider`, `worktree`, `facts`, `say`, optional `now`, and optional `start`.*

- Returns if the provider's images is missing.
- Calls `writeState("facts", worktree.key, facts)`.
- Calls `stateKey(provider.name, worktree.repoKey)`.
- Calls `readSave(key)`.
- Calls `imageOf(loadMachine(), provider.name, worktree.repoKey)` (The repository's image as remote.json records it; null when it has none.).
- When `state.failure` and the state's failure told is missing:
  - Calls `say(`the last save of this repository's image failed ${ago(now - state.failure.at)} ago…`.
  - Updates the state to `{ ...state, failure: { ...state.failure, told: true } }`.
  - Calls `writeState("image", key, state)`.
- Sets the why to nothing (`null`) when the now minus the state's attempt at is below the retry milliseconds (`RETRY_MS`), otherwise `saveDue(image, facts, now, os.homedir())`.
- Returns if the why is missing.
- Calls `writeState("image", key, { ...state, attemptAt: now })`.
- Calls `start(worktree)`.
- Calls `say(`saving this box as the repository's image in the background (${reason(why, image, …`.

*Source: [image.ts:172–189](../../../../../packages/vibestack/src/remote/image.ts#L172-L189)*

### `saveImage(provider, worktree, seal, force, now?)`

Seals the box, saves it under a new name, records the image, keeps the one it replaces and removes the one kept before. One at a time per repository on this machine. A failure anywhere is recorded for the next run to say, and thrown; the image recorded before stays in use. A box with jobs still writing is not saved: a green run ten minutes on tries again.

*Accepts props `provider`, `worktree`, `seal`, `force`, and optional `now`; returns `Promise<Saved>`.*

Sets `{ images }` to the provider, if the images is missing, delegates to `Promise.reject(new Error(`${provider.name} boxes are always on and keep their own state…`, calls `stateKey(provider.name, worktree.repoKey)`, and delegates to `withLocalLock(`image-${worktree.repoKey}`, async () => { const started = now(); const b…`.

*Source: [image.ts:214–251](../../../../../packages/vibestack/src/remote/image.ts#L214-L251)*

### `describeImage(provider, worktree, now?)`

For `status` and `doctor`: the repository's image, its age and whether this worktree's box has moved on from it, and the last save's failure if it failed.

*Takes `provider` (`string`), `worktree` (`Pick<Worktree, "key" | "repoKey">`), and optional `now` (`number`); returns `{ readonly line: string; readonly failure: string | null; }`.*

- Calls `imageOf(loadMachine(), provider, worktree.repoKey)` (The repository's image as remote.json records it; null when it has none.).
- Calls `readSave(stateKey(provider, worktree.repoKey))`.
- Calls `readState("facts", worktree.key)`.
- Sets the box to the held when `isBoxFacts(held)`, otherwise nothing (`null`).
- Sets the due to whether the image exists and `debt(image, box ?? image, now)`.
- Sets the line to "none yet; saved after this repository's next green run" when the image is missing, otherwise ``${image.name}$…`.
- Returns `{ line, failure: failure ? `the last save failed ${ago(now - failure.at)} ago: ${failure.…`.

*Source: [image.ts:254–264](../../../../../packages/vibestack/src/remote/image.ts#L254-L264)*
