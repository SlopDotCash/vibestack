# Counter

Verified `everything.dev` plugin state machine, RBAC admission policy, webhook credential egress boundary, oRPC procedures, and UI mount route.

## Story: Manage verified plugin counter

> As an authenticated organization member, I want to increment and decrement the plugin counter in bounded steps without letting it go negative, and as an org admin, I want to reset a positive counter to zero, while public readers can inspect the current state and every accepted change emits a redacted audit webhook authenticated with a secret credential.

### The counter tracks its non-negative value, update count, and caller roles

```rules
Use plugin as Plugin from "../everything/plugin".

Choice Role is one of Anonymous or Member or Admin.
Record State has value of integer, totalUpdates of integer.

Value initial of State equals { value set to 0, totalUpdates set to 0 }.
Value amountValues equals Set(0, 1, 2, 6).
```

### Webhook delivery credentials are secret and declassified only at the webhook egress sink

```rules
Kind SecretWebhookToken means string.

Compute declassifyToWebhook(token of SecretWebhookToken) returning string using token.
```

### Members and admins can increment or decrement by 1 to 5 without going negative, and only admins can reset a positive counter

```rules
Check canIncrement(s of State, amount of integer, by of Role) when
  amount is greater than 0 and amount is at most 5 and (by is Member or by is Admin).

Compute increment(s of State, amount of integer, by of Role) returning State using
  { value set to s.value plus amount, totalUpdates set to s.totalUpdates plus 1 }.

Check canDecrement(s of State, amount of integer, by of Role) when
  amount is greater than 0 and amount is at most 5 and s.value is at least amount and (by is Member or by is Admin).

Compute decrement(s of State, amount of integer, by of Role) returning State using
  { value set to s.value minus amount, totalUpdates set to s.totalUpdates plus 1 }.

Check canReset(s of State, by of Role) when
  s.value is greater than 0 and by is Admin.

Compute reset(s of State, by of Role) returning State using
  { value set to 0, totalUpdates set to s.totalUpdates plus 1 }.
```

### The counter value is never negative

```rules
Check alwaysNonNegative(s of State) when s.value is at least 0.
```

### Total updates are never negative and increase monotonically across every transition

```rules
Check alwaysUpdatesNonNegative(s of State) when s.totalUpdates is at least 0.

Check stepUpdatesMonotonic(before of State, after of State) when
  after.totalUpdates is at least before.totalUpdates.
```

### The counter can reach at least three and can be reset back to zero

```rules
Check sometimesReachedThree(s of State) when s.value is at least 3.

Check sometimesReset(s of State) when
  s.value is 0 and s.totalUpdates is at least 2.

Value eval_witness_sometimesReset equals (("increment", 2, Member), ("reset", Admin)).
```

### oRPC procedures and UI mount route

```rules
Value getEndpoint of Plugin's EveryEndpoint equals {
  procedure set to "counter.get",
  does set to "",
  auth set to Plugin's Public,
  machine set to reflected,
}.

Value incrementEndpoint of Plugin's EveryEndpoint equals {
  procedure set to "counter.increment",
  does set to "increment",
  auth set to Plugin's Role("Member"),
  machine set to reflected,
}.

Value decrementEndpoint of Plugin's EveryEndpoint equals {
  procedure set to "counter.decrement",
  does set to "decrement",
  auth set to Plugin's Role("Member"),
  machine set to reflected,
}.

Value resetEndpoint of Plugin's EveryEndpoint equals {
  procedure set to "counter.reset",
  does set to "reset",
  auth set to Plugin's OrgRole("Admin"),
  machine set to reflected,
}.

Value counterMount of Plugin's EveryMount equals {
  route set to "/counter",
  plugin set to "everything-dev",
  auth set to Plugin's Authenticated,
  machine set to reflected,
}.
```
