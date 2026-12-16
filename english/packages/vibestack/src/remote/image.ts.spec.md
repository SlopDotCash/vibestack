# Module Specification: `image.ts`

- **Source:** `packages/vibestack/src/remote/image.ts` (TypeScript, rev `1a0046d16f43`)
- **Coverage:** 31 explained · 0 partial · 0 opaque (31 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `ImageFacts` | readonly `name: string`, readonly `savedAt: string` — *Intent: What a saved image holds, recorded when it was saved.* | `image.ts:L35-L40` |
| export type | `Stale` | "none" \| "unknown" \| "node" \| "setup" \| "provision" \| "spec" \| "age" | `image.ts:L42` |
| export type | `ImageDebt` | { readonly kind: "fresh" } \| { readonly kind: "stale"; readonly why: Stale } | `image.ts:L43` |
| interface | `SaveState` | readonly `attemptAt: number`, readonly `failure: { readonly at: number; readonly error: string; readonly told: boolean }…`, readonly `retired: readonly string[]`, readonly `kept: string \| null`, readonly `saved: string \| null` | `image.ts:L45-L55` |
| export interface | `AfterRun` | readonly `provider: Pick<Provider, "name" \| "images">`, readonly `worktree: Worktree`, readonly `facts: BoxFacts`, readonly `say: (text: string) => void`, readonly `now?: number`, readonly `start?: (worktree: Worktree) => void` | `image.ts:L157-L165` |
| export interface | `SaveWant` | readonly `provider: Pick<Provider, "name" \| "images">`, readonly `worktree: Worktree`, readonly `seal: () => Promise<{ readonly box: Box; readonly sealed: Sealed }>`, readonly `force: boolean`, readonly `now?: () => number` | `image.ts:L191-L199` |
| export type | `Saved` | \| { readonly kind: "saved"; readonly image: ImageFacts; readonly replaced: string \| null; readonly snapshotMs: number }… | `image.ts:L201-L204` |

## Behaviors

### `isRecord` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

<details>
<summary>Details & Provenance (`image.ts:L58`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/image.ts:58-58` (offsets `3149..3289`, hash `dab8b865f3b9`)

</details>

### `stateKey` (function)

- **Inputs:** `provider: string`, `repoKey: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${provider}.${repoKey}``.

<details>
<summary>Details & Provenance (`image.ts:L59`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/image.ts:59-59` (offsets `3290..3371`, hash `6139ece16a9b`)

</details>

### `readSave` (function)

- **Inputs:** `key: string`
- **Contract (declared/inferred):** Returns `SaveState`

**Execution sequence:**
1. Returns `{ ...IDLE, ...readState<Partial<SaveState>>("image", key) }`.

<details>
<summary>Details & Provenance (`image.ts:L60`, status: explained)</summary>

- Raw return type: `SaveState`
- Source span: `packages/vibestack/src/remote/image.ts:60-60` (offsets `3372..3479`, hash `eed401c614e5`)

</details>

### `debt` (exported function)

- **Author intent (jsdoc):** Pure. Stale when there is no image, when it was saved before images had facts, when Node, setup or provision differ, when the box holds 500 more spec results than the image or a fifth more, or when the image is older than three days.
- **Inputs:** `image: ImageFacts | null`, `box: BoxFacts`, `now: number`
- **Contract (declared/inferred):** Returns `ImageDebt`

**Execution sequence:**
1. Sets `stale` to `(why: Stale): ImageDebt => ({ kind: "stale", why })`.
2. **If** `!image`:
   1. Returns result of: Calls `stale("none")`.
3. Stores as `savedAt`: Calls `Date.parse(image.savedAt)`.
4. **If** `Number.isNaN(savedAt)`:
   1. Returns result of: Calls `stale("unknown")`.
5. **If** `image.node !== box.node`:
   1. Returns result of: Calls `stale("node")`.
6. **If** `image.setup !== box.setup`:
   1. Returns result of: Calls `stale("setup")`.
7. **If** `image.provision !== box.provision`:
   1. Returns result of: Calls `stale("provision")`.
8. **If** `box.specResults - image.specResults >= SPEC_BEHIND || box.specResults > image.s…`:
   1. Returns result of: Calls `stale("spec")`.
9. Returns `now - savedAt > MAX_AGE_MS ? stale("age") : { kind: "fresh" }`.

<details>
<summary>Details & Provenance (`image.ts:L68-L78`, status: explained)</summary>

- Raw return type: `ImageDebt`
- Source span: `packages/vibestack/src/remote/image.ts:68-78` (offsets `3735..4422`, hash `00b26caedf62`)

</details>

### `saveDue` (exported function)

- **Author intent (jsdoc):** Pure. Why a save of `box` should start now, or null: the image is stale, none was saved in the last six hours, and the box's depot can stand in for the image's. Boxes keep their depot under the laptop's home path when they can mirror it; a box that could not never replaces the image of one that could, which is the one most new boxes can use.
- **Inputs:** `image: ImageFacts | null`, `box: BoxFacts`, `now: number`, `home: string`
- **Contract (declared/inferred):** Returns `Stale | null`

**Execution sequence:**
1. Stores as `due`: Calls `debt(image, box, now)`. *(callee intent: Pure. Stale when there is no image, when it was saved before images had facts, when Node, setup or provision differ, when the box holds 500 more spec results than the image or a fifth more, or when the image is older than three days.)*
2. **If** `due.kind === "fresh"`:
   1. Returns `null`.
3. Sets `shared` to `(depot: string) => depot.startsWith(`${home}${path.sep}`)`.
4. **If** `image && now - (Date.parse(image.savedAt) || 0) < SAVE_EVERY_MS`:
   1. Returns `null`.
5. Returns `image && shared(image.depot) && !shared(box.depot) ? null : due.why`.

<details>
<summary>Details & Provenance (`image.ts:L87-L93`, status: explained)</summary>

- Raw return type: `Stale | null`
- Source span: `packages/vibestack/src/remote/image.ts:87-93` (offsets `4791..5216`, hash `1854acb28c72`)

</details>

### `imageOf` (exported function)

- **Author intent (jsdoc):** The repository's image as remote.json records it; null when it has none.
- **Inputs:** `machine: MachineConfig`, `provider: string`, `repoKey: string`
- **Contract (declared/inferred):** Returns `ImageFacts | null`

**Execution sequence:**
1. Sets `entry` to `machine.providers[provider]`.
2. **If** `entry?.kind !== "boat"`:
   1. Returns `null`.
3. Sets `template` to `entry.templates?.[repoKey]`.
4. Sets `facts` to `entry.templateFacts?.[repoKey]`.
5. Sets `saved` to `typeof template === "string" && isRecord(facts) && facts.name === template ? facts …`.
6. Sets `text` to `(value: unknown) => (typeof value === "string" ? value : "")`.
7. **If** `typeof saved === "string" && saved`:
   1. Returns `{ name: saved, savedAt: "", setup: "", provision: "", node: "", specResults: 0, depot: ""…`.
8. **If** `!isRecord(saved) || typeof saved.name !== "string" || !saved.name`:
   1. Returns `null`.
9. Returns `{ name: saved.name, savedAt: text(saved.savedAt), setup: text(saved.setup), provision: te…`.

<details>
<summary>Details & Provenance (`image.ts:L96-L109`, status: explained)</summary>

- Raw return type: `ImageFacts | null`
- Source span: `packages/vibestack/src/remote/image.ts:96-109` (offsets `5298..6278`, hash `236ecd62ecd9`)

</details>

### `recordImage` (exported function)

- **Author intent (jsdoc):** Records the repository's image in remote.json, or forgets it (null), unless `only` names another image than the one recorded.
- **Inputs:** `provider: string`, `repoKey: string`, `image: ImageFacts | null`, `only?: string`
- **Contract (declared/inferred):** Returns `Promise<void>`

**Execution sequence:**
1. Returns result of: Calls `withLocalLock("machine-config", () => { const machine = loadMachine(); const entry = ma…`.

<details>
<summary>Details & Provenance (`image.ts:L112-L127`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/image.ts:112-127` (offsets `6413..7329`, hash `43f0f4de14d5`)

</details>

### `imageName` (exported function)

- **Author intent (jsdoc):** A name no earlier save of the repository has: the repository's key and the time, in what boat accepts (lowercase letters, digits and dashes) and within its length.
- **Inputs:** `repoKey: string`, `now: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `stamp`: Calls `Math.floor(now / 1000).toString(36)`.
2. Returns ``vs-${repoKey.toLowerCase().replace(/[^a-z0-9-]+/g, "-").slice(0, NAME_LENGTH - stamp.len…`.

<details>
<summary>Details & Provenance (`image.ts:L130-L133`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/image.ts:130-133` (offsets `7502..7741`, hash `41ce2c3d2295`)

</details>

### `ago` (function)

- **Inputs:** `ms: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `minutes`: Calls `Math.max(0, Math.round(ms / 60_000))`.
2. Returns `minutes < 120 ? `${minutes}m` : minutes < 48 * 60 ? `${Math.round(minutes / 60)}h` : `${M…`.

<details>
<summary>Details & Provenance (`image.ts:L135-L138`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/image.ts:135-138` (offsets `7743..7959`, hash `d89d1ed6fc27`)

</details>

### `reason` (function)

- **Inputs:** `why: Stale`, `image: ImageFacts | null`, `box: BoxFacts`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `why === "none" || !image ? "it has none yet" : BEHIND[why](image, box)`.

<details>
<summary>Details & Provenance (`image.ts:L149`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/image.ts:149-149` (offsets `8444..8589`, hash `52323834009d`)

</details>

### `saveLater` (function)

- **Author intent (jsdoc):** Saves the image in a process of its own: a snapshot takes minutes, and the agent waits on this command's exit.
- **Inputs:** `worktree: Worktree`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `cli`: Calls `path.join(import.meta.dirname, import.meta.filename.endsWith(".js") ? "cli.js" : "cli.t…`.
2. Calls `spawn(process.execPath, [cli, "template", "--if-stale"], { cwd: worktree.path, detached…`.

<details>
<summary>Details & Provenance (`image.ts:L152-L155`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/image.ts:152-155` (offsets `8709..8982`, hash `bb1fc14cef1f`)

</details>

### `afterRun` (exported function)

- **Author intent (jsdoc):** After a run that exited 0. Says the last save's failure, once. Starts a detached save when the image is stale, none was saved in the last six hours and none was started, or failed, in the last hour.
- **Inputs:** `{ provider, worktree, facts, sa…: AfterRun`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!provider.images`:
   1. Returns `void`.
2. Calls `writeState("facts", worktree.key, facts)`.
3. Stores as `key`: Calls `stateKey(provider.name, worktree.repoKey)`.
4. Stores as `state`: Calls `readSave(key)`.
5. Stores as `image`: Calls `imageOf(loadMachine(), provider.name, worktree.repoKey)`. *(callee intent: The repository's image as remote.json records it; null when it has none.)*
6. **If** `state.failure && !state.failure.told`:
   1. Calls `say(`the last save of this repository's image failed ${ago(now - state.failure.at)} ago…`.
   2. Mutates state: state = { ...state, failure: { ...state.failure, told: true } }.
   3. Calls `writeState("image", key, state)`.
7. Sets `why` to `now - state.attemptAt < RETRY_MS ? null : saveDue(image, facts, now, os.homedir())`.
8. **If** `!why`:
   1. Returns `void`.
9. Calls `writeState("image", key, { ...state, attemptAt: now })`.
10. Calls `start(worktree)`.
11. Calls `say(`saving this box as the repository's image in the background (${reason(why, image, …`.

<details>
<summary>Details & Provenance (`image.ts:L172-L189`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/image.ts:172-189` (offsets `9507..10641`, hash `e8d8b4781329`)

</details>

### `saveImage` (exported function)

- **Author intent (jsdoc):** Seals the box, saves it under a new name, records the image, keeps the one it replaces and removes the one kept before. One at a time per repository on this machine. A failure anywhere is recorded for the next run to say, and thrown; the image recorded before stays in use. A box with jobs still writing is not saved: a green run ten minutes on tries again.
- **Inputs:** `{ provider, worktree, seal, for…: SaveWant`
- **Contract (declared/inferred):** Returns `Promise<Saved>`

**Execution sequence:**
1. Sets `{ images }` to `provider`.
2. **If** `!images`:
   1. Returns result of: Calls `Promise.reject(new Error(`${provider.name} boxes are always on and keep their own state…`.
3. Stores as `key`: Calls `stateKey(provider.name, worktree.repoKey)`.
4. Returns result of: Calls `withLocalLock(`image-${worktree.repoKey}`, async () => { const started = now(); const b…`.

<details>
<summary>Details & Provenance (`image.ts:L214-L251`, status: explained)</summary>

- Raw return type: `Promise<Saved>`
- Source span: `packages/vibestack/src/remote/image.ts:214-251` (offsets `11709..14197`, hash `9c9e2f45d187`)

</details>

### `describeImage` (exported function)

- **Author intent (jsdoc):** For `status` and `doctor`: the repository's image, its age and whether this worktree's box has moved on from it, and the last save's failure if it failed.
- **Inputs:** `provider: string`, `worktree: Pick<Worktree, "key" | "repoKey">`, `now: number`
- **Contract (declared/inferred):** Returns `{ readonly line: string; readonly failure: string | null; }`

**Execution sequence:**
1. Stores as `image`: Calls `imageOf(loadMachine(), provider, worktree.repoKey)`. *(callee intent: The repository's image as remote.json records it; null when it has none.)*
2. Stores as `{ failure }`: Calls `readSave(stateKey(provider, worktree.repoKey))`.
3. Stores as `held`: Calls `readState("facts", worktree.key)`.
4. Sets `box` to `isBoxFacts(held) ? held : null`.
5. Sets `due` to `image && debt(image, box ?? image, now)`.
6. Sets `line` to `!image ? "none yet; saved after this repository's next green run" : `${image.name}$…`.
7. Returns `{ line, failure: failure ? `the last save failed ${ago(now - failure.at)} ago: ${failure.…`.

<details>
<summary>Details & Provenance (`image.ts:L254-L264`, status: explained)</summary>

- Raw return type: `{ readonly line: string; readonly failure: string | null; }`
- Source span: `packages/vibestack/src/remote/image.ts:254-264` (offsets `14361..15337`, hash `11570333f189`)

</details>
