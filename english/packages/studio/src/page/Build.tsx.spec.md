# Build.tsx

*Source: [packages/studio/src/page/Build.tsx](../../../../../packages/studio/src/page/Build.tsx) · TypeScript · rev `e00c7515c677`*

## Overview

```mermaid
flowchart LR
    Devices["Devices"]
    QrCode["QrCode"]
    PublishDialog["PublishDialog"]
    Ask["Ask"]
    ReviewDialog["ReviewDialog"]
    BuildDrawer["BuildDrawer"]
    Stage["Stage"]
    BuildOverlays["BuildOverlays"]
    CommandPalette["CommandPalette"]
    Devices --> QrCode
    PublishDialog --> Ask
    ReviewDialog --> Ask
    BuildDrawer --> Stage
    BuildOverlays --> Ask
    BuildOverlays --> PublishDialog
    BuildOverlays --> ReviewDialog
    BuildOverlays --> BuildDrawer
    BuildOverlays --> CommandPalette
```

## Data Shapes & Contracts

### `PaletteItem` *(Data Shape)* · [Build.tsx:307](../../../../../packages/studio/src/page/Build.tsx#L307)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | required |
| **kind** | text | required |
| **title** | text | required |
| **detail** | text | required |
| **run** | function returning nothing | required |

## Behavior

### `elapsed(job, now)`

*Takes `job` (`JobView`) and `now` (number); returns text.*

Calls `Math.round(((job.finished ?? now) - job.started) / 1000)`, then returns whether `s` is below `60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s``.

*Source: [Build.tsx:17](../../../../../packages/studio/src/page/Build.tsx#L17)*

### `Elapsed(job)`

A running job's time, ticking.

*Accepts props `job` (`JobView`).*

- Tracks UI state `now` (initially `() => Date.now()`).
- Within a managed resource scope (on mount/change of [job.status]):
  - Returns if the job's status is not "running".
  - Calls `setInterval(() => setNow(Date.now()), 1000)`.
  - Returns `() => clearInterval(t)`.
- Renders a layout.

*Source: [Build.tsx:19–23](../../../../../packages/studio/src/page/Build.tsx#L19-L23)*

### `NODE`

| Key | Value |
| :--- | :--- |
| `idle` | "border-border" |
| `todo` | "border-warn text-warn" |
| `active` | "border-primary bg-primary text-primary-foreground" |
| `ok` | "border-ok bg-ok text-card" |
| `bad` | "border-destructive bg-destructive text-card" |

*Source: [Build.tsx:25–28](../../../../../packages/studio/src/page/Build.tsx#L25-L28)*

### `Stage(name, state, mark, label)`

*Accepts props `name` (text), `state` (`StageState`), `mark` (text or number), and `label` (text).*

Renders a layout, composed of `Spinner`.

*Source: [Build.tsx:30–36](../../../../../packages/studio/src/page/Build.tsx#L30-L36)*

### `MARK`

| Key | Value |
| :--- | :--- |
| `passed` | ["✓", "text-ok"] |
| `failed` | ["✗", "text-destructive"] |
| `skipped` | ["–", "text-muted-foreground"] |
| `` | ["·", "text-muted-foreground"] |

*Source: [Build.tsx:38](../../../../../packages/studio/src/page/Build.tsx#L38)*

### `Stages(running)`

The stages of the last check, or the one running, as one row of marks.

*Accepts props `running` (yes/no flag).*

Renders a "Stages" layout, composed of `Spinner`, iterating over `stagesOf(S.snap?.check?.results ?? [], …`.

*Source: [Build.tsx:40–52](../../../../../packages/studio/src/page/Build.tsx#L40-L52)*

### `QrCode(text, qr)`

`text` drawn as the QR code `qr` the server made of it, its dark modules dark in either theme.

*Accepts props `text` (text) and `qr` (`QrModules`).*

Renders a layout.

*Source: [Build.tsx:55–61](../../../../../packages/studio/src/page/Build.tsx#L55-L61)*

### `DEVICE_NAMES`

| Key | Value |
| :--- | :--- |
| `phone` | "Phone on this Wi-Fi" |
| `ios` | "iOS Simulator" |
| `android` | "Android emulator" |

*Source: [Build.tsx:63](../../../../../packages/studio/src/page/Build.tsx#L63)*

### `Devices(device)`

Where a phone, simulator or emulator opens the app: its address on the network, or the commands that serve it there.

*Accepts props `device` (`DeviceView`).*

- Helper **`copy(command)`** — Calls `navigator.clipboard.writeText(command).then(() => toast("Command copied"), () => toast(…`.
- Returns nothing (`null`) if the device's network is missing and the device's commands is empty.
- Renders a "On a device" layout, composed of `QrCode`, `IconButton`, iterating over `device.network.urls` and `device.commands`.

*Source: [Build.tsx:66–91](../../../../../packages/studio/src/page/Build.tsx#L66-L91)*

### `diff(a, b)`

Line diff (../markdown.ts, `edits`), with three lines of context around each change.

*Takes `a` (text) and `b` (text); returns list of any value.*

Calls `edits(a.split("\n"), b.split("\n"))`, transforms each item of the ops, and delegates to `ops.flatMap(({ op, item, at }, k) => near[k] ? [<div key={at} className={cn("px-2.5 whi…`.

*Source: [Build.tsx:94–99](../../../../../packages/studio/src/page/Build.tsx#L94-L99)*

### `Ask(open, onOpenChange, title, action, disabled?, wide?, onConfirm, children, binding)`

A question before acting: what will happen, a way out, and the one action. `wide` for what needs reading.

*Accepts props `open`, `onOpenChange`, `title`, `action`, optional `disabled`, optional `wide`, `onConfirm`, `children`, and `binding`.*

Renders a `Dialog` component, composed of `DialogContent`, `DialogTitle`, `DialogClose`, `Button`.

*Source: [Build.tsx:102–116](../../../../../packages/studio/src/page/Build.tsx#L102-L116)*

### `PublishDialog(open, onOpenChange)`

What publishing writes: each changed spec's diff. Refused while a spec has a heading that is empty or not unique.

*Accepts props `open` (yes/no flag) and `onOpenChange` (function returning nothing).*

- Sets the dirty to `dirtySpecs()` when the open exists, otherwise an empty list.
- Sets the dirty key to `open ? dirty.map((s) => `${s.file}\0${s.deleted}\0${s.orig ?? ""}\0${publishedText(…`.
- Helper **`diffs (memoized on [dirtyKey])`** — Returns an empty list if the dirty key is missing, then transforms each item of `dirtySpecs()`.
- Returns nothing (`null`) if the open is missing.
- Extracts each item's file from `dirty.filter((s) => !s.deleted && !headingsAreSound(s.outline))`.
- Renders a `Ask` component, composed of `Alert`, iterating over `diffs`.

*Source: [Build.tsx:119–144](../../../../../packages/studio/src/page/Build.tsx#L119-L144)*

### `ReviewDialog(open, onOpenChange)`

Everything a sign-off records, to read before it does, or that the next check records where the project needs no sign-off (spec/index.md, "Story: Sign off").

*Accepts props `open` (yes/no flag) and `onOpenChange` (function returning nothing).*

Returns nothing (`null`) if the open is missing, sets the review to `S.snap?.review` (falling back to an empty list), sets the sign off to `S.snap?.signOff`, and renders a `Ask` component, composed of `Markdown`, `Quint`, iterating over `review`.

*Source: [Build.tsx:147–163](../../../../../packages/studio/src/page/Build.tsx#L147-L163)*

### `BuildDrawer()`

On-demand right Activity Drawer holding Build, Sync, Check stages, App controls, and live Job logs.

```mermaid
flowchart TD
    s1(["BuildDrawer"])
    s2["keeps a mutable reference logRef across rende…"]
    s1 --> s2
    s3["Set snap"]
    s2 --> s3
    s4["Set job"]
    s3 --> s4
    s5["Set drawer"]
    s4 --> s5
    s6["Set log length"]
    s5 --> s6
    s7["on mount/change of [drawer, logLength, job?.s…"]
    s6 --> s7
    s8{"the drawer is missing?"}
    s7 --> s8
    s9["Return null"]
    s8 -- "Yes" --> s9
    s10{"the snap is missing?"}
    s8 --> s10
    s11["renders a Build layout, composed of Skeleton"]
    s10 -- "Yes" --> s11
    s12["Set { job: running }"]
    s10 --> s12
    s13["Set { jobs, check, manifest }"]
    s12 --> s13
    s14["failing(check?.results)"]
    s13 --> s14
    s15["Set review"]
    s14 --> s15
    s16["pipelineSteps()"]
    s15 --> s16
    s17["Set copyPrompt()"]
    s16 --> s17
    s18["Set app URL"]
    s17 --> s18
    s19["Set elsewhere"]
    s18 --> s19
    s20["renders a Build layout, composed of IconButto…"]
    s19 --> s20
```

- Keeps a mutable reference `logRef` across renders (starting at `null`).
- Sets the snap to the s' snap.
- Sets the job to `snap ? [snap.jobs.agent, snap.jobs.accept, snap.jobs.build].filter((j): j is JobVie…`.
- Sets the drawer to the s' drawer.
- Sets the log length to `job?.log.length` (falling back to 0).
- Within a managed resource scope (on mount/change of [drawer, logLength, job?.started]):
  - If the drawer exists and `logRef.current`, updates `logRef.current.scrollTop = logRef.current.scrollHeight`.
- Returns nothing (`null`) if the drawer is missing.
- If the snap is missing, renders a "Build" layout, composed of `Skeleton`.
- Sets `{ job: running }` to the snap's session.
- Sets `{ jobs, check, manifest }` to the snap.
- Calls `failing(check?.results)`.
- Sets the review to the snap's review length.
- Calls `pipelineSteps()`.
- Helper **`copyPrompt()`** — Calls `navigator.clipboard.writeText(snap.prompt).then(() => toast("Sync prompt copied"), () =…`.
- Sets the app URL to `(snap.session.previewing ? snap.app.url : undefined) ?? S.device?.local ?? S.device…`.
- Sets the elsewhere to whether the snap's session previewing is missing and the app URL is present.
- Renders a "Build" layout, composed of `IconButton`, `Stage`, `Button`, `Icon`, `Tooltip`, `Dot`, iterating over `steps`, `manifest.changes`, `snap.agents`, and `blocking`.

*Source: [Build.tsx:166–305](../../../../../packages/studio/src/page/Build.tsx#L166-L305)*

### `paletteItems(_ver)`

*Takes `_ver` (number); returns list of `PaletteItem`.*

```mermaid
flowchart TD
    s1(["paletteItems"])
    s2["Set out"]
    s1 --> s2
    s3["For each spec in S.specs"]
    s2 --> s3
    s4["For each c in S.components?.components ?? []"]
    s3 --> s4
    s5["For each proto in S.prototypes?.files ?? []"]
    s4 --> s5
    s6["For each note in S.prototypes?.notes ?? []"]
    s5 --> s6
    s7(["Return out"])
    s6 --> s7
```

- Sets the out to an empty list.
- Walks through each spec in the s' specs:
  - When `!(spec.deleted)`:
    - Calls `specLabel(spec.file)`.
    - Appends an object containing `id` and `title` to the out.
    - Walks through each node in `nodesOfOutline(spec.file, spec.outline)`:
      - Trims whitespace from `(node.rule ?? node.story).title`.
      - If the title exists, appends `{ id: `node:${node.id}`, kind: node.rule ? "Rule" : "Story"…` to the out.
    - Calls `graphOf(spec.file)`.
    - When the graph exists:
      - Walks through each `n` in the graph's nodes:
        - Appends an object containing `id` and `title` to the out.
      - Sets the seen edges to `new Set<string>()`.
      - Walks through each `e` in the graph's edges:
        - When `!(seenEdges.has(e.name))`:
          - Adds its name to the seen edges.
          - Appends `{ id: `edge:${spec.file}:${e.id}`, kind: "Transition", titl…` to the out.
- Walks through each `c` in `S.components?.components ?? []`:
  - Appends an object containing `id` and `title` to the out.
- Walks through each prototype in `S.prototypes?.files ?? []`:
  - Appends an object containing `id` and `title` to the out.
- Walks through each note in `S.prototypes?.notes ?? []`:
  - Appends an object containing `id` and `title` to the out.
- Returns the out.

*Source: [Build.tsx:309–361](../../../../../packages/studio/src/page/Build.tsx#L309-L361)*

### `CommandPalette()`

⌘K Jump Palette across specs, stories, rules, states, transitions, and components.

- Tracks UI state `query` (initially `""`).
- Tracks UI state `cursor` (initially `0`).
- Calls `useId()`.
- Calls `studioVersion()`.
- Sets the open to the s' cmd open.
- Memoizes `allItems` when [open, ver] changes.
- Returns nothing (`null`) if the open is missing.
- Filters `query.trim().toLowerCase().split(/\s+/)` to items `Boolean`.
- Calls `allItems.filter((item) => words.every((w) => `${item.kind} ${item.title} ${item.detail}…`.
- Takes the smaller of `cursor` and `Math.max(0, items.length - 1)`.
- Sets the active option ID to ``${listboxId}-${active}`` when `items[active]`, otherwise nothing (`undefined`).
- Helper **`close()`:**
  - Calls `setQuery("")`.
  - Calls `setCursor(0)`.
  - Calls `setCmdOpen(false)`.
- Helper **`pick(item)`:**
  - Returns if the item is missing.
  - Calls `close()`.
  - Calls `item.run()`.
- Renders a `Dialog` component, composed of `DialogContent`, `DialogTitle`, `Icon`, `Input`.

*Source: [Build.tsx:364–410](../../../../../packages/studio/src/page/Build.tsx#L364-L410)*

### `BuildOverlays(publishing, setPublishing, discarding, setDiscarding)`

Lazy-loaded overlay bundle: Activity Drawer, Command Palette, and Publish/Review/Confirm Dialogs.

*Accepts props `publishing` (yes/no flag), `setPublishing` (function returning nothing), `discarding` (yes/no flag), and `setDiscarding` (function returning nothing).*

Sets the dirty to `dirtySpecs()` when the discarding exists, otherwise an empty list, then renders a UI section, composed of `BuildDrawer`, `CommandPalette`, `PublishDialog`, `ReviewDialog`, `Ask`.

*Source: [Build.tsx:413–439](../../../../../packages/studio/src/page/Build.tsx#L413-L439)*
