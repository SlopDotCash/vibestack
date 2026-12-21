# Todo client

The frontend: one browser tab. It keeps the last copy of the list the server
confirmed, the version of that copy, and a queue of the user's edits that the
server has not answered yet. What the user sees is the queue applied over the
confirmed copy, so an edit shows at once, online or not. The browser page uses
`step` from this spec to update its state: every user action and every message
from the server is an event.

## Domain

### A client holds a confirmed copy, its version, and a queue of unanswered edits

Each queued edit carries the number the client gave it, which the server
uses to recognise a retry. `made` counts the edits the client has numbered.
The client also holds whether it is online, and `refusals` counts the
refusals it was told of.

```rules
Use all of todo from "./todo".

Record Pending has seq of integer, op of Op.
Kind Client means {
  confirmed of List[Todo],
  seen of integer, pending of List[Pending], online of boolean, made of integer, refusals of integer,
}.
```

### A new client is online, has seen version 0 and has nothing queued

Its confirmed copy is empty, and it has numbered no edits and been told of no
refusals.

```rules
Value initial of Client equals
  { confirmed set to List(), seen set to 0, pending set to List(), online set to true, made set to 0, refusals set to 0 }.
```

### What the simulator tries

Five edits, the first versions and sequence numbers, a few lists the server
might send, a few queues, and for the laws a new client and one with an edit
queued.

```rules
Value opValues equals
  Set(Create({ id set to "x", title set to "milk" }))
    .union(Set(Create({ id set to "y", title set to "" })))
    .union(Set(SetDone({ id set to "x", done set to true })))
    .union(Set(Rename({ id set to "x", title set to "eggs" })))
    .union(Set(Remove({ id set to "x" }))).
Value cValues equals
  Set(initial).union(Set({ copy of initial, made set to 2, seen set to 1, pending set to List({ seq set to 2, op set to SetDone({ id set to "x", done set to true }) }) })).
Value seqValues equals Set(1, 2, 3).
Value versionValues equals Set(0, 1, 2, 3).
Value todosValues equals
  Set(List()).union(Set(List({ id set to "x", title set to "milk", done set to false, deleted set to false })))
    .union(Set(List({ id set to "x", title set to "milk", done set to true, deleted set to false }, { id set to "y", title set to "eggs", done set to false, deleted set to true }))).
Value psValues equals
  Set(List()).union(Set(List({ seq set to 1, op set to Create({ id set to "x", title set to "milk" }) })))
    .union(Set(List({ seq set to 1, op set to Create({ id set to "x", title set to "milk" }) }, { seq set to 2, op set to Remove({ id set to "x" }) }))).
```

## Story: Edit the list in the browser

> As a user, I want my edit to show the moment I make it, even when the
> server has not answered yet or I am offline, so that the page never feels
> slow.

A title crosses the browser boundary after leading and trailing whitespace,
including nonbreaking spaces, is trimmed. If that leaves an empty title,
neither Add nor Rename queues an edit. The browser checks each normalized
edit against the visible list. The row stays marked pending until the
server answers, even if the tab is offline.

### The user sees the queued edits applied over the confirmed copy, in order

A removed to-do is not shown.

```rules
Compute view(c of Client) returning List[Todo] using c.pending.foldl(c.confirmed, (acc, p) gives applyOp(acc, p.op)).
Compute visible(c of Client) returning List[Todo] using view(c).select(t gives not(t.deleted)).
```

### An edit the user makes is checked against what they see, numbered and queued

```rules
Check canQueue(c of Client, op of Op) when opAllowed(view(c), op).
Compute queue(c of Client, op of Op) returning Client using
  { copy of c, made set to c.made plus 1, pending set to c.pending.append({ seq set to c.made plus 1, op set to op }) }.
```

### Every queued edit was numbered here, and no two share a number

```rules
Check alwaysEveryQueuedEditWasNumberedHere(c of Client) when
  c.pending.every(p gives p.seq is at least 1 and p.seq is at most c.made).

Check alwaysQueuedEditsHaveDistinctNumbers(c of Client) when
  c.pending.every(p gives c.pending.select(q gives q.seq is p.seq).length() is 1).
```

### The count of numbered edits is never negative

Discovered by the proof: nothing said so, and a client whose count was
negative would give its next edit a number below 1.

```rules
Check alwaysTheEditCountIsNotNegative(c of Client) when c.made is at least 0.
```

### A tab can go offline and back online, and queue edits while offline

Whether an edit is allowed never depends on being online: offline, an edit
is allowed exactly when it would be online, and it joins the queue of a
client that stays offline.

```rules
Check canGoOffline(c of Client) when c.online.
Compute goOffline(c of Client) returning Client using { copy of c, online set to false }.
Check canGoOnline(c of Client) when not(c.online).
Compute goOnline(c of Client) returning Client using { copy of c, online set to true }.

Check sometimesQueuedWhileOffline(c of Client) when not(c.online) and c.pending.length() is at least 2.

Check lawAnEditIsAllowedOfflineExactlyWhenOnline(c of Client, op of Op) when
  canQueue({ copy of c, online set to false }, op) iff canQueue({ copy of c, online set to true }, op).

Check lawAnOfflineEditJoinsTheQueue(c of Client, op of Op) when
  Let after be queue({ copy of c, online set to false }, op)
  not(after.online) and after.pending.length() is c.pending.length() plus 1.
```

## Story: Hear back from the server

> As a user, I want my page to follow the server's answers and other
> people's changes, and to tell me when an edit of mine was refused.

If another tab removes a to-do while this tab is offline, this tab can still
show its queued rename. On reconnect, show the refusal once and remove the row
from both lists. The server keeps the removal and its version. A refused edit
may add one entry to the request log. Replaying that request adds none and
cannot raise the refusal count a second time.

### An answer takes its edit out of the queue

The server answers an edit, accepted or refused, with the list as it now is.

```rules
Compute without(ps of List[Pending], seq of integer) returning List[Pending] using ps.select(p gives p.seq is not seq).
Check waiting(c of Client, seq of integer) when c.pending.some(p gives p.seq is seq).

Check lawAnAnsweredEditLeavesTheQueue(ps of List[Pending], seq of integer) when
  not(without(ps, seq).some(p gives p.seq is seq)).
```

### A copy of the list replaces the confirmed copy only if it is newer

Messages can arrive out of order; an older copy is ignored.

```rules
Compute catchUp(version of integer, todos of List[Todo], c of Client) returning Client using
  if (version is greater than c.seen) { copy of c, confirmed set to todos, seen set to version } else c.

Check stepTheConfirmedVersionNeverGoesBack(before of Client, after of Client) when
  after.seen is at least before.seen.
```

### The confirmed version is never negative

The server's versions start at 0.

```rules
Check alwaysTheConfirmedVersionIsNotNegative(c of Client) when c.seen is at least 0.
```

### The client hears answers and other people's changes only while online

A refusal of an edit that is still queued is counted, so that the page can
tell the user.

```rules
Check canReceiveAck(c of Client, seq of integer, version of integer, todos of List[Todo]) when c.online.
Compute receiveAck(c of Client, seq of integer, version of integer, todos of List[Todo]) returning Client using
  catchUp(version, todos, { copy of c, pending set to without(c.pending, seq) }).

Check canReceiveRefusal(c of Client, seq of integer, version of integer, todos of List[Todo]) when c.online.
Compute receiveRefusal(c of Client, seq of integer, version of integer, todos of List[Todo]) returning Client using
  catchUp(version, todos, {
    copy of c, pending set to without(c.pending, seq), refusals set to c.refusals plus (if (waiting(c, seq)) 1 else 0),
  }).

Check canReceiveSnapshot(c of Client, version of integer, todos of List[Todo]) when c.online.
Compute receiveSnapshot(c of Client, version of integer, todos of List[Todo]) returning Client using catchUp(version, todos, c).
```

### A copy of the list leaves the queue alone

A copy of the list that arrives on its own, not as the answer to an edit,
leaves the queue exactly as it was.

```rules
Check stepASnapshotLeavesTheQueueAlone(before of Client, via of string, after of Client) when
  via is "receiveSnapshot" implies after.pending is before.pending.
```

### A client can catch up after editing, and can be told of a refusal

```rules
Check sometimesCaughtUpAfterEditing(c of Client) when
  c.made is at least 1 and c.pending.length() is 0 and c.seen is at least 1.

Check sometimesRefused(c of Client) when c.refusals is at least 1.
```
