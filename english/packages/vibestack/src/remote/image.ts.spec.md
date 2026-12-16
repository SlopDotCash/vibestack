# image.ts

*Source: [packages/vibestack/src/remote/image.ts](../../../../../packages/vibestack/src/remote/image.ts) · TypeScript · rev `1a0046d16f43`*

## Overview

```mermaid
flowchart LR
    saveDue["saveDue"]
    debt["debt"]
    afterRun["afterRun"]
    stateKey["stateKey"]
    readSave["readSave"]
    imageOf["imageOf"]
    ago["ago"]
    reason["reason"]
    saveImage["saveImage"]
    describeImage["describeImage"]
    saveDue --> debt
    afterRun --> stateKey
    afterRun --> readSave
    afterRun --> imageOf
    afterRun --> ago
    afterRun --> reason
    saveImage --> stateKey
    describeImage --> imageOf
    describeImage --> stateKey
    describeImage --> readSave
```

## Data Shapes & Contracts

### `ImageFacts` *(Data Shape)* · [image.ts:35–40](../../../../../packages/vibestack/src/remote/image.ts#L35-L40)

What a saved image holds, recorded when it was saved.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **savedAt** | text | required, read-only |

### `SaveState` *(Data Shape)* · [image.ts:45–55](../../../../../packages/vibestack/src/remote/image.ts#L45-L55)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **attemptAt** | number | required, read-only |
| **failure** | `{ readonly at: number; readonly error: string; readonly told: boolean }…` | required, read-only |
| **retired** | list of text | required, read-only |
| **kept** | text or none | required, read-only |
| **saved** | text or none | required, read-only |

### `AfterRun` *(Data Shape)* · [image.ts:157–165](../../../../../packages/vibestack/src/remote/image.ts#L157-L165)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **provider** | `Pick<Provider, "name"` or `"images">` | required, read-only |
| **worktree** | `Worktree` | required, read-only |
| **facts** | `BoxFacts` | required, read-only |
| **say** | function returning nothing | required, read-only |
| **now** | number | optional, read-only |
| **start** | function returning nothing | optional, read-only |

### `SaveWant` *(Data Shape)* · [image.ts:191–199](../../../../../packages/vibestack/src/remote/image.ts#L191-L199)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **provider** | `Pick<Provider, "name"` or `"images">` | required, read-only |
| **worktree** | `Worktree` | required, read-only |
| **seal** | function returning async `{ readonly box: Box; readonly sealed: Sealed }` | required, read-only |
| **force** | yes/no flag | required, read-only |
| **now** | function returning number | optional, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Stale`** | type | `"none" \| "unknown" \| "node" \| "setup" \| "provision" \| "spec" \| "age"` | [image.ts:42](../../../../../packages/vibestack/src/remote/image.ts#L42) |
| **`ImageDebt`** | type | `{ readonly kind: "fresh" } \| { readonly kind: "stale"; readonly why: Stale }` | [image.ts:43](../../../../../packages/vibestack/src/remote/image.ts#L43) |
| **`Saved`** | type | `{ readonly kind: "saved"; readonly image: ImageFacts; readonly replaced: string \| null;… \| { readonly kind: "fresh"; readonly image: ImageFacts } \| { readonly kind: "busy"; readonly jobs: number }` | [image.ts:201–204](../../../../../packages/vibestack/src/remote/image.ts#L201-L204) |

## Behavior

### `IDLE`

| Key | Value |
| :--- | :--- |
| `attemptAt` | 0 |
| `failure` | null |
| `retired` | [] |
| `kept` | null |
| `saved` | null |

*Source: [image.ts:57](../../../../../packages/vibestack/src/remote/image.ts#L57)*

### `isRecord(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is an object and the value is set and the value is not an array.

*Source: [image.ts:58](../../../../../packages/vibestack/src/remote/image.ts#L58)*

### `stateKey(provider, repoKey)`

*Takes `provider` (text) and `repoKey` (text); returns text.*

Returns ``${provider}.${repoKey}``.

*Source: [image.ts:59](../../../../../packages/vibestack/src/remote/image.ts#L59)*

### `readSave(key)`

*Takes `key` (text); returns `SaveState`.*

Returns `{ ...IDLE, ...readState<Partial<SaveState>>("image", key) }`.

*Source: [image.ts:60](../../../../../packages/vibestack/src/remote/image.ts#L60)*

### `debt(image, box, now)`

Pure. Stale when there is no image, when it was saved before images had facts, when Node, setup or provision differ, when the box holds 500 more spec results than the image or a fifth more, or when the image is older than three days.

*Takes `image` (`ImageFacts` or none), `box` (`BoxFacts`), and `now` (number); returns `ImageDebt`.*

```mermaid
flowchart TD
    s1(["debt"])
    s2["Set stale(why)"]
    s1 --> s2
    s3{"the image is missing?"}
    s2 --> s3
    s4["stale(none)"]
    s3 -- "Yes" --> s4
    s5["Date.parse(image.savedAt)"]
    s3 --> s5
    s6{"the saved at is a na n?"}
    s5 --> s6
    s7["stale(unknown)"]
    s6 -- "Yes" --> s7
    s8{"the image's node is not the box's node?"}
    s6 --> s8
    s9["stale(node)"]
    s8 -- "Yes" --> s9
    s10{"the image's setup is not the box's setup?"}
    s8 --> s10
    s11["stale(setup)"]
    s10 -- "Yes" --> s11
    s12{"the image's provision is not the box's prov…?"}
    s10 --> s12
    s13["stale(provision)"]
    s12 -- "Yes" --> s13
    s14{"the box's spec results minus the image's sp…?"}
    s12 --> s14
    s15["stale(spec)"]
    s14 -- "Yes" --> s15
    s16(["Return now - savedAt MAX_AGE_MS ? stale(ag…"])
    s14 --> s16
```

- Helper **`stale(why)`** — Returns a `"stale"` record with `why`.
- If the image is missing, delegates to `stale("none")`.
- Calls `Date.parse(image.savedAt)`.
- If the saved at is a na n, delegates to `stale("unknown")`.
- If the image's node is not the box's node, delegates to `stale("node")`.
- If the image's setup is not the box's setup, delegates to `stale("setup")`.
- If the image's provision is not the box's provision, delegates to `stale("provision")`.
- If the box's spec results minus the image's spec results is at least the spec behind (`SPEC_BEHIND`) or the box's spec results exceeds `image.specResults * (1 + SPEC_BEHIND_SHARE)`, delegates to `stale("spec")`.
- Returns whether the now minus the saved at exceeds `MAX_AGE_MS ? stale("age") : { kind: "fresh" }`.

*Source: [image.ts:68–78](../../../../../packages/vibestack/src/remote/image.ts#L68-L78)*

### `saveDue(image, box, now, home)`

Pure. Why a save of `box` should start now, or null: the image is stale, none was saved in the last six hours, and the box's depot can stand in for the image's. Boxes keep their depot under the laptop's home path when they can mirror it; a box that could not never replaces the image of one that could, which is the one most new boxes can use.

*Takes `image` (`ImageFacts` or none), `box` (`BoxFacts`), `now` (number), and `home` (text); returns `Stale` or none.*

- Calls `debt(image, box, now)` (Pure. Stale when there is no image, when it was saved before images had facts, when Node, setup or provision differ, when the box holds 500 more spec results than the image or a fifth more, or when the image is older than three days.).
- Returns nothing (`null`) if the due is a fresh.
- Helper **`shared(depot)`** — Delegates to `depot.startsWith(`${home}${path.sep}`)`.
- Returns nothing (`null`) when the image exists and `now - (Date.parse(image.savedAt) || 0)` is below the save every milliseconds (`SAVE_EVERY_MS`), otherwise returns whether the image exists and `shared(image.depot)` and `!shared(box.depot) ? null : due.why`.

*Source: [image.ts:87–93](../../../../../packages/vibestack/src/remote/image.ts#L87-L93)*

### `imageOf(machine, provider, repoKey)`

The repository's image as remote.json records it; null when it has none.

*Takes `machine` (`MachineConfig`), `provider` (text), and `repoKey` (text); returns `ImageFacts` or none.*

```mermaid
flowchart TD
    s1(["imageOf"])
    s2["Set entry"]
    s1 --> s2
    s3{"the entry's kind is not boat?"}
    s2 --> s3
    s4["Return null"]
    s3 -- "Yes" --> s4
    s5["Set template"]
    s3 --> s5
    s6["Set facts"]
    s5 --> s6
    s7["Set saved"]
    s6 --> s7
    s8["Set text(value)"]
    s7 --> s8
    s9{"the saved is a string and the saved exists?"}
    s8 --> s9
    s10["Return { name: saved, savedAt: , setup: , p…"]
    s9 -- "Yes" --> s10
    s11{"the saved is not a record or the saved's na…?"}
    s9 --> s11
    s12["Return null"]
    s11 -- "Yes" --> s12
    s13(["Return { name: saved.name, savedAt: text(s…"])
    s11 --> s13
```

- Sets the entry to `machine.providers[provider]`.
- Returns nothing (`null`) if the entry's kind is not "boat".
- Sets the template to `entry.templates?.[repoKey]`.
- Sets the facts to `entry.templateFacts?.[repoKey]`.
- Sets the saved to whether the template is a string and the facts is a record and the facts' name is `template ? facts …`.
- Helper **`text(value)`** — Returns typeof value === "string" ? value : ".
- Returns an object containing `name`, `savedAt`, `setup`, `provision`, and `node` if the saved is a string and the saved exists.
- Returns nothing (`null`) when the saved is not a record or the saved's name is not a string or the saved's name is missing, otherwise returns an object containing `name`, `savedAt`, `setup`, and `provision`.

*Source: [image.ts:96–109](../../../../../packages/vibestack/src/remote/image.ts#L96-L109)*

### `recordImage(provider, repoKey, image, only?)`

Records the repository's image in remote.json, or forgets it (null), unless `only` names another image than the one recorded.

*Takes `provider` (text), `repoKey` (text), `image` (`ImageFacts` or none), and optional `only` (text).*

- Helper **`withLocalLock("machine-config")`:**
  - Calls `loadMachine()`.
  - Sets the entry to `machine.providers[provider]`.
  - If the entry's kind is not "boat" or the only is set and `imageOf(machine, provider, repoKey)?.name` is not the only, delegates to `Promise.resolve()`.
  - Calls `Object.keys(entry.templates ?? {}).flatMap((repo) => { const previous = repo === repoKe…`.
  - If the image exists, appends `[repoKey, image]` to the templates.
  - Updates `entry.templates = Object.fromEntries(templates.map(([repo, saved]) => [repo, …`.
  - Updates `entry.templateFacts = Object.fromEntries(templates.filter(([, saved]) => saved.sa…`.
  - Calls `saveMachine(machine)`.
  - Delegates to `Promise.resolve()`.

*Source: [image.ts:112–127](../../../../../packages/vibestack/src/remote/image.ts#L112-L127)*

### `imageName(repoKey, now)`

A name no earlier save of the repository has: the repository's key and the time, in what boat accepts (lowercase letters, digits and dashes) and within its length.

*Takes `repoKey` (text) and `now` (number); returns text.*

Calls `Math.floor(now / 1000).toString(36)`, then returns ``vs-${repoKey.toLowerCase().replace(/[^a-z0-9-]+/g, "-").slice(0, NAME_LENGTH - stamp.len…`.

*Source: [image.ts:130–133](../../../../../packages/vibestack/src/remote/image.ts#L130-L133)*

### `ago(ms)`

*Takes `ms` (number); returns text.*

Takes the larger of `0` and `Math.round(ms / 60_000)`, then returns whether `minutes < 120 ? `${minutes}m` : minutes < 48 * 60 ? `${Math.round(minutes / 60)}h` : `${M…`.

*Source: [image.ts:135–138](../../../../../packages/vibestack/src/remote/image.ts#L135-L138)*

### `BEHIND`

| Key | Value |
| :--- | :--- |
| `unknown` | () => "it was saved by an older vibestack" |
| `node` | (image, box) => `it has Node ${image.node}, this box ${box.node}` |
| `setup` | () => "this box ran setup on other inputs" |
| `provision` | () => "this box was provisioned differently" |
| `spec` | (image, box) => `this box holds ${box.specResults - image.specResul… |
| `age` | () => "it is more than 3 days old" |

*Source: [image.ts:140–147](../../../../../packages/vibestack/src/remote/image.ts#L140-L147)*

### `reason(why, image, box)`

*Takes `why` (`Stale`), `image` (`ImageFacts` or none), and `box` (`BoxFacts`); returns text.*

Returns whether the why is "none" or `!image ? "it has none yet" : BEHIND[why](image, box)`.

*Source: [image.ts:149](../../../../../packages/vibestack/src/remote/image.ts#L149)*

### `saveLater(worktree)`

Saves the image in a process of its own: a snapshot takes minutes, and the agent waits on this command's exit.

*Takes `worktree` (`Worktree`).*

Builds a temporary path alongside the destination, then calls `spawn(process.execPath, [cli, "template", "--if-stale"], { cwd: worktree.path, detached…`.

*Source: [image.ts:152–155](../../../../../packages/vibestack/src/remote/image.ts#L152-L155)*

### `afterRun(provider, worktree, facts, say, now?, start?)`

After a run that exited 0. Says the last save's failure, once. Starts a detached save when the image is stale, none was saved in the last six hours and none was started, or failed, in the last hour.

*Accepts props `provider`, `worktree`, `facts`, `say`, optional `now`, and optional `start`.*

```mermaid
flowchart TD
    s1(["afterRun"])
    s2{"the provider's images is missing?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["writeState(facts, worktree.key, facts)"]
    s2 --> s4
    s5["stateKey(provider.name, worktree.repoKey)"]
    s4 --> s5
    s6["readSave(key)"]
    s5 --> s6
    s7["imageOf(loadMachine(), provider.name, worktre…"]
    s6 --> s7
    s8{"state.failure and the state's failure told …?"}
    s7 --> s8
    s9["say(the last save of this repository's imag…"]
    s8 -- "Yes" --> s9
    s10["Set why"]
    s8 --> s10
    s11{"the why is missing?"}
    s10 --> s11
    s12["Return void"]
    s11 -- "Yes" --> s12
    s13["writeState(image, key, { ...state, attemptAt:…"]
    s11 --> s13
    s14["start(worktree)"]
    s13 --> s14
    s15["say(saving this box as the repository's image…"]
    s14 --> s15
```

- Returns if the provider's images is missing.
- Calls `writeState("facts", worktree.key, facts)`.
- Calls `stateKey(provider.name, worktree.repoKey)`.
- Calls `readSave(key)`.
- Calls `imageOf(loadMachine(), provider.name, worktree.repoKey)` (The repository's image as remote.json records it; null when it has none.).
- When `state.failure` and the state's failure told is missing:
  - Calls `say(`the last save of this repository's image failed ${ago(now - state.failure.at)} ago…`.
  - Updates the state to an object containing `failure` and `told`.
  - Calls `writeState("image", key, state)`.
- Sets the why to nothing (`null`) when the now minus the state's attempt at is below the retry milliseconds (`RETRY_MS`), otherwise `saveDue(image, facts, now, os.homedir())`.
- Returns if the why is missing.
- Calls `writeState("image", key, { ...state, attemptAt: now })`.
- Calls `start(worktree)`.
- Calls `say(`saving this box as the repository's image in the background (${reason(why, image, …`.

*Source: [image.ts:172–189](../../../../../packages/vibestack/src/remote/image.ts#L172-L189)*

### `saveImage(provider, worktree, seal, force, now?)`

Seals the box, saves it under a new name, records the image, keeps the one it replaces and removes the one kept before. One at a time per repository on this machine. A failure anywhere is recorded for the next run to say, and thrown; the image recorded before stays in use. A box with jobs still writing is not saved: a green run ten minutes on tries again.

*Accepts props `provider`, `worktree`, `seal`, `force`, and optional `now`; asynchronously returns `Saved`.*

Sets `{ images }` to the provider, if the images is missing, delegates to `Promise.reject(new Error(`${provider.name} boxes are always on and keep their own state…`, calls `stateKey(provider.name, worktree.repoKey)`, and delegates to `withLocalLock(`image-${worktree.repoKey}`, async () => { const started = now(); const b…`.

*Source: [image.ts:214–251](../../../../../packages/vibestack/src/remote/image.ts#L214-L251)*

### `describeImage(provider, worktree, now?)`

For `status` and `doctor`: the repository's image, its age and whether this worktree's box has moved on from it, and the last save's failure if it failed.

*Takes `provider` (text), `worktree` (`Pick<Worktree, "key"` or `"repoKey">`), and optional `now` (number); returns `{ readonly line: string; readonly failure: string | null; }`.*

- Calls `imageOf(loadMachine(), provider, worktree.repoKey)` (The repository's image as remote.json records it; null when it has none.).
- Calls `readSave(stateKey(provider, worktree.repoKey))`.
- Calls `readState("facts", worktree.key)`.
- Sets the box to the held when the held is a box facts, otherwise nothing (`null`).
- Sets the due to whether the image exists and `debt(image, box ?? image, now)`.
- Sets the line to "none yet; saved after this repository's next green run" when the image is missing, otherwise ``${image.name}$…`.
- Returns `{ line, failure: failure ? `the last save failed ${ago(now - failure.at)} ago: ${failure.…`.

*Source: [image.ts:254–264](../../../../../packages/vibestack/src/remote/image.ts#L254-L264)*
