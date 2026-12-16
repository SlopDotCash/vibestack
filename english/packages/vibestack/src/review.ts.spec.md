# Module Specification: `review.ts`

- **Source:** `packages/vibestack/src/review.ts` (TypeScript, rev `842bc32e3483`)
- **Coverage:** 61 explained · 0 partial · 0 opaque (61 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Accepted` | `text: string`, `unproved: string[]` — *Intent: Obligations that hold in simulation but that Dafny cannot prove on its own, accepted by a person: per unit, the list, and a fingerprint of the unit's Quint, without its comments, and proof file when they were accepted. A list accepted for another text no longer counts.* | `review.ts:L16` |
| export interface | `ReviewLock` | `version: 1`, `specs: Record<string, Lock>`, `contracts: Record<string, string>`, `unproved: Record<string, Accepted>` | `review.ts:L17` |
| export type | `ReviewSpec` | Pick<Spec, "file" \| "name" \| "preamble" \| "rules" \| "stories" \| "uses"> & Partial<Pick<Spec, "kinds" \| "instances">> | `review.ts:L20` |
| interface | `Dependency` | `spec: ReviewSpec`, `rule: Rule`, `names: Set<string>` — *Intent: A rule whose Quint another rule's Quint relies on, and the names it is relied on for.* | `review.ts:L115` |
| interface | `UseIndex` | `stars: Import[]`, `byName: Map<string, Import[]>`, `byAlias: Map<string, Import[]>` | `review.ts:L136-L140` |
| interface | `DirectDep` | `key: string`, `spec: ReviewSpec`, `rule: Rule`, `names: string[]` | `review.ts:L168` |
| type | `RuleCache` | WeakMap<readonly ReviewSpec[], WeakMap<ReviewSpec, WeakMap<Rule, T>>> | `review.ts:L169` |
| export interface | `Pending` | `where: string`, `rule?: Rule`, `story?: Story`, `lines?: string[]`, `status: keyof typeof ASKS`, `note?: string`, `cited?: string[]` — *Intent: Something a person has to reconcile before the spec can be accepted. `lines` are a story's rules, or a contract's `//@` lines; `cited` is where code cites a changed rule, to read again against it.* | `review.ts:L278` |
| export type | `Lock` | Record<string, string[]> | `review.ts:L299` |

## Behaviors

### `ledgerFile` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(root, loadConfig(root).spec.dir, "lock.json")`.

<details>
<summary>Details & Provenance (`review.ts:L18`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/review.ts:18-18` (offsets `995..1095`, hash `b140152c6106`)

</details>

### `emptyLock` (function)

- **Contract (declared/inferred):** Returns `ReviewLock`

**Execution sequence:**
1. Returns `{ version: 1, specs: {}, contracts: {}, unproved: {} }`.

<details>
<summary>Details & Provenance (`review.ts:L19`, status: explained)</summary>

- Raw return type: `ReviewLock`
- Source span: `packages/vibestack/src/review.ts:19-19` (offsets `1096..1189`, hash `dab8c54caa5c`)

</details>

### `importsOf` (function)

- **Author intent (jsdoc):** Every spec a spec imports: those whose definitions its module takes, and the kinds its instances are of.
- **Inputs:** `spec: ReviewSpec`
- **Contract (declared/inferred):** Returns `Import[]`

**Execution sequence:**
1. Returns `spec.kinds?.length ? [...spec.uses, ...spec.kinds] : spec.uses`.

<details>
<summary>Details & Provenance (`review.ts:L22`, status: explained)</summary>

- Raw return type: `Import[]`
- Source span: `packages/vibestack/src/review.ts:22-22` (offsets `1445..1560`, hash `f4946a91a7f1`)

</details>

### `readReviewLock` (exported function)

- **Author intent (jsdoc):** One versioned ledger owns review and proof acceptance for the entire spec tree. A check reads it once and passes it on.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `ReviewLock`

**Execution sequence:**
1. Sets `specDir` to `loadConfig(root).spec.dir`.
2. Stores as `file`: Calls `path.join(root, specDir, "lock.json")`.
3. **If** `!fs.existsSync(file)`:
   1. Returns result of: Calls `emptyLock()`.
4. Stores as `data`: Calls `JSON.parse(fs.readFileSync(file, "utf8"))`.
5. Sets `object` to `(v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Arra…`.
6. Sets `strings` to `(v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "str…`.
7. Sets `specPrefix` to ``${specDir}/``.
8. Sets `validSpecKey` to `(key: string) => key.startsWith(specPrefix) && key.endsWith(".md") && key.length > …`.
9. **If** `!object(data) || data.version !== 1 || !object(data.specs) || !object(data.cont…`:
   1. **Throws** `new Error(`${specDir}/lock.json has an unsupported version or invalid review re…`.
10. Returns `data`.

<details>
<summary>Details & Provenance (`review.ts:L25-L40`, status: explained)</summary>

- Raw return type: `ReviewLock`
- Source span: `packages/vibestack/src/review.ts:25-40` (offsets `1689..2938`, hash `1ffb3f1140db`)

</details>

### `lockText` (function)

- **Inputs:** `lock: ReviewLock`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `JSON.stringify(lock, null, 2) + "\n"`.

<details>
<summary>Details & Provenance (`review.ts:L42`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/review.ts:42-42` (offsets `2940..3016`, hash `58ef94831dd4`)

</details>

### `changesLedger` (exported function)

- **Author intent (jsdoc):** Whether writing this ledger would change the file on disk, which `check --frozen` refuses.
- **Inputs:** `root: string`, `lock: ReviewLock`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `file`: Calls `ledgerFile(root)`.
2. Returns `!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== lockText(lock)`.

<details>
<summary>Details & Provenance (`review.ts:L44-L47`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/review.ts:44-47` (offsets `3115..3305`, hash `d4f55ae11ba7`)

</details>

### `writeReviewLock` (exported function)

- **Author intent (jsdoc):** Publish all sections together; an interrupted write cannot leave half a ledger, and an unchanged one is left as it is.
- **Inputs:** `root: string`, `lock: ReviewLock`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `changesLedger(root, lock)`:
   1. Calls `writeWhole(ledgerFile(root), lockText(lock))`.

<details>
<summary>Details & Provenance (`review.ts:L49-L51`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/review.ts:49-51` (offsets `3432..3578`, hash `53f01609e0a1`)

</details>

### `proseFingerprint` (function)

- **Author intent (jsdoc):** Prose may be re-wrapped without becoming a different sentence. Code may not: a line break can end a comment.
- **Inputs:** `prose: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `short(prose.replace(/\s+/g, " ").trim())`.

<details>
<summary>Details & Provenance (`review.ts:L53`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/review.ts:53-53` (offsets `3695..3780`, hash `88e5e55542d0`)

</details>

### `fingerprint` (function)

- **Inputs:** `r: Rule`
- **Contract (declared/inferred):** Returns `readonly [string, string]`

**Execution sequence:**
1. Stores as `cached`: Calls `fingerprintCache.get(r)`.
2. **If** `!cached`:
   1. Mutates state: cached = [proseFingerprint(r.prose), short(r.code.split("\n").map((l….
   2. Mutates state: Stores `r` → `cached` in `fingerprintCache`.
3. Returns `cached`.

<details>
<summary>Details & Provenance (`review.ts:L55-L62`, status: explained)</summary>

- Raw return type: `readonly [string, string]`
- Source span: `packages/vibestack/src/review.ts:55-62` (offsets `3854..4144`, hash `cd04db7395be`)

</details>

### `storyKey` (function)

- **Author intent (jsdoc):** A story is recorded under its heading, which no rule's key can be.
- **Inputs:** `s: Story`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``## ${s.title}``.

<details>
<summary>Details & Provenance (`review.ts:L64`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/review.ts:64-64` (offsets `4219..4266`, hash `8e6f68db01fd`)

</details>

### `mentions` (function)

- **Author intent (jsdoc):** The identifiers a piece of Quint mentions, outside comments and strings: `A::n` as a qualified pair, every other one bare.
- **Inputs:** `code: string`
- **Contract (declared/inferred):** Returns `{ bare: Set<string>; qualified: [string, string][]; }`

**Execution sequence:**
1. Sets `qualified` to `[]`.
2. Stores as `rest`: Calls `bare(code).replace(/([A-Za-z_]\w*)\s*::\s*([A-Za-z_]\w*)/g, (_, q, n) => { qualified.pu…`.
3. Returns `{ bare: new Set(rest.match(/[A-Za-z_]\w*/g) ?? []), qualified }`.

<details>
<summary>Details & Provenance (`review.ts:L67-L71`, status: explained)</summary>

- Raw return type: `{ bare: Set<string>; qualified: [string, string][]; }`
- Source span: `packages/vibestack/src/review.ts:67-71` (offsets `4398..4735`, hash `2bdcaf8b3fcf`)

</details>

### `defines` (exported function)

- **Author intent (jsdoc):** The names a rule's Quint defines: its definitions and types, and the variants of its sum types.
- **Inputs:** `rule: Rule`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `cached`: Calls `definesCache.get(rule)`.
2. **If** `cached`:
   1. Returns `cached`.
3. Sets `variants` to `[]`.
4. Sets `typeBody` to `undefined`.
5. Sets `flushType` to `() => { if (!typeBody) return; const joined = typeBody.join("\n"); if (joined.inclu…`.
6. **Loops (for-of)** over `const line of bare(rule.code).split("\n")`:
   1. Stores as `declared`: Calls `line.match(/^\s*(?:pure\s+)?(?:def|val|type|import|var|const)\b/)`.
   2. **If** `declared`:
      1. Calls `flushType()`.
      2. **If** `/^\s*type\s+\w+\s*=/.test(line)`:
         1. Mutates state: typeBody = [line.slice(line.indexOf("=") + 1)].
      3. **[Opaque expression]** `continue;` (`review.ts:L94`).
   3. **If** `typeBody`:
      1. Calls `typeBody.push(line)`.
7. Calls `flushType()`.
8. Mutates state: cached = [...rule.defs, ...variants].
9. Mutates state: Stores `rule` → `cached` in `definesCache`.
10. Returns `cached`.

<details>
<summary>Details & Provenance (`review.ts:L74-L102`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/review.ts:74-102` (offsets `4891..5853`, hash `18da05f3d9c4`)

</details>

### `namesOf` (function)

- **Inputs:** `spec: ReviewSpec`
- **Contract (declared/inferred):** Returns `Map<string, Rule[]>`

**Execution sequence:**
1. Stores as `names`: Calls `definedIn.get(spec)`.
2. **If** `!names`:
   1. Mutates state: names = new Map().
   2. **Loops (for-of)** over `const r of spec.rules`:
      1. **Loops (for-of)** over `const n of defines(r)`:
         1. Mutates state: Stores `n` → `[...(names.get(n) ?? []), r]` in `names`.
   3. Mutates state: Stores `spec` → `names` in `definedIn`.
3. Returns `names`.

<details>
<summary>Details & Provenance (`review.ts:L104-L112`, status: explained)</summary>

- Raw return type: `Map<string, Rule[]>`
- Source span: `packages/vibestack/src/review.ts:104-112` (offsets `5920..6209`, hash `6b16554828d2`)

</details>

### `ruleMentions` (function)

- **Inputs:** `rule: Rule`
- **Contract (declared/inferred):** Returns `{ bare: Set<string>; qualified: [string, string][]; }`

**Execution sequence:**
1. Stores as `found`: Calls `mentionsCache.get(rule)`.
2. **If** `!found`:
   1. Mutates state: found = mentions(rule.code).
   2. Mutates state: Stores `rule` → `found` in `mentionsCache`.
3. Returns `found`.

<details>
<summary>Details & Provenance (`review.ts:L118-L125`, status: explained)</summary>

- Raw return type: `{ bare: Set<string>; qualified: [string, string][]; }`
- Source span: `packages/vibestack/src/review.ts:118-125` (offsets `6476..6711`, hash `a973d80141b9`)

</details>

### `specsByName` (function)

- **Inputs:** `specs: readonly ReviewSpec[]`
- **Contract (declared/inferred):** Returns `Map<string, ReviewSpec>`

**Execution sequence:**
1. Stores as `index`: Calls `specsByNameCache.get(specs)`.
2. **If** `!index`:
   1. Mutates state: index = new Map(specs.map((spec) => [spec.name, spec])).
   2. Mutates state: Stores `specs` → `index` in `specsByNameCache`.
3. Returns `index`.

<details>
<summary>Details & Provenance (`review.ts:L127-L134`, status: explained)</summary>

- Raw return type: `Map<string, ReviewSpec>`
- Source span: `packages/vibestack/src/review.ts:127-134` (offsets `6800..7059`, hash `0510ef79c524`)

</details>

### `usesOf` (function)

- **Inputs:** `spec: ReviewSpec`
- **Contract (declared/inferred):** Returns `UseIndex`

**Execution sequence:**
1. Stores as `index`: Calls `usesIndexCache.get(spec)`.
2. **If** `!index`:
   1. Sets `stars` to `[]`.
   2. Sets `byName` to `new Map<string, Import[]>()`.
   3. Sets `byAlias` to `new Map<string, Import[]>()`.
   4. **Loops (for-of)** over `const u of importsOf(spec)`:
      1. **If** `u.star`:
         1. Calls `stars.push(u)`.
         **Otherwise:**
            1. **Loops (for-of)** over `const n of u.names`:
               1. Stores as `list`: Calls `byName.get(n)`.
               2. **If** `list`:
                  1. Calls `list.push(u)`.
                  **Otherwise:**
                     1. Mutates state: Stores `n` → `[u]` in `byName`.
      2. Sets `alias` to `u.alias ?? u.module`.
      3. Stores as `aliasList`: Calls `byAlias.get(alias)`.
      4. **If** `aliasList`:
         1. Calls `aliasList.push(u)`.
         **Otherwise:**
            1. Mutates state: Stores `alias` → `[u]` in `byAlias`.
   5. Mutates state: index = { stars, byName, byAlias }.
   6. Mutates state: Stores `spec` → `index` in `usesIndexCache`.
3. Returns `index`.

<details>
<summary>Details & Provenance (`review.ts:L142-L166`, status: explained)</summary>

- Raw return type: `UseIndex`
- Source span: `packages/vibestack/src/review.ts:142-166` (offsets `7230..7971`, hash `0cfd400e67fc`)

</details>

### `ruleCacheFor` (function)

- **Inputs:** `root: RuleCache<T>`, `specs: readonly ReviewSpec[]`, `spec: ReviewSpec`
- **Contract (declared/inferred):** Returns `WeakMap<Rule, T>`

**Execution sequence:**
1. Stores as `bySpec`: Calls `root.get(specs)`.
2. **If** `!bySpec`:
   1. Mutates state: Stores `specs` → `bySpec = new WeakMap()` in `root`.
3. Stores as `byRule`: Calls `bySpec.get(spec)`.
4. **If** `!byRule`:
   1. Mutates state: Stores `spec` → `byRule = new WeakMap()` in `bySpec`.
5. Returns `byRule`.

<details>
<summary>Details & Provenance (`review.ts:L173-L179`, status: explained)</summary>

- Raw return type: `WeakMap<Rule, T>`
- Source span: `packages/vibestack/src/review.ts:173-179` (offsets `8277..8586`, hash `7975bf5512a3`)

</details>

### `directDependencies` (function)

- **Inputs:** `spec: ReviewSpec`, `rule: Rule`, `specs: readonly ReviewSpec[]`, `byName: Map<string, ReviewSpec>`
- **Contract (declared/inferred):** Returns `DirectDep[]`

**Execution sequence:**
1. Stores as `byRule`: Calls `ruleCacheFor(directDepsCache, specs, spec)`.
2. Stores as `cached`: Calls `byRule.get(rule)`.
3. **If** `cached`:
   1. Returns `cached`.
4. Sets `homes` to `(from: readonly Import[], n: string) => { const out: (readonly [ReviewSpec, Rule])[…`.
5. Stores as `{ bare: names, qualified }`: Calls `ruleMentions(rule)`.
6. Stores as `sNames`: Calls `namesOf(spec)`.
7. Stores as `sUses`: Calls `usesOf(spec)`.
8. Sets `unqualified` to `(n: string) => { const own = sNames.get(n); if (own) return own.map((x) => [spec, x…`.
9. Sets `edges` to `new Map<string, { spec: ReviewSpec; rule: Rule; names: Set<string> }>()`.
10. Sets `add` to `(n: string, at: readonly (readonly [ReviewSpec, Rule])[]) => { for (const [ds, dr] …`.
11. **Loops (for-of)** over `const n of names`:
   1. Calls `add(n, unqualified(n))`.
12. **Loops (for-of)** over `const [q, n] of qualified`:
   1. Stores as `via`: Calls `sUses.byAlias.get(q)`.
   2. Calls `add(`${q}::${n}`, via ? homes(via, n) : [...unqualified(n), ...homes(importsOf(spec), n…`.
13. **Loops (for-of)** over `const instance of spec.instances ?? []`:
   1. **If** `rule.defs.includes(instance.name)`:
      1. **Loops (for-of)** over `const kind of spec.kinds ?? []`:
         1. Stores as `of`: Calls `byName.get(kind.module)`.
         2. **If** `of && namesOf(of).has(instance.type.split("::").pop()!)`:
            1. Calls `add(instance.type, of.rules.map((x) => [of, x] as const))`.
14. Stores as `result`: Calls `[...edges].map(([key, e]): DirectDep => ({ key, spec: e.spec, rule: e.rule, names: [...…`.
15. Mutates state: Stores `rule` → `result` in `byRule`.
16. Returns `result`.

<details>
<summary>Details & Provenance (`review.ts:L181-L229`, status: explained)</summary>

- Raw return type: `DirectDep[]`
- Source span: `packages/vibestack/src/review.ts:181-229` (offsets `8588..10867`, hash `7520f4e454f5`)

</details>

### `dependencies` (exported function)

- **Author intent (jsdoc):** The rules whose Quint `rule` relies on, directly or through others, in its own spec and in the specs it imports. A bare name is looked up first in the spec that mentions it, then in the specs that one imports with `.*` or by that name; `A::n` only in the spec imported as `A` (or, if no import is called `A`, as a bare name would be). The scan is conservative: an identifier that happens to share a definition's name counts as a use of it.
- **Inputs:** `spec: ReviewSpec`, `rule: Rule`, `specs: readonly ReviewSpec[]`
- **Contract (declared/inferred):** Returns `Dependency[]`

**Execution sequence:**
1. Stores as `byRule`: Calls `ruleCacheFor(dependenciesCache, specs, spec)`.
2. Stores as `cached`: Calls `byRule.get(rule)`.
3. **If** `cached`:
   1. Returns `cached`.
4. Stores as `byName`: Calls `specsByName(specs)`.
5. Sets `found` to `new Map<string, Dependency>()`.
6. Sets `addFound` to `(key: string, ds: ReviewSpec, dr: Rule, names: Iterable<string>): boolean => { if (…`.
7. Sets `visit` to `(s: ReviewSpec, r: Rule) => { for (const edge of directDependencies(s, r, specs, by…`.
8. Calls `visit(spec, rule)`.
9. Sets `result` to `[...found.values()]`.
10. Mutates state: Stores `rule` → `result` in `byRule`.
11. Returns `result`.

<details>
<summary>Details & Provenance (`review.ts:L237-L269`, status: explained)</summary>

- Raw return type: `Dependency[]`
- Source span: `packages/vibestack/src/review.ts:237-269` (offsets `11329..12621`, hash `f61e00291942`)

</details>

### `dependencyFingerprint` (function)

- **Author intent (jsdoc):** One fingerprint for the Quint of every rule a rule relies on; undefined if it relies on none.
- **Inputs:** `deps: Dependency[]`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `deps.length ? short(deps.map((d) => `${d.spec.name} / ${d.rule.key}: ${fingerprint(d.rule…`.

<details>
<summary>Details & Provenance (`review.ts:L271-L272`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/review.ts:271-272` (offsets `12723..12907`, hash `5754f7d1e271`)

</details>

### `showCited` (function)

- **Inputs:** `p: Pending`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `p.cited?.length ? `\n cited by ${p.cited.join(", ")}: read them again against it` : ""`.

<details>
<summary>Details & Provenance (`review.ts:L294`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/review.ts:294-294` (offsets `14246..14374`, hash `3d054d4a2a61`)

</details>

### `showPending` (exported function)

- **Inputs:** `p: Pending`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${p.where}\n ${p.status}${p.note ?? ""}: ${ASKS[p.status]}${showCited(p)}``.

<details>
<summary>Details & Provenance (`review.ts:L295`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/review.ts:295-295` (offsets `14375..14499`, hash `b56f6fe837c6`)

</details>

### `showRecorded` (exported function)

- **Author intent (jsdoc):** An item the check has recorded: what moved, with no request left but to read again what cites it.
- **Inputs:** `p: Pending`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${p.where}\n recorded: ${p.status}${p.note ?? ""}${showCited(p)}``.

<details>
<summary>Details & Provenance (`review.ts:L297`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/review.ts:297-297` (offsets `14605..14721`, hash `21a3b95db00e`)

</details>

### `readLock` (function)

- **Author intent (jsdoc):** A spec's ledger. `locks` remembers the ones read, for a caller that reads many in a row while none of them changes.
- **Inputs:** `root: string`, `file: string`, `locks: Map<string, Lock>`
- **Contract (declared/inferred):** Returns `Lock`

**Execution sequence:**
1. Stores as `known`: Calls `locks.get(file)`.
2. **If** `known`:
   1. Returns `known`.
3. **If** `!loadedLocks.has(locks)`:
   1. Calls `loadedLocks.add(locks)`.
   2. Sets `all` to `readReviewLock(root).specs`.
   3. **Loops (for-of)** over `const [k, value] of Object.entries(all)`:
      1. **If** `!locks.has(k)`:
         1. Mutates state: Stores `k` → `value` in `locks`.
4. Sets `lock` to `locks.get(file) ?? {}`.
5. Mutates state: Stores `file` → `lock` in `locks`.
6. Returns `lock`.

<details>
<summary>Details & Provenance (`review.ts:L302-L313`, status: explained)</summary>

- Raw return type: `Lock`
- Source span: `packages/vibestack/src/review.ts:302-313` (offsets `14945..15367`, hash `5b23d51d835e`)

</details>

### `pendingKey` (exported function)

- **Author intent (jsdoc):** The ledger key an item to reconcile is recorded under.
- **Inputs:** `p: Pending`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `p.rule?.key ?? (p.story ? storyKey(p.story) : p.where.includes(" ") ? p.where.slice(p.whe…`.

<details>
<summary>Details & Provenance (`review.ts:L316`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/review.ts:316-316` (offsets `15431..15600`, hash `b542367d1d25`)

</details>

### `citationLookup` (exported function)

- **Inputs:** `root: string`, `precomputed?: readonly Citation[]`, `bindings: readonly Citation[]`
- **Contract (declared/inferred):** Returns `(file: string, title: string, specs?: readonly ReviewSpec[]) => string[]`

**Execution sequence:**
1. Sets `byRule` to `undefined`.
2. **If** `!byRule`:
   1. Sets `rows` to `[...(precomputed ?? citations(root)), ...bindings]`.
   2. Mutates state: byRule = new Map().
   3. Sets `targets` to `rows.some((row) => row.literalHeading) ? citationTargets(specs ?? readSpecs(root)) …`.
   4. **Loops (for-of)** over `const row of rows`:
      1. Sets `{ spec, at }` to `row`.
      2. Stores as `heading`: Calls `citationHeading(row, targets)`.
      3. Sets `key` to ``${spec}\0${heading}``.
      4. Stores as `locations`: Calls `byRule.get(key)`.
      5. **If** `locations`:
         1. Calls `locations.push(at)`.
         **Otherwise:**
            1. Mutates state: Stores `key` → `[at]` in `byRule`.
3. Returns `byRule.get(`${file}\0${title}`)?.slice() ?? []`.

<details>
<summary>Details & Provenance (`review.ts:L318-L336`, status: explained)</summary>

- Raw return type: `(file: string, title: string, specs?: readonly ReviewSpec[]) => string[]`
- Source span: `packages/vibestack/src/review.ts:318-336` (offsets `15602..16443`, hash `d98a28fed03a`)

</details>

### `pending` (exported function)

- **Author intent (jsdoc):** Stories and rules to reconcile since the review was last recorded. A rule's model is its own Quint and that of every rule it relies on (see `dependencies`), so a change to a helper, a type or an imported definition flags every rule that uses it.
- **Inputs:** `root: string`, `spec: ReviewSpec`, `specs: readonly ReviewSpec[]`, `locks: Map<string, Lock>`, `citedAt: (file: string, title: string, specs?: readonly ReviewSpec[]) => string[]`
- **Contract (declared/inferred):** Returns `Pending[]`

**Execution sequence:**
1. Stores as `lock`: Calls `readLock(root, spec.file, locks)`. *(callee intent: A spec's ledger. `locks` remembers the ones read, for a caller that reads many in a row while none of them changes.)*
2. Sets `out` to `[]`.
3. Stores as `document`: Calls `proseFingerprint(spec.preamble)`. *(callee intent: Prose may be re-wrapped without becoming a different sentence. Code may not: a line break can end a comment.)*
4. **If** `lock["@document"]?.[0] !== document && (spec.preamble.trim() || lock["@document…`:
   1. Calls `out.push({ where: spec.file, status: "document changed", lines: [spec.preamble.trim()] …`.
5. Sets `rulesByStory` to `new Map<string, Rule[]>()`.
6. Sets `ruleKeys` to `new Set<string>()`.
7. **Loops (for-of)** over `const r of spec.rules`:
   1. Calls `ruleKeys.add(r.key)`.
   2. **If** `r.story !== undefined`:
      1. Stores as `list`: Calls `rulesByStory.get(r.story)`.
      2. **If** `list`:
         1. Calls `list.push(r)`.
         **Otherwise:**
            1. Mutates state: Stores `r.story` → `[r]` in `rulesByStory`.
8. Sets `affected` to `(title: string, rules: Rule[]) => [...new Set([ ...rules.flatMap((rule) => [...cite…`.
9. Sets `storyKeys` to `new Set<string>()`.
10. **Loops (for-of)** over `const s of spec.stories`:
   1. Stores as `key`: Calls `storyKey(s)`. *(callee intent: A story is recorded under its heading, which no rule's key can be.)*
   2. Calls `storyKeys.add(key)`.
   3. Sets `storyRules` to `rulesByStory.get(s.title) ?? []`.
   4. Sets `was` to `lock[key]`.
   5. Sets `status` to `!storyRules.length ? "story has no rules" : !was ? "new story" : was[0] !== proseFi…`.
   6. **If** `status`:
      1. Sets `cited` to `status === "story changed" ? affected(s.title, storyRules) : []`.
      2. Calls `out.push({ where: `${spec.file}:${s.line} ${s.title}`, story: s, status, lines: storyRu…`.
11. **Loops (for-of)** over `const rule of spec.rules`:
   1. Stores as `[prose, code]`: Calls `fingerprint(rule)`.
   2. Sets `was` to `lock[rule.key]`.
   3. Sets `deps` to `was ? dependencies(spec, rule, specs) : []`.
   4. Sets `prosed` to `was && was[0] !== prose`.
   5. Sets `relied` to `was && was[2] !== dependencyFingerprint(deps)`.
   6. Sets `modelled` to `was && (was[1] !== code || relied)`.
   7. Sets `status` to `!rule.code.trim() ? "not formalized" : !was ? "new" : prosed && modelled ? "prose a…`.
   8. Sets `note` to `undefined`.
   9. **If** `status && relied`:
      1. Stores as `changed`: Calls `deps.filter((d) => readLock(root, d.spec.file, locks)[d.rule.key]?.[1] !== fingerprint(…`.
      2. Mutates state: note = changed.length ? ` through ${changed.map((d) => `${[...d.na….
   10. **If** `status`:
      1. Stores as `outlet`: Calls `rule.defs.filter((d) => DECLASSIFY.test(d))`.
      2. **If** `outlet.length`:
         1. Mutates state: note = `${note ?? ""}, and declassifies a secret through ${outlet.….
   11. Sets `cited` to `status?.includes("changed") ? affected(rule.story, [rule]) : []`.
   12. **If** `status`:
      1. Calls `out.push({ where: `${spec.file}:${rule.line} ${rule.key}`, rule, status, note, ...cited…`.
12. **Loops (for-of)** over `const key of Object.keys(lock)`:
   1. **If** `key !== "@document" && !ruleKeys.has(key) && !storyKeys.has(key)`:
      1. Calls `out.push({ where: `${spec.file} ${key}`, status: "removed or renamed" })`.
13. Returns `out`.

<details>
<summary>Details & Provenance (`review.ts:L342-L402`, status: explained)</summary>

- Raw return type: `Pending[]`
- Source span: `packages/vibestack/src/review.ts:342-402` (offsets `16705..20309`, hash `226302a7b2d0`)

</details>

### `reviewed` (function)

- **Author intent (jsdoc):** Record every story and rule of a spec as reconciled.
- **Inputs:** `spec: Spec`, `specs: Spec[]`
- **Contract (declared/inferred):** Returns `Lock`

**Execution sequence:**
1. Stores as `entries`: Calls `[ ...spec.stories.map((s) => ({ line: s.line, key: storyKey(s), value: [proseFingerprin…`.
2. Returns `{ "@document": [proseFingerprint(spec.preamble)], ...Object.fromEntries(entries.map((e) =…`.

<details>
<summary>Details & Provenance (`review.ts:L405-L416`, status: explained)</summary>

- Raw return type: `Lock`
- Source span: `packages/vibestack/src/review.ts:405-416` (offsets `20371..21069`, hash `333499db9296`)

</details>

### `acceptReviews` (exported function)

- **Author intent (jsdoc):** Record one spec while preserving the rest of the central ledger.
- **Inputs:** `root: string`, `spec: Spec`, `specs: Spec[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `lock`: Calls `readReviewLock(root)`. *(callee intent: One versioned ledger owns review and proof acceptance for the entire spec tree. A check reads it once and passes it on.)*
2. Mutates state: lock.specs[spec.file] = reviewed(spec, specs).
3. Calls `writeReviewLock(root, lock)`. *(callee intent: Publish all sections together; an interrupted write cannot leave half a ledger, and an unchanged one is left as it is.)*

<details>
<summary>Details & Provenance (`review.ts:L419-L423`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/review.ts:419-423` (offsets `21143..21352`, hash `1e5a4bf9d17c`)

</details>

### `pendingSpecs` (exported function)

- **Author intent (jsdoc):** Deleted specs remain reviewable until the whole snapshot is accepted.
- **Inputs:** `root: string`, `specs: readonly ReviewSpec[]`, `lock: ReviewLock`
- **Contract (declared/inferred):** Returns `Pending[]`

**Execution sequence:**
1. Sets `present` to `new Set(specs.map((s) => s.file))`.
2. Returns result of: Calls `Object.keys(lock.specs).filter((file) => !present.has(file)) .map((file) => ({ where: f…`.

<details>
<summary>Details & Provenance (`review.ts:L426-L430`, status: explained)</summary>

- Raw return type: `Pending[]`
- Source span: `packages/vibestack/src/review.ts:426-430` (offsets `21431..21739`, hash `d6c90e6a0364`)

</details>

### `reviewedLock` (exported function)

- **Author intent (jsdoc):** The ledger that records the exact spec and source snapshot a check checked. Every spec, std/ libraries included, is what a rule's dependencies are fingerprinted against, as `pending` does; only the project's own specs are recorded.
- **Inputs:** `root: string`, `specs: Spec[]`, `src: SrcFile[]`, `lock: ReviewLock`
- **Contract (declared/inferred):** Returns `ReviewLock`

**Execution sequence:**
1. Returns `{ ...lock, specs: Object.fromEntries(specs.filter((spec) => !isStd(spec.file)).map((spec)…`.

<details>
<summary>Details & Provenance (`review.ts:L436-L440`, status: explained)</summary>

- Raw return type: `ReviewLock`
- Source span: `packages/vibestack/src/review.ts:436-440` (offsets `21987..22284`, hash `e3baa6893171`)

</details>

### `parsedSourceFile` (exported function)

- **Inputs:** `file: string`, `code: string`
- **Contract (declared/inferred):** Returns `TS.SourceFile`

**Execution sequence:**
1. Stores as `key`: Calls `sha(file, code)`.
2. Stores as `cached`: Calls `sourceFileCache.get(key)`.
3. **If** `cached`:
   1. Returns `cached`.
4. Stores as `ts`: Calls `tsApi()`.
5. Stores as `sf`: Calls `ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true)`.
6. **If** `sourceFileCache.size >= SOURCE_FILE_CACHE_LIMIT`:
   1. Sets `oldest` to `sourceFileCache.keys().next().value`.
   2. **If** `oldest !== undefined`:
      1. Mutates state: Removes `oldest` from `sourceFileCache`.
7. Mutates state: Stores `key` → `sf` in `sourceFileCache`.
8. Returns `sf`.

<details>
<summary>Details & Provenance (`review.ts:L447-L459`, status: explained)</summary>

- Raw return type: `TS.SourceFile`
- Source span: `packages/vibestack/src/review.ts:447-459` (offsets `22470..22974`, hash `effe59120858`)

</details>

### `contractOf` (function)

- **Author intent (jsdoc):** The contract of a file: every `//@` comment line, under the declarations it sits in (`f: //@ requires …`), so that moving an annotation from one function to another changes it. Keep every line containing `//@`, including an annotation after code on the same line; source validation rejects occurrences in strings or block comments.
- **Inputs:** `file: string`, `code: string`, `absFile?: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `contentKey`: Calls `sha("contract-v1", file, code)`.
2. Stores as `{ value, keep }`: Calls `lasting(`contract-v1 ${absFile ?? file}`, absFile ? [absFile] : [], contentKey)`.
3. **If** `value !== undefined`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `parsed`: Calls `JSON.parse(value)`.
      2. **If** `Array.isArray(parsed) && parsed.every((line) => typeof line === "string")`:
         1. Returns `parsed`.
      **On failure** (`any exception`): handles via `undefined`.
4. Stores as `ts`: Calls `tsApi()`.
5. Stores as `sf`: Calls `parsedSourceFile(file, code)`.
6. Sets `named` to `(n: TS.Node): string | undefined => // A local variable is not a declaration a cont…`.
7. Sets `owners` to `(at: number): string[] => { const chain: string[] = []; for (let n: TS.Node | undef…`.
8. Sets `out` to `[]`.
9. Sets `at` to `0`.
10. **Loops (for-of)** over `const line of code.split("\n")`:
   1. Stores as `text`: Calls `line.trim()`.
   2. **If** `line.includes("//@")`:
      1. Stores as `owner`: Calls `owners(at + line.indexOf("//@")).join(".")`.
      2. Calls `out.push(owner ? `${owner}: ${text}` : text)`.
   3. Mutates state: at += line.length + 1.
11. Calls `keep(JSON.stringify(out))`.
12. Returns `out`.

<details>
<summary>Details & Provenance (`review.ts:L466-L505`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/review.ts:466-505` (offsets `23325..25244`, hash `8d54d032194e`)

</details>

### `contracts` (exported function)

- **Author intent (jsdoc):** The contract of every proved src file, under its path from the root: `src/x.ts`, or `apps/app/src/x.ts` in an owner.
- **Inputs:** `root: string`, `src: SrcFile[]`
- **Contract (declared/inferred):** Returns `Map<string, string[]>`

**Execution sequence:**
1. Returns `new Map(src.filter((u) => u.ts || u.python).map((u) => { let cached = contractCache.get(u…`.

<details>
<summary>Details & Provenance (`review.ts:L508-L515`, status: explained)</summary>

- Raw return type: `Map<string, string[]>`
- Source span: `packages/vibestack/src/review.ts:508-515` (offsets `25424..25762`, hash `f6c69f800f52`)

</details>

### `contractLedger` (function)

- **Author intent (jsdoc):** What the ledger records of every contract: a fingerprint of its lines.
- **Inputs:** `now: ReturnType<typeof contracts>`
- **Contract (declared/inferred):** Returns `{ [k: string]: any; }`

**Execution sequence:**
1. Returns result of: Calls `Object.fromEntries([...now].map(([file, lines]) => [file, short(lines.join("\n"))]))`.

<details>
<summary>Details & Provenance (`review.ts:L517-L518`, status: explained)</summary>

- Raw return type: `{ [k: string]: any; }`
- Source span: `packages/vibestack/src/review.ts:517-518` (offsets `25841..25990`, hash `943fcea60623`)

</details>

### `pendingContracts` (exported function)

- **Author intent (jsdoc):** The `//@` contracts in src/ that are new, changed or gone since the review was last recorded. A file that loses every `//@` is gone.
- **Inputs:** `root: string`, `src: SrcFile[]`, `{ contracts: lock }: ReviewLock`
- **Contract (declared/inferred):** Returns `Pending[]`

**Execution sequence:**
1. Stores as `now`: Calls `contracts(root, src)`. *(callee intent: The contract of every proved src file, under its path from the root: `src/x.ts`, or `apps/app/src/x.ts` in an owner.)*
2. Stores as `ledger`: Calls `contractLedger(now)`. *(callee intent: What the ledger records of every contract: a fingerprint of its lines.)*
3. Sets `out` to `[]`.
4. **Loops (for-of)** over `const [file, lines] of now`:
   1. Sets `status` to `!(file in lock) ? "new contract" : lock[file] !== ledger[file] ? "contract changed"…`.
   2. **If** `status`:
      1. Calls `out.push({ where: file, status, lines })`.
5. **Loops (for-of)** over `const file of Object.keys(lock)`:
   1. **If** `!now.has(file)`:
      1. Calls `out.push({ where: file, status: "contract removed" })`.
6. Returns `out`.

<details>
<summary>Details & Provenance (`review.ts:L521-L531`, status: explained)</summary>

- Raw return type: `Pending[]`
- Source span: `packages/vibestack/src/review.ts:521-531` (offsets `26132..26705`, hash `2db08a7ee623`)

</details>

### `acceptContracts` (exported function)

- **Author intent (jsdoc):** Record the `//@` contract of every proved src file as reconciled.
- **Inputs:** `root: string`, `src: SrcFile[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `lock`: Calls `readReviewLock(root)`. *(callee intent: One versioned ledger owns review and proof acceptance for the entire spec tree. A check reads it once and passes it on.)*
2. Mutates state: lock.contracts = contractLedger(contracts(root, src)).
3. Calls `writeReviewLock(root, lock)`. *(callee intent: Publish all sections together; an interrupted write cannot leave half a ledger, and an unchanged one is left as it is.)*

<details>
<summary>Details & Provenance (`review.ts:L534-L538`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/review.ts:534-538` (offsets `26780..26975`, hash `4e53132366e7`)

</details>

### `moved` (exported function)

- **Author intent (jsdoc):** Both halves of every rule that has moved, the text and rules of every story that has, and the lines of every new or changed contract, so that whoever reconciles them compares rather than guesses.
- **Inputs:** `todo: Pending[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `todo.flatMap(({ where, rule, story, lines, status, note }) => rule && (status === "new"…`.

<details>
<summary>Details & Provenance (`review.ts:L544-L548`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/review.ts:544-548` (offsets `27187..27959`, hash `360dba27d58d`)

</details>

### `writeLedger` (exported function)

- **Inputs:** `root: string`, `ledger: Record<string, Accepted>`, `lock: ReviewLock`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `writeReviewLock(root, { ...lock, unproved: ledger })`. *(callee intent: Publish all sections together; an interrupted write cannot leave half a ledger, and an unchanged one is left as it is.)*

<details>
<summary>Details & Provenance (`review.ts:L550-L552`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/review.ts:550-552` (offsets `27961..28125`, hash `6f726c6b6fe0`)

</details>
