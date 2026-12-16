# review.ts

*Source: [packages/vibestack/src/review.ts](../../../../packages/vibestack/src/review.ts) · TypeScript · rev `842bc32e3483`*

## Types & Contracts

- **`Accepted`** *(interface)* — Obligations that hold in simulation but that Dafny cannot prove on its own, accepted by a person: per unit, the list, and a fingerprint of the unit's Quint, without its comments, and proof file when they were accepted. A list accepted for another text no longer counts. (`text: string`, `unproved: string[]`) · [review.ts:16](../../../../packages/vibestack/src/review.ts#L16)
- **`ReviewLock`** *(interface)* — `version: 1`, `specs: Record<string, Lock>`, `contracts: Record<string, string>`, `unproved: Record<string, Accepted>` · [review.ts:17](../../../../packages/vibestack/src/review.ts#L17)
- **`ReviewSpec`** *(type)* — Pick<Spec, "file" | "name" | "preamble" | "rules" | "stories" | "uses"> & Partial<Pick<Spec, "kinds" | "instances">> · [review.ts:20](../../../../packages/vibestack/src/review.ts#L20)
- **`Dependency`** *(interface)* — A rule whose Quint another rule's Quint relies on, and the names it is relied on for. (`spec: ReviewSpec`, `rule: Rule`, `names: Set<string>`) · [review.ts:115](../../../../packages/vibestack/src/review.ts#L115)
- **`UseIndex`** *(interface)* — `stars: Import[]`, `byName: Map<string, Import[]>`, `byAlias: Map<string, Import[]>` · [review.ts:136–140](../../../../packages/vibestack/src/review.ts#L136-L140)
- **`DirectDep`** *(interface)* — `key: string`, `spec: ReviewSpec`, `rule: Rule`, `names: string[]` · [review.ts:168](../../../../packages/vibestack/src/review.ts#L168)
- **`RuleCache`** *(type)* — WeakMap<readonly ReviewSpec[], WeakMap<ReviewSpec, WeakMap<Rule, T>>> · [review.ts:169](../../../../packages/vibestack/src/review.ts#L169)
- **`Pending`** *(interface)* — Something a person has to reconcile before the spec can be accepted. `lines` are a story's rules, or a contract's `//@` lines; `cited` is where code cites a changed rule, to read again against it. (`where: string`, `rule?: Rule`, `story?: Story`, `lines?: string[]`, `status: keyof typeof ASKS`, `note?: string`, `cited?: string[]`) · [review.ts:278](../../../../packages/vibestack/src/review.ts#L278)
- **`Lock`** *(type)* — Record<string, string[]> · [review.ts:299](../../../../packages/vibestack/src/review.ts#L299)

## Behavior

### `ledgerFile(root)`

*Takes `root` (`string`).*

Returns the result of `path.join(root, loadConfig(root).spec.dir, "lock.json")`.

*Source: [review.ts:18](../../../../packages/vibestack/src/review.ts#L18)*

### `emptyLock()`

*Returns `ReviewLock`.*

Returns `{ version: 1, specs: {}, contracts: {}, unproved: {} }`.

*Source: [review.ts:19](../../../../packages/vibestack/src/review.ts#L19)*

### `importsOf(spec)`

Every spec a spec imports: those whose definitions its module takes, and the kinds its instances are of.

*Takes `spec` (`ReviewSpec`); returns `Import[]`.*

Returns `spec.kinds?.length ? [...spec.uses, ...spec.kinds] : spec.uses`.

*Source: [review.ts:22](../../../../packages/vibestack/src/review.ts#L22)*

### `readReviewLock(root)`

One versioned ledger owns review and proof acceptance for the entire spec tree. A check reads it once and passes it on.

*Takes `root` (`string`); returns `ReviewLock`.*

- Sets `specDir` to `loadConfig(root).spec.dir`.
- Calls `path.join(root, specDir, "lock.json")` (as `file`).
- If `!fs.existsSync(file)`, returns the result of `emptyLock()`.
- Calls `JSON.parse(fs.readFileSync(file, "utf8"))` (as `data`).
- Sets `object` to `(v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Arra…`.
- Sets `strings` to `(v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "str…`.
- Sets `specPrefix` to ``${specDir}/``.
- Sets `validSpecKey` to `(key: string) => key.startsWith(specPrefix) && key.endsWith(".md") && key.length > …`.
- Throws `Error` if `!object(data)` or `data.version` is not `1` or `!object(data.specs)` or `!object(data.contracts)` or `!object(data.unproved)` or `Object.entries(data.spec…`.
- Returns `data`.

*Source: [review.ts:25–40](../../../../packages/vibestack/src/review.ts#L25-L40)*

### `lockText(lock)`

*Takes `lock` (`ReviewLock`); returns `string`.*

Returns `JSON.stringify(lock, null, 2) + "\n"`.

*Source: [review.ts:42](../../../../packages/vibestack/src/review.ts#L42)*

### `changesLedger(root, lock)`

Whether writing this ledger would change the file on disk, which `check --frozen` refuses.

*Takes `root` (`string`) and `lock` (`ReviewLock`); returns `boolean`.*

Calls `ledgerFile(root)` (as `file`), then returns `!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== lockText(lock)`.

*Source: [review.ts:44–47](../../../../packages/vibestack/src/review.ts#L44-L47)*

### `writeReviewLock(root, lock)`

Publish all sections together; an interrupted write cannot leave half a ledger, and an unchanged one is left as it is.

*Takes `root` (`string`) and `lock` (`ReviewLock`).*

If `changesLedger(root, lock)`, calls `writeWhole(ledgerFile(root), lockText(lock))`.

*Source: [review.ts:49–51](../../../../packages/vibestack/src/review.ts#L49-L51)*

### `proseFingerprint(prose)`

Prose may be re-wrapped without becoming a different sentence. Code may not: a line break can end a comment.

*Takes `prose` (`string`).*

Returns the result of `short(prose.replace(/\s+/g, " ").trim())`.

*Source: [review.ts:53](../../../../packages/vibestack/src/review.ts#L53)*

### `fingerprint(r)`

*Takes `r` (`Rule`); returns `readonly [string, string]`.*

- Calls `fingerprintCache.get(r)` (as `cached`).
- **If** `cached` is missing or false:
  - Updates `cached = [proseFingerprint(r.prose), short(r.code.split("\n").map((l…`.
  - Saves `r` in `fingerprintCache`.
- Returns `cached`.

*Source: [review.ts:55–62](../../../../packages/vibestack/src/review.ts#L55-L62)*

### `storyKey(s)`

A story is recorded under its heading, which no rule's key can be.

*Takes `s` (`Story`); returns `string`.*

Returns ``## ${s.title}``.

*Source: [review.ts:64](../../../../packages/vibestack/src/review.ts#L64)*

### `mentions(code)`

The identifiers a piece of Quint mentions, outside comments and strings: `A::n` as a qualified pair, every other one bare.

*Takes `code` (`string`); returns `{ bare: Set<string>; qualified: [string, string][]; }`.*

Sets `qualified` to `[]`, calls `bare(code).replace(/([A-Za-z_]\w*)\s*::\s*([A-Za-z_]\w*)/g, (_, q, n) => { qualified.pu…` (as `rest`), and returns `{ bare: new Set(rest.match(/[A-Za-z_]\w*/g) ?? []), qualified }`.

*Source: [review.ts:67–71](../../../../packages/vibestack/src/review.ts#L67-L71)*

### `defines(rule)`

The names a rule's Quint defines: its definitions and types, and the variants of its sum types.

*Takes `rule` (`Rule`); returns `string[]`.*

- Calls `definesCache.get(rule)` (as `cached`).
- Returns `cached` if `cached`.
- Sets `variants` to `[]`.
- Sets `typeBody` to `undefined`.
- Sets `flushType` to `() => { if (!typeBody) return; const joined = typeBody.join("\n"); if (joined.inclu…`.
- **For each `line` in `bare(rule.code).split("\n")`:**
  - Calls `line.match(/^\s*(?:pure\s+)?(?:def|val|type|import|var|const)\b/)` (as `declared`).
  - **If** `declared`:
    - Calls `flushType()`.
    - If `/^\s*type\s+\w+\s*=/.test(line)`, updates `typeBody = [line.slice(line.indexOf("=") + 1)]`.
    - Skips to the next iteration.
  - If `typeBody`, appends `line` to `typeBody`.
- Calls `flushType()`.
- Updates `cached = [...rule.defs, ...variants]`.
- Saves `rule` in `definesCache`.
- Returns `cached`.

*Source: [review.ts:74–102](../../../../packages/vibestack/src/review.ts#L74-L102)*

### `namesOf(spec)`

*Takes `spec` (`ReviewSpec`); returns `Map<string, Rule[]>`.*

- Calls `definedIn.get(spec)` (as `names`).
- **If** `names` is missing or false:
  - Updates `names = new Map()`.
  - **For each `r` in `spec.rules`:**
    - **For each `n` in `defines(r)`:**
      - Saves `n` in `names`.
  - Saves `spec` in `definedIn`.
- Returns `names`.

*Source: [review.ts:104–112](../../../../packages/vibestack/src/review.ts#L104-L112)*

### `ruleMentions(rule)`

*Takes `rule` (`Rule`); returns `{ bare: Set<string>; qualified: [string, string][]; }`.*

- Calls `mentionsCache.get(rule)` (as `found`).
- **If** `found` is missing or false:
  - Updates `found = mentions(rule.code)`.
  - Saves `rule` in `mentionsCache`.
- Returns `found`.

*Source: [review.ts:118–125](../../../../packages/vibestack/src/review.ts#L118-L125)*

### `specsByName(specs)`

*Takes `specs` (`readonly ReviewSpec[]`); returns `Map<string, ReviewSpec>`.*

- Calls `specsByNameCache.get(specs)` (as `index`).
- **If** `index` is missing or false:
  - Updates `index = new Map(specs.map((spec) => [spec.name, spec]))`.
  - Saves `specs` in `specsByNameCache`.
- Returns `index`.

*Source: [review.ts:127–134](../../../../packages/vibestack/src/review.ts#L127-L134)*

### `usesOf(spec)`

*Takes `spec` (`ReviewSpec`); returns `UseIndex`.*

- Calls `usesIndexCache.get(spec)` (as `index`).
- **If** `index` is missing or false:
  - Sets `stars` to `[]`.
  - Sets `byName` to `new Map<string, Import[]>()`.
  - Sets `byAlias` to `new Map<string, Import[]>()`.
  - **For each `u` in `importsOf(spec)`:**
    - **If** `u.star`:
      - Appends `u` to `stars`.
    - **Otherwise:**
      - **For each `n` in `u.names`:**
        - Calls `byName.get(n)` (as `list`).
        - **If** `list`:
          - Appends `u` to `list`.
        - **Otherwise:**
          - Saves `n` in `byName`.
    - Sets `alias` to `u.alias ?? u.module`.
    - Calls `byAlias.get(alias)` (as `aliasList`).
    - **If** `aliasList`:
      - Appends `u` to `aliasList`.
    - **Otherwise:**
      - Saves `alias` in `byAlias`.
  - Updates `index = { stars, byName, byAlias }`.
  - Saves `spec` in `usesIndexCache`.
- Returns `index`.

*Source: [review.ts:142–166](../../../../packages/vibestack/src/review.ts#L142-L166)*

### `ruleCacheFor(root, specs, spec)`

*Takes `root` (`RuleCache<T>`), `specs` (`readonly ReviewSpec[]`), and `spec` (`ReviewSpec`); returns `WeakMap<Rule, T>`.*

- Calls `root.get(specs)` (as `bySpec`).
- If `bySpec` is missing or false, saves `specs` in `root`.
- Calls `bySpec.get(spec)` (as `byRule`).
- If `byRule` is missing or false, saves `spec` in `bySpec`.
- Returns `byRule`.

*Source: [review.ts:173–179](../../../../packages/vibestack/src/review.ts#L173-L179)*

### `directDependencies(spec, rule, specs, byName)`

*Takes `spec` (`ReviewSpec`), `rule` (`Rule`), `specs` (`readonly ReviewSpec[]`), and `byName` (`Map<string, ReviewSpec>`); returns `DirectDep[]`.*

- Calls `ruleCacheFor(directDepsCache, specs, spec)` (as `byRule`).
- Calls `byRule.get(rule)` (as `cached`).
- Returns `cached` if `cached`.
- Sets `homes` to `(from: readonly Import[], n: string) => { const out: (readonly [ReviewSpec, Rule])[…`.
- Calls `ruleMentions(rule)` (as `{ bare: names, qualified }`).
- Calls `namesOf(spec)` (as `sNames`).
- Calls `usesOf(spec)` (as `sUses`).
- Sets `unqualified` to `(n: string) => { const own = sNames.get(n); if (own) return own.map((x) => [spec, x…`.
- Sets `edges` to `new Map<string, { spec: ReviewSpec; rule: Rule; names: Set<string> }>()`.
- Sets `add` to `(n: string, at: readonly (readonly [ReviewSpec, Rule])[]) => { for (const [ds, dr] …`.
- **For each `n` in `names`:**
  - Calls `add(n, unqualified(n))`.
- **For each `[q, n]` in `qualified`:**
  - Calls `sUses.byAlias.get(q)` (as `via`).
  - Calls `add(`${q}::${n}`, via ? homes(via, n) : [...unqualified(n), ...homes(importsOf(spec), n…`.
- **For each `instance` in `spec.instances ?? []`:**
  - **If** `rule.defs.includes(instance.name)`:
    - **For each `kind` in `spec.kinds ?? []`:**
      - Calls `byName.get(kind.module)` (as `of`).
      - If `of` and `namesOf(of).has(instance.type.split("::").pop()!)`, calls `add(instance.type, of.rules.map((x) => [of, x] as const))`.
- Calls `[...edges].map(([key, e]): DirectDep => ({ key, spec: e.spec, rule: e.rule, names: [...…` (as `result`).
- Saves `rule` in `byRule`.
- Returns `result`.

*Source: [review.ts:181–229](../../../../packages/vibestack/src/review.ts#L181-L229)*

### `dependencies(spec, rule, specs)`

The rules whose Quint `rule` relies on, directly or through others, in its own spec and in the specs it imports. A bare name is looked up first in the spec that mentions it, then in the specs that one imports with `.*` or by that name; `A::n` only in the spec imported as `A` (or, if no import is called `A`, as a bare name would be). The scan is conservative: an identifier that happens to share a definition's name counts as a use of it.

*Takes `spec` (`ReviewSpec`), `rule` (`Rule`), and `specs` (`readonly ReviewSpec[]`); returns `Dependency[]`.*

- Calls `ruleCacheFor(dependenciesCache, specs, spec)` (as `byRule`).
- Calls `byRule.get(rule)` (as `cached`).
- Returns `cached` if `cached`.
- Calls `specsByName(specs)` (as `byName`).
- Sets `found` to `new Map<string, Dependency>()`.
- Sets `addFound` to `(key: string, ds: ReviewSpec, dr: Rule, names: Iterable<string>): boolean => { if (…`.
- Sets `visit` to `(s: ReviewSpec, r: Rule) => { for (const edge of directDependencies(s, r, specs, by…`.
- Calls `visit(spec, rule)`.
- Sets `result` to `[...found.values()]`.
- Saves `rule` in `byRule`.
- Returns `result`.

*Source: [review.ts:237–269](../../../../packages/vibestack/src/review.ts#L237-L269)*

### `dependencyFingerprint(deps)`

One fingerprint for the Quint of every rule a rule relies on; undefined if it relies on none.

*Takes `deps` (`Dependency[]`).*

Returns `deps.length ? short(deps.map((d) => `${d.spec.name} / ${d.rule.key}: ${fingerprint(d.rule…`.

*Source: [review.ts:271–272](../../../../packages/vibestack/src/review.ts#L271-L272)*

### `showCited(p)`

*Takes `p` (`Pending`); returns `string`.*

Returns `p.cited?.length ? `\n cited by ${p.cited.join(", ")}: read them again against it` : ""`.

*Source: [review.ts:294](../../../../packages/vibestack/src/review.ts#L294)*

### `showPending(p)`

*Takes `p` (`Pending`); returns `string`.*

Returns ``${p.where}\n ${p.status}${p.note ?? ""}: ${ASKS[p.status]}${showCited(p)}``.

*Source: [review.ts:295](../../../../packages/vibestack/src/review.ts#L295)*

### `showRecorded(p)`

An item the check has recorded: what moved, with no request left but to read again what cites it.

*Takes `p` (`Pending`); returns `string`.*

Returns ``${p.where}\n recorded: ${p.status}${p.note ?? ""}${showCited(p)}``.

*Source: [review.ts:297](../../../../packages/vibestack/src/review.ts#L297)*

### `readLock(root, file, locks)`

A spec's ledger. `locks` remembers the ones read, for a caller that reads many in a row while none of them changes.

*Takes `root` (`string`), `file` (`string`), and `locks` (`Map<string, Lock>`); returns `Lock`.*

- Calls `locks.get(file)` (as `known`).
- Returns `known` if `known`.
- **If** `loadedLocks` does not contain `locks`:
  - Calls `loadedLocks.add(locks)`.
  - Sets `all` to `readReviewLock(root).specs`.
  - **For each `[k, value]` in `Object.entries(all)`:**
    - If `locks` does not contain `k`, saves `k` in `locks`.
- Sets `lock` to `locks.get(file) ?? {}`.
- Saves `file` in `locks`.
- Returns `lock`.

*Source: [review.ts:302–313](../../../../packages/vibestack/src/review.ts#L302-L313)*

### `pendingKey(p)`

The ledger key an item to reconcile is recorded under.

*Takes `p` (`Pending`); returns `string`.*

Returns `p.rule?.key ?? (p.story ? storyKey(p.story) : p.where.includes(" ") ? p.where.slice(p.whe…`.

*Source: [review.ts:316](../../../../packages/vibestack/src/review.ts#L316)*

### `citationLookup(root, precomputed?, bindings?)`

*Takes `root` (`string`), optional `precomputed` (`readonly Citation[]`), and optional `bindings` (`readonly Citation[]`); returns `(file: string, title: string, specs?: readonly ReviewSpec[]) => string[]`.*

- Sets `byRule` to `undefined`.
- **If** `byRule` is missing or false:
  - Sets `rows` to `[...(precomputed ?? citations(root)), ...bindings]`.
  - Updates `byRule = new Map()`.
  - Sets `targets` to `rows.some((row) => row.literalHeading) ? citationTargets(specs ?? readSpecs(root)) …`.
  - **For each `row` in `rows`:**
    - Sets `{ spec, at }` to `row`.
    - Calls `citationHeading(row, targets)` (as `heading`).
    - Sets `key` to ``${spec}\0${heading}``.
    - Calls `byRule.get(key)` (as `locations`).
    - **If** `locations`:
      - Appends `at` to `locations`.
    - **Otherwise:**
      - Saves `key` in `byRule`.
- Returns `byRule.get(`${file}\0${title}`)?.slice() ?? []`.

*Source: [review.ts:318–336](../../../../packages/vibestack/src/review.ts#L318-L336)*

### `pending(root, spec, specs?, locks?, citedAt?)`

Stories and rules to reconcile since the review was last recorded. A rule's model is its own Quint and that of every rule it relies on (see `dependencies`), so a change to a helper, a type or an imported definition flags every rule that uses it.

*Takes `root` (`string`), `spec` (`ReviewSpec`), optional `specs` (`readonly ReviewSpec[]`), optional `locks` (`Map<string, Lock>`), and optional `citedAt` (`(file: string, title: string, specs?: readonly ReviewSpec[]) => string[]`); returns `Pending[]`.*

- Calls `readLock(root, spec.file, locks)` — A spec's ledger. `locks` remembers the ones read, for a caller that reads many in a row while none of them changes. (as `lock`).
- Sets `out` to `[]`.
- Calls `proseFingerprint(spec.preamble)` — Prose may be re-wrapped without becoming a different sentence. Code may not: a line break can end a comment. (as `document`).
- If `lock["@document"]?.[0]` is not `document` and `spec.preamble.trim()` or `lock["@document"]`, appends `{ where: spec.file, status: "document changed", lines: [spe…` to `out`.
- Sets `rulesByStory` to `new Map<string, Rule[]>()`.
- Sets `ruleKeys` to `new Set<string>()`.
- **For each `r` in `spec.rules`:**
  - Calls `ruleKeys.add(r.key)`.
  - **If** `r.story` is present:
    - Calls `rulesByStory.get(r.story)` (as `list`).
    - **If** `list`:
      - Appends `r` to `list`.
    - **Otherwise:**
      - Saves `r.story` in `rulesByStory`.
- Sets `affected` to `(title: string, rules: Rule[]) => [...new Set([ ...rules.flatMap((rule) => [...cite…`.
- Sets `storyKeys` to `new Set<string>()`.
- **For each `s` in `spec.stories`:**
  - Calls `storyKey(s)` — A story is recorded under its heading, which no rule's key can be. (as `key`).
  - Calls `storyKeys.add(key)`.
  - Sets `storyRules` to `rulesByStory.get(s.title) ?? []`.
  - Sets `was` to `lock[key]`.
  - Sets `status` to `"story has no rules"` when `storyRules.length` is missing or false, otherwise `!was ? "new story" : was[0] !== proseFi…`.
  - **If** `status`:
    - Sets `cited` to `affected(s.title, storyRules)` when `status` is "story changed", otherwise `[]`.
    - Appends `{ where: `${spec.file}:${s.line} ${s.title}`, story: s, sta…` to `out`.
- **For each `rule` in `spec.rules`:**
  - Calls `fingerprint(rule)` (as `[prose, code]`).
  - Sets `was` to `lock[rule.key]`.
  - Sets `deps` to `dependencies(spec, rule, specs)` when `was`, otherwise `[]`.
  - Sets `prosed` to `was && was[0] !== prose`.
  - Sets `relied` to `was && was[2] !== dependencyFingerprint(deps)`.
  - Sets `modelled` to `was && (was[1] !== code || relied)`.
  - Sets `status` to `"not formalized"` when `!rule.code.trim()`, otherwise `!was ? "new" : prosed && modelled ? "prose a…`.
  - Sets `note` to `undefined`.
  - **If** `status` and `relied`:
    - Calls `deps.filter((d) => readLock(root, d.spec.file, locks)[d.rule.key]?.[1] !== fingerprint(…` (as `changed`).
    - Updates `note = changed.length ? ` through ${changed.map((d) => `${[...d.na…`.
  - **If** `status`:
    - Calls `rule.defs.filter((d) => DECLASSIFY.test(d))` (as `outlet`).
    - If `outlet.length`, updates `note = `${note ?? ""}, and declassifies a secret through ${outlet.…`.
  - Sets `cited` to `affected(rule.story, [rule])` when `status?.includes("changed")`, otherwise `[]`.
  - If `status`, appends `{ where: `${spec.file}:${rule.line} ${rule.key}`, rule, sta…` to `out`.
- **For each `key` in `Object.keys(lock)`:**
  - If `key` is not "@document" and `ruleKeys` does not contain `key` and `storyKeys` does not contain `key`, appends `{ where: `${spec.file} ${key}`, status: "removed or renamed…` to `out`.
- Returns `out`.

*Source: [review.ts:342–402](../../../../packages/vibestack/src/review.ts#L342-L402)*

### `reviewed(spec, specs)`

Record every story and rule of a spec as reconciled.

*Takes `spec` (`Spec`) and `specs` (`Spec[]`); returns `Lock`.*

Calls `[ ...spec.stories.map((s) => ({ line: s.line, key: storyKey(s), value: [proseFingerprin…` (as `entries`), then returns `{ "@document": [proseFingerprint(spec.preamble)], ...Object.fromEntries(entries.map((e) =…`.

*Source: [review.ts:405–416](../../../../packages/vibestack/src/review.ts#L405-L416)*

### `acceptReviews(root, spec, specs?)`

Record one spec while preserving the rest of the central ledger.

*Takes `root` (`string`), `spec` (`Spec`), and optional `specs` (`Spec[]`).*

Calls `readReviewLock(root)` — One versioned ledger owns review and proof acceptance for the entire spec tree. A check reads it once and passes it on. (as `lock`), updates `lock.specs[spec.file] = reviewed(spec, specs)`, and calls `writeReviewLock(root, lock)` — Publish all sections together; an interrupted write cannot leave half a ledger, and an unchanged one is left as it is.

*Source: [review.ts:419–423](../../../../packages/vibestack/src/review.ts#L419-L423)*

### `pendingSpecs(root, specs, lock?)`

Deleted specs remain reviewable until the whole snapshot is accepted.

*Takes `root` (`string`), `specs` (`readonly ReviewSpec[]`), and optional `lock` (`ReviewLock`); returns `Pending[]`.*

Sets `present` to `new Set(specs.map((s) => s.file))`, then returns the result of `Object.keys(lock.specs).filter((file) => !present.has(file)) .map((file) => ({ where: f…`.

*Source: [review.ts:426–430](../../../../packages/vibestack/src/review.ts#L426-L430)*

### `reviewedLock(root, specs, src, lock)`

The ledger that records the exact spec and source snapshot a check checked. Every spec, std/ libraries included, is what a rule's dependencies are fingerprinted against, as `pending` does; only the project's own specs are recorded.

*Takes `root` (`string`), `specs` (`Spec[]`), `src` (`SrcFile[]`), and `lock` (`ReviewLock`); returns `ReviewLock`.*

Returns `{ ...lock, specs: Object.fromEntries(specs.filter((spec) => !isStd(spec.file)).map((spec)…`.

*Source: [review.ts:436–440](../../../../packages/vibestack/src/review.ts#L436-L440)*

### `parsedSourceFile(file, code)`

*Takes `file` (`string`) and `code` (`string`); returns `TS.SourceFile`.*

- Calls `sha(file, code)` (as `key`).
- Calls `sourceFileCache.get(key)` (as `cached`).
- Returns `cached` if `cached`.
- Calls `tsApi()` (as `ts`).
- Calls `ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true)` (as `sf`).
- **If** `sourceFileCache.size` is at least `SOURCE_FILE_CACHE_LIMIT`:
  - Sets `oldest` to `sourceFileCache.keys().next().value`.
  - If `oldest` is present, removes `oldest` from `sourceFileCache`.
- Saves `key` in `sourceFileCache`.
- Returns `sf`.

*Source: [review.ts:447–459](../../../../packages/vibestack/src/review.ts#L447-L459)*

### `contractOf(file, code, absFile?)`

The contract of a file: every `//@` comment line, under the declarations it sits in (`f: //@ requires …`), so that moving an annotation from one function to another changes it. Keep every line containing `//@`, including an annotation after code on the same line; source validation rejects occurrences in strings or block comments.

*Takes `file` (`string`), `code` (`string`), and optional `absFile` (`string`); returns `string[]`.*

- Calls `sha("contract-v1", file, code)` (as `contentKey`).
- Calls `lasting(`contract-v1 ${absFile ?? file}`, absFile ? [absFile] : [], contentKey)` (as `{ value, keep }`).
- **If** `value` is present:
  - **Tries the following:**
    - Calls `JSON.parse(value)` (as `parsed`).
    - Returns `parsed` if `Array.isArray(parsed)` and `parsed.every((line) => typeof line === "string")`.
    **On failure:** handles it with ``.
- Calls `tsApi()` (as `ts`).
- Calls `parsedSourceFile(file, code)` (as `sf`).
- Sets `named` to `(n: TS.Node): string | undefined => // A local variable is not a declaration a cont…`.
- Sets `owners` to `(at: number): string[] => { const chain: string[] = []; for (let n: TS.Node | undef…`.
- Sets `out` to `[]`.
- Sets `at` to `0`.
- **For each `line` in `code.split("\n")`:**
  - Calls `line.trim()` (as `text`).
  - **If** `line.includes("//@")`:
    - Calls `owners(at + line.indexOf("//@")).join(".")` (as `owner`).
    - Appends `owner ? `${owner}: ${text}` : text` to `out`.
  - Updates `at += line.length + 1`.
- Calls `keep(JSON.stringify(out))`.
- Returns `out`.

*Source: [review.ts:466–505](../../../../packages/vibestack/src/review.ts#L466-L505)*

### `contracts(root, src?)`

The contract of every proved src file, under its path from the root: `src/x.ts`, or `apps/app/src/x.ts` in an owner.

*Takes `root` (`string`) and optional `src` (`SrcFile[]`); returns `Map<string, string[]>`.*

Returns `new Map(src.filter((u) => u.ts || u.python).map((u) => { let cached = contractCache.get(u…`.

*Source: [review.ts:508–515](../../../../packages/vibestack/src/review.ts#L508-L515)*

### `contractLedger(now)`

What the ledger records of every contract: a fingerprint of its lines.

*Takes `now` (`ReturnType<typeof contracts>`); returns `{ [k: string]: any; }`.*

Returns the result of `Object.fromEntries([...now].map(([file, lines]) => [file, short(lines.join("\n"))]))`.

*Source: [review.ts:517–518](../../../../packages/vibestack/src/review.ts#L517-L518)*

### `pendingContracts(root, src?, lock)`

The `//@` contracts in src/ that are new, changed or gone since the review was last recorded. A file that loses every `//@` is gone.

*Accepts props `root` (`string`), optional `src` (`SrcFile[]`), and `lock`; returns `Pending[]`.*

- Calls `contracts(root, src)` — The contract of every proved src file, under its path from the root: `src/x.ts`, or `apps/app/src/x.ts` in an owner. (as `now`).
- Calls `contractLedger(now)` — What the ledger records of every contract: a fingerprint of its lines. (as `ledger`).
- Sets `out` to `[]`.
- **For each `[file, lines]` in `now`:**
  - Sets `status` to `"new contract"` when `!(file in lock)`, otherwise `lock[file] !== ledger[file] ? "contract changed"…`.
  - If `status`, appends `{ where: file, status, lines }` to `out`.
- **For each `file` in `Object.keys(lock)`:**
  - If `now` does not contain `file`, appends `{ where: file, status: "contract removed" }` to `out`.
- Returns `out`.

*Source: [review.ts:521–531](../../../../packages/vibestack/src/review.ts#L521-L531)*

### `acceptContracts(root, src?)`

Record the `//@` contract of every proved src file as reconciled.

*Takes `root` (`string`) and optional `src` (`SrcFile[]`).*

Calls `readReviewLock(root)` — One versioned ledger owns review and proof acceptance for the entire spec tree. A check reads it once and passes it on. (as `lock`), updates `lock.contracts = contractLedger(contracts(root, src))`, and calls `writeReviewLock(root, lock)` — Publish all sections together; an interrupted write cannot leave half a ledger, and an unchanged one is left as it is.

*Source: [review.ts:534–538](../../../../packages/vibestack/src/review.ts#L534-L538)*

### `moved(todo)`

Both halves of every rule that has moved, the text and rules of every story that has, and the lines of every new or changed contract, so that whoever reconciles them compares rather than guesses.

*Takes `todo` (`Pending[]`); returns `string[]`.*

Returns the result of `todo.flatMap(({ where, rule, story, lines, status, note }) => rule && (status === "new"…`.

*Source: [review.ts:544–548](../../../../packages/vibestack/src/review.ts#L544-L548)*

### `writeLedger(root, ledger, lock?)`

*Takes `root` (`string`), `ledger` (`Record<string, Accepted>`), and optional `lock` (`ReviewLock`).*

Calls `writeReviewLock(root, { ...lock, unproved: ledger })` — Publish all sections together; an interrupted write cannot leave half a ledger, and an unchanged one is left as it is.

*Source: [review.ts:550–552](../../../../packages/vibestack/src/review.ts#L550-L552)*
