# Counter

Verified `everything.dev` plugin state machine, RBAC admission policy, webhook credential egress boundary, oRPC procedures, and UI mount route.

## Story: Manage verified plugin counter

> As an authenticated organization member, I want to increment and decrement the plugin counter in bounded steps without letting it go negative, and as an org admin, I want to reset a positive counter to zero, while public readers can inspect the current state and every accepted change emits a redacted audit webhook authenticated with a secret credential.

### The counter tracks its non-negative value, update count, and caller roles

```quint
import plugin as Plugin from "../everything/plugin"

type Role = Anonymous | Member | Admin
type State = { value: int, totalUpdates: int }

pure val initial: State = { value: 0, totalUpdates: 0 }
pure val amountValues = Set(0, 1, 2, 6)
```

### Webhook delivery credentials are secret and declassified only at the webhook egress sink

```quint
type SecretWebhookToken = str

pure def declassifyToWebhook(token: SecretWebhookToken): str = token
```

### Members and admins can increment or decrement by 1 to 5 without going negative, and only admins can reset a positive counter

```quint
pure def canIncrement(s: State, amount: int, by: Role): bool =
  amount > 0 and amount <= 5 and (by == Member or by == Admin)

pure def increment(s: State, amount: int, by: Role): State =
  { value: s.value + amount, totalUpdates: s.totalUpdates + 1 }

pure def canDecrement(s: State, amount: int, by: Role): bool =
  amount > 0 and amount <= 5 and s.value >= amount and (by == Member or by == Admin)

pure def decrement(s: State, amount: int, by: Role): State =
  { value: s.value - amount, totalUpdates: s.totalUpdates + 1 }

pure def canReset(s: State, by: Role): bool =
  s.value > 0 and by == Admin

pure def reset(s: State, by: Role): State =
  { value: 0, totalUpdates: s.totalUpdates + 1 }
```

### The counter value is never negative

```quint
pure def alwaysNonNegative(s: State): bool = s.value >= 0
```

### Total updates are never negative and increase monotonically across every transition

```quint
pure def alwaysUpdatesNonNegative(s: State): bool = s.totalUpdates >= 0

pure def stepUpdatesMonotonic(before: State, after: State): bool =
  after.totalUpdates >= before.totalUpdates
```

### The counter can reach at least three and can be reset back to zero

```quint
pure def sometimesReachedThree(s: State): bool = s.value >= 3

pure def sometimesReset(s: State): bool =
  s.value == 0 and s.totalUpdates >= 2

pure val eval_witness_sometimesReset = (("increment", 2, Member), ("reset", Admin))
```

### oRPC procedures and UI mount route

```quint
pure val getEndpoint: Plugin::EveryEndpoint = {
  procedure: "counter.get",
  does: "",
  auth: Plugin::Public,
  machine: reflected,
}

pure val incrementEndpoint: Plugin::EveryEndpoint = {
  procedure: "counter.increment",
  does: "increment",
  auth: Plugin::Role("Member"),
  machine: reflected,
}

pure val decrementEndpoint: Plugin::EveryEndpoint = {
  procedure: "counter.decrement",
  does: "decrement",
  auth: Plugin::Role("Member"),
  machine: reflected,
}

pure val resetEndpoint: Plugin::EveryEndpoint = {
  procedure: "counter.reset",
  does: "reset",
  auth: Plugin::OrgRole("Admin"),
  machine: reflected,
}

pure val counterMount: Plugin::EveryMount = {
  route: "/counter",
  plugin: "everything-dev",
  auth: Plugin::Authenticated,
  machine: reflected,
}
```
