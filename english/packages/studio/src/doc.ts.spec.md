# doc.ts

*Source: [packages/studio/src/doc.ts](../../../../packages/studio/src/doc.ts) · TypeScript · rev `8c8a228e5583`*

## Types & Contracts

- **`Node`** *(interface)* — A story or rule, in one spec, under the key the review ledger uses (review.ts, `pendingKey`). (`id: string`, `file: string`, `key: string`, `kind: "story" | "rule"`, `parent?: string`, `heading: string`, `prose: string`, `quint: string`) · [doc.ts:13](../../../../packages/studio/src/doc.ts#L13)
- **`Ids`** *(type)* — Which baseline node each current node is, or null for one added since. (Record<string, string | null>) · [doc.ts:30](../../../../packages/studio/src/doc.ts#L30)
- **`Change`** *(interface)* — --- the manifest --------------------------------------------------------------------------------- (`action: "added" | "deleted" | "changed"`, `kind: "spec" | "story" | "rule"`, `spec: string`, `key: string`, `what: string[]`, `todo: string[]`) · [doc.ts:34–43](../../../../packages/studio/src/doc.ts#L34-L43)
- **`Manifest`** *(interface)* — `published: string`, `changes: Change[]`, `regenerate: { spec: string; gen: string; why: string }[]`, `code: string[]`, `citations: string[]` · [doc.ts:44–53](../../../../packages/studio/src/doc.ts#L44-L53)

## Behavior

### `collapse(s)`

*Takes `s` (`string`); returns `string`.*

Delegates to `s.replace(/\s+/g, " ").trim()`.

*Source: [doc.ts:14](../../../../packages/studio/src/doc.ts#L14)*

### `nodesOf(file, text)`

The stories and rules of a spec's text; rules before the first story belong to no story.

*Takes `file` (`string`) and `text` (`string`); returns `Node[]`.*

Delegates to `nodesOfOutline(file, outlineOf(file, text)).flatMap(({ id, key, story, rule, parent }):…`.

*Source: [doc.ts:17–27](../../../../packages/studio/src/doc.ts#L17-L27)*

### `specsOf(root, texts, specDir)`

*Takes `root` (`string`), `texts` (`Record<string, string>`), and `specDir` (`string`); returns `Spec[]`.*

- Tries to delegates to `readSpecs(root, texts)`; if that fails, delegates to `Object.entries(texts).flatMap(([file, text]) => { try { return [parseSpec(root, file, t…`.

*Source: [doc.ts:70–74](../../../../packages/studio/src/doc.ts#L70-L74)*

### `manifestOf(root, baseline, current, ids)`

What changed between the specs as the agent last synced them and as they are now, with what each change asks for.

*Takes `root` (`string`), `baseline` (`Record<string, string>`), `current` (`Record<string, string>`), and `ids` (`Ids`); returns `Manifest`.*

- Calls `specDirOf(root)`.
- Calls `Object.entries(baseline).flatMap(([f, t]) => nodesOf(f, t))`.
- Calls `Object.entries(current).flatMap(([f, t]) => nodesOf(f, t))`.
- Sets the was to `new Map(before.map((n) => [n.id, n]))`.
- Sets the base of to `(n: Node) => { const b = n.id in ids ? ids[n.id] : n.id; return b === null ? undefi…`.
- Sets the changes to an empty list.
- Sets the add to `(c: Omit<Change, "todo">, todo: string[]) => changes.push({ ...c, todo })`.
- Walks through each f in `Object.keys(current)`:
  - If `!(f in baseline)`, calls `add({ action: "added", kind: "spec", spec: f, key: f, what: [] }, ["A new spec: its sto…`.
- Walks through each f in `Object.keys(baseline)`:
  - If `!(f in current)`, calls `add({ action: "deleted", kind: "spec", spec: f, key: f, what: [] }, ["The spec and proo…`.
- For each `[file, text]` in `Object.entries(current)`:
  - When `file in baseline` and the text is not the entry for the file in baseline:
    - Calls `outlineOf(file, baseline[file])`.
    - Calls `outlineOf(file, text)`.
    - If the was' title is not the now's title or the was' body is not the now's body, calls `add({ action: "changed", kind: "spec", spec: file, key: file, what: ["title or introduc…`.
- Sets the by ID to `new Map(after.map((n) => [n.id, n]))`.
- Sets the base ID to `(n: Node | undefined) => (n ? baseOf(n)?.id : undefined)`.
- Sets the group to `(nodes: Node[], key: (n: Node) => string | undefined, id: (n: Node) => string) => {…`.
- Calls `group(before, (n) => n.parent ?? n.file, (n) => n.id)`.
- Sets the shuffled to whether `new Set<string>()`.
- For each `[k, list]` in `group(after.filter((n) => baseId(n)), (n) => (n.parent ? ba…`:
  - Calls `(beforeKids.get(k) ?? []).filter((id) => list.includes(id))`.
  - Walks through each e in `edits(original, list.filter((id) => original.includes(id)))`:
    - If its op is "+", adds its item to the shuffled.
- Sets the gone to `new Set(before.map((n) => n.id))`.
- Sets the quint changed to whether `new Set<string>()`.
- Walks through each n in the after:
  - Calls `baseOf(n)`.
  - When the b is missing:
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
  - If the b is a rule, adds the ID to the quint changed.
- Calls `specsOf(root, baseline, specDir)`.
- Walks through each spec in the base specs:
  - Walks through each rule in its rules:
    - Calls `dependencies(spec, rule, baseSpecs).filter((d) => quintChanged.has(nodeId(d.spec.file, …`.
    - When `relied.length`:
      - Finds the entry in the after where `baseId(n)` is `nodeId(spec.file, rule.key)`.
      - When the now exists:
        - Calls `relied.flatMap((d) => [...d.names]).join(", ")`.
        - Sets the todo to ``It relies on ${names}, whose Quint changed or went: check that its sentence is sti…`.
        - Finds the entry in the changes whose kind matches `"rule" && c.spec === now.file && c.key ==…`.
        - When the existing exists:
          - Appends the todo to the existing's todo.
        - Otherwise:
          - Appends `{ action: "changed", kind: "rule", spec: now.file, key: now…` to the changes.
- Calls `specsOf(root, current, specDir)`.
- Sets the regenerate to an empty list.
- Calls `Object.keys(current).filter((f) => current[f] !== baseline[f])`.
- Sets the visit to `(spec: Spec, why: string) => { if (regenerate.some((r) => r.spec === spec.file)) re…`.
- Walks through each s in the specs:
  - If `edited.includes(s.file)`, calls `visit(s, "edited")`.
- Sets the modules to `[...new Set(regenerate.map((r) => r.gen.slice(4, -3)).concat(Object.keys(baseline).…`.
- Sets the generated suffixes to `[".ts", ".effect.vibe", ".effect.ts", ".store.ts", ".react.ts", ".conformance.ts"]`.
- Sets the code to an empty list when the modules is empty, otherwise `codeDirs(root).flatMap((dir) => [`${dir}src`, `${dir}te…`.
- Sets the citations to an empty list.
- Tries to updates the citations to `codeDirs(root).flatMap((dir) => danglingCitations(root, spe…`; if that fails, handles it with ``.
- Returns `{ published: new Date().toISOString(), changes, regenerate, code, citations }`.

*Source: [doc.ts:77–173](../../../../packages/studio/src/doc.ts#L77-L173)*

### `promptFor(m, check, limit?)`

The sync request for an agent, at most `limit` characters; the whole manifest is in `.studio/manifest.json`. @throws {never}

*Accepts props `m` (`Manifest | undefined`), `check` (`string`), and optional `limit` (`number`); returns `string`.*

- Calls `[ "Sync the specs, as AGENTS.md says: story to rules, rule to Quint, changed Quint to p…`.
- Returns the head if the m is missing.
- Sets the lines to `[ ...m.changes.map((c) => `${SIGN[c.action]} ${c.kind} ${c.kind === "spec" ? c.key …`.
- Sets the text to ``${head}\n\n${lines.join("\n")}``.
- Returns the text if the text's length is at most the limit.
- Sets the more to `(n: number) => `\n… and ${n} more in .studio/manifest.json``.
- For let n = lines.length - 1; n >= 0; n--:
  - Updates the text to ``${head}\n\n${lines.slice(0, n).join("\n")}${more(lines.len…`.
  - Returns the text if the text's length is at most the limit.
- Delegates to `head.slice(0, limit)`.

*Source: [doc.ts:178–199](../../../../packages/studio/src/doc.ts#L178-L199)*
