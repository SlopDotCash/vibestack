# doc.ts

*Source: [packages/studio/src/doc.ts](../../../../packages/studio/src/doc.ts) · TypeScript · rev `8c8a228e5583`*

## Overview

```mermaid
flowchart LR
    manifestOf["manifestOf"]
    nodesOf["nodesOf"]
    TODO["TODO"]
    specsOf["specsOf"]
    manifestOf --> nodesOf
    manifestOf --> TODO
    manifestOf --> specsOf
```

## Data Shapes & Contracts

### `Node` *(Data Shape)* · [doc.ts:13](../../../../packages/studio/src/doc.ts#L13)

A story or rule, in one spec, under the key the review ledger uses (review.ts, `pendingKey`).

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | required |
| **file** | text | required |
| **key** | text | required |
| **kind** | "story" or "rule" | required |
| **parent** | text | optional |
| **heading** | text | required |
| **prose** | text | required |
| **quint** | text | required |

### `Change` *(Data Shape)* · [doc.ts:34–43](../../../../packages/studio/src/doc.ts#L34-L43)

--- the manifest ---------------------------------------------------------------------------------

| Field | Type | Notes |
| :--- | :--- | :--- |
| **action** | "added", "deleted", or "changed" | required |
| **kind** | "spec", "story", or "rule" | required |
| **spec** | text | required |
| **key** | text | required |
| **what** | list of text | required |
| **todo** | list of text | required |

### `Manifest` *(Data Shape)* · [doc.ts:44–53](../../../../packages/studio/src/doc.ts#L44-L53)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **published** | text | required |
| **changes** | list of `Change` | required |
| **regenerate** | list of `{ spec: string; gen: string; why: string }` | required |
| **code** | list of text | required |
| **citations** | list of text | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Ids`** | type | Which baseline node each current node is, or null for one added since. (map from text to text or none) | [doc.ts:30](../../../../packages/studio/src/doc.ts#L30) |

## Behavior

### `collapse(s)`

*Takes `s` (text); returns text.*

Trims whitespace from `s.replace(/\s+/g, " ")`.

*Source: [doc.ts:14](../../../../packages/studio/src/doc.ts#L14)*

### `nodesOf(file, text)`

The stories and rules of a spec's text; rules before the first story belong to no story.

*Takes `file` (text) and `text` (text); returns list of `Node`.*

Delegates to `nodesOfOutline(file, outlineOf(file, text)).flatMap(({ id, key, story, rule, parent }):…`.

*Source: [doc.ts:17–27](../../../../packages/studio/src/doc.ts#L17-L27)*

### `TODO`

| Key | Value |
| :--- | :--- |
| `storyAdded` | "Story → rules: write one ### rule for each thing it requires, each… |
| `storyChanged` | "Check that its rules say everything the story now asks for; write … |
| `storyDeleted` | "Check that its rules moved with it or went too, and that nothing r… |
| `ruleAdded` | "Rule → model: write Quint that says exactly what the sentence says… |
| `ruleFormal` | "Read its prose and Quint and make sure they say the same" |
| `prose` | "Rule → model: if the meaning changed, change the Quint to match; i… |
| `quint` | "Model → rule: rewrite the sentence so that a reader of the prose a… |
| `both` | "Prose and Quint both changed: make sure they moved to the same pla… |
| `regrouped` | "Check that it belongs to its new story, and that the story it left… |
| `respec` | "It moved to another spec: import, or move with it, the definitions… |
| `renamed` | "Its heading changed, so its review key did: cite it by the new hea… |
| `ruleDeleted` | "Check that no story still depends on it" |

*Source: [doc.ts:55–68](../../../../packages/studio/src/doc.ts#L55-L68)*

### `specsOf(root, texts, specDir)`

*Takes `root` (text), `texts` (map from text to text), and `specDir` (text); returns list of `Spec`.*

- Tries to delegates to `readSpecs(root, texts)`; if that fails, delegates to `Object.entries(texts).flatMap(([file, text]) => { try { return [parseSpec(root, file, t…`.

*Source: [doc.ts:70–74](../../../../packages/studio/src/doc.ts#L70-L74)*

### `manifestOf(root, baseline, current, ids)`

What changed between the specs as the agent last synced them and as they are now, with what each change asks for.

*Takes `root` (text), `baseline` (map from text to text), `current` (map from text to text), and `ids` (`Ids`); returns `Manifest`.*

- Calls `specDirOf(root)`.
- Calls `Object.entries(baseline).flatMap(([f, t]) => nodesOf(f, t))`.
- Calls `Object.entries(current).flatMap(([f, t]) => nodesOf(f, t))`.
- Sets the was to `new Map(before.map((n) => [n.id, n]))`.
- Helper **`baseOf(n)`** — Sets `b` to `ids[n.id]` when `n.id in ids`, otherwise the n's ID, then returns whether `b` is `null ? undefined : was.get(b)`.
- Sets the changes to an empty list.
- Helper **`add(c, todo)`** — Appends `{ ...c, todo }` to the changes.
- Walks through each `f` in `Object.keys(current)`:
  - If `!(f in baseline)`, calls `add({ action: "added", kind: "spec", spec: f, key: f, what: [] }, ["A new spec: its sto…`.
- Walks through each `f` in `Object.keys(baseline)`:
  - If `!(f in current)`, calls `add({ action: "deleted", kind: "spec", spec: f, key: f, what: [] }, ["The spec and proo…`.
- Walks through each entry (`file` and `text`) in `Object.entries(current)`:
  - When `file in baseline` and the text is not the entry for the file in baseline:
    - Calls `outlineOf(file, baseline[file])`.
    - Calls `outlineOf(file, text)`.
    - If the was' title is not the now's title or the was' body is not the now's body, calls `add({ action: "changed", kind: "spec", spec: file, key: file, what: ["title or introduc…`.
- Sets the by ID to `new Map(after.map((n) => [n.id, n]))`.
- Helper **`baseId(n)`** — Returns `n ? baseOf(n)?.id : undefined`.
- Helper **`group(nodes, key, id)`:**
  - Sets the lists to `new Map<string, string[]>()`.
  - Walks through each `n` in the nodes:
    - Calls `key(n)`.
    - If `k` exists, saves `k` in the lists.
  - Returns the lists.
- Calls `group(before, (n) => n.parent ?? n.file, (n) => n.id)`.
- Sets the shuffled to `new Set<string>()`.
- Walks through each entry (`k` and `list`) in `group(after.filter((n) => baseId(n)), (n) => (n.parent ? ba…`:
  - Filters `(beforeKids.get(k) ?? [])` to items where `list.includes(id)`.
  - Walks through each `e` in `edits(original, list.filter((id) => original.includes(id)))`:
    - If its op is "+", adds its item to the shuffled.
- Sets the gone to `new Set(before.map((n) => n.id))`.
- Sets the quint changed to `new Set<string>()`.
- Walks through each `n` in the after:
  - Calls `baseOf(n)`.
  - When `b` is missing:
    - Calls `add({ action: "added", kind: n.kind, spec: n.file, key: n.key, what: [] }, [n.kind === …`.
    - Skips to the next iteration.
  - Removes the b's ID from the gone.
  - Sets the what to an empty list.
  - Sets the todo to an empty list.
  - When the b's heading is not its heading:
    - Appends ``renamed from "${b.heading}"`` to the what.
    - Appends the todo's renamed to the todo.
  - When the b's file is not its file:
    - Appends ``moved from ${b.file}`` to the what.
    - Appends the todo's respec to the todo.
  - Sets the parent base to `baseId(byId.get(n.parent))` when `n.parent`, otherwise nothing (`undefined`).
  - When it is a rule and the b's file is its file and the parent base is not the b's parent:
    - Appends ``moved from "${was.get(b.parent!)?.heading ?? "the top"}"`` to the what.
    - Appends the todo's regrouped to the todo.
  - Otherwise:
    - If the shuffled already contains the b's ID, appends "reordered" to the what.
  - Sets the prose to whether the b's prose is not its prose.
  - Sets the quint to whether the b's quint is not its quint.
  - If the prose exists, appends n.kind === "story" ? "text" : "prose to the what.
  - When the quint exists:
    - Appends "quint" to the what.
    - Adds the b's ID to the quint changed.
  - If it is a story and the prose exists, appends the todo's story changed to the todo.
  - If it is a rule, appends whether `...(prose && quint ? [TODO.both] : prose ? [TODO.prose] : q…` to the todo.
  - If `what.length`, calls `add({ action: "changed", kind: n.kind, spec: n.file, key: n.key, what }, todo)`.
- Walks through each ID in the gone:
  - Looks up the ID in the was.
  - Calls `add({ action: "deleted", kind: b.kind, spec: b.file, key: b.key, what: [] }, [b.kind ==…`.
  - If `b` is a rule, adds the ID to the quint changed.
- Calls `specsOf(root, baseline, specDir)`.
- Walks through each spec in the base specs:
  - Walks through each rule in its rules:
    - Filters `dependencies(spec, rule, baseSpecs)` to items where `quintChanged.has(nodeId(d.spec.file, d.rule.key))`.
    - When `relied.length`:
      - Finds the entry in the after where `baseId(n)` is `nodeId(spec.file, rule.key)`.
      - When the now exists:
        - Joins `relied.flatMap((d) => [...d.names])` with ", ".
        - Sets the todo to ``It relies on ${names}, whose Quint changed or went: check that its sentence is sti…`.
        - Finds the entry in the changes whose kind matches `"rule" && c.spec === now.file && c.key ==…`.
        - When the existing exists:
          - Appends the todo to the existing's todo.
        - Otherwise:
          - Appends an object containing `action`, `spec`, and `key` to the changes.
- Calls `specsOf(root, current, specDir)`.
- Sets the regenerate to an empty list.
- Filters `Object.keys(current)` to items where the entry for `f` in current is not the entry for `f` in baseline.
- Helper **`visit(spec, why)`:**
  - Returns if `regenerate.some((r) => r.spec === spec.file)`.
  - Appends an object containing `spec`, `gen`, and `why` to the regenerate.
  - Walks through each `s` in the specs:
    - If `s.imports.includes(spec.name)`, calls `visit(s, `imports ${spec.name}`)`.
- Walks through each `s` in the specs:
  - If `edited.includes(s.file)`, calls `visit(s, "edited")`.
- Sets the modules to `[...new Set(regenerate.map((r) => r.gen.slice(4, -3)).concat(Object.keys(baseline).…`.
- Sets the generated suffixes to `[".ts", ".effect.vibe", ".effect.ts", ".store.ts", ".react.ts", ".conformance.ts"]`.
- Sets the code to an empty list when the modules is empty, otherwise `codeDirs(root).flatMap((dir) => [`${dir}src`, `${dir}te…`.
- Sets the citations to an empty list.
- Tries to updates the citations to `codeDirs(root).flatMap((dir) => danglingCitations(root, spe…`; if that fails, handles it with ``.
- Returns an object containing `published`, `changes`, and `code`.

*Source: [doc.ts:77–173](../../../../packages/studio/src/doc.ts#L77-L173)*

### `promptFor(m, check, limit?)`

The sync request for an agent, at most `limit` characters; the whole manifest is in `.studio/manifest.json`. @throws {never}

*Accepts props `m` (optional `Manifest`), `check` (text), and optional `limit` (number); returns text.*

```mermaid
flowchart TD
    s1(["promptFor"])
    s2["Joins [ Sync the specs, as AGENTS.md says: st…"]
    s1 --> s2
    s3{"m is missing?"}
    s2 --> s3
    s4["Return head"]
    s3 -- "Yes" --> s4
    s5["Set lines"]
    s3 --> s5
    s6["Set text"]
    s5 --> s6
    s7{"the text's length is at most the limit?"}
    s6 --> s7
    s8["Return text"]
    s7 -- "Yes" --> s8
    s9["Set more(n)"]
    s7 --> s9
    s10["For let n = lines.length - 1; n = 0; n--"]
    s9 --> s10
    s11["head.slice(0, limit)"]
    s10 --> s11
```

- Joins `[
    "Sync the specs, as AGENTS.md says: story to rules, rule to Quint, changed Quint to prose, counterexample to rule.",
    m ? "I published these changes from Vibestack Studio; the full manifest, with what each asks of you, is in .studio/manifest.json." : "",
    `Run \`${check}\` until the only failures left are obligations you could not prove and the review items that wait on them or on a sign-off, then stop, read out each new or changed story, rule, contract, or unproved obligation with an explanation, and prompt the user to accept to finish. Do not run accept, and do not edit .studio/.`,
  ].filter(Boolean)` with "\n".
- Returns the head if `m` is missing.
- Sets the lines to `[ ...m.changes.map((c) => `${SIGN[c.action]} ${c.kind} ${c.kind === "spec" ? c.key …`.
- Sets the text to ``${head}\n\n${lines.join("\n")}``.
- Returns the text if the text's length is at most the limit.
- Helper **`more(n)`** — Returns ``\n… and ${n} more in .studio/manifest.json``.
- For let n = lines.length - 1; n >= 0; n--:
  - Updates the text to ``${head}\n\n${lines.slice(0, n).join("\n")}${more(lines.len…`.
  - Returns the text if the text's length is at most the limit.
- Delegates to `head.slice(0, limit)`.

*Source: [doc.ts:178–199](../../../../packages/studio/src/doc.ts#L178-L199)*
