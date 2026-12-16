# doc.ts

*Source: [packages/studio/src/doc.ts](../../../../packages/studio/src/doc.ts) · TypeScript · rev `8c8a228e5583`*

## Types & Contracts

- **`Node`** *(interface)* — A story or rule, in one spec, under the key the review ledger uses (review.ts, `pendingKey`). (`id: string`, `file: string`, `key: string`, `kind: "story" | "rule"`, `parent?: string`, `heading: string`, `prose: string`, `quint: string`) · [doc.ts:13](../../../../packages/studio/src/doc.ts#L13)
- **`Ids`** *(type)* — Which baseline node each current node is, or null for one added since. (Record<string, string | null>) · [doc.ts:30](../../../../packages/studio/src/doc.ts#L30)
- **`Change`** *(interface)* — --- the manifest --------------------------------------------------------------------------------- (`action: "added" | "deleted" | "changed"`, `kind: "spec" | "story" | "rule"`, `spec: string`, `key: string`, `what: string[]`, `todo: string[]`) · [doc.ts:34–43](../../../../packages/studio/src/doc.ts#L34-L43)
- **`Manifest`** *(interface)* — `published: string`, `changes: Change[]`, `regenerate: { spec: string; gen: string; why: string }[]`, `code: string[]`, `citations: string[]` · [doc.ts:44–53](../../../../packages/studio/src/doc.ts#L44-L53)

## Behavior

### `collapse(s)`

*Takes `s: string`; returns `string`.*

Returns the result of `s.replace(/\s+/g, " ").trim()`.

*Source: [doc.ts:14](../../../../packages/studio/src/doc.ts#L14)*

### `nodesOf(file, text)`

The stories and rules of a spec's text; rules before the first story belong to no story.

*Takes `file: string`, `text: string`; returns `Node[]`.*

Returns the result of `nodesOfOutline(file, outlineOf(file, text)).flatMap(({ id, key, story, rule, parent }):…`.

*Source: [doc.ts:17–27](../../../../packages/studio/src/doc.ts#L17-L27)*

### `specsOf(root, texts, specDir)`

*Takes `root: string`, `texts: Record<string, string>`, `specDir: string`; returns `Spec[]`.*

- Tries to returns the result of `readSpecs(root, texts)`; if that fails, returns the result of `Object.entries(texts).flatMap(([file, text]) => { try { return [parseSpec(root, file, t…`.

*Source: [doc.ts:70–74](../../../../packages/studio/src/doc.ts#L70-L74)*

### `manifestOf(root, baseline, current, ids)`

What changed between the specs as the agent last synced them and as they are now, with what each change asks for.

*Takes `root: string`, `baseline: Record<string, string>`, `current: Record<string, string>`, `ids: Ids`; returns `Manifest`.*

- Calls `specDirOf(root)` (as `specDir`).
- Calls `Object.entries(baseline).flatMap(([f, t]) => nodesOf(f, t))` (as `before`).
- Calls `Object.entries(current).flatMap(([f, t]) => nodesOf(f, t))` (as `after`).
- Computes `was` as `new Map(before.map((n) => [n.id, n]))`.
- Computes `baseOf` as `(n: Node) => { const b = n.id in ids ? ids[n.id] : n.id; return b === null ? undefi…`.
- Computes `changes` as `[]`.
- Computes `add` as `(c: Omit<Change, "todo">, todo: string[]) => changes.push({ ...c, todo })`.
- **For const f of Object.keys(current):**
  - If `!(f in baseline)`, calls `add({ action: "added", kind: "spec", spec: f, key: f, what: [] }, ["A new spec: its sto…`.
- **For const f of Object.keys(baseline):**
  - If `!(f in current)`, calls `add({ action: "deleted", kind: "spec", spec: f, key: f, what: [] }, ["The spec and proo…`.
- **For const [file, text] of Object.entries(current):**
  - **If** `file in baseline` and `text` is not `baseline[file]`:
    - Calls `outlineOf(file, baseline[file])` (as `was`).
    - Calls `outlineOf(file, text)` (as `now`).
    - If `was.title` is not `now.title` or `was.body` is not `now.body`, calls `add({ action: "changed", kind: "spec", spec: file, key: file, what: ["title or introduc…`.
- Computes `byId` as `new Map(after.map((n) => [n.id, n]))`.
- Computes `baseId` as `(n: Node | undefined) => (n ? baseOf(n)?.id : undefined)`.
- Computes `group` as `(nodes: Node[], key: (n: Node) => string | undefined, id: (n: Node) => string) => {…`.
- Calls `group(before, (n) => n.parent ?? n.file, (n) => n.id)` (as `beforeKids`).
- Computes `shuffled` as `new Set<string>()`.
- **For const [k, list] of group(after.filter((n) => baseId(n)), (n) => (n.p…:**
  - Calls `(beforeKids.get(k) ?? []).filter((id) => list.includes(id))` (as `original`).
  - **For const e of edits(original, list.filter((id) => original.incl…:**
    - If `e.op` is "+", calls `shuffled.add(e.item)`.
- Computes `gone` as `new Set(before.map((n) => n.id))`.
- Computes `quintChanged` as `new Set<string>()`.
- **For const n of after:**
  - Calls `baseOf(n)` (as `b`).
  - **If** `b` is missing or false:
    - Calls `add({ action: "added", kind: n.kind, spec: n.file, key: n.key, what: [] }, [n.kind === …`.
    - Reads `continue;`.
  - Removes `b.id` from `gone`.
  - Computes `what` as `[]`.
  - Computes `todo` as `[]`.
  - **If** `b.heading` is not `n.heading`:
    - Calls `what.push(`renamed from "${b.heading}"`)`.
    - Calls `todo.push(TODO.renamed)`.
  - **If** `b.file` is not `n.file`:
    - Calls `what.push(`moved from ${b.file}`)`.
    - Calls `todo.push(TODO.respec)`.
  - Computes `parentBase` as `n.parent ? baseId(byId.get(n.parent)) : undefined`.
  - **If** `n.kind` is "rule" and `b.file` is `n.file` and `parentBase` is not `b.parent`:
    - Calls `what.push(`moved from "${was.get(b.parent!)?.heading ?? "the top"}"`)`.
    - Calls `todo.push(TODO.regrouped)`.
  - **Otherwise:**
    - If `shuffled` already contains `b.id`, calls `what.push("reordered")`.
  - Computes `prose` as `b.prose !== n.prose`.
  - Computes `quint` as `b.quint !== n.quint`.
  - If `prose`, calls `what.push(n.kind === "story" ? "text" : "prose")`.
  - **If** `quint`:
    - Calls `what.push("quint")`.
    - Calls `quintChanged.add(b.id)`.
  - If `n.kind` is "story" and `prose`, calls `todo.push(TODO.storyChanged)`.
  - If `n.kind` is "rule", calls `todo.push(...(prose && quint ? [TODO.both] : prose ? [TODO.prose] : quint ? [TODO.quint…`.
  - If `what.length`, calls `add({ action: "changed", kind: n.kind, spec: n.file, key: n.key, what }, todo)`.
- **For const id of gone:**
  - Calls `was.get(id)` (as `b`).
  - Calls `add({ action: "deleted", kind: b.kind, spec: b.file, key: b.key, what: [] }, [b.kind ==…`.
  - If `b.kind` is "rule", calls `quintChanged.add(id)`.
- Calls `specsOf(root, baseline, specDir)` (as `baseSpecs`).
- **For const spec of baseSpecs:**
  - **For const rule of spec.rules:**
    - Calls `dependencies(spec, rule, baseSpecs).filter((d) => quintChanged.has(nodeId(d.spec.file, …` (as `relied`).
    - If `relied.length` is missing or false, reads `continue;`.
    - Calls `after.find((n) => baseId(n) === nodeId(spec.file, rule.key))` (as `now`).
    - If `now` is missing or false, reads `continue;`.
    - Calls `relied.flatMap((d) => [...d.names]).join(", ")` (as `names`).
    - Computes `todo` as ``It relies on ${names}, whose Quint changed or went: check that its sentence is sti…`.
    - Calls `changes.find((c) => c.kind === "rule" && c.spec === now.file && c.key === now.key && c.…` (as `existing`).
    - **If** `existing`:
      - Calls `existing.todo.push(todo)`.
    - **Otherwise:**
      - Calls `changes.push({ action: "changed", kind: "rule", spec: now.file, key: now.key, what: [`r…`.
- Calls `specsOf(root, current, specDir)` (as `specs`).
- Computes `regenerate` as `[]`.
- Calls `Object.keys(current).filter((f) => current[f] !== baseline[f])` (as `edited`).
- Computes `visit` as `(spec: Spec, why: string) => { if (regenerate.some((r) => r.spec === spec.file)) re…`.
- **For const s of specs:**
  - If `edited.includes(s.file)`, calls `visit(s, "edited")`.
- Computes `modules` as `[...new Set(regenerate.map((r) => r.gen.slice(4, -3)).concat(Object.keys(baseline).…`.
- Computes `generatedSuffixes` as `[".ts", ".effect.vibe", ".effect.ts", ".store.ts", ".react.ts", ".conformance.ts"]`.
- Computes `code` as `modules.length === 0 ? [] : codeDirs(root).flatMap((dir) => [`${dir}src`, `${dir}te…`.
- Computes `citations` as `[]`.
- Tries to updates `citations = codeDirs(root).flatMap((dir) => danglingCitations(root, spe…`; if that fails, handles it with ``.
- Returns `{ published: new Date().toISOString(), changes, regenerate, code, citations }`.

*Source: [doc.ts:77–173](../../../../packages/studio/src/doc.ts#L77-L173)*

### `promptFor(m, { check }, limit)`

The sync request for an agent, at most `limit` characters; the whole manifest is in `.studio/manifest.json`. @throws {never}

*Takes `m: Manifest | undefined`, `{ check }: { check: string }`, `limit: number`; returns `string`.*

- Calls `[ "Sync the specs, as AGENTS.md says: story to rules, rule to Quint, changed Quint to p…` (as `head`).
- Returns `head` if `m` is missing or false.
- Computes `lines` as `[ ...m.changes.map((c) => `${SIGN[c.action]} ${c.kind} ${c.kind === "spec" ? c.key …`.
- Computes `text` as ``${head}\n\n${lines.join("\n")}``.
- Returns `text` if `text.length` is at most `limit`.
- Computes `more` as `(n: number) => `\n… and ${n} more in .studio/manifest.json``.
- **For let n = lines.length - 1; n >= 0; n--:**
  - Updates `text = `${head}\n\n${lines.slice(0, n).join("\n")}${more(lines.len…`.
  - Returns `text` if `text.length` is at most `limit`.
- Returns the result of `head.slice(0, limit)`.

*Source: [doc.ts:178–199](../../../../packages/studio/src/doc.ts#L178-L199)*
