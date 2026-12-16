# Module Specification: `kinds.ts`

- **Source:** `packages/vibestack/src/kinds.ts` (TypeScript, rev `8d63a7be1c5f`)
- **Coverage:** 10 explained · 0 partial · 0 opaque (10 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `Evaluated` | `spec: Spec`, `instance: Instance`, `kind: Kind`, `value: Json`, `literal: string` — *Intent: An instance as Quint evaluated it.* | `kinds.ts:L16` |
| export interface | `Held` | `spec: Spec`, `reflect: string`, `ts: string[]`, `evaluated: Evaluated[]` — *Intent: What a spec's instances come to: the module that was checked, the constants gen/<name>.ts gains, and each value.* | `kinds.ts:L18` |

## Behaviors

### `carryingIn` (function)

- **Author intent (jsdoc):** Whether a variant's type has a variant that carries something, by the types of every module Quint read. Two sums that share a variant's name and differ in this cannot be told apart in a trace, so a value with that variant fails.
- **Inputs:** `ir: Json`
- **Contract (declared/inferred):** Returns `(tag: string) => boolean`

**Execution sequence:**
1. Sets `carries` to `new Map<string, Set<boolean>>()`.
2. **Loops (for-of)** over `const module of ir.modules ?? []`:
   1. **Loops (for-of)** over `const d of module.declarations ?? []`:
      1. **If** `d.kind !== "typedef" || d.type?.kind !== "sum"`:
         1. **[Opaque expression]** `continue;` (`kinds.ts:L30`).
      2. Sets `fields` to `d.type.fields.fields`.
      3. Stores as `some`: Calls `fields.some((f) => !(f.fieldType.kind === "tup" && !(f.fieldType.fields.fields ?? []).l…`.
      4. **Loops (for-of)** over `const f of fields`:
         1. Mutates state: Stores `f.fieldName` → `new Set([...carries.get(f.fieldName) ?? [], som…` in `carries`.
3. Stores as `known`: Calls `carries.get(tag)`.
4. **If** `known?.size === 2`:
   1. **Throws** `new Error(`the variant ${tag} belongs to two types the instances read, one whos…`.
5. Returns `known?.has(true) ?? false`.

<details>
<summary>Details & Provenance (`kinds.ts:L27-L40`, status: explained)</summary>

- Raw return type: `(tag: string) => boolean`
- Source span: `packages/vibestack/src/kinds.ts:27-40` (offsets `1651..2475`, hash `dddc55be4cc6`)

</details>

### `evaluated` (function)

- **Author intent (jsdoc):** One run of Quint on `text`, a module beside `inputs`: the values of what it asks, or why there are none, with each error at its spec's line and each value Quint could not compute named by what it asked (`named`).
- **Inputs:** `memory: Memory`, `file: string`, `main: string`, `text: string`, `inputs: Record<string, Input>`, `where: (source: string, line: number) => string`, `named: (asked: string) => string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ values: Json; literals: Record<string, string>; carrying: (tag: string) => boolean; }>`

**Execution sequence:**
1. Stores as `ran`: Awaits `act(memory, "simulator", ["evaluate", file, "--main", main, "--out", IR], { tempPrefix:…`.
2. Sets `ir` to `ran.files[IR] ? JSON.parse(ran.files[IR]) : undefined`.
3. Stores as `errors`: Calls `(ir?.errors ?? []).map((e: Json) => { const at = e.locs?.[0]; return `${at ? `${where(p…`.
4. Stores as `failed`: Calls `[...ran.stderr.matchAll(/^error: (eval_\d+): (.*)$/gm)].map(([, asked, why]) => `${name…`.
5. **If** `errors.length || failed.length || !ran.files[VALUES]`:
   1. **Throws** `new Error([...errors, ...failed].join("\n") || (ran.stderr + ran.out).trim() ||…`.
6. Stores as `{ states, literals }`: Calls `JSON.parse(ran.files[VALUES])`.
7. Returns `{ values: states[0], literals, carrying: carryingIn(ir) }`.

<details>
<summary>Details & Provenance (`kinds.ts:L46-L58`, status: explained)</summary>

- Raw return type: `Promise<{ values: Json; literals: Record<string, string>; carrying: (tag: string) => boolean; }>`
- Source span: `packages/vibestack/src/kinds.ts:46-58` (offsets `2704..3998`, hash `fadd8732f949`)

</details>

### `strings` (function)

- **Inputs:** `v: Json`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `typeof v === "string" ? [v] : v !== null && typeof v === "object" ? Object.values(v).flat…`.

<details>
<summary>Details & Provenance (`kinds.ts:L60`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/kinds.ts:60-60` (offsets `4000..4148`, hash `067dfd08abd3`)

</details>

### `broken` (function)

- **Inputs:** `e: Pick<Evaluated, "spec" | "instance" | "kind">`, `rule: KindRule`, `found: string`, `among: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${e.spec.file}:${e.instance.line}: ${e.instance.name} breaks ${rule.name}${among}, "${ru…`.

<details>
<summary>Details & Provenance (`kinds.ts:L61-L62`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/kinds.ts:61-62` (offsets `4149..4411`, hash `d981cf84c993`)

</details>

### `holding` (exported function)

- **Author intent (jsdoc):** Checks the instances a spec holds. It fails with every problem a rule of their kinds finds in one, each at the instance's line with the rule's; with Quint's own errors in them; and where an instance names a step whose guard says something of the sender that the table of who it admits cannot hold, since no rule could then be trusted on it.
- **Inputs:** `memory: Memory`, `spec: Spec`, `specs: Spec[]`, `model: Model`, `kinds: Map<string, Kind>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Held>`

**Execution sequence:**
1. Stores as `mine`: Calls `spec.kinds.map((use) => kinds.get(use.module)!)`.
2. Stores as `withMachine`: Calls `specs.some((s) => s.name === "machine" && s.file.startsWith("std/"))`.
3. Stores as `{ text, asked }`: Calls `reflecting(spec, { sender: model.sender, steps: model.transitions.map((t) => t.name), a…`.
4. Stores as `inputs`: Calls `[spec, ...mine.map((kind) => kind.spec), ...specs.filter((s) => withMachine && s.name =…`.
5. Sets `lines` to `spec.held.split("\n").length`.
6. Stores as `{ values, literals, carrying }`: Awaits `evaluated(memory, reflectFile(spec.name), reflectModule(spec.name), text, inputs, (sour…`. *(callee intent: One run of Quint on `text`, a module beside `inputs`: the values of what it asks, or why there are none, with each error at its spec's line and each value Quint could not compute named by what it asked (`named`).)*
7. Stores as `answers`: Calls `asked.map((a, at) => ({ ...a, answer: plain(values[askedAs(at)], carrying), literal: li…`.
8. Sets `found` to `[]`.
9. Sets `evaluatedAll` to `[]`.
10. Sets `ts` to `[]`.
11. Sets `typed` to `new Set([...model.exports.types, ...model.exports.values])`.
12. **Loops (for-of)** over `const { instance, kind, answer, lit… of answers.filter((a) => !a.rule)`:
   1. Stores as `of`: Calls `answers.filter((a) => a.instance === instance && a.rule)`.
   2. **Loops (for-of)** over `const { rule, answer: said } of of`:
      1. **If** `rule!.role === "wf"`:
         1. **Loops (for-of)** over `const problem of problems(said)`:
            1. Calls `found.push(broken({ spec, instance, kind }, rule!, problem))`.
   3. Stores as `derived`: Calls `Object.fromEntries(of.filter((a) => a.rule!.role === "derived").map((a) => [derivedFiel…`.
   4. Stores as `value`: Calls `instanceValue(answer, derived)`.
   5. **Loops (for-of)** over `const step of model.admits?.steps ?? []`:
      1. **If** `step.exact || !strings(value).includes(step.name)`:
         1. **[Opaque expression]** `continue;` (`kinds.ts:L93`).
      2. Sets `guard` to `model.transitions.find((t) => t.name === step.name)?.guard`.
      3. Calls `found.push(`${spec.file}:${instance.line}: ${instance.name} names the step ${step.name}…`.
   6. Sets `clash` to `Object.keys(derived).find((field) => Object.hasOwn(answer, field)) ?? [instance.nam…`.
   7. **If** `clash`:
      1. Calls `found.push(`${spec.file}:${instance.line}: ${instance.name}: \`${clash}\` is taken, by …`.
   8. Calls `typed.add(instanceType(instance.name))`.
   9. Stores as `origin`: Calls `spec.rules.find((r) => r.defs.includes(instance.name))`.
   10. Calls `ts.push(...instanceTs(instance.name, value, origin ? `/** ${heading(origin).replace(/\*…`.
   11. Calls `evaluatedAll.push({ spec, instance, kind, value: answer, literal })`.
13. **If** `found.length`:
   1. **Throws** `new Error(found.join("\n"))`.
14. Sets `byType` to `new Map<string, Evaluated[]>()`.
15. **Loops (for-of)** over `const e of evaluatedAll`:
   1. Mutates state: Stores `e.instance.type.split("::").pop()!` → `[...byType.get(e.instance.type.split("::").pop(…` in `byType`.
16. Calls `ts.push(``, `/** Every instance this spec declares, by the name of its kind's type. */`…`.
17. Returns `{ spec, reflect: text, ts, evaluated: evaluatedAll }`.

<details>
<summary>Details & Provenance (`kinds.ts:L69-L112`, status: explained)</summary>

- Raw return type: `Promise<Held>`
- Source span: `packages/vibestack/src/kinds.ts:69-112` (offsets `4771..9088`, hash `63dbf3b370a7`)

</details>

### `holdingAll` (exported function)

- **Author intent (jsdoc):** Asks every `wfAll` rule of the instances of the whole project together, which no spec's own check can: two routes with one path may be in two specs. A problem is blamed on each instance without which the rule no longer finds it, asked again of the others; where none is, on every instance the rule was asked of.
- **Inputs:** `memory: Memory`, `specs: Spec[]`, `held: Held[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Map<string, string[]>>`

**Execution sequence:**
1. Stores as `all`: Calls `held.flatMap((h) => h.evaluated)`.
2. Stores as `rules`: Calls `[...new Set(all.map((e) => e.kind))].flatMap((kind) => kind.rules.filter((rule) => rule…`.
3. Sets `found` to `new Map<string, string[]>()`.
4. **If** `!rules.length`:
   1. Returns `found`.
5. Sets `kindsUsed` to `[...new Set(rules.map(({ kind }) => kind))]`.
6. Stores as `inputs`: Calls `kindsUsed.reduce((into, kind) => modules(kind.spec, specs, into), {} as Record<string, …`.
7. Sets `instances` to `[...new Set(rules.flatMap(({ of }) => of))]`.
8. Sets `names` to `new Map(instances.map((e, i) => [e, `item_${i}`]))`.
9. Sets `ask` to `async (asks: { kind: Kind; rule: KindRule; of: Evaluated[] }[]) => { const text = […`.
10. Stores as `first`: Awaits `ask(rules)`.
11. Stores as `broke`: Calls `rules.flatMap((r, at) => (first[at].length ? [{ ...r, problems: first[at] }] : []))`.
12. **If** `!broke.length`:
   1. Returns `found`.
13. Stores as `without`: Calls `broke.flatMap((r) => r.of.map((e) => ({ ...r, left: e, of: r.of.filter((other) => other…`.
14. Stores as `again`: Awaits `ask(without)`.
15. **Loops (for-of)** over `const r of broke`:
   1. **Loops (for-of)** over `const problem of r.problems`:
      1. Stores as `blamed`: Calls `without.filter((w, at) => w.rule === r.rule && w.kind === r.kind && !again[at].includes…`.
      2. **Loops (for-of)** over `const e of blamed.length ? blamed : r.of`:
         1. Mutates state: Stores `e.spec.name` → `[...found.get(e.spec.name) ?? [], broken(e, r.r…` in `found`.
16. Returns `found`.

<details>
<summary>Details & Provenance (`kinds.ts:L119-L153`, status: explained)</summary>

- Raw return type: `Promise<Map<string, string[]>>`
- Source span: `packages/vibestack/src/kinds.ts:119-153` (offsets `9419..12125`, hash `d9d189ce523f`)

</details>
