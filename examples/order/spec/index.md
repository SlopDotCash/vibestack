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

```rules
Choice Status is one of Draft or Pending or OnHold or Paid or Cancelled.
Record Order has status of Status, units of integer, due of integer, paid of integer.
Choice Role is one of Shopper or Staff.
```

### Unit price and order size

Every unit costs the same, and one order holds a limited number of units. In
this example a unit costs 5 cents and an order holds at most 60 units.

```rules
Value unitPrice equals 5.
Value maxUnits equals 60.
```

### An order holds between no units and the most it may hold

```rules
Check alwaysWithinOrderSize(o of Order) when 0 is at most o.units and o.units is at most maxUnits.
```

## Story: Fill a draft

> As a shopper, I want to put items into a new order, so that I can buy
> several things in one go.

### A new order is an empty draft

```rules
Value initial of Order equals { status set to Draft, units set to 0, due set to 0, paid set to 0 }.
```

### Items can only be added to a draft

The shopper may add a positive quantity up to the remaining capacity of the
draft. Check that capacity before adding any units or charging for them. Each
unit adds the unit price to the amount due.

```rules
Check canAddItem(o of Order, qty of integer, by of Role) when
  by is Shopper and o.status is Draft and qty is greater than 0 and qty is at most maxUnits minus o.units.

Compute addItem(o of Order, qty of integer, by of Role) returning Order using
  { copy of o, units set to o.units plus qty, due set to o.due plus qty times unitPrice }.
```

### The amount due is always the price of the units

```rules
Check alwaysDueMatchesUnits(o of Order) when
  o.due is o.units times unitPrice.
```

## Story: Check out

> As a shopper, I want to submit my order and pay it off in one or more
> payments, so that I do not need the whole amount at once.

### Only a non-empty draft can be submitted

Submitting freezes the order: it becomes pending and waits for payment.

```rules
Check canSubmit(o of Order, by of Role) when by is Shopper and o.status is Draft and o.units is greater than 0.

Compute submit(o of Order, by of Role) returning Order using { copy of o, status set to Pending }.
```

### A submitted order keeps its units and its amount due until it is a draft again

```rules
Check stepSubmittedKeepsItsItems(before of Order, after of Order) when
  before.status is not Draft implies (after.units is before.units and after.due is before.due).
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

```rules
Choice PaymentPhase is one of Editing or Sending or Uncertain or Confirmed or Declined.
Choice PaymentReply is one of Acknowledged or Denied or Lost.
Record PaymentAccess has available of boolean, authenticated of boolean, role of Role, principal of integer.
Record PaymentForm has phase of PaymentPhase, principal of integer, ticket of integer, amount of integer, revision of integer.

Value emptyPaymentForm of PaymentForm equals
  { phase set to Editing, principal set to 0, ticket set to 0, amount set to 0, revision set to 0 }.

Check paymentAccessAllowed(access of PaymentAccess) when
  access.available and access.authenticated and access.role is Shopper and access.principal is greater than 0.

Check paymentReady(form of PaymentForm, o of Order, access of PaymentAccess, amount of integer) when
  paymentAccessAllowed(access) and form.phase is not Sending and form.phase is not Uncertain and
    canPay(o, amount, access.role).

Check retryReady(form of PaymentForm, access of PaymentAccess) when
  paymentAccessAllowed(access) and form.phase is Uncertain and access.principal is form.principal.

Compute beginPayment(form of PaymentForm, o of Order, access of PaymentAccess, amount of integer, ticket of integer) returning PaymentForm using
  if (ticket is greater than form.ticket and (paymentReady(form, o, access, amount) or
    (retryReady(form, access) and amount is form.amount)))
    { copy of form, phase set to Sending, principal set to access.principal, ticket set to ticket, amount set to amount }
  else form.

Value accessValues equals Set(
  { available set to true, authenticated set to true, role set to Shopper, principal set to 1 },
  { available set to true, authenticated set to true, role set to Staff, principal set to 2 },
  { available set to true, authenticated set to false, role set to Shopper, principal set to 0 },
  { available set to false, authenticated set to true, role set to Shopper, principal set to 1 }
).
Value formValues equals Set(
  emptyPaymentForm,
  { copy of emptyPaymentForm, phase set to Sending, principal set to 1, ticket set to 1, amount set to 2 },
  { copy of emptyPaymentForm, phase set to Uncertain, principal set to 1, ticket set to 1, amount set to 2 }
).
```

### Late replies never roll the order back

Announce the outcome. A reply to another transmission or person leaves
the current form alone. If the reply is older than the displayed order,
keep the newer order. Fetch the current public snapshot after an uncertain
outcome. Do not assume the payment failed just because the reply was lost.

```rules
Check currentPayment(form of PaymentForm, principal of integer, ticket of integer) when
  form.phase is Sending and form.ticket is ticket and form.principal is principal.

Check usePaymentSnapshot(form of PaymentForm, principal of integer, ticket of integer, revision of integer) when
  currentPayment(form, principal, ticket) and revision is at least form.revision.

Compute finishPayment(form of PaymentForm, principal of integer, ticket of integer, revision of integer, reply of PaymentReply) returning PaymentForm using
  if (not(currentPayment(form, principal, ticket))) form
  else if (reply is Lost) { copy of form, phase set to Uncertain }
  else {
    copy of form,
    phase set to if (reply is Acknowledged) Confirmed else Declined,
    revision set to if (revision is greater than form.revision) revision else form.revision
  }.

Check lawPaymentVersionNeverRegresses(form of PaymentForm, principal of integer, ticket of integer, revision of integer, reply of PaymentReply) when
  finishPayment(form, principal, ticket, revision, reply).revision is at least form.revision.

Check lawStaleRepliesAreIgnored(form of PaymentForm, principal of integer, ticket of integer, revision of integer, reply of PaymentReply) when
  not(currentPayment(form, principal, ticket)) implies
    finishPayment(form, principal, ticket, revision, reply) is form.
```

### The amount paid is never negative and never more than is due

```rules
Check alwaysPaidWithinDue(o of Order) when 0 is at most o.paid and o.paid is at most o.due.
```

### A pending order still has a balance

```rules
Check alwaysPendingHasBalance(o of Order) when
  o.status is Pending implies o.paid is less than o.due.
```

### A paid order is paid in full, and something was owed on it

```rules
Check alwaysPaidInFull(o of Order) when
  o.status is Paid implies (o.paid is o.due and o.due is greater than 0).
```

### An order can be paid off

```rules
Check sometimesPaid(o of Order) when o.status is Paid.
```

### An order can be partly paid

```rules
Check sometimesPartlyPaid(o of Order) when o.status is Pending and o.paid is greater than 0.
```

## Story: Cancel

> As a shopper, I want to cancel an order I have not finished paying for and
> get my money back.

### A pending order can be cancelled, refunding every payment

An order on hold cannot be cancelled until it is released.

```rules
Check canCancel(o of Order, by of Role) when by is Shopper and o.status is Pending.

Compute cancel(o of Order, by of Role) returning Order using { copy of o, status set to Cancelled, paid set to 0 }.
```

### Drafts and cancelled orders hold no money

Discovered by the proof: without it, submitting could not be shown to leave a
pending order with a balance.

```rules
Check alwaysNoMoneyHeldOutsideCheckout(o of Order) when
  (o.status is Draft or o.status is Cancelled) implies o.paid is 0.
```

### An order can be cancelled

```rules
Check sometimesCancelled(o of Order) when o.status is Cancelled.
```

## Story: Change my mind

> As a shopper, I want to take items back out of my order before I submit it,
> so that I only pay for what I still want.

### Items can be removed from a draft

The shopper removes a positive number of the units in the order. Each unit
removed takes the unit price off the amount due.

```rules
Check canRemoveItem(o of Order, qty of integer, by of Role) when
  by is Shopper and o.status is Draft and qty is greater than 0 and holdsAtLeast(o, qty).

Compute removeItem(o of Order, qty of integer, by of Role) returning Order using
  { copy of o, units set to o.units minus qty, due set to o.due minus qty times unitPrice }.
```

### No more can be removed than the order holds

Discovered by simulation: without this, removing items from an empty draft
left a negative number of units and a negative amount due.

```rules
Check holdsAtLeast(o of Order, qty of integer) when qty is at most o.units.
```

## Story: Reopen a cancelled order

> As a shopper, I want to reopen an order I cancelled, so that I can change it
> and check out again without starting over.

### A cancelled order can be reopened as a draft

Its items stay in it. Nothing is paid on it, because cancelling refunded every
payment.

```rules
Check canReopen(o of Order, by of Role) when by is Shopper and o.status is Cancelled.
Compute reopen(o of Order, by of Role) returning Order using { copy of o, status set to Draft }.
```

## Story: Take back a payment

> As a shopper, I want to take back some of the money I have paid on an order
> that is still pending, so that I can use it elsewhere without cancelling.

### Some or all of what was paid on a pending order can be taken back

The shopper takes back a positive amount. The order stays pending.

```rules
Check canTakeBack(o of Order, amount of integer, by of Role) when
  by is Shopper and o.status is Pending and amount is greater than 0 and neverMoreThanPaid(o, amount).

Compute takeBack(o of Order, amount of integer, by of Role) returning Order using { copy of o, paid set to o.paid minus amount }.
```

### A small partial payment can be taken back in full

The button returns up to one unit price. A 1–4¢ partial returns only what
was paid. With nothing paid the button is disabled.

```rules
Compute suggestedTakeBack(o of Order) returning integer using
  if (o.paid is less than unitPrice) o.paid else unitPrice.

Check lawSmallReversalIsBounded(paid of integer) when
  (0 is at most paid and paid is at most unitPrice) implies suggestedTakeBack({ copy of initial, paid set to paid }) is paid.
```

### No more can be taken back than was paid

Discovered by simulation: the first version of this story let a shopper take
back more than they had paid, which left a negative amount paid.

```rules
Check neverMoreThanPaid(o of Order, amount of integer) when amount is at most o.paid.
```

## Story: Start over

> As a shopper, I want to empty my draft in one go, so that I can start again
> without removing items one at a time.

### A draft that holds items can be emptied in one go

Emptying removes every unit the order holds.

```rules
Check canEmpty(o of Order, by of Role) when by is Shopper and o.status is Draft and o.units is greater than 0.
Compute empty(o of Order, by of Role) returning Order using removeItem(o, o.units, by).
```

## Story: Put an order on hold

> As shop staff, I want to put a pending order on hold while stock is checked
> and release it afterwards, so that no payment is taken for something we may
> not be able to send. While it is on hold, the shopper can neither pay, take
> money back nor cancel it.

### Staff can put a pending order on hold and release it again

Only staff can do either. A released order is pending, exactly as it was.

```rules
Check canHold(o of Order, by of Role) when by is Staff and o.status is Pending.
Compute hold(o of Order, by of Role) returning Order using { copy of o, status set to OnHold }.

Check canRelease(o of Order, by of Role) when by is Staff and o.status is OnHold.
Compute release(o of Order, by of Role) returning Order using { copy of o, status set to Pending }.
```

### An order can be put on hold

```rules
Check sometimesOnHold(o of Order) when o.status is OnHold.
```

### Nothing paid on an order on hold changes: no payment is taken and none is given back

```rules
Check stepNothingIsPaidOnHold(before of Order, after of Order) when
  before.status is OnHold implies after.paid is before.paid.
```

### An order on hold is not cancelled

```rules
Check stepOnHoldIsNotCancelled(before of Order, after of Order) when
  before.status is OnHold implies after.status is not Cancelled.
```

### An order on hold is released

Staff do not leave an order on hold for ever: the next thing that happens to it
is its release.

```rules
Check leadsToReleased(o of Order, later of Order) when
  o.status is OnHold implies later.status is not OnHold.

Value fair_release equals "weak".
Value within_leadsToReleased equals 1.
```

### An order on hold still has a balance

Discovered by the proof: nothing said that an order on hold is unpaid, so
releasing one could not be shown to leave a pending order with a balance.

```rules
Check alwaysOnHoldHasBalance(o of Order) when
  o.status is OnHold implies o.paid is less than o.due.
```

## Story: Reach the shop over HTTP

> As a shopper or as staff, I want one address for each thing I can do to an
> order, so that what I am allowed to send is plain from where I send it.

### An order can be read by anyone who has its address

```rules
Use all of endpoint from "./kinds/endpoint".
Value readRoute of Endpoint equals { method set to Get, path set to "/api/orders/:id", does set to "", as set to "", machine set to reflected }.
```

### Each thing a shopper does to an order has a route of its own, sent as the shopper

```rules
Value addItemRoute of Endpoint equals { method set to Post, path set to "/api/orders/:id/addItem", does set to "addItem", as set to senderName(Shopper), machine set to reflected }.
Value removeItemRoute of Endpoint equals { method set to Post, path set to "/api/orders/:id/removeItem", does set to "removeItem", as set to senderName(Shopper), machine set to reflected }.
Value emptyRoute of Endpoint equals { method set to Post, path set to "/api/orders/:id/empty", does set to "empty", as set to senderName(Shopper), machine set to reflected }.
Value submitRoute of Endpoint equals { method set to Post, path set to "/api/orders/:id/submit", does set to "submit", as set to senderName(Shopper), machine set to reflected }.
Value payRoute of Endpoint equals { method set to Post, path set to "/api/orders/:id/pay", does set to "pay", as set to senderName(Shopper), machine set to reflected }.
Value takeBackRoute of Endpoint equals { method set to Post, path set to "/api/orders/:id/takeBack", does set to "takeBack", as set to senderName(Shopper), machine set to reflected }.
Value cancelRoute of Endpoint equals { method set to Post, path set to "/api/orders/:id/cancel", does set to "cancel", as set to senderName(Shopper), machine set to reflected }.
Value reopenRoute of Endpoint equals { method set to Post, path set to "/api/orders/:id/reopen", does set to "reopen", as set to senderName(Shopper), machine set to reflected }.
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

```rules
Choice PaymentDecision is one of FirstPayment or ReplayPayment or PaymentConflict.
Compute paymentDecision(known of boolean, original of integer, amount of integer) returning PaymentDecision using
  if (not(known)) FirstPayment
  else if (amount is original) ReplayPayment else PaymentConflict.

Compute paymentResponse(decision of PaymentDecision, accepted of boolean) returning integer using
  if (decision is PaymentConflict or not(accepted)) 409 else 200.

Check lawOneDecisionPerPayment(original of integer, amount of integer) when
  paymentDecision(true, original, amount) is not FirstPayment.
```

### Holding an order and releasing it each have a route of their own, sent as staff

```rules
Value holdRoute of Endpoint equals { method set to Post, path set to "/api/orders/:id/hold", does set to "hold", as set to senderName(Staff), machine set to reflected }.
Value releaseRoute of Endpoint equals { method set to Post, path set to "/api/orders/:id/release", does set to "release", as set to senderName(Staff), machine set to reflected }.
```
