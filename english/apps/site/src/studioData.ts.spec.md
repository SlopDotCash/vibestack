# Module Specification: `studioData.ts`

- **Source:** `apps/site/src/studioData.ts` (TypeScript, rev `5f57a4aac196`)
- **Coverage:** 42 explained · 0 partial · 0 opaque (42 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `StateId` | "Draft" \| "Pending" \| "OnHold" \| "Paid" | `studioData.ts:L7` |
| export type | `TransitionId` | "addItem" \| "submit" \| "hold" \| "release" \| "pay" | `studioData.ts:L8` |
| export type | `ControlId` | "add-unit" \| "submit-order" \| "toggle-hold" \| "pay-balance" | `studioData.ts:L9` |
| export type | `LayoutPartId` | "OrderCheckout" \| "BalanceMeter" \| "ActionBar" | `studioData.ts:L10` |
| export type | `RuleId` | "r-add" \| "r-submit" \| "r-hold" \| "r-pay" \| "r-paid-off" \| "r-due" \| "r-paid" \| "r-pending" | `studioData.ts:L11` |
| export type | `StoryId` | "fill-draft" \| "checkout" \| "hold-order" | `studioData.ts:L12` |
| export type | `PromptModeId` | "new" \| "existing" | `studioData.ts:L13` |
| export type | `AgentLauncherId` | "chatgpt" \| "claude" \| "grok" \| "cursor" \| "muse" | `studioData.ts:L14` |
| export type | `DensityMode` | "prose" \| "quint" | `studioData.ts:L15` |
| export type | `ActorRole` | "Shopper" \| "Staff" | `studioData.ts:L16` |
| export interface | `ModelSnapshot` | readonly `status: StateId`, readonly `units: number`, readonly `due: number`, readonly `paid: number`, readonly `stepCount: number`, readonly `lastTransition: TransitionId \| null` | `studioData.ts:L18-L25` |
| export interface | `StateSpec` | readonly `id: StateId`, readonly `label: string`, readonly `initial?: true`, readonly `goal?: true`, readonly `invariantLines: readonly string[]`, readonly `rules: readonly RuleId[]` | `studioData.ts:L27-L34` |
| export interface | `TransitionSpec` | readonly `id: TransitionId`, readonly `label: string`, readonly `from: StateId`, readonly `to: StateId`, readonly `sender: ActorRole`, readonly `ruleId: RuleId`, readonly `storyId: StoryId`, readonly `controlId: ControlId`, readonly `liveness?: true`, readonly `canFire: (snapshot: ModelSnapshot) => boolean`, readonly `apply: (snapshot: ModelSnapshot) => ModelSnapshot` | `studioData.ts:L36-L48` |
| export interface | `RuleSpec` | readonly `id: RuleId`, readonly `storyId: StoryId`, readonly `kind: "transition" \| "always" \| "sometimes"`, readonly `heading: string`, readonly `quint: string`, readonly `states: readonly StateId[]`, readonly `transitions: readonly TransitionId[]`, readonly `check?: (snapshot: ModelSnapshot) => boolean` | `studioData.ts:L50-L59` |
| export interface | `StorySpec` | readonly `id: StoryId`, readonly `title: string`, readonly `rules: readonly RuleId[]` | `studioData.ts:L61-L65` |
| export interface | `LayoutPartSpec` | readonly `id: LayoutPartId`, readonly `transitions: readonly TransitionId[]` | `studioData.ts:L67-L70` |
| export interface | `PreviewControlSpec` | readonly `id: ControlId`, readonly `label: (snapshot: ModelSnapshot) => string`, readonly `variant: "primary" \| "secondary" \| "outline"`, readonly `transitions: readonly TransitionId[]` | `studioData.ts:L72-L77` |
| export interface | `AgentPromptOption` | readonly `id: PromptModeId`, readonly `label: string`, readonly `suffix: string`, readonly `prompt: string` | `studioData.ts:L79-L84` |
| export interface | `AgentLauncher` | readonly `id: AgentLauncherId`, readonly `label: string`, readonly `external: boolean`, readonly `buildUrl: (prompt: string) => string` | `studioData.ts:L86-L91` |
| export interface | `SpecRegistry` | readonly `projectName: string`, readonly `specFile: string`, readonly `genFile: string`, readonly `stateType: string`, readonly `initial: ModelSnapshot`, readonly `stateOrder: readonly StateId[]`, readonly `states: Readonly<Record<StateId, StateSpec>>`, readonly `transitionOrder: readonly TransitionId[]`, readonly `transitions: Readonly<Record<TransitionId, TransitionSpec>>`, readonly `storyOrder: readonly StoryId[]`, readonly `stories: Readonly<Record<StoryId, StorySpec>>`, readonly `ruleOrder: readonly RuleId[]`, readonly `rules: Readonly<Record<RuleId, RuleSpec>>`, readonly `partOrder: readonly LayoutPartId[]`, readonly `parts: Readonly<Record<LayoutPartId, LayoutPartSpec>>`, readonly `controlOrder: readonly ControlId[]`, readonly `controls: Readonly<Record<ControlId, PreviewControlSpec>>` | `studioData.ts:L93-L111` |
| export type | `StudioFocus` | \| { readonly kind: "none" } \| { readonly kind: "state"; readonly stateId: StateId } \| { readonly kind: "transition"; re… | `studioData.ts:L113-L119` |
| export interface | `StudioCursor` | readonly `snapshot: ModelSnapshot`, readonly `focus: StudioFocus`, readonly `density: DensityMode`, readonly `inspect: boolean` | `studioData.ts:L121-L126` |
| export interface | `TransitionAvailability` | readonly `spec: TransitionSpec`, readonly `enabled: boolean` | `studioData.ts:L128-L131` |
| export interface | `InvariantStatus` | readonly `rule: RuleSpec`, readonly `holds: boolean` | `studioData.ts:L133-L136` |
| export interface | `StudioProjection` | readonly `activeState: StateId`, readonly `paidRatio: number`, readonly `highlightedStates: ReadonlySet<StateId>`, readonly `highlightedTransitions: ReadonlySet<TransitionId>`, readonly `highlightedControls: ReadonlySet<ControlId>`, readonly `highlightedRules: ReadonlySet<RuleId>`, readonly `highlightedPart: LayoutPartId \| null`, readonly `transitions: readonly TransitionAvailability[]`, readonly `invariants: readonly InvariantStatus[]`, readonly `isInitial: boolean` | `studioData.ts:L138-L149` |

## Behaviors

### `UNIT_PRICE` (exported value)

- **Contract (declared/inferred):** Returns `5`

**Execution sequence:**
1. Sets `UNIT_PRICE` to `5`.

<details>
<summary>Details & Provenance (`studioData.ts:L4`, status: explained)</summary>

- Raw return type: `5`
- Source span: `apps/site/src/studioData.ts:4-4` (offsets `98..126`, hash `6773853cc8f2`)

</details>

### `MAX_UNITS` (exported value)

- **Contract (declared/inferred):** Returns `60`

**Execution sequence:**
1. Sets `MAX_UNITS` to `60`.

<details>
<summary>Details & Provenance (`studioData.ts:L5`, status: explained)</summary>

- Raw return type: `60`
- Source span: `apps/site/src/studioData.ts:5-5` (offsets `127..155`, hash `681f8d0e878b`)

</details>

### `AGENT_PROMPTS` (exported value)

- **Contract (declared/inferred):** Returns `readonly AgentPromptOption[]`

**Execution sequence:**
1. Sets `AGENT_PROMPTS` to `[ { id: "new", label: "New Project", suffix: "and create a new project.", prompt: `…`.

<details>
<summary>Details & Provenance (`studioData.ts:L151-L164`, status: explained)</summary>

- Raw return type: `readonly AgentPromptOption[]`
- Source span: `apps/site/src/studioData.ts:151-164` (offsets `4903..5290`, hash `980f1e49d4cf`)

</details>

### `AGENT_LAUNCHERS` (exported value)

- **Contract (declared/inferred):** Returns `readonly AgentLauncher[]`

**Execution sequence:**
1. Sets `AGENT_LAUNCHERS` to `[ { id: "chatgpt", label: "ChatGPT (Codex)", external: false, buildUrl: (prompt) =>…`.

<details>
<summary>Details & Provenance (`studioData.ts:L166-L198`, status: explained)</summary>

- Raw return type: `readonly AgentLauncher[]`
- Source span: `apps/site/src/studioData.ts:166-198` (offsets `5292..6152`, hash `66468536efc7`)

</details>

### `PIPELINE_STEPS` (exported value)

- **Contract (declared/inferred):** Returns `readonly ["Edit", "Publish", "Sync", "Check", "Sign off"]`

**Execution sequence:**
1. Sets `PIPELINE_STEPS` to `["Edit", "Publish", "Sync", "Check", "Sign off"]`.

<details>
<summary>Details & Provenance (`studioData.ts:L200`, status: explained)</summary>

- Raw return type: `readonly ["Edit", "Publish", "Sync", "Check", "Sign off"]`
- Source span: `apps/site/src/studioData.ts:200-200` (offsets `6154..6242`, hash `fe691c788b05`)

</details>

### `CHECK_STAGES` (exported value)

- **Contract (declared/inferred):** Returns `readonly ["model", "replay", "proof", "tests"]`

**Execution sequence:**
1. Sets `CHECK_STAGES` to `["model", "replay", "proof", "tests"]`.

<details>
<summary>Details & Provenance (`studioData.ts:L201`, status: explained)</summary>

- Raw return type: `readonly ["model", "replay", "proof", "tests"]`
- Source span: `apps/site/src/studioData.ts:201-201` (offsets `6243..6318`, hash `713acce3a0c4`)

</details>

### `story` (function)

- **Inputs:** `id: StoryId`, `rules: readonly RuleId[]`
- **Contract (declared/inferred):** Returns `StorySpec`

**Execution sequence:**
1. Returns `{ id, title: STORY_TITLES[id], rules }`.

<details>
<summary>Details & Provenance (`studioData.ts:L209-L211`, status: explained)</summary>

- Raw return type: `StorySpec`
- Source span: `apps/site/src/studioData.ts:209-211` (offsets `6500..6617`, hash `5540d5fb830c`)

</details>

### `rule` (function)

- **Inputs:** `id: RuleId`, `storyId: StoryId`, `heading: string`, `shown: Pick<RuleSpec, "states" | "transitions" | "chec…`
- **Contract (declared/inferred):** Returns `RuleSpec`

**Execution sequence:**
1. Sets `extracted` to `ORDER_QUINT_RULES[id]`.
2. **If** `!extracted`:
   1. **Throws** `new Error(`Missing extracted Quint rule "${id}"`)`.
3. Returns `{ id, storyId, kind: extracted.kind, heading, quint: extracted.quint, ...shown }`.

<details>
<summary>Details & Provenance (`studioData.ts:L213-L217`, status: explained)</summary>

- Raw return type: `RuleSpec`
- Source span: `apps/site/src/studioData.ts:213-217` (offsets `6619..6961`, hash `c8e400f63621`)

</details>

### `ORDER_SPEC` (exported value)

- **Contract (declared/inferred):** Returns `SpecRegistry`

**Execution sequence:**
1. Sets `ORDER_SPEC` to `{ projectName: "order", specFile: "spec/index.md", genFile: "gen/index.ts", stateTy…`.

<details>
<summary>Details & Provenance (`studioData.ts:L228-L431`, status: explained)</summary>

- Raw return type: `SpecRegistry`
- Source span: `apps/site/src/studioData.ts:228-431` (offsets `7102..13343`, hash `08afeb37b0c6`)

</details>

### `initialCursor` (exported function)

- **Inputs:** `spec: SpecRegistry`
- **Contract (declared/inferred):** Returns `StudioCursor`

**Execution sequence:**
1. Returns `{ snapshot: spec.initial, focus: { kind: "none" }, density: "prose", inspect: true, }`.

<details>
<summary>Details & Provenance (`studioData.ts:L433-L440`, status: explained)</summary>

- Raw return type: `StudioCursor`
- Source span: `apps/site/src/studioData.ts:433-440` (offsets `13345..13526`, hash `cc583c049951`)

</details>

### `stepCursor` (exported function)

- **Inputs:** `spec: SpecRegistry`, `cursor: StudioCursor`, `id: TransitionId`
- **Contract (declared/inferred):** Returns `StudioCursor`

**Execution sequence:**
1. Sets `transition` to `spec.transitions[id]`.
2. **If** `!transition.canFire(cursor.snapshot)`:
   1. Returns `{ ...cursor, focus: { kind: "transition", transitionId: id } }`.
3. Returns `{ ...cursor, snapshot: transition.apply(cursor.snapshot), focus: { kind: "transition", tr…`.

<details>
<summary>Details & Provenance (`studioData.ts:L442-L452`, status: explained)</summary>

- Raw return type: `StudioCursor`
- Source span: `apps/site/src/studioData.ts:442-452` (offsets `13528..13933`, hash `1733cae96750`)

</details>

### `resetCursor` (exported function)

- **Inputs:** `spec: SpecRegistry`, `cursor: StudioCursor`
- **Contract (declared/inferred):** Returns `StudioCursor`

**Execution sequence:**
1. Returns `{ ...cursor, snapshot: spec.initial, focus: { kind: "none" }, }`.

<details>
<summary>Details & Provenance (`studioData.ts:L454-L460`, status: explained)</summary>

- Raw return type: `StudioCursor`
- Source span: `apps/site/src/studioData.ts:454-460` (offsets `13935..14110`, hash `0c3ef230e53a`)

</details>

### `formatCents` (exported function)

- **Inputs:** `cents: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${cents}¢``.

<details>
<summary>Details & Provenance (`studioData.ts:L462-L464`, status: explained)</summary>

- Raw return type: `string`
- Source span: `apps/site/src/studioData.ts:462-464` (offsets `14112..14188`, hash `76d9f58274cc`)

</details>

### `resolveControlTransition` (exported function)

- **Inputs:** `spec: SpecRegistry`, `controlId: ControlId`, `snapshot: ModelSnapshot`
- **Contract (declared/inferred):** Returns `TransitionSpec`

**Execution sequence:**
1. Sets `control` to `spec.controls[controlId]`.
2. **Loops (for-of)** over `const tid of control.transitions`:
   1. Sets `candidate` to `spec.transitions[tid]`.
   2. **If** `candidate.canFire(snapshot)`:
      1. Returns `candidate`.
3. Returns `spec.transitions[control.transitions[0]]`.

<details>
<summary>Details & Provenance (`studioData.ts:L466-L477`, status: explained)</summary>

- Raw return type: `TransitionSpec`
- Source span: `apps/site/src/studioData.ts:466-477` (offsets `14190..14568`, hash `49c169f70343`)

</details>

### `projectStudio` (exported function)

- **Inputs:** `spec: SpecRegistry`, `cursor: StudioCursor`
- **Contract (declared/inferred):** Returns `StudioProjection`

**Execution sequence:**
1. Sets `{ snapshot, focus }` to `cursor`.
2. Sets `highlightedStates` to `new Set<StateId>()`.
3. Sets `highlightedTransitions` to `new Set<TransitionId>()`.
4. Sets `highlightedControls` to `new Set<ControlId>()`.
5. Sets `highlightedRules` to `new Set<RuleId>()`.
6. Sets `highlightedPart` to `null`.
7. **Matches** `focus.kind`:
   **When** `"none"`:
   **When** `"state"`:
      1. Sets `state` to `spec.states[focus.stateId]`.
      2. Calls `highlightedStates.add(state.id)`.
      3. **Loops (for-of)** over `const r of state.rules`:
         1. Calls `highlightedRules.add(r)`.
      4. **Loops (for-of)** over `const tid of spec.transitionOrder`:
         1. Sets `t` to `spec.transitions[tid]`.
         2. **If** `t.from === state.id || t.to === state.id`:
            1. Calls `highlightedTransitions.add(t.id)`.
            2. Calls `highlightedControls.add(t.controlId)`.
      5. **[Opaque expression]** `break;` (`studioData.ts:L501`).
   **When** `"transition"`:
      1. Sets `t` to `spec.transitions[focus.transitionId]`.
      2. Calls `highlightedTransitions.add(t.id)`.
      3. Calls `highlightedStates.add(t.from)`.
      4. Calls `highlightedStates.add(t.to)`.
      5. Calls `highlightedControls.add(t.controlId)`.
      6. Calls `highlightedRules.add(t.ruleId)`.
      7. **[Opaque expression]** `break;` (`studioData.ts:L510`).
   **When** `"part"`:
      1. Mutates state: highlightedPart = focus.partId.
      2. Sets `part` to `spec.parts[focus.partId]`.
      3. **Loops (for-of)** over `const tid of part.transitions`:
         1. Sets `t` to `spec.transitions[tid]`.
         2. Calls `highlightedTransitions.add(tid)`.
         3. Calls `highlightedControls.add(t.controlId)`.
         4. Calls `highlightedRules.add(t.ruleId)`.
      4. **[Opaque expression]** `break;` (`studioData.ts:L521`).
   **When** `"control"`:
      1. Calls `highlightedControls.add(focus.controlId)`.
      2. Sets `control` to `spec.controls[focus.controlId]`.
      3. **Loops (for-of)** over `const tid of control.transitions`:
         1. Sets `t` to `spec.transitions[tid]`.
         2. Calls `highlightedTransitions.add(tid)`.
         3. Calls `highlightedStates.add(t.from)`.
         4. Calls `highlightedStates.add(t.to)`.
         5. Calls `highlightedRules.add(t.ruleId)`.
      4. **[Opaque expression]** `break;` (`studioData.ts:L533`).
   **When** `"rule"`:
      1. Sets `rule` to `spec.rules[focus.ruleId]`.
      2. Calls `highlightedRules.add(rule.id)`.
      3. **Loops (for-of)** over `const s of rule.states`:
         1. Calls `highlightedStates.add(s)`.
      4. **Loops (for-of)** over `const tid of rule.transitions`:
         1. Calls `highlightedTransitions.add(tid)`.
         2. Calls `highlightedControls.add(spec.transitions[tid].controlId)`.
      5. **[Opaque expression]** `break;` (`studioData.ts:L543`).
   **When** `default`:
      1. Sets `_exhaustive` to `focus`.
      2. **[Opaque expression]** `void _exhaustive` (`studioData.ts:L547`).
8. Stores as `transitions`: Calls `spec.transitionOrder.map((tid) => { const t = spec.transitions[tid]; return { spec: t, …`.
9. Stores as `invariants`: Calls `spec.ruleOrder.flatMap((rid) => { const rule = spec.rules[rid]; return rule.check ? [{ …`.
10. Sets `paidRatio` to `snapshot.due > 0 ? Math.round((snapshot.paid / snapshot.due) * 100) : 0`.
11. Sets `isInitial` to `snapshot.status === spec.initial.status && snapshot.units === spec.initial.units &&…`.
12. Returns `{ activeState: snapshot.status, paidRatio, highlightedStates, highlightedTransitions, hig…`.

<details>
<summary>Details & Provenance (`studioData.ts:L479-L580`, status: explained)</summary>

- Raw return type: `StudioProjection`
- Source span: `apps/site/src/studioData.ts:479-580` (offsets `14570..17744`, hash `7859b3123d71`)

</details>
