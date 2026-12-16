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

Returns the result of `s.replace(/\s+/g, " ").trim()`.

*Source: [doc.ts:14](../../../../packages/studio/src/doc.ts#L14)*

### `nodesOf(file, text)`

The stories and rules of a spec's text; rules before the first story belong to no story.

*Takes `file` (`string`) and `text` (`string`); returns `Node[]`.*

Returns the result of `nodesOfOutline(file, outlineOf(file, text)).flatMap(({ id, key, story, rule, parent }):…`.

*Source: [doc.ts:17–27](../../../../packages/studio/src/doc.ts#L17-L27)*

### `specsOf(root, texts, specDir)`

*Takes `root` (`string`), `texts` (`Record<string, string>`), and `specDir` (`string`); returns `Spec[]`.*

- Tries to returns the result of `readSpecs(root, texts)`; if that fails, returns the result of `Object.entries(texts).flatMap(([file, text]) => { try { return [parseSpec(root, file, t…`.

*Source: [doc.ts:70–74](../../../../packages/studio/src/doc.ts#L70-L74)*

### `manifestOf(root, baseline, current, ids)`

What changed between the specs as the agent last synced them and as they are now, with what each change asks for.

*Takes `root` (`string`), `baseline` (`Record<string, string>`), `current` (`Record<string, string>`), and `ids` (`Ids`); returns `Manifest`.*

- Calls `specDirOf(root)` (as `specDir`).
- Calls `Object.entries(baseline).flatMap(([f, t]) => nodesOf(f, t))` (as `before`).
- Calls `Object.entries(current).flatMap(([f, t]) => nodesOf(f, t))` (as `after`).
- Sets `was` to `new Map(before.map((n) => [n.id, n]))`.
- Sets `baseOf` to `(n: Node) => { const b = n.id in ids ? ids[n.id] : n.id; return b === null ? undefi…`.
- Sets `changes` to `[]`.
- Sets `add` to `(c: Omit<Change, "todo">, todo: string[]) => changes.push({ ...c, todo })`.
- **For each `f` in `Object.keys(current)`:**
  - If `!(f in baseline)`, calls `add({ action: "added", kind: "spec", spec: f, key: f, what: [] }, ["A new spec: its sto…`.
- **For each `f` in `Object.keys(baseline)`:**
  - If `!(f in current)`, calls `add({ action: "deleted", kind: "spec", spec: f, key: f, what: [] }, ["The spec and proo…`.
- **For each `[file, text]` in `Object.entries(current)`:**
  - **If** `file in baseline` and `text` is not `baseline[file]`:
    - Calls `outlineOf(file, baseline[file])` (as `was`).
    - Calls `outlineOf(file, text)` (as `now`).
    - If `was.title` is not `now.title` or `was.body` is not `now.body`, calls `add({ action: "changed", kind: "spec", spec: file, key: file, what: ["title or introduc…`.
- Sets `byId` to `new Map(after.map((n) => [n.id, n]))`.
- Sets `baseId` to `(n: Node | undefined) => (n ? baseOf(n)?.id : undefined)`.
- Sets `group` to `(nodes: Node[], key: (n: Node) => string | undefined, id: (n: Node) => string) => {…`.
- Calls `group(before, (n) => n.parent ?? n.file, (n) => n.id)` (as `beforeKids`).
- Sets `shuffled` to `new Set<string>()`.
- **For each `[k, list]` in `group(after.filter((n) => baseId(n)), (n) => (n.parent ? ba…`:**
  - Calls `(beforeKids.get(k) ?? []).filter((id) => list.includes(id))` (as `original`).
  - **For each `e` in `edits(original, list.filter((id) => original.includes(id)))`:**
    - If `e.op` is "+", calls `shuffled.add(e.item)`.
- Sets `gone` to `new Set(before.map((n) => n.id))`.
- Sets `quintChanged` to `new Set<string>()`.
- **For each `n` in `after`:**
  - Calls `baseOf(n)` (as `b`).
  - **If** `b` is missing or false:
    - Calls `add({ action: "added", kind: n.kind, spec: n.file, key: n.key, what: [] }, [n.kind === …`.
    - Skips to the next iteration.
  - Removes `b.id` from `gone`.
  - Sets `what` to `[]`.
  - Sets `todo` to `[]`.
  - **If** `b.heading` is not `n.heading`:
    - Appends ``renamed from "${b.heading}"`` to `what`.
    - Appends `TODO.renamed` to `todo`.
  - **If** `b.file` is not `n.file`:
    - Appends ``moved from ${b.file}`` to `what`.
    - Appends `TODO.respec` to `todo`.
  - Sets `parentBase` to `baseId(byId.get(n.parent))` when `n.parent`, otherwise `undefined`.
  - **If** `n.kind` is "rule" and `b.file` is `n.file` and `parentBase` is not `b.parent`:
    - Appends ``moved from "${was.get(b.parent!)?.heading ?? "the top"}"`` to `what`.
    - Appends `TODO.regrouped` to `todo`.
  - **Otherwise:**
    - If `shuffled` already contains `b.id`, appends `"reordered"` to `what`.
  - Sets `prose` to `b.prose !== n.prose`.
  - Sets `quint` to `b.quint !== n.quint`.
  - If `prose`, appends `n.kind === "story" ? "text" : "prose"` to `what`.
  - **If** `quint`:
    - Appends `"quint"` to `what`.
    - Calls `quintChanged.add(b.id)`.
  - If `n.kind` is "story" and `prose`, appends `TODO.storyChanged` to `todo`.
  - If `n.kind` is "rule", appends `...(prose && quint ? [TODO.both] : prose ? [TODO.prose] : q…` to `todo`.
  - If `what.length`, calls `add({ action: "changed", kind: n.kind, spec: n.file, key: n.key, what }, todo)`.
- **For each `id` in `gone`:**
  - Calls `was.get(id)` (as `b`).
  - Calls `add({ action: "deleted", kind: b.kind, spec: b.file, key: b.key, what: [] }, [b.kind ==…`.
  - If `b.kind` is "rule", calls `quintChanged.add(id)`.
- Calls `specsOf(root, baseline, specDir)` (as `baseSpecs`).
- **For each `spec` in `baseSpecs`:**
  - **For each `rule` in `spec.rules`:**
    - Calls `dependencies(spec, rule, baseSpecs).filter((d) => quintChanged.has(nodeId(d.spec.file, …` (as `relied`).
    - If `relied.length` is missing or false, skips to the next iteration.
    - Finds the matching item in `after` ((n) => baseId(n) === nodeId(spec.file, rule.key)) (as `now`).
    - If `now` is missing or false, skips to the next iteration.
    - Calls `relied.flatMap((d) => [...d.names]).join(", ")` (as `names`).
    - Sets `todo` to ``It relies on ${names}, whose Quint changed or went: check that its sentence is sti…`.
    - Finds the matching item in `changes` ((c) => c.kind === "rule" && c.spec === now.file && c.key ==…) (as `existing`).
    - **If** `existing`:
      - Appends `todo` to `existing.todo`.
    - **Otherwise:**
      - Appends `{ action: "changed", kind: "rule", spec: now.file, key: now…` to `changes`.
- Calls `specsOf(root, current, specDir)` (as `specs`).
- Sets `regenerate` to `[]`.
- Calls `Object.keys(current).filter((f) => current[f] !== baseline[f])` (as `edited`).
- Sets `visit` to `(spec: Spec, why: string) => { if (regenerate.some((r) => r.spec === spec.file)) re…`.
- **For each `s` in `specs`:**
  - If `edited.includes(s.file)`, calls `visit(s, "edited")`.
- Sets `modules` to `[...new Set(regenerate.map((r) => r.gen.slice(4, -3)).concat(Object.keys(baseline).…`.
- Sets `generatedSuffixes` to `[".ts", ".effect.vibe", ".effect.ts", ".store.ts", ".react.ts", ".conformance.ts"]`.
- Sets `code` to `[]` when `modules` is empty, otherwise `codeDirs(root).flatMap((dir) => [`${dir}src`, `${dir}te…`.
- Sets `citations` to `[]`.
- Tries to updates `citations = codeDirs(root).flatMap((dir) => danglingCitations(root, spe…`; if that fails, handles it with ``.
- Returns `{ published: new Date().toISOString(), changes, regenerate, code, citations }`.

*Source: [doc.ts:77–173](../../../../packages/studio/src/doc.ts#L77-L173)*

### `promptFor(m, check, limit?)`

The sync request for an agent, at most `limit` characters; the whole manifest is in `.studio/manifest.json`. @throws {never}

*Accepts props `m` (`Manifest | undefined`), `check` (`string`), and optional `limit` (`number`); returns `string`.*

- Calls `[ "Sync the specs, as AGENTS.md says: story to rules, rule to Quint, changed Quint to p…` (as `head`).
- Returns `head` if `m` is missing or false.
- Sets `lines` to `[ ...m.changes.map((c) => `${SIGN[c.action]} ${c.kind} ${c.kind === "spec" ? c.key …`.
- Sets `text` to ``${head}\n\n${lines.join("\n")}``.
- Returns `text` if `text.length` is at most `limit`.
- Sets `more` to `(n: number) => `\n… and ${n} more in .studio/manifest.json``.
- **For let n = lines.length - 1; n >= 0; n--:**
  - Updates `text = `${head}\n\n${lines.slice(0, n).join("\n")}${more(lines.len…`.
  - Returns `text` if `text.length` is at most `limit`.
- Returns the result of `head.slice(0, limit)`.

*Source: [doc.ts:178–199](../../../../packages/studio/src/doc.ts#L178-L199)*
