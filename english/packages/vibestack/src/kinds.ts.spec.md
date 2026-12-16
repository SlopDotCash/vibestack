# kinds.ts

*Source: [packages/vibestack/src/kinds.ts](../../../../packages/vibestack/src/kinds.ts) · TypeScript · rev `8d63a7be1c5f`*

## Types & Contracts

- **`Evaluated`** *(interface)* — An instance as Quint evaluated it. (`spec: Spec`, `instance: Instance`, `kind: Kind`, `value: Json`, `literal: string`) · [kinds.ts:16](../../../../packages/vibestack/src/kinds.ts#L16)
- **`Held`** *(interface)* — What a spec's instances come to: the module that was checked, the constants gen/<name>.ts gains, and each value. (`spec: Spec`, `reflect: string`, `ts: string[]`, `evaluated: Evaluated[]`) · [kinds.ts:18](../../../../packages/vibestack/src/kinds.ts#L18)

## Behavior

### `carryingIn(ir)`

Whether a variant's type has a variant that carries something, by the types of every module Quint read. Two sums that share a variant's name and differ in this cannot be told apart in a trace, so a value with that variant fails.

*Takes `ir` (`Json`); returns `(tag: string) => boolean`.*

- Sets `carries` to `new Map<string, Set<boolean>>()`.
- **For each `module` in `ir.modules ?? []`:**
  - **For each `d` in `module.declarations ?? []`:**
    - If `d.kind` is not "typedef" or `d.type?.kind` is not "sum", skips to the next iteration.
    - Sets `fields` to `d.type.fields.fields`.
    - Calls `fields.some((f) => !(f.fieldType.kind === "tup" && !(f.fieldType.fields.fields ?? []).l…` (as `some`).
    - **For each `f` in `fields`:**
      - Saves `f.fieldName` in `carries`.
- Calls `carries.get(tag)` (as `known`).
- Throws `Error` if `known?.size` is `2`.
- Returns `known?.has(true) ?? false`.

*Source: [kinds.ts:27–40](../../../../packages/vibestack/src/kinds.ts#L27-L40)*

### `evaluated(memory, file, main, text, inputs, where, named)`

One run of Quint on `text`, a module beside `inputs`: the values of what it asks, or why there are none, with each error at its spec's line and each value Quint could not compute named by what it asked (`named`).

*Takes `memory` (`Memory`), `file` (`string`), `main` (`string`), `text` (`string`), `inputs` (`Record<string, Input>`), `where` (`(source: string, line: number) => string`), and `named` (`(asked: string) => string`); asynchronously returns `Promise<{ values: Json; literals: Record<string, string>; carrying: (tag: string) => boolean; }>`.*

- Awaits `act(memory, "simulator", ["evaluate", file, "--main", main, "--out", IR], { tempPrefix:…` (as `ran`).
- Sets `ir` to `JSON.parse(ran.files[IR])` when `ran.files[IR]`, otherwise `undefined`.
- Calls `(ir?.errors ?? []).map((e: Json) => { const at = e.locs?.[0]; return `${at ? `${where(p…` (as `errors`).
- Calls `[...ran.stderr.matchAll(/^error: (eval_\d+): (.*)$/gm)].map(([, asked, why]) => `${name…` (as `failed`).
- Throws `Error` if `errors.length` or `failed.length` or `!ran.files[VALUES]`.
- Calls `JSON.parse(ran.files[VALUES])` (as `{ states, literals }`).
- Returns `{ values: states[0], literals, carrying: carryingIn(ir) }`.

*Source: [kinds.ts:46–58](../../../../packages/vibestack/src/kinds.ts#L46-L58)*

### `strings(v)`

*Takes `v` (`Json`); returns `string[]`.*

Returns `typeof v === "string" ? [v] : v !== null && typeof v === "object" ? Object.values(v).flat…`.

*Source: [kinds.ts:60](../../../../packages/vibestack/src/kinds.ts#L60)*

### `broken(e, rule, found, among?)`

*Takes `e` (`Pick<Evaluated, "spec" | "instance" | "kind">`), `rule` (`KindRule`), `found` (`string`), and optional `among` (`string`); returns `string`.*

Returns ``${e.spec.file}:${e.instance.line}: ${e.instance.name} breaks ${rule.name}${among}, "${ru…`.

*Source: [kinds.ts:61–62](../../../../packages/vibestack/src/kinds.ts#L61-L62)*

### `holding(memory, spec, specs, model, kinds)`

Checks the instances a spec holds. It fails with every problem a rule of their kinds finds in one, each at the instance's line with the rule's; with Quint's own errors in them; and where an instance names a step whose guard says something of the sender that the table of who it admits cannot hold, since no rule could then be trusted on it.

*Takes `memory` (`Memory`), `spec` (`Spec`), `specs` (`Spec[]`), `model` (`Model`), and `kinds` (`Map<string, Kind>`); asynchronously returns `Promise<Held>`.*

- Calls `spec.kinds.map((use) => kinds.get(use.module)!)` (as `mine`).
- Calls `specs.some((s) => s.name === "machine" && s.file.startsWith("std/"))` (as `withMachine`).
- Calls `reflecting(spec, { sender: model.sender, steps: model.transitions.map((t) => t.name), a…` (as `{ text, asked }`).
- Calls `[spec, ...mine.map((kind) => kind.spec), ...specs.filter((s) => withMachine && s.name =…` (as `inputs`).
- Sets `lines` to `spec.held.split("\n").length`.
- Awaits `evaluated(memory, reflectFile(spec.name), reflectModule(spec.name), text, inputs, (sour…` — One run of Quint on `text`, a module beside `inputs`: the values of what it asks, or why there are none, with each error at its spec's line and each value Quint could not compute named by what it asked (`named`). (as `{ values, literals, carrying }`).
- Calls `asked.map((a, at) => ({ ...a, answer: plain(values[askedAs(at)], carrying), literal: li…` (as `answers`).
- Sets `found` to `[]`.
- Sets `evaluatedAll` to `[]`.
- Sets `ts` to `[]`.
- Sets `typed` to `new Set([...model.exports.types, ...model.exports.values])`.
- **For each `{ instance, kind, answer, lit…` in `answers.filter((a) => !a.rule)`:**
  - Calls `answers.filter((a) => a.instance === instance && a.rule)` (as `of`).
  - **For each `{ rule, answer: said }` in `of`:**
    - **If** `rule!.role === "wf"`:
      - **For each `problem` in `problems(said)`:**
        - Appends `broken({ spec, instance, kind }, rule!, problem)` to `found`.
  - Calls `Object.fromEntries(of.filter((a) => a.rule!.role === "derived").map((a) => [derivedFiel…` (as `derived`).
  - Calls `instanceValue(answer, derived)` (as `value`).
  - **For each `step` in `model.admits?.steps ?? []`:**
    - If `step.exact` or `!strings(value).includes(step.name)`, skips to the next iteration.
    - Sets `guard` to `model.transitions.find((t) => t.name === step.name)?.guard`.
    - Appends ``${spec.file}:${instance.line}: ${instance.name} names the …` to `found`.
  - Sets `clash` to `Object.keys(derived).find((field) => Object.hasOwn(answer, field)) ?? [instance.nam…`.
  - If `clash`, appends ``${spec.file}:${instance.line}: ${instance.name}: \`${clash…` to `found`.
  - Calls `typed.add(instanceType(instance.name))`.
  - Finds the matching item in `spec.rules` ((r) => r.defs.includes(instance.name)) (as `origin`).
  - Appends `...instanceTs(instance.name, value, origin ? `/** ${heading…` to `ts`.
  - Appends `{ spec, instance, kind, value: answer, literal }` to `evaluatedAll`.
- Throws `Error` (`found.join("\n")`) if `found.length`.
- Sets `byType` to `new Map<string, Evaluated[]>()`.
- **For each `e` in `evaluatedAll`:**
  - Saves `e.instance.type.split("::").pop()!` in `byType`.
- Appends ```` to `ts`.
- Returns `{ spec, reflect: text, ts, evaluated: evaluatedAll }`.

*Source: [kinds.ts:69–112](../../../../packages/vibestack/src/kinds.ts#L69-L112)*

### `holdingAll(memory, specs, held)`

Asks every `wfAll` rule of the instances of the whole project together, which no spec's own check can: two routes with one path may be in two specs. A problem is blamed on each instance without which the rule no longer finds it, asked again of the others; where none is, on every instance the rule was asked of.

*Takes `memory` (`Memory`), `specs` (`Spec[]`), and `held` (`Held[]`); asynchronously returns `Promise<Map<string, string[]>>`.*

- Calls `held.flatMap((h) => h.evaluated)` (as `all`).
- Calls `[...new Set(all.map((e) => e.kind))].flatMap((kind) => kind.rules.filter((rule) => rule…` (as `rules`).
- Sets `found` to `new Map<string, string[]>()`.
- Returns `found` if `rules.length` is missing or false.
- Sets `kindsUsed` to `[...new Set(rules.map(({ kind }) => kind))]`.
- Calls `kindsUsed.reduce((into, kind) => modules(kind.spec, specs, into), {} as Record<string, …` (as `inputs`).
- Sets `instances` to `[...new Set(rules.flatMap(({ of }) => of))]`.
- Sets `names` to `new Map(instances.map((e, i) => [e, `item_${i}`]))`.
- Sets `ask` to `async (asks: { kind: Kind; rule: KindRule; of: Evaluated[] }[]) => { const text = […`.
- Awaits `ask(rules)` (as `first`).
- Calls `rules.flatMap((r, at) => (first[at].length ? [{ ...r, problems: first[at] }] : []))` (as `broke`).
- Returns `found` if `broke.length` is missing or false.
- Calls `broke.flatMap((r) => r.of.map((e) => ({ ...r, left: e, of: r.of.filter((other) => other…` (as `without`).
- Awaits `ask(without)` (as `again`).
- **For each `r` in `broke`:**
  - **For each `problem` in `r.problems`:**
    - Calls `without.filter((w, at) => w.rule === r.rule && w.kind === r.kind && !again[at].includes…` (as `blamed`).
    - **For each `e` in `blamed.length ? blamed : r.of`:**
      - Saves `e.spec.name` in `found`.
- Returns `found`.

*Source: [kinds.ts:119–153](../../../../packages/vibestack/src/kinds.ts#L119-L153)*
