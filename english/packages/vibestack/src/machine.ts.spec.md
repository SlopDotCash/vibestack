# machine.ts

*Source: [packages/vibestack/src/machine.ts](../../../../packages/vibestack/src/machine.ts) · TypeScript · rev `8e60428d0ad6`*

## Types & Contracts

- **`Filed`** *(class)* — What the generated machines of a package share when its program runs: proof that an event was accepted, the receipts filed from one, who sent an event, the brand of a secret the program holds but cannot read, and that of a value a spec predicate held of. Generation copies it into each package's gen/ as _machine.ts (units.ts), which the package's adapters and its own code import from that gen/ alone, so a proof or a sender belongs to the package that made it. Each is a type with a member, private or protected, of a class this module declares and exports as a type at most, so no other module can write one down, and a copy by a spread does not have it (a proof's and a secret's are protected, since a declaration file keeps the type of none that is private): a proof comes from `prove`, which generated code alone imports; a receipt from `fileReceipt` or `fileDebt`; a sender from `authenticated`, which the host's sign-in alone imports (eslint.ts holds the imports to that). The classes exist only as types, so nothing here adds a field to a state. (readonly `filed: true`) · [machine.ts:11](../../../../packages/vibestack/src/machine.ts#L11)
- **`SignedIn`** *(class)* — readonly `signedIn: true` · [machine.ts:12](../../../../packages/vibestack/src/machine.ts#L12)
- **`Secret`** *(class)* — A value of the spec's secret type `Name` (a type named `Secret…`), held as a `Plain` the program cannot read: it is neither that `Plain` nor compared with one, and no value becomes one but through generated code, which makes it from what `parseEvent`, `parseState` or a Schema decoded. The spec's `declassify…` functions are the one way out: what every value has for turning itself into text or a primitive is private here, so `card.toString()` is refused too. (readonly `secret: { readonly name: Name; readonly plain: Plain }`) · [machine.ts:20–25](../../../../packages/vibestack/src/machine.ts#L20-L25)
- **`Plain`** *(type)* — What generated code reads a secret as: what it holds. Any other type is itself. (T extends Secret<string, infer P> ? P : T) · [machine.ts:29](../../../../packages/vibestack/src/machine.ts#L29)
- **`Holds`** *(class)* — That the spec's predicate `Predicate` (`<module>.valid<Name>`) held of a value. (readonly `holds: Predicate`) · [machine.ts:32](../../../../packages/vibestack/src/machine.ts#L32)
- **`Checked`** *(type)* — A value of `T` that the spec's predicate `valid<Name>` held of, as `Valid<Name>` of the generated module declares it: still a `T` to code that wants one, and read-only, a list apart, so that what was checked stays as it was. No value becomes one but where the generated predicate, a type guard, says yes, or its Schema decoded it. ((T extends readonly unknown[] ? T : Readonly<T>) & Holds<Predicate>) · [machine.ts:39](../../../../packages/vibestack/src/machine.ts#L39)
- **`Sent`** *(interface)* — An event of a machine: a transition's name and what it carries. (readonly `type: string`) · [machine.ts:42](../../../../packages/vibestack/src/machine.ts#L42)
- **`Accepted`** *(class)* — Evidence that the machine `Spec` accepted the event `E`: its guard allowed it and its transition ran. (readonly `accepted: { readonly spec: Spec; readonly event: E }`) · [machine.ts:45](../../../../packages/vibestack/src/machine.ts#L45)
- **`Proven`** *(type)* — What `send` and `apply` return: the state the event led to, which is also the proof that it was accepted. A state that is a number, a boolean or a string cannot carry one, and comes back as it is. (S extends object ? S & Accepted<Spec, E> : S) · [machine.ts:52](../../../../packages/vibestack/src/machine.ts#L52)
- **`Receipt`** *(interface)* — That the effect `Effect` happened. `Step` is the transition of `Spec` whose accepted event it is filed for, with that event; or null, with no event, for an effect the spec does not model, which is a debt and says so. (readonly `spec: Spec`, readonly `effect: Effect`, readonly `step: Step`, readonly `event: Step extends null ? null : Sent`) · [machine.ts:58–63](../../../../packages/vibestack/src/machine.ts#L58-L63)
- **`Sender`** *(type)* — Who sent an event, as the host's sign-in established it: a value of the spec's sender type that `authenticated` returned. (By & SignedIn) · [machine.ts:66](../../../../packages/vibestack/src/machine.ts#L66)
- **`SentBy`** *(type)* — The events of `E` that the sender `By` can send, by a machine's `admits` table: those whose guard's conditions on the sender alone do not refuse it. (E extends unknown ? (By extends Admits[E["type"]][number] ? E : never) : never) · [machine.ts:72–73](../../../../packages/vibestack/src/machine.ts#L72-L73)
- **`Bare`** *(type)* — The names of the events of `E` that carry nothing but their name: what a button or a word can send as it is. (E extends unknown ? ({ readonly type: E["type"] } extends E ? E["type"] : never) : never) · [machine.ts:76](../../../../packages/vibestack/src/machine.ts#L76)
- **`Bound`** *(interface)* — An instance of a kind as its spec's Effect adapter exports it, for the kind's lowering in the program to take: the instance; the Schema of the input its spec declares for it (`<Name>Input`), or undefined where it declares none; as a type alone, the events of the machine it binds; and `fileReceipt` and `fileDebt` of the package that owns the machine `Spec`, so that a lowering in another package files that package's receipts without its runtime. (readonly `instance: Instance`, readonly `input: Input`, readonly `event?: Event`, `receipt: Receipt<Spec, Effect, E["type"]>`, `debt: Receipt<Spec, Effect, null>`) · [machine.ts:84–90](../../../../packages/vibestack/src/machine.ts#L84-L90)

## Behavior

### `cloneProven(state)`

*Takes `state` (`object`); returns `object`.*

- Returns `[...state]` if `Array.isArray(state)`.
- Returns `new Map(state)` if `state instanceof Map`.
- Returns `new Set(state)` if `state instanceof Set`.
- Returns `new Date(state.getTime())` if `state instanceof Date`.
- If `ArrayBuffer.isView(state)`, delegates to `structuredClone(state)`.
- Calls `Object.getPrototypeOf(state)`.
- Returns `{ ...state }` if the prototype is the object's prototype or the prototype is not set.
- Delegates to `Object.assign(Object.create(proto as object), state)`.

*Source: [machine.ts:94–103](../../../../packages/vibestack/src/machine.ts#L94-L103)*

### `prove(spec, state, event)`

For generated code alone: records that `event` led `spec` to `state`, and returns the state as that proof. The state is not changed or copied, unless another event already led to the same object, as a transition that returns its state unchanged does; then the proof is a copy of it, so that the earlier proof keeps its own event.

*Takes `spec` (`Spec`), `state` (`S`), and `event` (`E`); returns `Proven<S, Spec, E>`.*

Returns the state if the state is not an object or the state is not set, sets the proven to the state when the proofs does not contain the state, otherwise `cloneProven(state)`, saves the proven in the proofs, and returns the proven.

*Source: [machine.ts:111–116](../../../../packages/vibestack/src/machine.ts#L111-L116)*

### `fileReceipt(spec, effect, proof)`

The receipt of `effect` for the event `proof` was accepted with. Its type names that event's transition, so a receipt for one step cannot be filed from the proof of another, nor from another machine's. A value that `send` or `apply` did not return, which only a cast can pass off as one, is a defect.

*Takes `spec` (`Spec`), `effect` (`Effect`), and `proof` (`Accepted<NoInfer<Spec>, E>`); returns `Receipt<Spec, Effect, E["type"]>`.*

Looks up the proof in the proofs, throws an error if the found's spec is not the spec, and returns `{ spec, effect, step: found.event.type, event: found.event }`.

*Source: [machine.ts:124–128](../../../../packages/vibestack/src/machine.ts#L124-L128)*

### `fileDebt(spec, effect)`

The receipt of an effect the spec does not model: no transition stands behind it, and its type says so.

*Takes `spec` (`Spec`) and `effect` (`Effect`); returns `Receipt<Spec, Effect, null>`.*

Returns `{ spec, effect, step: null, event: null }`.

*Source: [machine.ts:134–136](../../../../packages/vibestack/src/machine.ts#L134-L136)*

### `authenticated(by)`

For the host's sign-in alone, in a `*.auth.ts` or `*.auth.vibe` module: `by` is who the program established the caller to be, from a session, a token or the service an event came through, never from what the caller sent.

*Takes `by` (`By`); returns `Sender<By>`.*

Returns the by.

*Source: [machine.ts:143–145](../../../../packages/vibestack/src/machine.ts#L143-L145)*
