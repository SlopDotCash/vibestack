# Assistant

An assistant that takes a request, works through it one action at a time,
and pays a bill on the person's behalf. The turn is an agent loop: a model
chooses each next action. Paying drives a browser through a biller's site.
The person, the model and the outside world each send their own events.

## Domain

### Who sends an event

The person, the model choosing the agent's actions, and the world: websites
and services answering requests. The program knows who sent each event, so
an event never says it.

```rules
Choice Actor is one of Person or Agent or World.
```

### A turn

A turn is idle, planning its next action, asking the person, or done. The
model chooses among six actions, and a turn may take at most four.

```rules
Choice Phase is one of Idle or Planning or Asking or Done.
Choice Choice is one of Lookup or Review or Fill or Pay or Speak or Finish.
Value maxActions equals 4.
```

### The bill and the page

The bill's amount comes from the biller. The browser shows a page that is the
biller's own, a lookalike, or not yet known.

```rules
Choice Page is one of Unknown or Genuine or Lookalike.
Record Bill has amount of integer, reviewed of boolean, paid of boolean.
```

### What the program carries out

The assistant does not speak, type or pay itself. A choice, or the person's
confirmation, returns what the program must carry out beside the new state: a
sentence to say, the saved card typed into a page, or a payment of an amount
submitted on a page.

```rules
Choice Effect is one of Said({ text of string }) or Filled({ page of Page, card of SecretCard }) or Submitted({ page of Page, amount of integer }).
```

### The assistant

What is saved survives a restart: the card, the bill, what was charged, the
last request and the one last answered, queued effects and the last delivery
number. The turn and its budget, the browser page and whether a reply is
awaited (`waiting`) are in memory, so a restart resets them.

```rules
Kind Assistant means {
  phase of Phase, budget of integer, page of Page, waiting of boolean,
  card of SecretCard, bill of Bill, charged of integer, request of integer, answered of integer,
  pending of List[Effect], delivered of integer,
}.

Record Chosen has state of Assistant, out of List[Effect].

Value initial of Assistant equals {
  phase set to Idle, budget set to 0, page set to Unknown, waiting set to false,
  card set to "", bill set to { amount set to 0, reviewed set to false, paid set to false }, charged set to 0, request set to 0, answered set to 0,
  pending set to List(), delivered set to 0,
}.
```

### Payment and restart paths

The person starts a turn, the agent looks up the bill and reviews the reply,
and the person confirms on a genuine page. Repeat that path with a restart
to check that the paid bill survives it.

```rules
Value eval_witness_sometimesPaid equals (
  ("begin", Person), ("choose", Lookup, Agent), ("reply", 1, 5, World),
  ("choose", Review, Agent), ("choose", Pay, Agent), ("load", Genuine, World),
  ("confirm", Person)
).
Value eval_witness_sometimesRestartedAfterPaying equals (
  ("begin", Person), ("choose", Lookup, Agent), ("reply", 1, 5, World),
  ("choose", Review, Agent), ("choose", Pay, Agent), ("load", Genuine, World),
  ("confirm", Person), ("restart", World)
).
```

## Story: Take a turn

> As a person, I want to ask for help and have the assistant work through it
> one step at a time, and always come back to me.

### Only the person starts a turn, and not while one is under way

A turn can start while the assistant is idle (before the first turn, or after
a restart) or once the last turn is done, not while it is planning or asking.
It starts with the whole budget of four actions.

```rules
Check canBegin(s of Assistant, by of Actor) when
  by is Person and (s.phase is Idle or s.phase is Done).

Compute begin(s of Assistant, by of Actor) returning Assistant using
  { copy of s, phase set to Planning, budget set to maxActions }.
```

### The model chooses each action, and each costs one from the turn

Looking the bill up sends a new request. Reviewing checks an amount that has
arrived. Filling queues the saved card to be typed, and only into the biller's
own page.
Paying asks the person, once the bill is reviewed and not yet paid. Speaking
queues a message saying whether the bill is paid yet. A choice that cannot be
carried out still costs one. The turn ends when the model finishes, or when the budget runs out
while planning; a choice that asks the person waits for their answer first.

```rules
Check canChoose(s of Assistant, choice of Choice, by of Actor) when
  by is Agent and s.phase is Planning and s.budget is greater than 0.

Compute queued(out of List[Effect], s of Assistant) returning Assistant using
  { copy of s, pending set to s.pending.concat(out) }.

Compute choose(s of Assistant, choice of Choice, by of Actor) returning Chosen using
  Let t be { copy of s, budget set to s.budget minus 1 }
  Let chosen be
    if (choice is Lookup) { copy of t, request set to t.request plus 1, waiting set to true }
    else if (choice is Review) { copy of t, bill set to { copy of t.bill, reviewed set to t.bill.amount is greater than 0 } }
    else if (choice is Pay) (if (t.bill.reviewed and not(t.bill.paid)) { copy of t, phase set to Asking } else t)
    else if (choice is Finish) { copy of t, phase set to Done }
    else t
  Let out be if (choice is Fill and t.page is Genuine) List(Filled({ page set to t.page, card set to t.card }))
      else if (choice is Speak) List(Said({ text set to if (t.bill.paid) "paid" else "working" }))
      else List()
  Let finished be if (chosen.phase is Planning and chosen.budget is 0) { copy of chosen, phase set to Done } else chosen
  { state set to queued(out, finished), out set to out }.
```

### A turn's budget stays within bounds, and a turn being planned has some left

```rules
Check alwaysBudgetBounded(s of Assistant) when
  0 is at most s.budget and s.budget is at most maxActions and (s.phase is Planning implies s.budget is greater than 0).
```

### Every choice spends the budget

So a turn holds at most four model choices. That planning then ends is the
next rule.

```rules
Check stepChoicesSpendBudget(before of Assistant, via of string, after of Assistant) when
  via is "choose" implies after.budget is less than before.budget.
```

### A turn being planned ends

If the model's choices are not put off for ever, a turn being planned comes
to be asking the person, done, or idle after a restart. Pages loading and
replies arriving cannot hold it in planning. This does not say that the
person answers when asked, or that the biller replies: a turn may wait on
either without end.

```rules
Check leadsToPlanningEnds(s of Assistant, later of Assistant) when
  s.phase is Planning implies later.phase is not Planning.

Value fair_choose equals "weak".
```

### A turn can end

```rules
Check sometimesTurnEnds(s of Assistant) when s.phase is Done.
```

## Story: Look up the bill

> As a person, I want the assistant to fetch my bill from the biller, and
> never to act on an answer that came too late.

### Only the world replies, and only to the request still waiting

A reply to an older request, or one that arrives after the bill is paid, is
refused, and a reply must carry a positive amount. A new amount must be
reviewed again.

```rules
Check canReply(s of Assistant, request of integer, amount of integer, by of Actor) when
  by is World and s.waiting and request is s.request and amount is greater than 0 and not(s.bill.paid).

Compute reply(s of Assistant, request of integer, amount of integer, by of Actor) returning Assistant using
  { copy of s, waiting set to false, answered set to request, bill set to { copy of s.bill, amount set to amount, reviewed set to s.bill.reviewed and amount is s.bill.amount } }.
```

### A reply answers the request that was waiting

```rules
Check stepReplyAnswersWaiting(before of Assistant, via of string, after of Assistant) when
  via is "reply" implies (before.waiting and after.answered is before.request).
```

### The amount changes only when a reply arrives

```rules
Check stepAmountOnlyFromReply(before of Assistant, via of string, after of Assistant) when
  after.bill.amount is not before.bill.amount implies via is "reply".
```

### A bill's amount can arrive

```rules
Check sometimesAmountArrived(s of Assistant) when s.bill.amount is greater than 0.
```

## Story: Pay a bill

> As a person, I want a bill paid only after its amount was checked, only on
> the biller's own site, and only once I say yes.

### The world decides which page the browser shows

```rules
Check canLoad(s of Assistant, by of Actor) when by is World.

Compute load(s of Assistant, page of Page, by of Actor) returning Assistant using { copy of s, page set to page }.
```

### Only the person confirms a payment, and only while asked

The person can confirm only on the biller's own page, for a reviewed bill not
yet paid. Confirming queues submission of the bill's amount on that page. The
turn then goes back to planning, or ends if no budget is left.

```rules
Check canConfirm(s of Assistant, by of Actor) when
  by is Person and s.phase is Asking and s.page is Genuine and s.bill.reviewed and not(s.bill.paid).

Compute confirm(s of Assistant, by of Actor) returning Chosen using
  Let out be List(Submitted({ page set to s.page, amount set to s.bill.amount }))
  { state set to queued(out, { copy of s, phase set to if (s.budget is greater than 0) Planning else Done, bill set to { copy of s.bill, paid set to true }, charged set to s.charged plus 1 }), out set to out }.
```

### Only the person declines a payment

The person can decline only while asked. Declining leaves the bill unpaid.
The turn goes back to planning, or ends if no budget is left.

```rules
Check canDecline(s of Assistant, by of Actor) when by is Person and s.phase is Asking.

Compute decline(s of Assistant, by of Actor) returning Assistant using
  { copy of s, phase set to if (s.budget is greater than 0) Planning else Done }.
```

### A bill is paid only on the biller's own page

The person confirms on that page, and the payment it queues is carried out
(its delivery acknowledged) only while that page is the one showing. A queued
payment waits, and the effects queued behind it with it, while a lookalike or
no known page shows, as after a restart, until the biller's own page loads.

```rules
Check stepPaidOnlyOnGenuine(before of Assistant, via of string, after of Assistant) when
  Let oldest be before.pending.nthOr(0, Said({ text set to "" }))
  ((after.bill.paid and not(before.bill.paid)) implies after.page is Genuine)
    and (via is "acknowledge" implies match oldest {
      case Submitted(p) gives before.page is Genuine and p.page is Genuine
      case _ gives true
    }).
```

### A paid bill was reviewed

```rules
Check alwaysPaidOnlyReviewed(s of Assistant) when s.bill.paid implies s.bill.reviewed.
```

### A reviewed bill has a positive amount

Discovered by the proof: a paid bill with a zero amount otherwise satisfies
the rules, but reviewing it again would erase its reviewed status.

```rules
Check alwaysReviewedHasPositiveAmount(s of Assistant) when
  s.bill.reviewed implies s.bill.amount is greater than 0.
```

### A bill is charged once, and only when the person confirms

```rules
Check alwaysChargedOnce(s of Assistant) when s.charged is (if (s.bill.paid) 1 else 0).

Check stepChargedOnlyOnConfirm(before of Assistant, via of string, after of Assistant) when
  after.charged is not before.charged implies via is "confirm".
```

### A payment is submitted exactly when the bill is charged, for its amount, on the biller's own page

So, with the rule above, a bill is submitted once, and only after the person
confirms.

```rules
Compute submissions(out of List[Effect]) returning integer using
  out.foldl(0, (n, e) gives match e { case Submitted(p) gives n plus 1 case _ gives n }).

Check stepSubmittedWhenCharged(before of Assistant, after of Assistant, out of List[Effect]) when
  submissions(out) is after.charged minus before.charged
    and out.every(e gives match e { case Submitted(p) gives p.page is Genuine and p.amount is after.bill.amount case _ gives true }).
```

### A bill can be paid

```rules
Check sometimesPaid(s of Assistant) when s.bill.paid.
```

## Story: Keep my details safe

> As a person, I want my card details typed only into the biller's own site,
> and nothing secret read aloud.

### Only the person saves a card

The card queued for the page is the one saved when filling was chosen.

```rules
Check canSaveCard(s of Assistant, by of Actor) when by is Person.

Compute saveCard(s of Assistant, card of SecretCard, by of Actor) returning Assistant using { copy of s, card set to card }.
```

### The saved card changes only when the person saves one

```rules
Check stepCardOnlySaved(before of Assistant, via of string, after of Assistant) when
  after.card is not before.card implies via is "saveCard".
```

### A card can be saved

```rules
Check sometimesCardSaved(s of Assistant) when s.card is not "".
```

### Card details go only into the biller's own page

A card fill is queued only for the biller's own page, and carried out (its
delivery acknowledged) only while that page is the one showing. A queued
fill waits, and the effects queued behind it with it, while a lookalike or
no known page shows, as after a restart, until the biller's own page loads.

```rules
Check stepFilledOnlyGenuine(before of Assistant, via of string, after of Assistant, out of List[Effect]) when
  Let oldest be before.pending.nthOr(0, Said({ text set to "" }))
  out.every(e gives match e { case Filled(f) gives f.page is Genuine case _ gives true })
    and (via is "acknowledge" implies match oldest {
      case Filled(f) gives before.page is Genuine and f.page is Genuine
      case _ gives true
    }).
```

### Card details can be filled in

The model can choose to fill while the biller's own page is showing.

```rules
Check sometimesFillable(s of Assistant) when s.phase is Planning and s.page is Genuine.
```

### Nothing secret is said aloud

The card is secret, so `check` refuses the model if the card, or anything
decided by it, can reach what is said, or any other place that is not secret.

```rules
Kind SecretCard means string.
```

### Only whether a card is saved is shown

The person's page may show whether a card is saved, and nothing else of it.

```rules
Check declassifyCardSaved(card of SecretCard) when card is not "".
```

### The model sees nothing secret

What the model is shown to choose its next action: the turn and its budget,
the page, whether a request is waiting, and the bill. `Seen` has no secret
field, so `check` refuses any of its fields that the card could reach.

```rules
Record Seen has phase of Phase, budget of integer, page of Page, waiting of boolean, bill of Bill.

Compute seen(s of Assistant) returning Seen using
  { phase set to s.phase, budget set to s.budget, page set to s.page, waiting set to s.waiting, bill set to s.bill }.
```

## Story: Survive a restart

> As a person, I want a crash in the middle of a task to lose nothing paid or
> promised, and never to pay twice.

### A restart loses what was in memory and keeps what was saved

A crash comes from outside the program, so only the world restarts it. The
request number is saved, so a request after the restart never reuses one from
before it, and a late reply to the old one is refused.

```rules
Check canRestart(s of Assistant, by of Actor) when by is World.

Compute restart(s of Assistant, by of Actor) returning Assistant using
  { copy of s, phase set to Idle, budget set to 0, page set to Unknown, waiting set to false }.
```

### A request number never goes back

```rules
Check stepRequestNeverGoesBack(before of Assistant, via of string, after of Assistant) when
  after.request is at least before.request.
```

### A restart can come after a payment

```rules
Check sometimesRestartedAfterPaying(s of Assistant) when s.phase is Idle and s.bill.paid.
```

## Story: Deliver promised effects after a restart

> As a person, I want a promised payment or other action kept until the
> outside service confirms it, so a crash cannot silently lose it.

### Every emitted effect stays queued until the world acknowledges its delivery number

Effects are delivered oldest first. The next delivery number is one more
than `delivered`; it stays the same across retries and restarts. The outside
service must apply each delivery number at most once within this assistant's
account, and return success when that number was already applied. A card
fill or a payment at the head waits until the page it names, the biller's own,
is the one showing ("Card details go only into the biller's own page", "A bill
is paid only on the biller's own page").

```rules
Value deliveryValues equals Set(1, 2, 3).

Check waitsForTheBillersPage(s of Assistant) when
  Let first be s.pending.nthOr(0, Said({ text set to "" }))
  match first {
    case Filled(f) gives not(s.page is Genuine and f.page is s.page)
    case Submitted(p) gives not(s.page is Genuine and p.page is s.page)
    case _ gives false
  }.

Check canAcknowledge(s of Assistant, delivery of integer, by of Actor) when
  by is World and s.pending.length() is greater than 0 and delivery is s.delivered plus 1 and not(waitsForTheBillersPage(s)).

Compute acknowledge(s of Assistant, delivery of integer, by of Actor) returning Assistant using
  { copy of s, pending set to s.pending.removeAt(0), delivered set to s.delivered plus 1 }.

Check stepEffectsStayQueued(before of Assistant, via of string, after of Assistant, out of List[Effect]) when
  if (via is "acknowledge")
    before.pending.length() is greater than 0 and after.pending is before.pending.tail()
      and after.delivered is before.delivered plus 1 and out.length() is 0
  else after.pending is before.pending.concat(out) and after.delivered is before.delivered.
```

### The number of acknowledged effects is never negative

```rules
Check alwaysDeliveryCountIsNotNegative(s of Assistant) when s.delivered is at least 0.
```

### Queued effects are actions the assistant may promise

A queued message says only "paid" or "working". A queued card fill names the
biller's own page. A queued payment names that page and the paid bill's
positive amount. No more payments wait for delivery than were charged, so at
most one does.

```rules
Check alwaysQueuedEffectsValid(s of Assistant) when
  submissions(s.pending) is at most s.charged and s.pending.every(e gives match e {
    case Said(t) gives t.text is "paid" or t.text is "working"
    case Filled(f) gives f.page is Genuine
    case Submitted(p) gives p.page is Genuine and s.bill.paid and p.amount is s.bill.amount and p.amount is greater than 0
  }).
```

### An effect can await delivery

```rules
Check sometimesDeliveryPending(s of Assistant) when s.pending.length() is greater than 0.
```

### An effect can be acknowledged

```rules
Check sometimesDelivered(s of Assistant) when s.delivered is at least 1.
```
