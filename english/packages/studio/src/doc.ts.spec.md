# Module Specification: `doc.ts`

- **Source:** `packages/studio/src/doc.ts` (TypeScript, rev `8c8a228e5583`)
- **Coverage:** 10 explained · 0 partial · 0 opaque (10 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Node` | `id: string`, `file: string`, `key: string`, `kind: "story" \| "rule"`, `parent?: string`, `heading: string`, `prose: string`, `quint: string` — *Intent: A story or rule, in one spec, under the key the review ledger uses (review.ts, `pendingKey`).* | `doc.ts:L13` |
| export type | `Ids` | Record<string, string \| null> — *Intent: Which baseline node each current node is, or null for one added since.* | `doc.ts:L30` |
| export interface | `Change` | `action: "added" \| "deleted" \| "changed"`, `kind: "spec" \| "story" \| "rule"`, `spec: string`, `key: string`, `what: string[]`, `todo: string[]` — *Intent: --- the manifest ---------------------------------------------------------------------------------* | `doc.ts:L34-L43` |
| export interface | `Manifest` | `published: string`, `changes: Change[]`, `regenerate: { spec: string; gen: string; why: string }[]`, `code: string[]`, `citations: string[]` | `doc.ts:L44-L53` |

## Behaviors

### `collapse` (function)

- **Inputs:** `s: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `s.replace(/\s+/g, " ").trim()`.

<details>
<summary>Details & Provenance (`doc.ts:L14`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/doc.ts:14-14` (offsets `897..959`, hash `a9737b797eb5`)

</details>

### `nodesOf` (exported function)

- **Author intent (jsdoc):** The stories and rules of a spec's text; rules before the first story belong to no story.
- **Inputs:** `file: string`, `text: string`
- **Contract (declared/inferred):** Returns `Node[]`

**Execution sequence:**
1. Returns result of: Calls `nodesOfOutline(file, outlineOf(file, text)).flatMap(({ id, key, story, rule, parent }):…`.

<details>
<summary>Details & Provenance (`doc.ts:L17-L27`, status: explained)</summary>

- Raw return type: `Node[]`
- Source span: `packages/studio/src/doc.ts:17-27` (offsets `1057..1726`, hash `2ea4b0c80f85`)

</details>

### `specsOf` (function)

- **Inputs:** `root: string`, `texts: Record<string, string>`, `specDir: string`
- **Contract (declared/inferred):** Returns `Spec[]`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `readSpecs(root, texts)`.
   **On failure** (`any exception`):
      1. Returns result of: Calls `Object.entries(texts).flatMap(([file, text]) => { try { return [parseSpec(root, file, t…`.

<details>
<summary>Details & Provenance (`doc.ts:L70-L74`, status: explained)</summary>

- Raw return type: `Spec[]`
- Source span: `packages/studio/src/doc.ts:70-74` (offsets `3941..4229`, hash `14d72e5e1bd2`)

</details>

### `manifestOf` (exported function)

- **Author intent (jsdoc):** What changed between the specs as the agent last synced them and as they are now, with what each change asks for.
- **Inputs:** `root: string`, `baseline: Record<string, string>`, `current: Record<string, string>`, `ids: Ids`
- **Contract (declared/inferred):** Returns `Manifest`

**Execution sequence:**
1. Stores as `specDir`: Calls `specDirOf(root)`.
2. Stores as `before`: Calls `Object.entries(baseline).flatMap(([f, t]) => nodesOf(f, t))`.
3. Stores as `after`: Calls `Object.entries(current).flatMap(([f, t]) => nodesOf(f, t))`.
4. Sets `was` to `new Map(before.map((n) => [n.id, n]))`.
5. Sets `baseOf` to `(n: Node) => { const b = n.id in ids ? ids[n.id] : n.id; return b === null ? undefi…`.
6. Sets `changes` to `[]`.
7. Sets `add` to `(c: Omit<Change, "todo">, todo: string[]) => changes.push({ ...c, todo })`.
8. **Loops (for-of)** over `const f of Object.keys(current)`:
   1. **If** `!(f in baseline)`:
      1. Calls `add({ action: "added", kind: "spec", spec: f, key: f, what: [] }, ["A new spec: its sto…`.
9. **Loops (for-of)** over `const f of Object.keys(baseline)`:
   1. **If** `!(f in current)`:
      1. Calls `add({ action: "deleted", kind: "spec", spec: f, key: f, what: [] }, ["The spec and proo…`.
10. **Loops (for-of)** over `const [file, text] of Object.entries(current)`:
   1. **If** `file in baseline && text !== baseline[file]`:
      1. Stores as `was`: Calls `outlineOf(file, baseline[file])`.
      2. Stores as `now`: Calls `outlineOf(file, text)`.
      3. **If** `was.title !== now.title || was.body !== now.body`:
         1. Calls `add({ action: "changed", kind: "spec", spec: file, key: file, what: ["title or introduc…`.
11. Sets `byId` to `new Map(after.map((n) => [n.id, n]))`.
12. Sets `baseId` to `(n: Node | undefined) => (n ? baseOf(n)?.id : undefined)`.
13. Sets `group` to `(nodes: Node[], key: (n: Node) => string | undefined, id: (n: Node) => string) => {…`.
14. Stores as `beforeKids`: Calls `group(before, (n) => n.parent ?? n.file, (n) => n.id)`.
15. Sets `shuffled` to `new Set<string>()`.
16. **Loops (for-of)** over `const [k, list] of group(after.filter((n) => baseId(n)), (n) => (n.p…`:
   1. Stores as `original`: Calls `(beforeKids.get(k) ?? []).filter((id) => list.includes(id))`.
   2. **Loops (for-of)** over `const e of edits(original, list.filter((id) => original.incl…`:
      1. **If** `e.op === "+"`:
         1. Calls `shuffled.add(e.item)`.
17. Sets `gone` to `new Set(before.map((n) => n.id))`.
18. Sets `quintChanged` to `new Set<string>()`.
19. **Loops (for-of)** over `const n of after`:
   1. Stores as `b`: Calls `baseOf(n)`.
   2. **If** `!b`:
      1. Calls `add({ action: "added", kind: n.kind, spec: n.file, key: n.key, what: [] }, [n.kind === …`.
      2. **[Opaque expression]** `continue;` (`doc.ts:L115`).
   3. Mutates state: Removes `b.id` from `gone`.
   4. Sets `what` to `[]`.
   5. Sets `todo` to `[]`.
   6. **If** `b.heading !== n.heading`:
      1. Calls `what.push(`renamed from "${b.heading}"`)`.
      2. Calls `todo.push(TODO.renamed)`.
   7. **If** `b.file !== n.file`:
      1. Calls `what.push(`moved from ${b.file}`)`.
      2. Calls `todo.push(TODO.respec)`.
   8. Sets `parentBase` to `n.parent ? baseId(byId.get(n.parent)) : undefined`.
   9. **If** `n.kind === "rule" && b.file === n.file && parentBase !== b.parent`:
      1. Calls `what.push(`moved from "${was.get(b.parent!)?.heading ?? "the top"}"`)`.
      2. Calls `todo.push(TODO.regrouped)`.
      **Otherwise:**
         1. **If** `shuffled.has(b.id)`:
            1. Calls `what.push("reordered")`.
   10. Sets `prose` to `b.prose !== n.prose`.
   11. Sets `quint` to `b.quint !== n.quint`.
   12. **If** `prose`:
      1. Calls `what.push(n.kind === "story" ? "text" : "prose")`.
   13. **If** `quint`:
      1. Calls `what.push("quint")`.
      2. Calls `quintChanged.add(b.id)`.
   14. **If** `n.kind === "story" && prose`:
      1. Calls `todo.push(TODO.storyChanged)`.
   15. **If** `n.kind === "rule"`:
      1. Calls `todo.push(...(prose && quint ? [TODO.both] : prose ? [TODO.prose] : quint ? [TODO.quint…`.
   16. **If** `what.length`:
      1. Calls `add({ action: "changed", kind: n.kind, spec: n.file, key: n.key, what }, todo)`.
20. **Loops (for-of)** over `const id of gone`:
   1. Stores as `b`: Calls `was.get(id)`.
   2. Calls `add({ action: "deleted", kind: b.kind, spec: b.file, key: b.key, what: [] }, [b.kind ==…`.
   3. **If** `b.kind === "rule"`:
      1. Calls `quintChanged.add(id)`.
21. Stores as `baseSpecs`: Calls `specsOf(root, baseline, specDir)`.
22. **Loops (for-of)** over `const spec of baseSpecs`:
   1. **Loops (for-of)** over `const rule of spec.rules`:
      1. Stores as `relied`: Calls `dependencies(spec, rule, baseSpecs).filter((d) => quintChanged.has(nodeId(d.spec.file, …`.
      2. **If** `!relied.length`:
         1. **[Opaque expression]** `continue;` (`doc.ts:L142`).
      3. Stores as `now`: Calls `after.find((n) => baseId(n) === nodeId(spec.file, rule.key))`.
      4. **If** `!now`:
         1. **[Opaque expression]** `continue;` (`doc.ts:L144`).
      5. Stores as `names`: Calls `relied.flatMap((d) => [...d.names]).join(", ")`.
      6. Sets `todo` to ``It relies on ${names}, whose Quint changed or went: check that its sentence is sti…`.
      7. Stores as `existing`: Calls `changes.find((c) => c.kind === "rule" && c.spec === now.file && c.key === now.key && c.…`.
      8. **If** `existing`:
         1. Calls `existing.todo.push(todo)`.
         **Otherwise:**
            1. Calls `changes.push({ action: "changed", kind: "rule", spec: now.file, key: now.key, what: [`r…`.
23. Stores as `specs`: Calls `specsOf(root, current, specDir)`.
24. Sets `regenerate` to `[]`.
25. Stores as `edited`: Calls `Object.keys(current).filter((f) => current[f] !== baseline[f])`.
26. Sets `visit` to `(spec: Spec, why: string) => { if (regenerate.some((r) => r.spec === spec.file)) re…`.
27. **Loops (for-of)** over `const s of specs`:
   1. **If** `edited.includes(s.file)`:
      1. Calls `visit(s, "edited")`.
28. Sets `modules` to `[...new Set(regenerate.map((r) => r.gen.slice(4, -3)).concat(Object.keys(baseline).…`.
29. Sets `generatedSuffixes` to `[".ts", ".effect.vibe", ".effect.ts", ".store.ts", ".react.ts", ".conformance.ts"]`.
30. Sets `code` to `modules.length === 0 ? [] : codeDirs(root).flatMap((dir) => [`${dir}src`, `${dir}te…`.
31. Sets `citations` to `[]`.
32. **Runs protected scope** with failure handling:
   1. Mutates state: citations = codeDirs(root).flatMap((dir) => danglingCitations(root, spe….
   **On failure** (`any exception`): handles via `undefined`.
33. Returns `{ published: new Date().toISOString(), changes, regenerate, code, citations }`.

<details>
<summary>Details & Provenance (`doc.ts:L77-L173`, status: explained)</summary>

- Raw return type: `Manifest`
- Source span: `packages/studio/src/doc.ts:77-173` (offsets `4352..11051`, hash `9a94cb617125`)

</details>

### `promptFor` (exported function)

- **Author intent (jsdoc):** The sync request for an agent, at most `limit` characters; the whole manifest is in `.studio/manifest.json`. @throws {never}
- **Inputs:** `m: Manifest | undefined`, `{ check }: { check: string }`, `limit: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `head`: Calls `[ "Sync the specs, as AGENTS.md says: story to rules, rule to Quint, changed Quint to p…`.
2. **If** `!m`:
   1. Returns `head`.
3. Sets `lines` to `[ ...m.changes.map((c) => `${SIGN[c.action]} ${c.kind} ${c.kind === "spec" ? c.key …`.
4. Sets `text` to ``${head}\n\n${lines.join("\n")}``.
5. **If** `text.length <= limit`:
   1. Returns `text`.
6. Sets `more` to `(n: number) => `\n… and ${n} more in .studio/manifest.json``.
7. **Loops (for)** over `let n = lines.length - 1; n >= 0; n--`:
   1. Mutates state: text = `${head}\n\n${lines.slice(0, n).join("\n")}${more(lines.len….
   2. **If** `text.length <= limit`:
      1. Returns `text`.
8. Returns result of: Calls `head.slice(0, limit)`.

<details>
<summary>Details & Provenance (`doc.ts:L178-L199`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/doc.ts:178-199` (offsets `11286..12899`, hash `1ea2c98f6c99`)

</details>
