# studioData.ts

*Source: [apps/site/src/studioData.ts](../../../../apps/site/src/studioData.ts) · TypeScript · rev `5f57a4aac196`*

## Types & Contracts

- **`StateId`** *(type)* — "Draft" | "Pending" | "OnHold" | "Paid" · [studioData.ts:7](../../../../apps/site/src/studioData.ts#L7)
- **`TransitionId`** *(type)* — "addItem" | "submit" | "hold" | "release" | "pay" · [studioData.ts:8](../../../../apps/site/src/studioData.ts#L8)
- **`ControlId`** *(type)* — "add-unit" | "submit-order" | "toggle-hold" | "pay-balance" · [studioData.ts:9](../../../../apps/site/src/studioData.ts#L9)
- **`LayoutPartId`** *(type)* — "OrderCheckout" | "BalanceMeter" | "ActionBar" · [studioData.ts:10](../../../../apps/site/src/studioData.ts#L10)
- **`RuleId`** *(type)* — "r-add" | "r-submit" | "r-hold" | "r-pay" | "r-paid-off" | "r-due" | "r-paid" | "r-pending" · [studioData.ts:11](../../../../apps/site/src/studioData.ts#L11)
- **`StoryId`** *(type)* — "fill-draft" | "checkout" | "hold-order" · [studioData.ts:12](../../../../apps/site/src/studioData.ts#L12)
- **`PromptModeId`** *(type)* — "new" | "existing" · [studioData.ts:13](../../../../apps/site/src/studioData.ts#L13)
- **`AgentLauncherId`** *(type)* — "chatgpt" | "claude" | "grok" | "cursor" | "muse" · [studioData.ts:14](../../../../apps/site/src/studioData.ts#L14)
- **`DensityMode`** *(type)* — "prose" | "quint" · [studioData.ts:15](../../../../apps/site/src/studioData.ts#L15)
- **`ActorRole`** *(type)* — "Shopper" | "Staff" · [studioData.ts:16](../../../../apps/site/src/studioData.ts#L16)
- **`ModelSnapshot`** *(interface)* — readonly `status: StateId`, readonly `units: number`, readonly `due: number`, readonly `paid: number`, readonly `stepCount: number`, readonly `lastTransition: TransitionId | null` · [studioData.ts:18–25](../../../../apps/site/src/studioData.ts#L18-L25)
- **`StateSpec`** *(interface)* — readonly `id: StateId`, readonly `label: string`, readonly `initial?: true`, readonly `goal?: true`, readonly `invariantLines: readonly string[]`, readonly `rules: readonly RuleId[]` · [studioData.ts:27–34](../../../../apps/site/src/studioData.ts#L27-L34)
- **`TransitionSpec`** *(interface)* — readonly `id: TransitionId`, readonly `label: string`, readonly `from: StateId`, readonly `to: StateId`, readonly `sender: ActorRole`, readonly `ruleId: RuleId`, readonly `storyId: StoryId`, readonly `controlId: ControlId`, readonly `liveness?: true`, readonly `canFire: (snapshot: ModelSnapshot) => boolean`, readonly `apply: (snapshot: ModelSnapshot) => ModelSnapshot` · [studioData.ts:36–48](../../../../apps/site/src/studioData.ts#L36-L48)
- **`RuleSpec`** *(interface)* — readonly `id: RuleId`, readonly `storyId: StoryId`, readonly `kind: "transition" | "always" | "sometimes"`, readonly `heading: string`, readonly `quint: string`, readonly `states: readonly StateId[]`, readonly `transitions: readonly TransitionId[]`, readonly `check?: (snapshot: ModelSnapshot) => boolean` · [studioData.ts:50–59](../../../../apps/site/src/studioData.ts#L50-L59)
- **`StorySpec`** *(interface)* — readonly `id: StoryId`, readonly `title: string`, readonly `rules: readonly RuleId[]` · [studioData.ts:61–65](../../../../apps/site/src/studioData.ts#L61-L65)
- **`LayoutPartSpec`** *(interface)* — readonly `id: LayoutPartId`, readonly `transitions: readonly TransitionId[]` · [studioData.ts:67–70](../../../../apps/site/src/studioData.ts#L67-L70)
- **`PreviewControlSpec`** *(interface)* — readonly `id: ControlId`, readonly `label: (snapshot: ModelSnapshot) => string`, readonly `variant: "primary" | "secondary" | "outline"`, readonly `transitions: readonly TransitionId[]` · [studioData.ts:72–77](../../../../apps/site/src/studioData.ts#L72-L77)
- **`AgentPromptOption`** *(interface)* — readonly `id: PromptModeId`, readonly `label: string`, readonly `suffix: string`, readonly `prompt: string` · [studioData.ts:79–84](../../../../apps/site/src/studioData.ts#L79-L84)
- **`AgentLauncher`** *(interface)* — readonly `id: AgentLauncherId`, readonly `label: string`, readonly `external: boolean`, readonly `buildUrl: (prompt: string) => string` · [studioData.ts:86–91](../../../../apps/site/src/studioData.ts#L86-L91)
- **`SpecRegistry`** *(interface)* — readonly `projectName: string`, readonly `specFile: string`, readonly `genFile: string`, readonly `stateType: string`, readonly `initial: ModelSnapshot`, readonly `stateOrder: readonly StateId[]`, readonly `states: Readonly<Record<StateId, StateSpec>>`, readonly `transitionOrder: readonly TransitionId[]`, readonly `transitions: Readonly<Record<TransitionId, TransitionSpec>>`, readonly `storyOrder: readonly StoryId[]`, readonly `stories: Readonly<Record<StoryId, StorySpec>>`, readonly `ruleOrder: readonly RuleId[]`, readonly `rules: Readonly<Record<RuleId, RuleSpec>>`, readonly `partOrder: readonly LayoutPartId[]`, readonly `parts: Readonly<Record<LayoutPartId, LayoutPartSpec>>`, readonly `controlOrder: readonly ControlId[]`, readonly `controls: Readonly<Record<ControlId, PreviewControlSpec>>` · [studioData.ts:93–111](../../../../apps/site/src/studioData.ts#L93-L111)
- **`StudioFocus`** *(type)* — { readonly kind: "none" } | { readonly kind: "state"; readonly stateId: StateId } | { readonly kind: "transition"; readonly transitionId: TransitionId } | { readonly kind: "part"; readonly partId: LayoutPartId } | { readonly kind: "control"; readonly controlId: ControlId } | { readonly kind: "rule"; readonly ruleId: RuleId } · [studioData.ts:113–119](../../../../apps/site/src/studioData.ts#L113-L119)
- **`StudioCursor`** *(interface)* — readonly `snapshot: ModelSnapshot`, readonly `focus: StudioFocus`, readonly `density: DensityMode`, readonly `inspect: boolean` · [studioData.ts:121–126](../../../../apps/site/src/studioData.ts#L121-L126)
- **`TransitionAvailability`** *(interface)* — readonly `spec: TransitionSpec`, readonly `enabled: boolean` · [studioData.ts:128–131](../../../../apps/site/src/studioData.ts#L128-L131)
- **`InvariantStatus`** *(interface)* — readonly `rule: RuleSpec`, readonly `holds: boolean` · [studioData.ts:133–136](../../../../apps/site/src/studioData.ts#L133-L136)
- **`StudioProjection`** *(interface)* — readonly `activeState: StateId`, readonly `paidRatio: number`, readonly `highlightedStates: ReadonlySet<StateId>`, readonly `highlightedTransitions: ReadonlySet<TransitionId>`, readonly `highlightedControls: ReadonlySet<ControlId>`, readonly `highlightedRules: ReadonlySet<RuleId>`, readonly `highlightedPart: LayoutPartId | null`, readonly `transitions: readonly TransitionAvailability[]`, readonly `invariants: readonly InvariantStatus[]`, readonly `isInitial: boolean` · [studioData.ts:138–149](../../../../apps/site/src/studioData.ts#L138-L149)

## Behavior

### `UNIT_PRICE`

*Returns `5`.*

Sets the unit price (`UNIT_PRICE`) to 5.

*Source: [studioData.ts:4](../../../../apps/site/src/studioData.ts#L4)*

### `MAX_UNITS`

*Returns `60`.*

Sets the maximum units (`MAX_UNITS`) to 60.

*Source: [studioData.ts:5](../../../../apps/site/src/studioData.ts#L5)*

### `AGENT_PROMPTS`

*Returns `readonly AgentPromptOption[]`.*

Sets the agent prompts (`AGENT_PROMPTS`) to `[ { id: "new", label: "New Project", suffix: "and create a new project.", prompt: `…`.

*Source: [studioData.ts:151–164](../../../../apps/site/src/studioData.ts#L151-L164)*

### `AGENT_LAUNCHERS`

*Returns `readonly AgentLauncher[]`.*

Sets the agent launchers (`AGENT_LAUNCHERS`) to `[ { id: "chatgpt", label: "ChatGPT (Codex)", external: false, buildUrl: (prompt) =>…`.

*Source: [studioData.ts:166–198](../../../../apps/site/src/studioData.ts#L166-L198)*

### `PIPELINE_STEPS`

*Returns `readonly ["Edit", "Publish", "Sync", "Check", "Sign off"]`.*

Sets the pipeline steps (`PIPELINE_STEPS`) to `["Edit", "Publish", "Sync", "Check", "Sign off"]`.

*Source: [studioData.ts:200](../../../../apps/site/src/studioData.ts#L200)*

### `CHECK_STAGES`

*Returns `readonly ["model", "replay", "proof", "tests"]`.*

Sets the check stages (`CHECK_STAGES`) to `["model", "replay", "proof", "tests"]`.

*Source: [studioData.ts:201](../../../../apps/site/src/studioData.ts#L201)*

### `story(id, rules)`

*Takes `id` (`StoryId`) and `rules` (`readonly RuleId[]`); returns `StorySpec`.*

Returns `{ id, title: STORY_TITLES[id], rules }`.

*Source: [studioData.ts:209–211](../../../../apps/site/src/studioData.ts#L209-L211)*

### `rule(id, storyId, heading, shown)`

*Takes `id` (`RuleId`), `storyId` (`StoryId`), `heading` (`string`), and `shown` (`Pick<RuleSpec, "states" | "transitions" | "check">`); returns `RuleSpec`.*

Sets the extracted to the entry for the ID in ORDER_QUINT_RULES, throws an error (`Missing extracted Quint rule "${id}"`) if the extracted is missing, and returns `{ id, storyId, kind: extracted.kind, heading, quint: extracted.quint, ...shown }`.

*Source: [studioData.ts:213–217](../../../../apps/site/src/studioData.ts#L213-L217)*

### `ORDER_SPEC`

*Returns `SpecRegistry`.*

Sets the order spec (`ORDER_SPEC`) to `{ projectName: "order", specFile: "spec/index.md", genFile: "gen/index.ts", stateTy…`.

*Source: [studioData.ts:228–431](../../../../apps/site/src/studioData.ts#L228-L431)*

### `initialCursor(spec)`

*Takes `spec` (`SpecRegistry`); returns `StudioCursor`.*

Returns `{ snapshot: spec.initial, focus: { kind: "none" }, density: "prose", inspect: true, }`.

*Source: [studioData.ts:433–440](../../../../apps/site/src/studioData.ts#L433-L440)*

### `stepCursor(spec, cursor, id)`

*Takes `spec` (`SpecRegistry`), `cursor` (`StudioCursor`), and `id` (`TransitionId`); returns `StudioCursor`.*

Sets the transition to `spec.transitions[id]`, then returns `{ ...cursor, focus: { kind: "transition", transitionId: id } }` when `!transition.canFire(cursor.snapshot)`, otherwise returns `{ ...cursor, snapshot: transition.apply(cursor.snapshot), focus: { kind: "transition", tr…`.

*Source: [studioData.ts:442–452](../../../../apps/site/src/studioData.ts#L442-L452)*

### `resetCursor(spec, cursor)`

*Takes `spec` (`SpecRegistry`) and `cursor` (`StudioCursor`); returns `StudioCursor`.*

Returns `{ ...cursor, snapshot: spec.initial, focus: { kind: "none" }, }`.

*Source: [studioData.ts:454–460](../../../../apps/site/src/studioData.ts#L454-L460)*

### `formatCents(cents)`

*Takes `cents` (`number`); returns `string`.*

Returns ``${cents}¢``.

*Source: [studioData.ts:462–464](../../../../apps/site/src/studioData.ts#L462-L464)*

### `resolveControlTransition(spec, controlId, snapshot)`

*Takes `spec` (`SpecRegistry`), `controlId` (`ControlId`), and `snapshot` (`ModelSnapshot`); returns `TransitionSpec`.*

- Sets the control to `spec.controls[controlId]`.
- Walks through each tid in the control's transitions:
  - Sets the candidate to `spec.transitions[tid]`.
  - Returns the candidate if `candidate.canFire(snapshot)`.
- Returns `spec.transitions[control.transitions[0]]`.

*Source: [studioData.ts:466–477](../../../../apps/site/src/studioData.ts#L466-L477)*

### `projectStudio(spec, cursor)`

*Takes `spec` (`SpecRegistry`) and `cursor` (`StudioCursor`); returns `StudioProjection`.*

- Sets `{ snapshot, focus }` to the cursor.
- Sets the highlighted states to whether `new Set<StateId>()`.
- Sets the highlighted transitions to whether `new Set<TransitionId>()`.
- Sets the highlighted controls to whether `new Set<ControlId>()`.
- Sets the highlighted rules to whether `new Set<RuleId>()`.
- Sets the highlighted part to nothing (`null`).
- Branches on the focus' kind:
  When `"none"`:
  When `"state"`:
    - Sets the state to `spec.states[focus.stateId]`.
    - Adds the state's ID to the highlighted states.
    - Walks through each r in the state's rules:
      - Adds the r to the highlighted rules.
    - Walks through each tid in the spec's transition order:
      - Sets the t to `spec.transitions[tid]`.
      - When the t's from is the state's ID or the t's to is the state's ID:
        - Adds the t's ID to the highlighted transitions.
        - Adds the t's control ID to the highlighted controls.
    - Exits the loop.
  When `"transition"`:
    - Sets the t to `spec.transitions[focus.transitionId]`.
    - Adds the t's ID to the highlighted transitions.
    - Adds the t's from to the highlighted states.
    - Adds the t's to to the highlighted states.
    - Adds the t's control ID to the highlighted controls.
    - Adds the t's rule ID to the highlighted rules.
    - Exits the loop.
  When `"part"`:
    - Updates the highlighted part to the focus' part ID.
    - Sets the part to `spec.parts[focus.partId]`.
    - Walks through each tid in the part's transitions:
      - Sets the t to `spec.transitions[tid]`.
      - Adds the tid to the highlighted transitions.
      - Adds the t's control ID to the highlighted controls.
      - Adds the t's rule ID to the highlighted rules.
    - Exits the loop.
  When `"control"`:
    - Adds the focus' control ID to the highlighted controls.
    - Sets the control to `spec.controls[focus.controlId]`.
    - Walks through each tid in the control's transitions:
      - Sets the t to `spec.transitions[tid]`.
      - Adds the tid to the highlighted transitions.
      - Adds the t's from to the highlighted states.
      - Adds the t's to to the highlighted states.
      - Adds the t's rule ID to the highlighted rules.
    - Exits the loop.
  When `"rule"`:
    - Sets the rule to `spec.rules[focus.ruleId]`.
    - Adds the rule's ID to the highlighted rules.
    - Walks through each s in the rule's states:
      - Adds the s to the highlighted states.
    - Walks through each tid in the rule's transitions:
      - Adds the tid to the highlighted transitions.
      - Adds `spec.transitions[tid].controlId` to the highlighted controls.
    - Exits the loop.
  Default:
    - Sets the exhaustive to the focus.
- Calls `spec.transitionOrder.map((tid) => { const t = spec.transitions[tid]; return { spec: t, …`.
- Calls `spec.ruleOrder.flatMap((rid) => { const rule = spec.rules[rid]; return rule.check ? [{ …`.
- Sets the paid ratio to `Math.round((snapshot.paid / snapshot.due) * 100)` when the snapshot's due exceeds 0, otherwise 0.
- Sets the is initial to whether the snapshot's status is the spec's initial status and the snapshot's units is the spec's initial units and `…`.
- Returns `{ activeState: snapshot.status, paidRatio, highlightedStates, highlightedTransitions, hig…`.

*Source: [studioData.ts:479–580](../../../../apps/site/src/studioData.ts#L479-L580)*
