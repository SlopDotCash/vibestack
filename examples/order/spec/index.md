# Order checkout

A shop takes orders. A shopper fills a draft, submits it, and pays it off in one
or more payments. Amounts are whole cents.

## Domain

### Order

An order has a **status**, the number of **units** in it, the amount **due**
and the amount **paid** so far. Each event is sent by a shopper or by shop
staff, whom the shop knows from how they signed in. Only the shopper adds,
removes and empties items, submits, pays, takes money back, cancels and
reopens; only staff hold an order and release it.

```quint
type Status = Draft | Pending | OnHold | Paid | Cancelled
type Order = { status: Status, units: int, due: int, paid: int }
type Role = Shopper | Staff
```

### Unit price and order size

Every unit costs the same, and one order holds a limited number of units. In
this example a unit costs 5 cents and an order holds at most 60 units.

```quint
pure val unitPrice = 5
pure val maxUnits = 60
```

### An order holds between no units and the most it may hold

```quint
pure def alwaysWithinOrderSize(o: Order): bool = 0 <= o.units and o.units <= maxUnits
```

## Story: Fill a draft

> As a shopper, I want to put items into a new order, so that I can buy
> several things in one go.

### A new order is an empty draft

```quint
pure val initial: Order = { status: Draft, units: 0, due: 0, paid: 0 }
```

### Items can only be added to a draft

The shopper may add a positive quantity up to the remaining capacity of the
draft. Check that capacity before adding any units or charging for them. Each
unit adds the unit price to the amount due.

```quint
pure def canAddItem(o: Order, qty: int, by: Role): bool =
  by == Shopper and o.status == Draft and qty > 0 and qty <= maxUnits - o.units

pure def addItem(o: Order, qty: int, by: Role): Order =
  { ...o, units: o.units + qty, due: o.due + qty * unitPrice }
```

### The amount due is always the price of the units

```quint
pure def alwaysDueMatchesUnits(o: Order): bool =
  o.due == o.units * unitPrice
```

## Story: Check out

> As a shopper, I want to submit my order and pay it off in one or more
> payments, so that I do not need the whole amount at once.

### Only a non-empty draft can be submitted

Submitting freezes the order: it becomes pending and waits for payment.

```quint
pure def canSubmit(o: Order, by: Role): bool = by == Shopper and o.status == Draft and o.units > 0

pure def submit(o: Order, by: Role): Order = { ...o, status: Pending }
```

### A submitted order keeps its units and its amount due until it is a draft again

```quint
pure def stepSubmittedKeepsItsItems(before: Order, after: Order): bool =
  before.status != Draft implies (after.units == before.units and after.due == before.due)
```

### A payment never exceeds the balance

A payment is a positive amount toward a pending order. The payment that clears
the balance marks the order as paid.

```formal
Rule checkout.payment version 1.
Action pay changes Order as o with actor by of Role.
Field status uses Status.
Field units uses units from 0 to 60.
Field due uses cents from 0 to 300.
Field paid uses cents from 0 to 300.
Input amount uses cents from -9007199254740991 to 9007199254740991.
Allow exactly when by is Shopper and old.status is Pending and amount is greater than 0 cents and amount is at most old.due minus old.paid.
Set paid to old.paid plus amount.
Set status to if old.paid plus amount is old.due then Paid else Pending.
Keep units, due.
Emit nothing.
On refusal keep all and emit nothing.
```

### A signed-in shopper sends a payment once

Enter a positive whole number of cents. Pay and Enter submit the same
amount. Use the current signed-in shopper and current outstanding balance
at dispatch. A disabled or busy form cannot start another payment. A lost
reply leaves the amount and request with that shopper for retry. A retry
can ask about a payment that has already cleared the balance.

The form tracks a local identity, a ticket for the latest transmission
and an order revision. Identities and tickets are private. Each attempt
gets a fresh ticket. A retry keeps the original payment identity. When
the signed-in person changes, discard the old form and fetch the order.

```quint
type PaymentPhase = Editing | Sending | Uncertain | Confirmed | Declined
type PaymentReply = Acknowledged | Denied | Lost
type PaymentAccess = { available: bool, authenticated: bool, role: Role, principal: int }
type PaymentForm = { phase: PaymentPhase, principal: int, ticket: int, amount: int, revision: int }

pure val emptyPaymentForm: PaymentForm =
  { phase: Editing, principal: 0, ticket: 0, amount: 0, revision: 0 }

pure def paymentAccessAllowed(access: PaymentAccess): bool =
  access.available and access.authenticated and access.role == Shopper and access.principal > 0

pure def paymentReady(form: PaymentForm, o: Order, access: PaymentAccess, amount: int): bool =
  paymentAccessAllowed(access) and form.phase != Sending and form.phase != Uncertain and
    canPay(o, amount, access.role)

pure def retryReady(form: PaymentForm, access: PaymentAccess): bool =
  paymentAccessAllowed(access) and form.phase == Uncertain and access.principal == form.principal

pure def beginPayment(form: PaymentForm, o: Order, access: PaymentAccess, amount: int, ticket: int): PaymentForm =
  if (ticket > form.ticket and (paymentReady(form, o, access, amount) or
    (retryReady(form, access) and amount == form.amount)))
    { ...form, phase: Sending, principal: access.principal, ticket: ticket, amount: amount }
  else form

pure val accessValues = Set(
  { available: true, authenticated: true, role: Shopper, principal: 1 },
  { available: true, authenticated: true, role: Staff, principal: 2 },
  { available: true, authenticated: false, role: Shopper, principal: 0 },
  { available: false, authenticated: true, role: Shopper, principal: 1 }
)
pure val formValues = Set(
  emptyPaymentForm,
  { ...emptyPaymentForm, phase: Sending, principal: 1, ticket: 1, amount: 2 },
  { ...emptyPaymentForm, phase: Uncertain, principal: 1, ticket: 1, amount: 2 }
)
```

### Late replies never roll the order back

Announce the outcome. A reply to another transmission or person leaves
the current form alone. If the reply is older than the displayed order,
keep the newer order. Fetch the current public snapshot after an uncertain
outcome. Do not assume the payment failed just because the reply was lost.

```quint
pure def currentPayment(form: PaymentForm, principal: int, ticket: int): bool =
  form.phase == Sending and form.ticket == ticket and form.principal == principal

pure def usePaymentSnapshot(form: PaymentForm, principal: int, ticket: int, revision: int): bool =
  currentPayment(form, principal, ticket) and revision >= form.revision

pure def finishPayment(form: PaymentForm, principal: int, ticket: int, revision: int, reply: PaymentReply): PaymentForm =
  if (not(currentPayment(form, principal, ticket))) form
  else if (reply == Lost) { ...form, phase: Uncertain }
  else {
    ...form,
    phase: if (reply == Acknowledged) Confirmed else Declined,
    revision: if (revision > form.revision) revision else form.revision
  }

pure def lawPaymentVersionNeverRegresses(form: PaymentForm, principal: int, ticket: int, revision: int, reply: PaymentReply): bool =
  finishPayment(form, principal, ticket, revision, reply).revision >= form.revision

pure def lawStaleRepliesAreIgnored(form: PaymentForm, principal: int, ticket: int, revision: int, reply: PaymentReply): bool =
  not(currentPayment(form, principal, ticket)) implies
    finishPayment(form, principal, ticket, revision, reply) == form
```

### The amount paid is never negative and never more than is due

```quint
pure def alwaysPaidWithinDue(o: Order): bool = 0 <= o.paid and o.paid <= o.due
```

### A pending order still has a balance

```quint
pure def alwaysPendingHasBalance(o: Order): bool =
  o.status == Pending implies o.paid < o.due
```

### A paid order is paid in full, and something was owed on it

```quint
pure def alwaysPaidInFull(o: Order): bool =
  o.status == Paid implies (o.paid == o.due and o.due > 0)
```

### An order can be paid off

```quint
pure def sometimesPaid(o: Order): bool = o.status == Paid
```

### An order can be partly paid

```quint
pure def sometimesPartlyPaid(o: Order): bool = o.status == Pending and o.paid > 0
```

## Story: Cancel

> As a shopper, I want to cancel an order I have not finished paying for and
> get my money back.

### A pending order can be cancelled, refunding every payment

An order on hold cannot be cancelled until it is released.

```quint
pure def canCancel(o: Order, by: Role): bool = by == Shopper and o.status == Pending

pure def cancel(o: Order, by: Role): Order = { ...o, status: Cancelled, paid: 0 }
```

### Drafts and cancelled orders hold no money

Discovered by the proof: without it, submitting could not be shown to leave a
pending order with a balance.

```quint
pure def alwaysNoMoneyHeldOutsideCheckout(o: Order): bool =
  (o.status == Draft or o.status == Cancelled) implies o.paid == 0
```

### An order can be cancelled

```quint
pure def sometimesCancelled(o: Order): bool = o.status == Cancelled
```

## Story: Change my mind

> As a shopper, I want to take items back out of my order before I submit it,
> so that I only pay for what I still want.

### Items can be removed from a draft

The shopper removes a positive number of the units in the order. Each unit
removed takes the unit price off the amount due.

```quint
pure def canRemoveItem(o: Order, qty: int, by: Role): bool =
  by == Shopper and o.status == Draft and qty > 0 and holdsAtLeast(o, qty)

pure def removeItem(o: Order, qty: int, by: Role): Order =
  { ...o, units: o.units - qty, due: o.due - qty * unitPrice }
```

### No more can be removed than the order holds

Discovered by simulation: without this, removing items from an empty draft
left a negative number of units and a negative amount due.

```quint
pure def holdsAtLeast(o: Order, qty: int): bool = qty <= o.units
```

## Story: Reopen a cancelled order

> As a shopper, I want to reopen an order I cancelled, so that I can change it
> and check out again without starting over.

### A cancelled order can be reopened as a draft

Its items stay in it. Nothing is paid on it, because cancelling refunded every
payment.

```quint
pure def canReopen(o: Order, by: Role): bool = by == Shopper and o.status == Cancelled
pure def reopen(o: Order, by: Role): Order = { ...o, status: Draft }
```

## Story: Take back a payment

> As a shopper, I want to take back some of the money I have paid on an order
> that is still pending, so that I can use it elsewhere without cancelling.

### Some or all of what was paid on a pending order can be taken back

The shopper takes back a positive amount. The order stays pending.

```quint
pure def canTakeBack(o: Order, amount: int, by: Role): bool =
  by == Shopper and o.status == Pending and amount > 0 and neverMoreThanPaid(o, amount)

pure def takeBack(o: Order, amount: int, by: Role): Order = { ...o, paid: o.paid - amount }
```

### A small partial payment can be taken back in full

The button returns up to one unit price. A 1–4¢ partial returns only what
was paid. With nothing paid the button is disabled.

```quint
pure def suggestedTakeBack(o: Order): int =
  if (o.paid < unitPrice) o.paid else unitPrice

pure def lawSmallReversalIsBounded(paid: int): bool =
  (0 <= paid and paid <= unitPrice) implies suggestedTakeBack({ ...initial, paid: paid }) == paid
```

### No more can be taken back than was paid

Discovered by simulation: the first version of this story let a shopper take
back more than they had paid, which left a negative amount paid.

```quint
pure def neverMoreThanPaid(o: Order, amount: int): bool = amount <= o.paid
```

## Story: Start over

> As a shopper, I want to empty my draft in one go, so that I can start again
> without removing items one at a time.

### A draft that holds items can be emptied in one go

Emptying removes every unit the order holds.

```quint
pure def canEmpty(o: Order, by: Role): bool = by == Shopper and o.status == Draft and o.units > 0
pure def empty(o: Order, by: Role): Order = removeItem(o, o.units, by)
```

## Story: Put an order on hold

> As shop staff, I want to put a pending order on hold while stock is checked
> and release it afterwards, so that no payment is taken for something we may
> not be able to send. While it is on hold, the shopper can neither pay, take
> money back nor cancel it.

### Staff can put a pending order on hold and release it again

Only staff can do either. A released order is pending, exactly as it was.

```quint
pure def canHold(o: Order, by: Role): bool = by == Staff and o.status == Pending
pure def hold(o: Order, by: Role): Order = { ...o, status: OnHold }

pure def canRelease(o: Order, by: Role): bool = by == Staff and o.status == OnHold
pure def release(o: Order, by: Role): Order = { ...o, status: Pending }
```

### An order can be put on hold

```quint
pure def sometimesOnHold(o: Order): bool = o.status == OnHold
```

### Nothing paid on an order on hold changes: no payment is taken and none is given back

```quint
pure def stepNothingIsPaidOnHold(before: Order, after: Order): bool =
  before.status == OnHold implies after.paid == before.paid
```

### An order on hold is not cancelled

```quint
pure def stepOnHoldIsNotCancelled(before: Order, after: Order): bool =
  before.status == OnHold implies after.status != Cancelled
```

### An order on hold is released

Staff do not leave an order on hold for ever: the next thing that happens to it
is its release.

```quint
pure def leadsToReleased(o: Order, later: Order): bool =
  o.status == OnHold implies later.status != OnHold

pure val fair_release = "weak"
pure val within_leadsToReleased = 1
```

### An order on hold still has a balance

Discovered by the proof: nothing said that an order on hold is unpaid, so
releasing one could not be shown to leave a pending order with a balance.

```quint
pure def alwaysOnHoldHasBalance(o: Order): bool =
  o.status == OnHold implies o.paid < o.due
```

## Story: Reach the shop over HTTP

> As a shopper or as staff, I want one address for each thing I can do to an
> order, so that what I am allowed to send is plain from where I send it.

### An order can be read by anyone who has its address

```quint
import endpoint.* from "./kinds/endpoint"
pure val readRoute: Endpoint = { method: Get, path: "/api/orders/:id", does: "", as: "", machine: reflected }
```

### Each thing a shopper does to an order has a route of its own, sent as the shopper

```quint
pure val addItemRoute: Endpoint = { method: Post, path: "/api/orders/:id/addItem", does: "addItem", as: senderName(Shopper), machine: reflected }
pure val removeItemRoute: Endpoint = { method: Post, path: "/api/orders/:id/removeItem", does: "removeItem", as: senderName(Shopper), machine: reflected }
pure val emptyRoute: Endpoint = { method: Post, path: "/api/orders/:id/empty", does: "empty", as: senderName(Shopper), machine: reflected }
pure val submitRoute: Endpoint = { method: Post, path: "/api/orders/:id/submit", does: "submit", as: senderName(Shopper), machine: reflected }
pure val payRoute: Endpoint = { method: Post, path: "/api/orders/:id/pay", does: "pay", as: senderName(Shopper), machine: reflected }
pure val takeBackRoute: Endpoint = { method: Post, path: "/api/orders/:id/takeBack", does: "takeBack", as: senderName(Shopper), machine: reflected }
pure val cancelRoute: Endpoint = { method: Post, path: "/api/orders/:id/cancel", does: "cancel", as: senderName(Shopper), machine: reflected }
pure val reopenRoute: Endpoint = { method: Post, path: "/api/orders/:id/reopen", does: "reopen", as: senderName(Shopper), machine: reflected }
```

### A private request key identifies a single payment

The payment form posts a JSON object containing only the numeric `amount`
to `/api/orders/:id/pay` with an `Idempotency-Key`. The key has 16 to 128
ASCII letters, digits, dots, underscores or hyphens. A client creates one
unpredictable key per payment, retains it across retries and never reuses
it for another payment. The service authenticates before looking up the
order. The signed-in identity supplies the sender. Neither `by` nor an
event name belongs in the body.

Read the exact JSON number before conversion. Accept any exact safe
integer spelling, including integral decimal and exponent notation.
Reject duplicate fields, fractions that would round to integers, malformed
requests and unsafe numbers. Zero or an amount above the balance is a
well-formed request the shop refuses.

For the lifetime of an order, store the key scoped to that order,
authenticated principal and payment action. In one transaction record
the normalized amount, decision and resulting revision, appending one
event only on success. Retrying the same amount returns the original
decision and the latest snapshot. Reusing a key with a different amount
returns a conflict without altering the original decision. A restart
does not erase that record. Only deletion of the order ends the guarantee.

| Outcome | HTTP status |
|---|---|
| Accepted payment or retry of an accepted payment | 200 |
| Malformed amount, forged sender, extra field, missing or invalid key | 400 |
| Missing or invalid sign-in | 401 |
| Authenticated staff calling the shopper route | 403 |
| Business refusal, its retry or changed payload | 409 |
| Body over the existing limit or wrong media type | 413 or 415 |

A public read keeps the existing order ID, order, balance and event log.
Neither public reads nor payment replies include request keys, tokens or
principal identifiers. Diagnostics may record the action, decision,
revision and timing. Never log bodies, credentials or request identifiers.

```quint
type PaymentDecision = FirstPayment | ReplayPayment | PaymentConflict
pure def paymentDecision(known: bool, original: int, amount: int): PaymentDecision =
  if (not(known)) FirstPayment
  else if (amount == original) ReplayPayment else PaymentConflict

pure def paymentResponse(decision: PaymentDecision, accepted: bool): int =
  if (decision == PaymentConflict or not(accepted)) 409 else 200

pure def lawOneDecisionPerPayment(original: int, amount: int): bool =
  paymentDecision(true, original, amount) != FirstPayment
```

### Holding an order and releasing it each have a route of their own, sent as staff

```quint
pure val holdRoute: Endpoint = { method: Post, path: "/api/orders/:id/hold", does: "hold", as: senderName(Staff), machine: reflected }
pure val releaseRoute: Endpoint = { method: Post, path: "/api/orders/:id/release", does: "release", as: senderName(Staff), machine: reflected }
```
