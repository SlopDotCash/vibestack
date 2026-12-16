# kinds.ts

*Source: [packages/vibestack/src/kinds.ts](../../../../packages/vibestack/src/kinds.ts) · TypeScript · rev `8d63a7be1c5f`*

## Types & Contracts

- **`Evaluated`** *(interface)* — An instance as Quint evaluated it. (`spec: Spec`, `instance: Instance`, `kind: Kind`, `value: Json`, `literal: string`) · [kinds.ts:16](../../../../packages/vibestack/src/kinds.ts#L16)
- **`Held`** *(interface)* — What a spec's instances come to: the module that was checked, the constants gen/<name>.ts gains, and each value. (`spec: Spec`, `reflect: string`, `ts: string[]`, `evaluated: Evaluated[]`) · [kinds.ts:18](../../../../packages/vibestack/src/kinds.ts#L18)

## Behavior

### `carryingIn(ir)`

Whether a variant's type has a variant that carries something, by the types of every module Quint read. Two sums that share a variant's name and differ in this cannot be told apart in a trace, so a value with that variant fails.

*Takes `ir` (`Json`); returns `(tag: string) => boolean`.*

- Sets the carries to whether `new Map<string, Set<boolean>>()`.
- Walks through each module in `ir.modules ?? []`:
  - Walks through each d in `module.declarations ?? []`:
    - When `!(d.kind !== "typedef" || d.type?.kind !== "sum")`:
      - Sets the fields to its type fields fields.
      - Calls `fields.some((f) => !(f.fieldType.kind === "tup" && !(f.fieldType.fields.fields ?? []).l…`.
      - Walks through each f in the fields:
        - Saves its field name in the carries.
- Looks up the tag in the carries.
- Throws an error if the known's size is 2.
- Returns `known?.has(true) ?? false`.

*Source: [kinds.ts:27–40](../../../../packages/vibestack/src/kinds.ts#L27-L40)*

### `evaluated(memory, file, main, text, inputs, where, named)`

One run of Quint on `text`, a module beside `inputs`: the values of what it asks, or why there are none, with each error at its spec's line and each value Quint could not compute named by what it asked (`named`).

*Takes `memory` (`Memory`), `file` (`string`), `main` (`string`), `text` (`string`), `inputs` (`Record<string, Input>`), `where` (`(source: string, line: number) => string`), and `named` (`(asked: string) => string`); asynchronously returns `Promise<{ values: Json; literals: Record<string, string>; carrying: (tag: string) => boolean; }>`.*

- Awaits `act(memory, "simulator", ["evaluate", file, "--main", main, "--out", IR], { tempPrefix:…`.
- Sets the ir to `JSON.parse(ran.files[IR])` when `ran.files[IR]`, otherwise nothing (`undefined`).
- Calls `(ir?.errors ?? []).map((e: Json) => { const at = e.locs?.[0]; return `${at ? `${where(p…`.
- Calls `[...ran.stderr.matchAll(/^error: (eval_\d+): (.*)$/gm)].map(([, asked, why]) => `${name…`.
- Throws an error if `errors.length` or `failed.length` or `!ran.files[VALUES]`.
- Calls `JSON.parse(ran.files[VALUES])`.
- Returns `{ values: states[0], literals, carrying: carryingIn(ir) }`.

*Source: [kinds.ts:46–58](../../../../packages/vibestack/src/kinds.ts#L46-L58)*

### `strings(v)`

*Takes `v` (`Json`); returns `string[]`.*

Returns whether `typeof v === "string" ? [v] : v !== null` and `typeof v` is `"object" ? Object.values(v).flat…`.

*Source: [kinds.ts:60](../../../../packages/vibestack/src/kinds.ts#L60)*

### `broken(e, rule, found, among?)`

*Takes `e` (`Pick<Evaluated, "spec" | "instance" | "kind">`), `rule` (`KindRule`), `found` (`string`), and optional `among` (`string`); returns `string`.*

Returns ``${e.spec.file}:${e.instance.line}: ${e.instance.name} breaks ${rule.name}${among}, "${ru…`.

*Source: [kinds.ts:61–62](../../../../packages/vibestack/src/kinds.ts#L61-L62)*

### `holding(memory, spec, specs, model, kinds)`

Checks the instances a spec holds. It fails with every problem a rule of their kinds finds in one, each at the instance's line with the rule's; with Quint's own errors in them; and where an instance names a step whose guard says something of the sender that the table of who it admits cannot hold, since no rule could then be trusted on it.

*Takes `memory` (`Memory`), `spec` (`Spec`), `specs` (`Spec[]`), `model` (`Model`), and `kinds` (`Map<string, Kind>`); asynchronously returns `Promise<Held>`.*

- Calls `spec.kinds.map((use) => kinds.get(use.module)!)`.
- Calls `specs.some((s) => s.name === "machine" && s.file.startsWith("std/"))`.
- Calls `reflecting(spec, { sender: model.sender, steps: model.transitions.map((t) => t.name), a…`.
- Calls `[spec, ...mine.map((kind) => kind.spec), ...specs.filter((s) => withMachine && s.name =…`.
- Sets the lines to `spec.held.split("\n").length`.
- Awaits `evaluated(memory, reflectFile(spec.name), reflectModule(spec.name), text, inputs, (sour…` (One run of Quint on `text`, a module beside `inputs`: the values of what it asks, or why there are none, with each error at its spec's line and each value Quint could not compute named by what it asked (`named`).).
- Calls `asked.map((a, at) => ({ ...a, answer: plain(values[askedAs(at)], carrying), literal: li…`.
- Sets the found to an empty list.
- Sets the evaluated all to an empty list.
- Sets the ts to an empty list.
- Sets the typed to `new Set([...model.exports.types, ...model.exports.values])`.
- For each `{ instance, kind, answer, lit…` in `answers.filter((a) => !a.rule)`:
  - Calls `answers.filter((a) => a.instance === instance && a.rule)`.
  - For each `{ rule, answer: said }` in `of`:
    - When `rule!.role === "wf"`:
      - Walks through each problem in `problems(said)`:
        - Appends `broken({ spec, instance, kind }, rule!, problem)` to the found.
  - Calls `Object.fromEntries(of.filter((a) => a.rule!.role === "derived").map((a) => [derivedFiel…`.
  - Calls `instanceValue(answer, derived)`.
  - Walks through each step in `model.admits?.steps ?? []`:
    - When `!(step.exact || !strings(value).includes(step.name))`:
      - Sets the guard to `model.transitions.find((t) => t.name === step.name)?.guard`.
      - Appends ``${spec.file}:${instance.line}: ${instance.name} names the …` to the found.
  - Sets the clash to `Object.keys(derived).find((field) => Object.hasOwn(answer, field)) ?? [instance.nam…`.
  - If the clash exists, appends ``${spec.file}:${instance.line}: ${instance.name}: \`${clash…` to the found.
  - Calls `typed.add(instanceType(instance.name))`.
  - Finds the entry in the spec's rules where `r.defs.includes(instance.name)`.
  - Appends `...instanceTs(instance.name, value, origin ? `/** ${heading…` to the ts.
  - Appends `{ spec, instance, kind, value: answer, literal }` to the evaluated all.
- Throws an error if `found.length`.
- Sets the by type to whether `new Map<string, Evaluated[]>()`.
- Walks through each e in the evaluated all:
  - Saves `e.instance.type.split("::").pop()!` in the by type.
- Appends ```` to the ts.
- Returns `{ spec, reflect: text, ts, evaluated: evaluatedAll }`.

*Source: [kinds.ts:69–112](../../../../packages/vibestack/src/kinds.ts#L69-L112)*

### `holdingAll(memory, specs, held)`

Asks every `wfAll` rule of the instances of the whole project together, which no spec's own check can: two routes with one path may be in two specs. A problem is blamed on each instance without which the rule no longer finds it, asked again of the others; where none is, on every instance the rule was asked of.

*Takes `memory` (`Memory`), `specs` (`Spec[]`), and `held` (`Held[]`); asynchronously returns `Promise<Map<string, string[]>>`.*

- Calls `held.flatMap((h) => h.evaluated)`.
- Calls `[...new Set(all.map((e) => e.kind))].flatMap((kind) => kind.rules.filter((rule) => rule…`.
- Sets the found to whether `new Map<string, string[]>()`.
- Returns the found if the rules' length is missing.
- Sets the kinds used to `[...new Set(rules.map(({ kind }) => kind))]`.
- Calls `kindsUsed.reduce((into, kind) => modules(kind.spec, specs, into), {} as Record<string, …`.
- Sets the instances to `[...new Set(rules.flatMap(({ of }) => of))]`.
- Sets the names to `new Map(instances.map((e, i) => [e, `item_${i}`]))`.
- Sets the ask to `async (asks: { kind: Kind; rule: KindRule; of: Evaluated[] }[]) => { const text = […`.
- Awaits `ask(rules)`.
- Calls `rules.flatMap((r, at) => (first[at].length ? [{ ...r, problems: first[at] }] : []))`.
- Returns the found if the broke's length is missing.
- Calls `broke.flatMap((r) => r.of.map((e) => ({ ...r, left: e, of: r.of.filter((other) => other…`.
- Awaits `ask(without)`.
- Walks through each r in the broke:
  - Walks through each problem in its problems:
    - Calls `without.filter((w, at) => w.rule === r.rule && w.kind === r.kind && !again[at].includes…`.
    - Walks through each e in `blamed.length ? blamed : r.of`:
      - Saves its spec name in the found.
- Returns the found.

*Source: [kinds.ts:119–153](../../../../packages/vibestack/src/kinds.ts#L119-L153)*
