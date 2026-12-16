# kinds.ts

*Source: [packages/vibestack/src/kinds.ts](../../../../packages/vibestack/src/kinds.ts) · TypeScript · rev `8d63a7be1c5f`*

## Overview

```mermaid
flowchart LR
    holding["holding"]
    evaluated["evaluated"]
    broken["broken"]
    holdingAll["holdingAll"]
    holding --> evaluated
    holding --> broken
    holdingAll --> evaluated
    holdingAll --> broken
```

## Data Shapes & Contracts

### `Evaluated` *(Data Shape)* · [kinds.ts:16](../../../../packages/vibestack/src/kinds.ts#L16)

An instance as Quint evaluated it.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **spec** | `Spec` | required |
| **instance** | `Instance` | required |
| **kind** | `Kind` | required |
| **value** | `Json` | required |
| **literal** | text | required |

### `Held` *(Data Shape)* · [kinds.ts:18](../../../../packages/vibestack/src/kinds.ts#L18)

What a spec's instances come to: the module that was checked, the constants gen/<name>.ts gains, and each value.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **spec** | `Spec` | required |
| **reflect** | text | required |
| **ts** | list of text | required |
| **evaluated** | list of `Evaluated` | required |

## Behavior

### `carryingIn(ir)`

Whether a variant's type has a variant that carries something, by the types of every module Quint read. Two sums that share a variant's name and differ in this cannot be told apart in a trace, so a value with that variant fails.

*Takes `ir` (`Json`); returns function returning yes/no flag.*

```mermaid
flowchart TD
    s1(["carryingIn"])
    s2["Set carries"]
    s1 --> s2
    s3["For each module in ir.modules ?? []"]
    s2 --> s3
    s4["carries.get(tag)"]
    s3 --> s4
    s5{"the known's size is 2?"}
    s4 --> s5
    s6["Fail: an error"]
    s5 -- "Yes" --> s6
    s7(["Return known?.has(true) ?? false"])
    s5 --> s7
```

- Sets the carries to `new Map<string, Set<boolean>>()`.
- Walks through each module in `ir.modules ?? []`:
  - Walks through each `d` in `module.declarations ?? []`:
    - When `!(d.kind !== "typedef" || d.type?.kind !== "sum")`:
      - Sets the fields to its type fields fields.
      - Checks whether any item in the fields satisfies `!(f.fieldType.kind === "tup" && !(f.fieldType.fields…`.
      - Walks through each `f` in the fields:
        - Saves its field name in the carries.
- Looks up the tag in the carries.
- Throws an error if the known's size is 2.
- Returns `known?.has(true)` (falling back to false).

*Source: [kinds.ts:27–40](../../../../packages/vibestack/src/kinds.ts#L27-L40)*

### `evaluated(memory, file, main, text, inputs, where, named)`

One run of Quint on `text`, a module beside `inputs`: the values of what it asks, or why there are none, with each error at its spec's line and each value Quint could not compute named by what it asked (`named`).

*Takes `memory` (`Memory`), `file` (text), `main` (text), `text` (text), `inputs` (map from text to `Input`), `where` (function returning text), and `named` (function returning text); asynchronously returns `{ values: Json; literals: Record<string, string>; carrying: (tag: string) => boolean; }`.*

- Awaits `act(memory, "simulator", ["evaluate", file, "--main", main, "--out", IR], { tempPrefix:…`.
- Sets the ir to `JSON.parse(ran.files[IR])` when `ran.files[IR]`, otherwise nothing (`undefined`).
- Transforms each item of `(ir?.errors ?? [])`.
- Transforms each item of `[...ran.stderr.matchAll(/^error: (eval_\d+): (.*)$/gm)]`.
- Throws an error if `errors.length` or `failed.length` or `!ran.files[VALUES]`.
- Parses `ran.files[VALUES]` as JSON.
- Returns an object containing `values` and `literals`.

*Source: [kinds.ts:46–58](../../../../packages/vibestack/src/kinds.ts#L46-L58)*

### `strings(v)`

*Takes `v` (`Json`); returns list of text.*

Returns whether `typeof v === "string" ? [v] : v !== null` and `typeof v` is `"object" ? Object.values(v).flat…`.

*Source: [kinds.ts:60](../../../../packages/vibestack/src/kinds.ts#L60)*

### `broken(e, rule, found, among?)`

*Takes `e` (`Pick<Evaluated, "spec"` or `"instance"` or `"kind">`), `rule` (`KindRule`), `found` (text), and optional `among` (text); returns text.*

Returns ``${e.spec.file}:${e.instance.line}: ${e.instance.name} breaks ${rule.name}${among}, "${ru…`.

*Source: [kinds.ts:61–62](../../../../packages/vibestack/src/kinds.ts#L61-L62)*

### `holding(memory, spec, specs, model, kinds)`

Checks the instances a spec holds. It fails with every problem a rule of their kinds finds in one, each at the instance's line with the rule's; with Quint's own errors in them; and where an instance names a step whose guard says something of the sender that the table of who it admits cannot hold, since no rule could then be trusted on it.

*Takes `memory` (`Memory`), `spec` (`Spec`), `specs` (list of `Spec`), `model` (`Model`), and `kinds` (map from text to `Kind`); asynchronously returns `Held`.*

```mermaid
flowchart TD
    s1(["holding"])
    s2["Maps each item of spec.kinds ((use) = kinds.g…"]
    s1 --> s2
    s3["Checks whether any item in specs matches ((s)…"]
    s2 --> s3
    s4["reflecting(spec, { sender: model.sender, step…"]
    s3 --> s4
    s5["[spec, ...mine.map((kind) = kind.spec), ...sp…"]
    s4 --> s5
    s6["Set lines"]
    s5 --> s6
    s7["evaluated(memory, reflectFile(spec.name), ref…"]
    s6 --> s7
    s8["Maps each item of asked ((a, at) = ({ ...a, a…"]
    s7 --> s8
    s9["Set found"]
    s8 --> s9
    s10["Set evaluated all"]
    s9 --> s10
    s11["Set ts"]
    s10 --> s11
    s12["Set typed"]
    s11 --> s12
    s13["For each { instance, kind, answer, lit… in an…"]
    s12 --> s13
    s14{"found.length?"}
    s13 --> s14
    s15["Fail: an error"]
    s14 -- "Yes" --> s15
    s16["Set by type"]
    s14 --> s16
    s17["For each e in evaluatedAll"]
    s16 --> s17
    s18["Appends to ts"]
    s17 --> s18
    s19(["Return { spec, reflect: text, ts, evaluate…"])
    s18 --> s19
```

- Transforms each item of the spec's kinds.
- Checks whether any item in the specs has name matches `"machine" && s.file.startsWith("std/")`.
- Calls `reflecting(spec, { sender: model.sender, steps: model.transitions.map((t) => t.name), a…`.
- Calls `[spec, ...mine.map((kind) => kind.spec), ...specs.filter((s) => withMachine && s.name =…`.
- Sets the lines to `spec.held.split("\n").length`.
- Awaits `evaluated(memory, reflectFile(spec.name), reflectModule(spec.name), text, inputs, (sour…` (One run of Quint on `text`, a module beside `inputs`: the values of what it asks, or why there are none, with each error at its spec's line and each value Quint could not compute named by what it asked (`named`).).
- Transforms each item of the asked.
- Sets the found to an empty list.
- Sets the evaluated all to an empty list.
- Sets the ts to an empty list.
- Sets the typed to `new Set([...model.exports.types, ...model.exports.values])`.
- Walks through each item in `answers.filter((a) => !a.rule)`:
  - Filters the answers to items whose instance matches `instance && a.rule`.
  - Walks through each item in the of:
    - When `rule!.role === "wf"`:
      - Walks through each problem in `problems(said)`:
        - Appends `broken({ spec, instance, kind }, rule!, problem)` to the found.
  - Calls `Object.fromEntries(of.filter((a) => a.rule!.role === "derived").map((a) => [derivedFiel…`.
  - Calls `instanceValue(answer, derived)`.
  - Walks through each step in `model.admits?.steps ?? []`:
    - When `!(step.exact || !strings(value).includes(step.name))`:
      - Sets the guard to `model.transitions.find((t) => t.name === step.name)?.guard`.
      - Appends ``${spec.file}:${instance.line}: ${instance.name} names the …` to the found.
  - Sets the clash to `Object.keys(derived).find((field) => Object.hasOwn(answer, field))` (falling back to `[instance.nam…`).
  - If the clash exists, appends ``${spec.file}:${instance.line}: ${instance.name}: \`${clash…` to the found.
  - Calls `typed.add(instanceType(instance.name))`.
  - Finds the entry in the spec's rules where `r.defs.includes(instance.name)`.
  - Appends `...instanceTs(instance.name, value, origin ? `/** ${heading…` to the ts.
  - Appends `{ spec, instance, kind, value: answer, literal }` to the evaluated all.
- Throws an error if `found.length`.
- Sets the by type to `new Map<string, Evaluated[]>()`.
- Walks through each `e` in the evaluated all:
  - Saves `e.instance.type.split("::").pop()!` in the by type.
- Appends ```` to the ts.
- Returns an object containing `spec` and `ts`.

*Source: [kinds.ts:69–112](../../../../packages/vibestack/src/kinds.ts#L69-L112)*

### `holdingAll(memory, specs, held)`

Asks every `wfAll` rule of the instances of the whole project together, which no spec's own check can: two routes with one path may be in two specs. A problem is blamed on each instance without which the rule no longer finds it, asked again of the others; where none is, on every instance the rule was asked of.

*Takes `memory` (`Memory`), `specs` (list of `Spec`), and `held` (list of `Held`); asynchronously returns map from text to list of text.*

```mermaid
flowchart TD
    s1(["holdingAll"])
    s2["held.flatMap((h) = h.evaluated)"]
    s1 --> s2
    s3["Filters [...new Set(all.map((e) = e.kind))].f…"]
    s2 --> s3
    s4["Set found"]
    s3 --> s4
    s5{"the rules' length is missing?"}
    s4 --> s5
    s6["Return found"]
    s5 -- "Yes" --> s6
    s7["Set kinds used"]
    s5 --> s7
    s8["kindsUsed.reduce((into, kind) = modules(kind.…"]
    s7 --> s8
    s9["Set instances"]
    s8 --> s9
    s10["Set names"]
    s9 --> s10
    s11["Set ask(asks)"]
    s10 --> s11
    s12["ask(rules)"]
    s11 --> s12
    s13["rules.flatMap((r, at) = (first[at].length ? […"]
    s12 --> s13
    s14{"the broke's length is missing?"}
    s13 --> s14
    s15["Return found"]
    s14 -- "Yes" --> s15
    s16["broke.flatMap((r) = r.of.map((e) = ({ ...r, l…"]
    s14 --> s16
    s17["ask(without)"]
    s16 --> s17
    s18["For each r in broke"]
    s17 --> s18
    s19(["Return found"])
    s18 --> s19
```

- Calls `held.flatMap((h) => h.evaluated)`.
- Filters `[...new Set(all.map((e) => e.kind))].flatMap((kind) => kind.rules.filter((rule) => rule.all).map((rule) => ({ kind, rule, of: all.filter((e) => e.kind === kind && e.instance.type.split("::").pop() === rule.of) })))` to items `({ of }) => of.length`.
- Sets the found to `new Map<string, string[]>()`.
- Returns the found if the rules' length is missing.
- Sets the kinds used to `[...new Set(rules.map(({ kind }) => kind))]`.
- Calls `kindsUsed.reduce((into, kind) => modules(kind.spec, specs, into), {} as Record<string, …`.
- Sets the instances to `[...new Set(rules.flatMap(({ of }) => of))]`.
- Sets the names to `new Map(instances.map((e, i) => [e, `item_${i}`]))`.
- Helper **`ask(asks)`:**
  - Joins `[
      `module ${ACROSS} {`,
      ...kindsUsed.map((kind, at) => `import ${kind.spec.name} as K${at} from "./${kind.spec.name}"`),
      ...instances.map((e) => `pure val ${names.get(e)}: K${kindsUsed.indexOf(e.kind)}::${e.instance.type.split("::").pop()} = ${e.literal}`),
      ...asks.map(({ kind, rule, of }, at) => `pure val ${askedAs(at)} = K${kindsUsed.indexOf(kind)}::${rule.name}(List(${of.map((e) => names.get(e)).join(", ")}))`),
      `}`,
      ``,
    ]` with "\n".
  - Awaits `evaluated(memory, `${ACROSS}.qnt`, ACROSS, text, inputs, (source, line) => `${specs.fin…` (One run of Quint on `text`, a module beside `inputs`: the values of what it asks, or why there are none, with each error at its spec's line and each value Quint could not compute named by what it asked (`named`).).
  - Transforms each item of the asks.
- Awaits `ask(rules)`.
- Calls `rules.flatMap((r, at) => (first[at].length ? [{ ...r, problems: first[at] }] : []))`.
- Returns the found if the broke's length is missing.
- Calls `broke.flatMap((r) => r.of.map((e) => ({ ...r, left: e, of: r.of.filter((other) => other…`.
- Awaits `ask(without)`.
- Walks through each `r` in the broke:
  - Walks through each problem in its problems:
    - Extracts each item's left from `without.filter((w, at) => w.rule === r.rule && w.kind === r.kind && !again[at].includes(problem))`.
    - Walks through each `e` in `blamed.length ? blamed : r.of`:
      - Saves its spec name in the found.
- Returns the found.

*Source: [kinds.ts:119–153](../../../../packages/vibestack/src/kinds.ts#L119-L153)*
