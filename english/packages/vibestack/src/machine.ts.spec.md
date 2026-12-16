# Module Specification: `machine.ts`

- **Source:** `packages/vibestack/src/machine.ts` (TypeScript, rev `8e60428d0ad6`)
- **Coverage:** 22 explained · 0 partial · 0 opaque (22 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| class | `Filed` | readonly `filed: true` — *Intent: What the generated machines of a package share when its program runs: proof that an event was accepted, the receipts filed from one, who sent an event, the brand of a secret the program holds but cannot read, and that of a value a spec predicate held of. Generation copies it into each package's gen/ as _machine.ts (units.ts), which the package's adapters and its own code import from that gen/ alone, so a proof or a sender belongs to the package that made it. Each is a type with a member, private or protected, of a class this module declares and exports as a type at most, so no other module can write one down, and a copy by a spread does not have it (a proof's and a secret's are protected, since a declaration file keeps the type of none that is private): a proof comes from `prove`, which generated code alone imports; a receipt from `fileReceipt` or `fileDebt`; a sender from `authenticated`, which the host's sign-in alone imports (eslint.ts holds the imports to that). The classes exist only as types, so nothing here adds a field to a state.* | `machine.ts:L11` |
| class | `SignedIn` | readonly `signedIn: true` | `machine.ts:L12` |
| class | `Secret` | readonly `secret: { readonly name: Name; readonly plain: Plain }` — *Intent: A value of the spec's secret type `Name` (a type named `Secret…`), held as a `Plain` the program cannot read: it is neither that `Plain` nor compared with one, and no value becomes one but through generated code, which makes it from what `parseEvent`, `parseState` or a Schema decoded. The spec's `declassify…` functions are the one way out: what every value has for turning itself into text or a primitive is private here, so `card.toString()` is refused too.* | `machine.ts:L20-L25` |
| export type | `Plain` | T extends Secret<string, infer P> ? P : T — *Intent: What generated code reads a secret as: what it holds. Any other type is itself.* | `machine.ts:L29` |
| class | `Holds` | readonly `holds: Predicate` — *Intent: That the spec's predicate `Predicate` (`<module>.valid<Name>`) held of a value.* | `machine.ts:L32` |
| export type | `Checked` | (T extends readonly unknown[] ? T : Readonly<T>) & Holds<Predicate> — *Intent: A value of `T` that the spec's predicate `valid<Name>` held of, as `Valid<Name>` of the generated module declares it: still a `T` to code that wants one, and read-only, a list apart, so that what was checked stays as it was. No value becomes one but where the generated predicate, a type guard, says yes, or its Schema decoded it.* | `machine.ts:L39` |
| interface | `Sent` | readonly `type: string` — *Intent: An event of a machine: a transition's name and what it carries.* | `machine.ts:L42` |
| class | `Accepted` | readonly `accepted: { readonly spec: Spec; readonly event: E }` — *Intent: Evidence that the machine `Spec` accepted the event `E`: its guard allowed it and its transition ran.* | `machine.ts:L45` |
| export type | `Proven` | S extends object ? S & Accepted<Spec, E> : S — *Intent: What `send` and `apply` return: the state the event led to, which is also the proof that it was accepted. A state that is a number, a boolean or a string cannot carry one, and comes back as it is.* | `machine.ts:L52` |
| export interface | `Receipt` | readonly `spec: Spec`, readonly `effect: Effect`, readonly `step: Step`, readonly `event: Step extends null ? null : Sent` — *Intent: That the effect `Effect` happened. `Step` is the transition of `Spec` whose accepted event it is filed for, with that event; or null, with no event, for an effect the spec does not model, which is a debt and says so.* | `machine.ts:L58-L63` |
| export type | `Sender` | By & SignedIn — *Intent: Who sent an event, as the host's sign-in established it: a value of the spec's sender type that `authenticated` returned.* | `machine.ts:L66` |
| export type | `SentBy` | E extends unknown ? (By extends Admits[E["type"]][number] ? E : never) : never — *Intent: The events of `E` that the sender `By` can send, by a machine's `admits` table: those whose guard's conditions on the sender alone do not refuse it.* | `machine.ts:L72-L73` |
| export type | `Bare` | E extends unknown ? ({ readonly type: E["type"] } extends E ? E["type"] : never) : never — *Intent: The names of the events of `E` that carry nothing but their name: what a button or a word can send as it is.* | `machine.ts:L76` |
| export interface | `Bound` | readonly `instance: Instance`, readonly `input: Input`, readonly `event?: Event`, `receipt: Receipt<Spec, Effect, E["type"]>`, `debt: Receipt<Spec, Effect, null>` — *Intent: An instance of a kind as its spec's Effect adapter exports it, for the kind's lowering in the program to take: the instance; the Schema of the input its spec declares for it (`<Name>Input`), or undefined where it declares none; as a type alone, the events of the machine it binds; and `fileReceipt` and `fileDebt` of the package that owns the machine `Spec`, so that a lowering in another package files that package's receipts without its runtime.* | `machine.ts:L84-L90` |

## Behaviors

### `cloneProven` (function)

- **Inputs:** `state: object`
- **Contract (declared/inferred):** Returns `object`

**Execution sequence:**
1. **If** `Array.isArray(state)`:
   1. Returns `[...state]`.
2. **If** `state instanceof Map`:
   1. Returns `new Map(state)`.
3. **If** `state instanceof Set`:
   1. Returns `new Set(state)`.
4. **If** `state instanceof Date`:
   1. Returns `new Date(state.getTime())`.
5. **If** `ArrayBuffer.isView(state)`:
   1. Returns result of: Calls `structuredClone(state)`.
6. Stores as `proto`: Calls `Object.getPrototypeOf(state)`.
7. **If** `proto === Object.prototype || proto === null`:
   1. Returns `{ ...state }`.
8. Returns result of: Calls `Object.assign(Object.create(proto as object), state)`.

<details>
<summary>Details & Provenance (`machine.ts:L94-L103`, status: explained)</summary>

- Raw return type: `object`
- Source span: `packages/vibestack/src/machine.ts:94-103` (offsets `5605..6129`, hash `b83bcaca4c87`)

</details>

### `prove` (exported function)

- **Author intent (jsdoc):** For generated code alone: records that `event` led `spec` to `state`, and returns the state as that proof. The state is not changed or copied, unless another event already led to the same object, as a transition that returns its state unchanged does; then the proof is a copy of it, so that the earlier proof keeps its own event.
- **Inputs:** `spec: Spec`, `state: S`, `event: E`
- **Contract (declared/inferred):** Returns `Proven<S, Spec, E>`

**Execution sequence:**
1. **If** `typeof state !== "object" || state === null`:
   1. Returns `state`.
2. Sets `proven` to `!proofs.has(state) ? state : cloneProven(state)`.
3. Mutates state: Stores `proven` → `{ spec, event }` in `proofs`.
4. Returns `proven`.

<details>
<summary>Details & Provenance (`machine.ts:L111-L116`, status: explained)</summary>

- Raw return type: `Proven<S, Spec, E>`
- Source span: `packages/vibestack/src/machine.ts:111-116` (offsets `6497..6853`, hash `4f63925320a0`)

</details>

### `fileReceipt` (exported function)

- **Author intent (jsdoc):** The receipt of `effect` for the event `proof` was accepted with. Its type names that event's transition, so a receipt for one step cannot be filed from the proof of another, nor from another machine's. A value that `send` or `apply` did not return, which only a cast can pass off as one, is a defect.
- **Inputs:** `spec: Spec`, `effect: Effect`, `proof: Accepted<NoInfer<Spec>, E>`
- **Contract (declared/inferred):** Returns `Receipt<Spec, Effect, E["type"]>`

**Execution sequence:**
1. Stores as `found`: Calls `proofs.get(proof)`.
2. **If** `found?.spec !== spec`:
   1. **Throws** `new TypeError(`a receipt for ${effect} of ${spec} needs what send or apply retu…`.
3. Returns `{ spec, effect, step: found.event.type, event: found.event }`.

<details>
<summary>Details & Provenance (`machine.ts:L124-L128`, status: explained)</summary>

- Raw return type: `Receipt<Spec, Effect, E["type"]>`
- Source span: `packages/vibestack/src/machine.ts:124-128` (offsets `7192..7677`, hash `668a9e32c5e3`)

</details>

### `fileDebt` (exported function)

- **Author intent (jsdoc):** The receipt of an effect the spec does not model: no transition stands behind it, and its type says so.
- **Inputs:** `spec: Spec`, `effect: Effect`
- **Contract (declared/inferred):** Returns `Receipt<Spec, Effect, null>`

**Execution sequence:**
1. Returns `{ spec, effect, step: null, event: null }`.

<details>
<summary>Details & Provenance (`machine.ts:L134-L136`, status: explained)</summary>

- Raw return type: `Receipt<Spec, Effect, null>`
- Source span: `packages/vibestack/src/machine.ts:134-136` (offsets `7813..8025`, hash `baa6a3a1833a`)

</details>

### `authenticated` (exported function)

- **Author intent (jsdoc):** For the host's sign-in alone, in a `*.auth.ts` or `*.auth.vibe` module: `by` is who the program established the caller to be, from a session, a token or the service an event came through, never from what the caller sent.
- **Inputs:** `by: By`
- **Contract (declared/inferred):** Returns `Sender<By>`

**Execution sequence:**
1. Returns `by`.

<details>
<summary>Details & Provenance (`machine.ts:L143-L145`, status: explained)</summary>

- Raw return type: `Sender<By>`
- Source span: `packages/vibestack/src/machine.ts:143-145` (offsets `8281..8371`, hash `d730b25a1cfe`)

</details>
