# studioData.ts

*Source: [apps/site/src/studioData.ts](../../../../apps/site/src/studioData.ts) · TypeScript · rev `5f57a4aac196`*

## Data Shapes & Contracts

### `ModelSnapshot` *(Data Shape)* · [studioData.ts:18–25](../../../../apps/site/src/studioData.ts#L18-L25)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **status** | `StateId` | required, read-only |
| **units** | number | required, read-only |
| **due** | number | required, read-only |
| **paid** | number | required, read-only |
| **stepCount** | number | required, read-only |
| **lastTransition** | `TransitionId` or none | required, read-only |

### `StateSpec` *(Data Shape)* · [studioData.ts:27–34](../../../../apps/site/src/studioData.ts#L27-L34)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | `StateId` | required, read-only |
| **label** | text | required, read-only |
| **initial** | `true` | optional, read-only |
| **goal** | `true` | optional, read-only |
| **invariantLines** | list of text | required, read-only |
| **rules** | list of `RuleId` | required, read-only |

### `TransitionSpec` *(Data Shape)* · [studioData.ts:36–48](../../../../apps/site/src/studioData.ts#L36-L48)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | `TransitionId` | required, read-only |
| **label** | text | required, read-only |
| **from** | `StateId` | required, read-only |
| **to** | `StateId` | required, read-only |
| **sender** | `ActorRole` | required, read-only |
| **ruleId** | `RuleId` | required, read-only |
| **storyId** | `StoryId` | required, read-only |
| **controlId** | `ControlId` | required, read-only |
| **liveness** | `true` | optional, read-only |
| **canFire** | function returning yes/no flag | required, read-only |
| **apply** | function returning `ModelSnapshot` | required, read-only |

### `RuleSpec` *(Data Shape)* · [studioData.ts:50–59](../../../../apps/site/src/studioData.ts#L50-L59)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | `RuleId` | required, read-only |
| **storyId** | `StoryId` | required, read-only |
| **kind** | "transition", "always", or "sometimes" | required, read-only |
| **heading** | text | required, read-only |
| **quint** | text | required, read-only |
| **states** | list of `StateId` | required, read-only |
| **transitions** | list of `TransitionId` | required, read-only |
| **check** | function returning yes/no flag | optional, read-only |

### `StorySpec` *(Data Shape)* · [studioData.ts:61–65](../../../../apps/site/src/studioData.ts#L61-L65)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | `StoryId` | required, read-only |
| **title** | text | required, read-only |
| **rules** | list of `RuleId` | required, read-only |

### `LayoutPartSpec` *(Data Shape)* · [studioData.ts:67–70](../../../../apps/site/src/studioData.ts#L67-L70)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | `LayoutPartId` | required, read-only |
| **transitions** | list of `TransitionId` | required, read-only |

### `PreviewControlSpec` *(Data Shape)* · [studioData.ts:72–77](../../../../apps/site/src/studioData.ts#L72-L77)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | `ControlId` | required, read-only |
| **label** | function returning text | required, read-only |
| **variant** | "primary", "secondary", or "outline" | required, read-only |
| **transitions** | list of `TransitionId` | required, read-only |

### `AgentPromptOption` *(Data Shape)* · [studioData.ts:79–84](../../../../apps/site/src/studioData.ts#L79-L84)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | `PromptModeId` | required, read-only |
| **label** | text | required, read-only |
| **suffix** | text | required, read-only |
| **prompt** | text | required, read-only |

### `AgentLauncher` *(Data Shape)* · [studioData.ts:86–91](../../../../apps/site/src/studioData.ts#L86-L91)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | `AgentLauncherId` | required, read-only |
| **label** | text | required, read-only |
| **external** | yes/no flag | required, read-only |
| **buildUrl** | function returning text | required, read-only |

### `SpecRegistry` *(Data Shape)* · [studioData.ts:93–111](../../../../apps/site/src/studioData.ts#L93-L111)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **projectName** | text | required, read-only |
| **specFile** | text | required, read-only |
| **genFile** | text | required, read-only |
| **stateType** | text | required, read-only |
| **initial** | `ModelSnapshot` | required, read-only |
| **stateOrder** | list of `StateId` | required, read-only |
| **states** | `Readonly<Record<StateId, StateSpec>>` | required, read-only |
| **transitionOrder** | list of `TransitionId` | required, read-only |
| **transitions** | `Readonly<Record<TransitionId, TransitionSpec>>` | required, read-only |
| **storyOrder** | list of `StoryId` | required, read-only |
| **stories** | `Readonly<Record<StoryId, StorySpec>>` | required, read-only |
| **ruleOrder** | list of `RuleId` | required, read-only |
| **rules** | `Readonly<Record<RuleId, RuleSpec>>` | required, read-only |
| **partOrder** | list of `LayoutPartId` | required, read-only |
| **parts** | `Readonly<Record<LayoutPartId, LayoutPartSpec>>` | required, read-only |
| **controlOrder** | list of `ControlId` | required, read-only |
| **controls** | `Readonly<Record<ControlId, PreviewControlSpec>>` | required, read-only |

### `StudioCursor` *(Data Shape)* · [studioData.ts:121–126](../../../../apps/site/src/studioData.ts#L121-L126)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **snapshot** | `ModelSnapshot` | required, read-only |
| **focus** | `StudioFocus` | required, read-only |
| **density** | `DensityMode` | required, read-only |
| **inspect** | yes/no flag | required, read-only |

### `TransitionAvailability` *(Data Shape)* · [studioData.ts:128–131](../../../../apps/site/src/studioData.ts#L128-L131)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **spec** | `TransitionSpec` | required, read-only |
| **enabled** | yes/no flag | required, read-only |

### `InvariantStatus` *(Data Shape)* · [studioData.ts:133–136](../../../../apps/site/src/studioData.ts#L133-L136)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **rule** | `RuleSpec` | required, read-only |
| **holds** | yes/no flag | required, read-only |

### `StudioProjection` *(Data Shape)* · [studioData.ts:138–149](../../../../apps/site/src/studioData.ts#L138-L149)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **activeState** | `StateId` | required, read-only |
| **paidRatio** | number | required, read-only |
| **highlightedStates** | set of `StateId` | required, read-only |
| **highlightedTransitions** | set of `TransitionId` | required, read-only |
| **highlightedControls** | set of `ControlId` | required, read-only |
| **highlightedRules** | set of `RuleId` | required, read-only |
| **highlightedPart** | `LayoutPartId` or none | required, read-only |
| **transitions** | list of `TransitionAvailability` | required, read-only |
| **invariants** | list of `InvariantStatus` | required, read-only |
| **isInitial** | yes/no flag | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`StateId`** | type | "Draft", "Pending", "OnHold", or "Paid" | [studioData.ts:7](../../../../apps/site/src/studioData.ts#L7) |
| **`TransitionId`** | type | `"addItem" \| "submit" \| "hold" \| "release" \| "pay"` | [studioData.ts:8](../../../../apps/site/src/studioData.ts#L8) |
| **`ControlId`** | type | "add-unit", "submit-order", "toggle-hold", or "pay-balance" | [studioData.ts:9](../../../../apps/site/src/studioData.ts#L9) |
| **`LayoutPartId`** | type | "OrderCheckout", "BalanceMeter", or "ActionBar" | [studioData.ts:10](../../../../apps/site/src/studioData.ts#L10) |
| **`RuleId`** | type | `"r-add" \| "r-submit" \| "r-hold" \| "r-pay" \| "r-paid-off" \| "r-due" \| "r-paid" \| "r-pending"` | [studioData.ts:11](../../../../apps/site/src/studioData.ts#L11) |
| **`StoryId`** | type | "fill-draft", "checkout", or "hold-order" | [studioData.ts:12](../../../../apps/site/src/studioData.ts#L12) |
| **`PromptModeId`** | type | "new" or "existing" | [studioData.ts:13](../../../../apps/site/src/studioData.ts#L13) |
| **`AgentLauncherId`** | type | `"chatgpt" \| "claude" \| "grok" \| "cursor" \| "muse"` | [studioData.ts:14](../../../../apps/site/src/studioData.ts#L14) |
| **`DensityMode`** | type | "prose" or "quint" | [studioData.ts:15](../../../../apps/site/src/studioData.ts#L15) |
| **`ActorRole`** | type | "Shopper" or "Staff" | [studioData.ts:16](../../../../apps/site/src/studioData.ts#L16) |
| **`StudioFocus`** | type | `{ readonly kind: "none" } \| { readonly kind: "state"; readonly stateId: StateId } \| { readonly kind: "transition"; readonly transitionId: TransitionId } \| { readonly kind: "part"; readonly partId: LayoutPartId } \| { readonly kind: "control"; readonly controlId: ControlId } \| { readonly kind: "rule"; readonly ruleId: RuleId }` | [studioData.ts:113–119](../../../../apps/site/src/studioData.ts#L113-L119) |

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

| ID | label | suffix | prompt |
| :--- | :--- | :--- | :--- |
| "new" | "New Project" | "and create a new project." | `Read ${SKILL_URL} and create a new project.` |
| "existing" | "Existing Project" | "and upgrade an existing project." | `Read ${SKILL_URL} and upgrade an existing proj… |

*Source: [studioData.ts:151–164](../../../../apps/site/src/studioData.ts#L151-L164)*

### `AGENT_LAUNCHERS`

| ID | label | external | build URL |
| :--- | :--- | :--- | :--- |
| "chatgpt" | "ChatGPT (Codex)" | false | (prompt) => `codex://new?prompt=${encodeURIComp… |
| "claude" | "Claude Code" | false | (prompt) => `claude://code/new?q=${encodeURICom… |
| "grok" | "Grok Bot" | false | (prompt) => `grokbot://app/v1/prompt?text=${enc… |
| "cursor" | "Cursor" | false | (prompt) => `cursor://anysphere.cursor-deeplink… |
| "muse" | "Muse" | true | (prompt) => `https://www.meta.ai/?prompt=${enco… |

*Source: [studioData.ts:166–198](../../../../apps/site/src/studioData.ts#L166-L198)*

### `PIPELINE_STEPS`

*Returns `["Edit", "Publish", "Sync", "Check", "Sign off"]`.*

Sets the pipeline steps (`PIPELINE_STEPS`) to `["Edit", "Publish", "Sync", "Check", "Sign off"]`.

*Source: [studioData.ts:200](../../../../apps/site/src/studioData.ts#L200)*

### `CHECK_STAGES`

*Returns `["model", "replay", "proof", "tests"]`.*

Sets the check stages (`CHECK_STAGES`) to `["model", "replay", "proof", "tests"]`.

*Source: [studioData.ts:201](../../../../apps/site/src/studioData.ts#L201)*

### `STORY_TITLES`

| Key | Value |
| :--- | :--- |
| `fill-draft` | "Story: Fill a draft" |
| `checkout` | "Story: Check out" |
| `hold-order` | "Story: Put an order on hold" |

*Source: [studioData.ts:203–207](../../../../apps/site/src/studioData.ts#L203-L207)*

### `story(id, rules)`

*Takes `id` (`StoryId`) and `rules` (list of `RuleId`); returns `StorySpec`.*

Returns `{ id, title: STORY_TITLES[id], rules }`.

*Source: [studioData.ts:209–211](../../../../apps/site/src/studioData.ts#L209-L211)*

### `rule(id, storyId, heading, shown)`

*Takes `id` (`RuleId`), `storyId` (`StoryId`), `heading` (text), and `shown` (`Pick<RuleSpec, "states"` or `"transitions"` or `"check">`); returns `RuleSpec`.*

Sets the extracted to the entry for the ID in ORDER_QUINT_RULES, throws an error (`Missing extracted Quint rule "${id}"`) if the extracted is missing, and returns an object containing `id` and `heading`.

*Source: [studioData.ts:213–217](../../../../apps/site/src/studioData.ts#L213-L217)*

### `INITIAL_SNAPSHOT`

| Key | Value |
| :--- | :--- |
| `status` | "Draft" |
| `units` | 2 |
| `due` | 10 |
| `paid` | 0 |
| `stepCount` | 0 |
| `lastTransition` | null |

*Source: [studioData.ts:219–226](../../../../apps/site/src/studioData.ts#L219-L226)*

### `ORDER_SPEC`

| Key | Value |
| :--- | :--- |
| `projectName` | "order" |
| `specFile` | "spec/index.md" |
| `genFile` | "gen/index.ts" |
| `stateType` | "Order" |
| `initial` | INITIAL_SNAPSHOT |
| `stateOrder` | ["Draft", "Pending", "OnHold", "Paid"] |
| `states` | { Draft: { id: "Draft", label: "Draft", initial: true, invariantLin… |
| `transitionOrder` | ["addItem", "submit", "hold", "release", "pay"] |
| `transitions` | { addItem: { id: "addItem", label: "addItem", from: "Draft", to: "D… |
| `storyOrder` | ["fill-draft", "checkout", "hold-order"] |
| `stories` | { "fill-draft": story("fill-draft", ["r-add", "r-due"]), checkout: … |
| `ruleOrder` | ["r-add", "r-due", "r-submit", "r-pay", "r-paid", "r-pending", "r-p… |
| `rules` | { "r-add": rule("r-add", "fill-draft", "Items can only be added to … |
| `partOrder` | ["OrderCheckout", "BalanceMeter", "ActionBar"] |
| `parts` | { OrderCheckout: { id: "OrderCheckout", transitions: ["addItem", "s… |
| `controlOrder` | ["add-unit", "submit-order", "pay-balance", "toggle-hold"] |
| `controls` | { "add-unit": { id: "add-unit", label: () => "+1 unit", variant: "o… |

*Source: [studioData.ts:228–431](../../../../apps/site/src/studioData.ts#L228-L431)*

### `initialCursor(spec)`

*Takes `spec` (`SpecRegistry`); returns `StudioCursor`.*

Returns an object containing `snapshot`, `focus`, `density`, and `inspect`.

*Source: [studioData.ts:433–440](../../../../apps/site/src/studioData.ts#L433-L440)*

### `stepCursor(spec, cursor, id)`

*Takes `spec` (`SpecRegistry`), `cursor` (`StudioCursor`), and `id` (`TransitionId`); returns `StudioCursor`.*

Sets the transition to `spec.transitions[id]`, then returns an object containing `focus` and `transitionId` when the cursor's snapshot cannot fire, otherwise returns an object containing `snapshot` and `focus`.

*Source: [studioData.ts:442–452](../../../../apps/site/src/studioData.ts#L442-L452)*

### `resetCursor(spec, cursor)`

*Takes `spec` (`SpecRegistry`) and `cursor` (`StudioCursor`); returns `StudioCursor`.*

Returns an object containing `snapshot` and `focus`.

*Source: [studioData.ts:454–460](../../../../apps/site/src/studioData.ts#L454-L460)*

### `formatCents(cents)`

*Takes `cents` (number); returns text.*

Returns ``${cents}¢``.

*Source: [studioData.ts:462–464](../../../../apps/site/src/studioData.ts#L462-L464)*

### `resolveControlTransition(spec, controlId, snapshot)`

*Takes `spec` (`SpecRegistry`), `controlId` (`ControlId`), and `snapshot` (`ModelSnapshot`); returns `TransitionSpec`.*

- Sets the control to `spec.controls[controlId]`.
- Walks through each tid in the control's transitions:
  - Sets the candidate to `spec.transitions[tid]`.
  - Returns the candidate if the snapshot can fire.
- Returns `spec.transitions[control.transitions[0]]`.

*Source: [studioData.ts:466–477](../../../../apps/site/src/studioData.ts#L466-L477)*

### `projectStudio(spec, cursor)`

*Takes `spec` (`SpecRegistry`) and `cursor` (`StudioCursor`); returns `StudioProjection`.*

```mermaid
flowchart TD
    s1(["projectStudio"])
    s2["Set { snapshot, focus }"]
    s1 --> s2
    s3["Set highlighted states"]
    s2 --> s3
    s4["Set highlighted transitions"]
    s3 --> s4
    s5["Set highlighted controls"]
    s4 --> s5
    s6["Set highlighted rules"]
    s5 --> s6
    s7["Set highlighted part"]
    s6 --> s7
    s8["match"]
    s7 --> s8
    s9["Maps each item of spec.transitionOrder ((tid)…"]
    s8 --> s9
    s10["spec.ruleOrder.flatMap((rid) = { const rule =…"]
    s9 --> s10
    s11["Set paid ratio"]
    s10 --> s11
    s12["Set is initial"]
    s11 --> s12
    s13(["Return { activeState: snapshot.status, pai…"])
    s12 --> s13
```

- Sets `{ snapshot, focus }` to the cursor.
- Sets the highlighted states to `new Set<StateId>()`.
- Sets the highlighted transitions to `new Set<TransitionId>()`.
- Sets the highlighted controls to `new Set<ControlId>()`.
- Sets the highlighted rules to `new Set<RuleId>()`.
- Sets the highlighted part to nothing (`null`).
- Branches on the focus' kind:
  When `"none"`:
  When `"state"`:
    - Sets the state to `spec.states[focus.stateId]`.
    - Adds the state's ID to the highlighted states.
    - Walks through each `r` in the state's rules:
      - Adds `r` to the highlighted rules.
    - Walks through each tid in the spec's transition order:
      - Sets `t` to `spec.transitions[tid]`.
      - When the t's from is the state's ID or the t's to is the state's ID:
        - Adds the t's ID to the highlighted transitions.
        - Adds the t's control ID to the highlighted controls.
    - Exits the loop.
  When `"transition"`:
    - Sets `t` to `spec.transitions[focus.transitionId]`.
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
      - Sets `t` to `spec.transitions[tid]`.
      - Adds the tid to the highlighted transitions.
      - Adds the t's control ID to the highlighted controls.
      - Adds the t's rule ID to the highlighted rules.
    - Exits the loop.
  When `"control"`:
    - Adds the focus' control ID to the highlighted controls.
    - Sets the control to `spec.controls[focus.controlId]`.
    - Walks through each tid in the control's transitions:
      - Sets `t` to `spec.transitions[tid]`.
      - Adds the tid to the highlighted transitions.
      - Adds the t's from to the highlighted states.
      - Adds the t's to to the highlighted states.
      - Adds the t's rule ID to the highlighted rules.
    - Exits the loop.
  When `"rule"`:
    - Sets the rule to `spec.rules[focus.ruleId]`.
    - Adds the rule's ID to the highlighted rules.
    - Walks through each `s` in the rule's states:
      - Adds `s` to the highlighted states.
    - Walks through each tid in the rule's transitions:
      - Adds the tid to the highlighted transitions.
      - Adds `spec.transitions[tid].controlId` to the highlighted controls.
    - Exits the loop.
  Default:
    - Sets the exhaustive to the focus.
- Transforms each item of the spec's transition order.
- Calls `spec.ruleOrder.flatMap((rid) => { const rule = spec.rules[rid]; return rule.check ? [{ …`.
- Sets the paid ratio to `Math.round((snapshot.paid / snapshot.due) * 100)` when the snapshot's due exceeds 0, otherwise 0.
- Sets the is initial to whether the snapshot's status is the spec's initial status and the snapshot's units is the spec's initial units and `…`.
- Returns an object containing `activeState`, `paidRatio`, and `highlightedTransitions`.

*Source: [studioData.ts:479–580](../../../../apps/site/src/studioData.ts#L479-L580)*
