# review.ts

*Source: [packages/vibestack/src/review.ts](../../../../packages/vibestack/src/review.ts) · TypeScript · rev `842bc32e3483`*

## Data Shapes & Contracts

### `Accepted` *(Data Shape)* · [review.ts:16](../../../../packages/vibestack/src/review.ts#L16)

Obligations that hold in simulation but that Dafny cannot prove on its own, accepted by a person: per unit, the list, and a fingerprint of the unit's Quint, without its comments, and proof file when they were accepted. A list accepted for another text no longer counts.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **text** | text | required |
| **unproved** | list of text | required |

### `ReviewLock` *(Data Shape)* · [review.ts:17](../../../../packages/vibestack/src/review.ts#L17)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **version** | `1` | required |
| **specs** | map from text to `Lock` | required |
| **contracts** | map from text to text | required |
| **unproved** | map from text to `Accepted` | required |

### `Dependency` *(Data Shape)* · [review.ts:115](../../../../packages/vibestack/src/review.ts#L115)

A rule whose Quint another rule's Quint relies on, and the names it is relied on for.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **spec** | `ReviewSpec` | required |
| **rule** | `Rule` | required |
| **names** | set of text | required |

### `UseIndex` *(Data Shape)* · [review.ts:136–140](../../../../packages/vibestack/src/review.ts#L136-L140)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **stars** | list of `Import` | required |
| **byName** | map from text to list of `Import` | required |
| **byAlias** | map from text to list of `Import` | required |

### `DirectDep` *(Data Shape)* · [review.ts:168](../../../../packages/vibestack/src/review.ts#L168)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **key** | text | required |
| **spec** | `ReviewSpec` | required |
| **rule** | `Rule` | required |
| **names** | list of text | required |

### `Pending` *(Data Shape)* · [review.ts:278](../../../../packages/vibestack/src/review.ts#L278)

Something a person has to reconcile before the spec can be accepted. `lines` are a story's rules, or a contract's `//@` lines; `cited` is where code cites a changed rule, to read again against it.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **where** | text | required |
| **rule** | `Rule` | optional |
| **story** | `Story` | optional |
| **lines** | list of text | optional |
| **status** | `keyof typeof ASKS` | required |
| **note** | text | optional |
| **cited** | list of text | optional |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`ReviewSpec`** | type | `Pick<Spec, "file" \| "name" \| "preamble" \| "rules" \| "stories" \| "uses"> & Partial<Pick<Spec, "kinds" \| "instances">>` | [review.ts:20](../../../../packages/vibestack/src/review.ts#L20) |
| **`RuleCache`** | type | `WeakMap<readonly ReviewSpec[], WeakMap<ReviewSpec, WeakMap<Rule, T>>>` | [review.ts:169](../../../../packages/vibestack/src/review.ts#L169) |
| **`Lock`** | type | map from text to list of text | [review.ts:299](../../../../packages/vibestack/src/review.ts#L299) |

## Behavior

### `ledgerFile(root)`

*Takes `root` (text).*

Builds a temporary path alongside the destination.

*Source: [review.ts:18](../../../../packages/vibestack/src/review.ts#L18)*

### `emptyLock()`

*Returns `ReviewLock`.*

Returns an object containing `version`, `specs`, `contracts`, and `unproved`.

*Source: [review.ts:19](../../../../packages/vibestack/src/review.ts#L19)*

### `importsOf(spec)`

Every spec a spec imports: those whose definitions its module takes, and the kinds its instances are of.

*Takes `spec` (`ReviewSpec`); returns list of `Import`.*

Returns `spec.kinds?.length ? [...spec.uses, ...spec.kinds] : spec.uses`.

*Source: [review.ts:22](../../../../packages/vibestack/src/review.ts#L22)*

### `readReviewLock(root)`

One versioned ledger owns review and proof acceptance for the entire spec tree. A check reads it once and passes it on.

*Takes `root` (text); returns `ReviewLock`.*

- Sets the spec directory to `loadConfig(root).spec.dir`.
- Builds a temporary path alongside the destination.
- If `!fs.existsSync(file)`, delegates to `emptyLock()`.
- Parses `fs.readFileSync(file, "utf8")` as JSON.
- Helper **`object(v)`** — Returns whether `!!v` and `v` is an object and `v` is not an array.
- Helper **`strings(v)`** — Returns `Array.isArray(v) && v.every((x) => typeof x === "string")`.
- Sets the spec prefix to ``${specDir}/``.
- Helper **`validSpecKey(key)`** — Returns whether the key starts with specPrefix and the key ends with ".md" and the key's length exceeds `specPrefix.length + 3`.
- Throws an error if `!object(data)` or the data's version is not 1 or `!object(data.specs)` or `!object(data.contracts)` or `!object(data.unproved)` or `Object.entries(data.spec…`.
- Returns the data.

*Source: [review.ts:25–40](../../../../packages/vibestack/src/review.ts#L25-L40)*

### `lockText(lock)`

*Takes `lock` (`ReviewLock`); returns text.*

Returns JSON.stringify(lock, null, 2) + "\n.

*Source: [review.ts:42](../../../../packages/vibestack/src/review.ts#L42)*

### `changesLedger(root, lock)`

Whether writing this ledger would change the file on disk, which `check --frozen` refuses.

*Takes `root` (text) and `lock` (`ReviewLock`); returns yes/no flag.*

Calls `ledgerFile(root)`, then returns whether `!fs.existsSync(file)` or `fs.readFileSync(file, "utf8")` is not `lockText(lock)`.

*Source: [review.ts:44–47](../../../../packages/vibestack/src/review.ts#L44-L47)*

### `writeReviewLock(root, lock)`

Publish all sections together; an interrupted write cannot leave half a ledger, and an unchanged one is left as it is.

*Takes `root` (text) and `lock` (`ReviewLock`).*

If `changesLedger(root, lock)`, calls `writeWhole(ledgerFile(root), lockText(lock))`.

*Source: [review.ts:49–51](../../../../packages/vibestack/src/review.ts#L49-L51)*

### `proseFingerprint(prose)`

Prose may be re-wrapped without becoming a different sentence. Code may not: a line break can end a comment.

*Takes `prose` (text).*

Delegates to `short(prose.replace(/\s+/g, " ").trim())`.

*Source: [review.ts:53](../../../../packages/vibestack/src/review.ts#L53)*

### `fingerprint(r)`

*Takes `r` (`Rule`); returns `[string, string]`.*

- Looks up `r` in the fingerprint cache.
- When the cached is missing:
  - Updates the cached to `[proseFingerprint(r.prose), short(r.code.split("\n").map((l…`.
  - Saves `r` in the fingerprint cache.
- Returns the cached.

*Source: [review.ts:55–62](../../../../packages/vibestack/src/review.ts#L55-L62)*

### `storyKey(s)`

A story is recorded under its heading, which no rule's key can be.

*Takes `s` (`Story`); returns text.*

Returns ``## ${s.title}``.

*Source: [review.ts:64](../../../../packages/vibestack/src/review.ts#L64)*

### `mentions(code)`

The identifiers a piece of Quint mentions, outside comments and strings: `A::n` as a qualified pair, every other one bare.

*Takes `code` (text); returns `{ bare: Set<string>; qualified: [string, string][]; }`.*

Sets the qualified to an empty list, calls `bare(code).replace(/([A-Za-z_]\w*)\s*::\s*([A-Za-z_]\w*)/g, (_, q, n) => { qualified.pu…`, and returns an object containing `bare` and `qualified`.

*Source: [review.ts:67–71](../../../../packages/vibestack/src/review.ts#L67-L71)*

### `defines(rule)`

The names a rule's Quint defines: its definitions and types, and the variants of its sum types.

*Takes `rule` (`Rule`); returns list of text.*

```mermaid
flowchart TD
    s1(["defines"])
    s2["definesCache.get(rule)"]
    s1 --> s2
    s3{"the cached exists?"}
    s2 --> s3
    s4["Return cached"]
    s3 -- "Yes" --> s4
    s5["Set variants"]
    s3 --> s5
    s6["Set type body"]
    s5 --> s6
    s7["Set flushType()"]
    s6 --> s7
    s8["For each line in bare(rule.code).split(\n)"]
    s7 --> s8
    s9["flushType()"]
    s8 --> s9
    s10["cached = [...rule.defs, ...variants]"]
    s9 --> s10
    s11["Stores rule → cached in definesCache"]
    s10 --> s11
    s12(["Return cached"])
    s11 --> s12
```

- Looks up the rule in the defines cache.
- Returns the cached if the cached exists.
- Sets the variants to an empty list.
- Sets the type body to nothing (`undefined`).
- Helper **`flushType()`:**
  - Returns if the type body is missing.
  - Joins `typeBody` with "\n".
  - When `joined.includes("|")` or `joined.includes("(")`:
    - Walks through each line in the type body:
      - Walks through each `m` in `line.matchAll(/(?:^|\|)\s*([A-Z]\w*)\s*(?=\(|\||$)/g)`:
        - Appends `m[1]` to the variants.
  - Updates the type body to nothing (`undefined`).
- Walks through each line in `bare(rule.code).split("\n")`:
  - Calls `line.match(/^\s*(?:pure\s+)?(?:def|val|type|import|var|const)\b/)`.
  - When the declared exists:
    - Calls `flushType()`.
    - If `/^\s*type\s+\w+\s*=/.test(line)`, updates the type body to `[line.slice(line.indexOf("=") + 1)]`.
    - Skips to the next iteration.
  - If the type body exists, appends the line to the type body.
- Calls `flushType()`.
- Updates the cached to `[...rule.defs, ...variants]`.
- Saves the rule in the defines cache.
- Returns the cached.

*Source: [review.ts:74–102](../../../../packages/vibestack/src/review.ts#L74-L102)*

### `namesOf(spec)`

*Takes `spec` (`ReviewSpec`); returns map from text to list of `Rule`.*

```mermaid
flowchart TD
    s1(["namesOf"])
    s2["definedIn.get(spec)"]
    s1 --> s2
    s3{"the names is missing?"}
    s2 --> s3
    s4["names = new Map()"]
    s3 -- "Yes" --> s4
    s5(["Return names"])
    s3 --> s5
```

- Looks up the spec in the defined in.
- When the names is missing:
  - Updates the names to `new Map()`.
  - Walks through each `r` in the spec's rules:
    - Walks through each `n` in `defines(r)`:
      - Saves `n` in the names.
  - Saves the spec in the defined in.
- Returns the names.

*Source: [review.ts:104–112](../../../../packages/vibestack/src/review.ts#L104-L112)*

### `ruleMentions(rule)`

*Takes `rule` (`Rule`); returns `{ bare: Set<string>; qualified: [string, string][]; }`.*

- Looks up the rule in the mentions cache.
- When the found is missing:
  - Updates the found to `mentions(rule.code)`.
  - Saves the rule in the mentions cache.
- Returns the found.

*Source: [review.ts:118–125](../../../../packages/vibestack/src/review.ts#L118-L125)*

### `specsByName(specs)`

*Takes `specs` (list of `ReviewSpec`); returns map from text to `ReviewSpec`.*

- Looks up the specs in the specs by name cache.
- When the index is missing:
  - Updates the index to `new Map(specs.map((spec) => [spec.name, spec]))`.
  - Saves the specs in the specs by name cache.
- Returns the index.

*Source: [review.ts:127–134](../../../../packages/vibestack/src/review.ts#L127-L134)*

### `usesOf(spec)`

*Takes `spec` (`ReviewSpec`); returns `UseIndex`.*

```mermaid
flowchart TD
    s1(["usesOf"])
    s2["usesIndexCache.get(spec)"]
    s1 --> s2
    s3{"the index is missing?"}
    s2 --> s3
    s4["Handle branch"]
    s3 -- "Yes" --> s4
    s5(["Return index"])
    s3 --> s5
```

- Looks up the spec in the uses index cache.
- When the index is missing:
  - Sets the stars to an empty list.
  - Sets the by name to `new Map<string, Import[]>()`.
  - Sets the by alias to `new Map<string, Import[]>()`.
  - Walks through each `u` in `importsOf(spec)`:
    - When `u.star`:
      - Appends `u` to the stars.
    - Otherwise:
      - Walks through each `n` in its names:
        - Looks up `n` in the by name.
        - When the list exists:
          - Appends `u` to the list.
        - Otherwise:
          - Saves `n` in the by name.
    - Sets the alias to its alias (falling back to its module).
    - Looks up the alias in the by alias.
    - When the alias list exists:
      - Appends `u` to the alias list.
    - Otherwise:
      - Saves the alias in the by alias.
  - Updates the index to `stars`, `byName`, and `byAlias`.
  - Saves the spec in the uses index cache.
- Returns the index.

*Source: [review.ts:142–166](../../../../packages/vibestack/src/review.ts#L142-L166)*

### `ruleCacheFor(root, specs, spec)`

*Takes `root` (`RuleCache<T>`), `specs` (list of `ReviewSpec`), and `spec` (`ReviewSpec`); returns `WeakMap<Rule, T>`.*

- Looks up the specs in the root.
- If the by spec is missing, saves the specs in the root.
- Looks up the spec in the by spec.
- If the by rule is missing, saves the spec in the by spec.
- Returns the by rule.

*Source: [review.ts:173–179](../../../../packages/vibestack/src/review.ts#L173-L179)*

### `directDependencies(spec, rule, specs, byName)`

*Takes `spec` (`ReviewSpec`), `rule` (`Rule`), `specs` (list of `ReviewSpec`), and `byName` (map from text to `ReviewSpec`); returns list of `DirectDep`.*

- Calls `ruleCacheFor(directDepsCache, specs, spec)`.
- Looks up the rule in the by rule.
- Returns the cached if the cached exists.
- Helper **`homes(from, n)`:**
  - Sets the out to an empty list.
  - Walks through each `u` in the from:
    - Looks up its module in the by name.
    - Sets the defs to whether `d` exists and `namesOf(d).get(n)`.
    - When the defs exists:
      - Walks through each `x` in the defs:
        - Appends `[d, x] as const` to the out.
  - Returns the out.
- Calls `ruleMentions(rule)`.
- Calls `namesOf(spec)`.
- Calls `usesOf(spec)`.
- Helper **`unqualified(n)`:**
  - Looks up `n` in the s names.
  - If the own exists, transforms each item of the own.
  - Calls `sUses.byName.get(n)`.
  - Returns `named ? homes(named, n) : []` if the s uses's stars length is missing.
  - If the named is missing, delegates to `homes(sUses.stars, n)`.
  - Returns `[...homes(sUses.stars, n), ...homes(named, n)]`.
- Sets the edges to `new Map<string, { spec: ReviewSpec; rule: Rule; names: Set<string> }>()`.
- Helper **`add(n, at)`:**
  - Walks through each entry (`ds` and `dr`) in the at:
    - When the dr is not the rule:
      - Sets the key to ``${ds.file}\0${dr.key}``.
      - Looks up the key in the edges.
      - When the existing exists:
        - Calls `existing.names.add(n)`.
      - Otherwise:
        - Saves the key in the edges.
- Walks through each `n` in the names:
  - Calls `add(n, unqualified(n))`.
- Walks through each entry (`q` and `n`) in the qualified:
  - Calls `sUses.byAlias.get(q)`.
  - Calls `add(`${q}::${n}`, via ? homes(via, n) : [...unqualified(n), ...homes(importsOf(spec), n…`.
- Walks through each instance in `spec.instances ?? []`:
  - When `rule.defs.includes(instance.name)`:
    - Walks through each kind in `spec.kinds ?? []`:
      - Looks up its module in the by name.
      - If the of exists and `namesOf(of).has(instance.type.split("::").pop()!)`, calls `add(instance.type, of.rules.map((x) => [of, x] as const))`.
- Transforms each item of `[...edges]`.
- Saves the rule in the by rule.
- Returns the result.

*Source: [review.ts:181–229](../../../../packages/vibestack/src/review.ts#L181-L229)*

### `dependencies(spec, rule, specs)`

The rules whose Quint `rule` relies on, directly or through others, in its own spec and in the specs it imports. A bare name is looked up first in the spec that mentions it, then in the specs that one imports with `.*` or by that name; `A::n` only in the spec imported as `A` (or, if no import is called `A`, as a bare name would be). The scan is conservative: an identifier that happens to share a definition's name counts as a use of it.

*Takes `spec` (`ReviewSpec`), `rule` (`Rule`), and `specs` (list of `ReviewSpec`); returns list of `Dependency`.*

```mermaid
flowchart TD
    s1(["dependencies"])
    s2["ruleCacheFor(dependenciesCache, specs, spec)"]
    s1 --> s2
    s3["byRule.get(rule)"]
    s2 --> s3
    s4{"the cached exists?"}
    s3 --> s4
    s5["Return cached"]
    s4 -- "Yes" --> s5
    s6["specsByName(specs)"]
    s4 --> s6
    s7["Set found"]
    s6 --> s7
    s8["Set addFound(key, ds, dr, names)"]
    s7 --> s8
    s9["Set visit(s, r)"]
    s8 --> s9
    s10["visit(spec, rule)"]
    s9 --> s10
    s11["Set result"]
    s10 --> s11
    s12["Stores rule → result in byRule"]
    s11 --> s12
    s13(["Return result"])
    s12 --> s13
```

- Calls `ruleCacheFor(dependenciesCache, specs, spec)`.
- Looks up the rule in the by rule.
- Returns the cached if the cached exists.
- Calls `specsByName(specs)`.
- Sets the found to `new Map<string, Dependency>()`.
- Helper **`addFound(key, ds, dr, names)`:**
  - Returns false if the dr is the rule.
  - Looks up the key in the found.
  - When the seen exists:
    - Walks through each `n` in the names:
      - Calls `seen.names.add(n)`.
    - Returns false.
  - Saves the key in the found.
  - Returns true.
- Helper **`visit(s, r)`:**
  - Walks through each edge in `directDependencies(s, r, specs, byName)`:
    - When `addFound(edge.key, edge.spec, edge.rule, edge.names)`:
      - Calls `dependenciesCache.get(specs)?.get(edge.spec)?.get(edge.rule)`.
      - When the sub cached exists and `!subCached.some((d) => d.rule === rule)`:
        - Walks through each dep in the sub cached:
          - Calls `addFound(`${dep.spec.file}\0${dep.rule.key}`, dep.spec, dep.rule, dep.names)`.
      - Otherwise:
        - Calls `visit(edge.spec, edge.rule)`.
- Calls `visit(spec, rule)`.
- Sets the result to `[...found.values()]`.
- Saves the rule in the by rule.
- Returns the result.

*Source: [review.ts:237–269](../../../../packages/vibestack/src/review.ts#L237-L269)*

### `dependencyFingerprint(deps)`

One fingerprint for the Quint of every rule a rule relies on; undefined if it relies on none.

*Takes `deps` (list of `Dependency`).*

Returns `deps.length ? short(deps.map((d) => `${d.spec.name} / ${d.rule.key}: ${fingerprint(d.rule…`.

*Source: [review.ts:271–272](../../../../packages/vibestack/src/review.ts#L271-L272)*

### `ASKS`

| Key | Value |
| :--- | :--- |
| `document changed` | "confirm the title, introduction and spec links" |
| `story has no rules` | "write one ### rule for each thing the story requires" |
| `new story` | "check that its rules say everything it asks for" |
| `story changed` | "check its rules still say everything it asks for" |
| `not formalized` | "add a quint block that says what the prose says" |
| `new` | "confirm the prose and the model say the same thing" |
| `prose and model both changed` | "confirm they still agree" |
| `prose changed` | "update the model to match, or confirm it already does" |
| `model changed` | "update the prose to match, or confirm it already does" |
| `removed or renamed` | "confirm the rule is meant to be gone" |
| `new contract` | "confirm its contract annotations say what the code must guarantee" |
| `contract changed` | "confirm its contract annotations still say what the code must guar… |
| `contract removed` | "confirm the file is no longer meant to be proved" |

*Source: [review.ts:279–293](../../../../packages/vibestack/src/review.ts#L279-L293)*

### `showCited(p)`

*Takes `p` (`Pending`); returns text.*

Returns p.cited?.length ? `\n cited by ${p.cited.join(", ")}: read them again against it` : ".

*Source: [review.ts:294](../../../../packages/vibestack/src/review.ts#L294)*

### `showPending(p)`

*Takes `p` (`Pending`); returns text.*

Returns ``${p.where}\n ${p.status}${p.note ?? ""}: ${ASKS[p.status]}${showCited(p)}``.

*Source: [review.ts:295](../../../../packages/vibestack/src/review.ts#L295)*

### `showRecorded(p)`

An item the check has recorded: what moved, with no request left but to read again what cites it.

*Takes `p` (`Pending`); returns text.*

Returns ``${p.where}\n recorded: ${p.status}${p.note ?? ""}${showCited(p)}``.

*Source: [review.ts:297](../../../../packages/vibestack/src/review.ts#L297)*

### `readLock(root, file, locks)`

A spec's ledger. `locks` remembers the ones read, for a caller that reads many in a row while none of them changes.

*Takes `root` (text), `file` (text), and `locks` (map from text to `Lock`); returns `Lock`.*

```mermaid
flowchart TD
    s1(["readLock"])
    s2["locks.get(file)"]
    s1 --> s2
    s3{"the known exists?"}
    s2 --> s3
    s4["Return known"]
    s3 -- "Yes" --> s4
    s5{"the loaded locks does not contain the locks?"}
    s3 --> s5
    s6["loadedLocks.add(locks)"]
    s5 -- "Yes" --> s6
    s7["Set lock"]
    s5 --> s7
    s8["Stores file → lock in locks"]
    s7 --> s8
    s9(["Return lock"])
    s8 --> s9
```

- Looks up the file in the locks.
- Returns the known if the known exists.
- When the loaded locks does not contain the locks:
  - Adds the locks to the loaded locks.
  - Sets the all to `readReviewLock(root).specs`.
  - Walks through each entry (`k` and `value`) in `Object.entries(all)`:
    - If the locks does not contain `k`, saves `k` in the locks.
- Sets the lock to `locks.get(file)` (falling back to an empty object).
- Saves the file in the locks.
- Returns the lock.

*Source: [review.ts:302–313](../../../../packages/vibestack/src/review.ts#L302-L313)*

### `pendingKey(p)`

The ledger key an item to reconcile is recorded under.

*Takes `p` (`Pending`); returns text.*

Returns `p.rule?.key` (falling back to `(p.story ? storyKey(p.story) : p.where.includes(" ") ? p.where.slice(p.whe…`).

*Source: [review.ts:316](../../../../packages/vibestack/src/review.ts#L316)*

### `citationLookup(root, precomputed?, bindings?)`

*Takes `root` (text), optional `precomputed` (list of `Citation`), and optional `bindings` (list of `Citation`); returns function returning list of text.*

```mermaid
flowchart TD
    s1(["citationLookup"])
    s2["Set by rule"]
    s1 --> s2
    s3{"the by rule is missing?"}
    s2 --> s3
    s4["Handle branch"]
    s3 -- "Yes" --> s4
    s5(["Return byRule.get(${file}\0${title})?.slic…"])
    s3 --> s5
```

- Sets the by rule to nothing (`undefined`).
- When the by rule is missing:
  - Sets the rows to `[...(precomputed ?? citations(root)), ...bindings]`.
  - Updates the by rule to `new Map()`.
  - Sets the targets to `rows.some((row) => row.literalHeading) ? citationTargets(specs ?? readSpecs(root)) …`.
  - Walks through each row in the rows:
    - Sets `{ spec, at }` to the row.
    - Calls `citationHeading(row, targets)`.
    - Sets the key to ``${spec}\0${heading}``.
    - Looks up the key in the by rule.
    - When the locations exists:
      - Appends the at to the locations.
    - Otherwise:
      - Saves the key in the by rule.
- Returns `byRule.get(`${file}\0${title}`)?.slice()` (falling back to an empty list).

*Source: [review.ts:318–336](../../../../packages/vibestack/src/review.ts#L318-L336)*

### `pending(root, spec, specs?, locks?, citedAt?)`

Stories and rules to reconcile since the review was last recorded. A rule's model is its own Quint and that of every rule it relies on (see `dependencies`), so a change to a helper, a type or an imported definition flags every rule that uses it.

*Takes `root` (text), `spec` (`ReviewSpec`), optional `specs` (list of `ReviewSpec`), optional `locks` (map from text to `Lock`), and optional `citedAt` (function returning list of text); returns list of `Pending`.*

```mermaid
flowchart TD
    s1(["pending"])
    s2["readLock(root, spec.file, locks)"]
    s1 --> s2
    s3["Set out"]
    s2 --> s3
    s4["proseFingerprint(spec.preamble)"]
    s3 --> s4
    s5{"lock[@document]?.[0] is not the document an…?"}
    s4 --> s5
    s6["Appends { where: spec.file, status: documen…"]
    s5 -- "Yes" --> s6
    s7["Set rules by story"]
    s5 --> s7
    s8["Set rule keys"]
    s7 --> s8
    s9["For each r in spec.rules"]
    s8 --> s9
    s10["Set affected(title, rules)"]
    s9 --> s10
    s11["Set story keys"]
    s10 --> s11
    s12["For each s in spec.stories"]
    s11 --> s12
    s13["For each rule in spec.rules"]
    s12 --> s13
    s14["For each key in Object.keys(lock)"]
    s13 --> s14
    s15(["Return out"])
    s14 --> s15
```

- Calls `readLock(root, spec.file, locks)` (A spec's ledger. `locks` remembers the ones read, for a caller that reads many in a row while none of them changes.).
- Sets the out to an empty list.
- Calls `proseFingerprint(spec.preamble)` (Prose may be re-wrapped without becoming a different sentence. Code may not: a line break can end a comment.).
- If `lock["@document"]?.[0]` is not the document and `spec.preamble.trim()` or `lock["@document"]`, appends an object containing `where`, `status`, and `lines` to the out.
- Sets the rules by story to `new Map<string, Rule[]>()`.
- Sets the rule keys to `new Set<string>()`.
- Walks through each `r` in the spec's rules:
  - Adds its key to the rule keys.
  - When its story is present:
    - Looks up its story in the rules by story.
    - When the list exists:
      - Appends `r` to the list.
    - Otherwise:
      - Saves its story in the rules by story.
- Helper **`affected(title, rules)`** — Returns `[...new Set([ ...rules.flatMap((rule) => [...citedAt(spec.file, heading(rule), specs), ..…`.
- Sets the story keys to `new Set<string>()`.
- Walks through each `s` in the spec's stories:
  - Calls `storyKey(s)` (A story is recorded under its heading, which no rule's key can be.).
  - Adds the key to the story keys.
  - Sets the story rules to `rulesByStory.get(s.title)` (falling back to an empty list).
  - Sets the was to the entry for the key in lock.
  - Sets the status to "story has no rules" when the story rules' length is missing, otherwise whether `!was ? "new story" : was[0] !== proseFi…`.
  - When the status exists:
    - Sets the cited to `affected(s.title, storyRules)` when the status is "story changed", otherwise an empty list.
    - Appends an object containing `where` and `story` to the out.
- Walks through each rule in the spec's rules:
  - Calls `fingerprint(rule)`.
  - Sets the was to `lock[rule.key]`.
  - Sets the deps to `dependencies(spec, rule, specs)` when the was exists, otherwise an empty list.
  - Sets the prosed to whether the was exists and the first item in the was is not the prose.
  - Sets the relied to whether the was exists and `was[2]` is not `dependencyFingerprint(deps)`.
  - Sets the modelled to whether the was exists and `was[1]` is not the code or the relied exists.
  - Sets the status to "not formalized" when `!rule.code.trim()`, otherwise whether `!was ? "new" : prosed` and `modelled ? "prose a…`.
  - Sets the note to nothing (`undefined`).
  - When the status exists and the relied exists:
    - Filters the deps to items where `readLock(root, d.spec.file, locks)[d.rule.key]?.[1] …`.
    - Updates the note to `changed.length ? ` through ${changed.map((d) => `${[...d.na…`.
  - When the status exists:
    - Filters its defs to items where `DECLASSIFY.test(d)`.
    - If `outlet.length`, updates the note to ``${note ?? ""}, and declassifies a secret through ${outlet.…`.
  - Sets the cited to `affected(rule.story, [rule])` when `status?.includes("changed")`, otherwise an empty list.
  - If the status exists, appends an object containing `where` and `rule` to the out.
- Walks through each key in `Object.keys(lock)`:
  - If the key is not "@document" and the rule keys does not contain the key and the story keys does not contain the key, appends an object containing `where`, `key`, and `status` to the out.
- Returns the out.

*Source: [review.ts:342–402](../../../../packages/vibestack/src/review.ts#L342-L402)*

### `reviewed(spec, specs)`

Record every story and rule of a spec as reconciled.

*Takes `spec` (`Spec`) and `specs` (list of `Spec`); returns `Lock`.*

Sorts `[
    ...spec.stories.map((s) => ({ line: s.line, key: storyKey(s), value: [proseFingerprint(s.prose)] })),
    ...spec.rules.map((r) => {
      const deps = dependencyFingerprint(dependencies(spec, r, specs));
      const fp = fingerprint(r);
      return { line: r.line, key: r.key, value: deps ? [fp[0], fp[1], deps] : [fp[0], fp[1]] };
    }),
  ]`, then returns `{ "@document": [proseFingerprint(spec.preamble)], ...Object.fromEntries(entries.map((e) =…`.

*Source: [review.ts:405–416](../../../../packages/vibestack/src/review.ts#L405-L416)*

### `acceptReviews(root, spec, specs?)`

Record one spec while preserving the rest of the central ledger.

*Takes `root` (text), `spec` (`Spec`), and optional `specs` (list of `Spec`).*

Calls `readReviewLock(root)` (One versioned ledger owns review and proof acceptance for the entire spec tree. A check reads it once and passes it on.), updates `lock.specs[spec.file] = reviewed(spec, specs)`, and calls `writeReviewLock(root, lock)` (Publish all sections together; an interrupted write cannot leave half a ledger, and an unchanged one is left as it is.).

*Source: [review.ts:419–423](../../../../packages/vibestack/src/review.ts#L419-L423)*

### `pendingSpecs(root, specs, lock?)`

Deleted specs remain reviewable until the whole snapshot is accepted.

*Takes `root` (text), `specs` (list of `ReviewSpec`), and optional `lock` (`ReviewLock`); returns list of `Pending`.*

Sets the present to `new Set(specs.map((s) => s.file))`, then transforms each item of `Object.keys(lock.specs).filter((file) => !present.has(file))`.

*Source: [review.ts:426–430](../../../../packages/vibestack/src/review.ts#L426-L430)*

### `reviewedLock(root, specs, src, lock)`

The ledger that records the exact spec and source snapshot a check checked. Every spec, std/ libraries included, is what a rule's dependencies are fingerprinted against, as `pending` does; only the project's own specs are recorded.

*Takes `root` (text), `specs` (list of `Spec`), `src` (list of `SrcFile`), and `lock` (`ReviewLock`); returns `ReviewLock`.*

Returns `{ ...lock, specs: Object.fromEntries(specs.filter((spec) => !isStd(spec.file)).map((spec)…`.

*Source: [review.ts:436–440](../../../../packages/vibestack/src/review.ts#L436-L440)*

### `parsedSourceFile(file, code)`

*Takes `file` (text) and `code` (text); returns `TS.SourceFile`.*

```mermaid
flowchart TD
    s1(["parsedSourceFile"])
    s2["sha(file, code)"]
    s1 --> s2
    s3["sourceFileCache.get(key)"]
    s2 --> s3
    s4{"the cached exists?"}
    s3 --> s4
    s5["Return cached"]
    s4 -- "Yes" --> s5
    s6["tsApi()"]
    s4 --> s6
    s7["ts.createSourceFile(file, code, ts.ScriptTarg…"]
    s6 --> s7
    s8{"the source file cache's size is at least th…?"}
    s7 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
    s10["Stores key → sf in sourceFileCache"]
    s8 --> s10
    s11(["Return sf"])
    s10 --> s11
```

- Calls `sha(file, code)`.
- Looks up the key in the source file cache.
- Returns the cached if the cached exists.
- Calls `tsApi()`.
- Calls `ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true)`.
- When the source file cache's size is at least the source file cache limit (`SOURCE_FILE_CACHE_LIMIT`):
  - Sets the oldest to `sourceFileCache.keys().next().value`.
  - If the oldest is present, removes the oldest from the source file cache.
- Saves the key in the source file cache.
- Returns the sf.

*Source: [review.ts:447–459](../../../../packages/vibestack/src/review.ts#L447-L459)*

### `contractOf(file, code, absFile?)`

The contract of a file: every `//@` comment line, under the declarations it sits in (`f: //@ requires …`), so that moving an annotation from one function to another changes it. Keep every line containing `//@`, including an annotation after code on the same line; source validation rejects occurrences in strings or block comments.

*Takes `file` (text), `code` (text), and optional `absFile` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["contractOf"])
    s2["sha(contract-v1, file, code)"]
    s1 --> s2
    s3["lasting(contract-v1 ${absFile ?? file}, absFi…"]
    s2 --> s3
    s4{"the value is present?"}
    s3 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6["tsApi()"]
    s4 --> s6
    s7["parsedSourceFile(file, code)"]
    s6 --> s7
    s8["Set named(n)"]
    s7 --> s8
    s9["Set owners(at)"]
    s8 --> s9
    s10["Set out"]
    s9 --> s10
    s11["Set at"]
    s10 --> s11
    s12["For each line in code.split(\n)"]
    s11 --> s12
    s13["keep(JSON.stringify(out))"]
    s12 --> s13
    s14(["Return out"])
    s13 --> s14
```

- Calls `sha("contract-v1", file, code)`.
- Calls `lasting(`contract-v1 ${absFile ?? file}`, absFile ? [absFile] : [], contentKey)`.
- When the value is present:
  - Tries the following:
    - Parses `value` as JSON.
    - Returns the parsed if the parsed is an array and `parsed.every((line) => typeof line === "string")`.
    On failure: handles it with ``.
- Calls `tsApi()`.
- Calls `parsedSourceFile(file, code)`.
- Helper **`named(n)`** — Returns `ts.isVariableStatement(n) ? (ts.isSourceFile(n.parent) ? n.declarationList.declarations.m…`.
- Helper **`owners(at)`:**
  - Sets the chain to an empty list.
  - For let n: TS.Node | undefined = …; n; :
    - Finds the entry in `n.getChildren(sf)` where `c.getFullStart()` is at most the at and the at is below `c.getEnd()`.
    - Sets the name to whether the inner exists and `named(inner)`.
    - If the name exists, appends the name to the chain.
    - Updates `n` to the inner.
  - Returns the chain.
- Sets the out to an empty list.
- Sets the at to 0.
- Walks through each line in `code.split("\n")`:
  - Trims whitespace from `line`.
  - When `line.includes("//@")`:
    - Joins `owners(at + line.indexOf("//@"))` with ".".
    - Appends `owner ? `${owner}: ${text}` : text` to the out.
  - Updates `at += line.length + 1`.
- Calls `keep(JSON.stringify(out))`.
- Returns the out.

*Source: [review.ts:466–505](../../../../packages/vibestack/src/review.ts#L466-L505)*

### `contracts(root, src?)`

The contract of every proved src file, under its path from the root: `src/x.ts`, or `apps/app/src/x.ts` in an owner.

*Takes `root` (text) and optional `src` (list of `SrcFile`); returns map from text to list of text.*

Returns `new Map(src.filter((u) => u.ts || u.python).map((u) => { let cached = contractCache.get(u…`.

*Source: [review.ts:508–515](../../../../packages/vibestack/src/review.ts#L508-L515)*

### `contractLedger(now)`

What the ledger records of every contract: a fingerprint of its lines.

*Takes `now` (`ReturnType<typeof contracts>`); returns `{ [k: string]: any; }`.*

Delegates to `Object.fromEntries([...now].map(([file, lines]) => [file, short(lines.join("\n"))]))`.

*Source: [review.ts:517–518](../../../../packages/vibestack/src/review.ts#L517-L518)*

### `pendingContracts(root, src?, lock)`

The `//@` contracts in src/ that are new, changed or gone since the review was last recorded. A file that loses every `//@` is gone.

*Accepts props `root` (text), optional `src` (list of `SrcFile`), and `lock`; returns list of `Pending`.*

```mermaid
flowchart TD
    s1(["pendingContracts"])
    s2["contracts(root, src)"]
    s1 --> s2
    s3["contractLedger(now)"]
    s2 --> s3
    s4["Set out"]
    s3 --> s4
    s5["For each [file, lines] in now"]
    s4 --> s5
    s6["For each file in Object.keys(lock)"]
    s5 --> s6
    s7(["Return out"])
    s6 --> s7
```

- Calls `contracts(root, src)` (The contract of every proved src file, under its path from the root: `src/x.ts`, or `apps/app/src/x.ts` in an owner.).
- Calls `contractLedger(now)` (What the ledger records of every contract: a fingerprint of its lines.).
- Sets the out to an empty list.
- Walks through each entry (`file` and `lines`) in the now:
  - Sets the status to "new contract" when `!(file in lock)`, otherwise whether the entry for the file in lock is not `ledger[file] ? "contract changed"…`.
  - If the status exists, appends `{ where: file, status, lines }` to the out.
- Walks through each file in `Object.keys(lock)`:
  - If the now does not contain the file, appends `{ where: file, status: "contract removed" }` to the out.
- Returns the out.

*Source: [review.ts:521–531](../../../../packages/vibestack/src/review.ts#L521-L531)*

### `acceptContracts(root, src?)`

Record the `//@` contract of every proved src file as reconciled.

*Takes `root` (text) and optional `src` (list of `SrcFile`).*

Calls `readReviewLock(root)` (One versioned ledger owns review and proof acceptance for the entire spec tree. A check reads it once and passes it on.), updates `lock.contracts = contractLedger(contracts(root, src))`, and calls `writeReviewLock(root, lock)` (Publish all sections together; an interrupted write cannot leave half a ledger, and an unchanged one is left as it is.).

*Source: [review.ts:534–538](../../../../packages/vibestack/src/review.ts#L534-L538)*

### `moved(todo)`

Both halves of every rule that has moved, the text and rules of every story that has, and the lines of every new or changed contract, so that whoever reconciles them compares rather than guesses.

*Takes `todo` (list of `Pending`); returns list of text.*

Delegates to `todo.flatMap(({ where, rule, story, lines, status, note }) => rule && (status === "new"…`.

*Source: [review.ts:544–548](../../../../packages/vibestack/src/review.ts#L544-L548)*

### `writeLedger(root, ledger, lock?)`

*Takes `root` (text), `ledger` (map from text to `Accepted`), and optional `lock` (`ReviewLock`).*

Calls `writeReviewLock(root, { ...lock, unproved: ledger })` (Publish all sections together; an interrupted write cannot leave half a ledger, and an unchanged one is left as it is.).

*Source: [review.ts:550–552](../../../../packages/vibestack/src/review.ts#L550-L552)*
