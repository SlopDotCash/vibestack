# Shared to-do system

The whole application: the server, two browser tabs, and the network between
them. Each part is the machine its own spec defines, used here under a name
(`S` for the server, `C` for a client); this spec adds the network and the
rules that only the whole system can state. The network may lose, repeat
and reorder messages, a tab may go offline at any time, and anyone may send
the server a request in a tab's name.

## Domain

### Messages

A client sends a request carrying one of its queued edits. The server
answers the sender with an acknowledgement or a refusal, and tells the other
client when the list changed. Every answer carries the list and its version.
`client` is the sender of a request and the receiver of everything else. A
forged request names a client but was sent by someone else, who gets the
answer: HTTP answers on the connection the request came in on.

```rules
Use server as S from "./server".
Use client as C from "./client".
Use all of todo from "./todo".

Choice MsgKind is one of Request or Forged or Ack or Refusal or Push.
Record Msg has kind of MsgKind, client of string, seq of integer, op of Op, version of integer, todos of List[Todo].
```

### The system holds the server, clients a and b, the messages in flight, and the history of the list

`history` and `forged` are not part of the running application: one records
the list as it was at every version, so that rules can say which version a
copy is, and the other counts the forged requests sent.

```rules
Kind System means {
  server of S's Server, a of C's Client, b of C's Client, net of List[Msg], history of List[List[Todo]], forged of integer,
}.

Value initial of System equals
  { server set to S's initial, a set to C's initial, b set to C's initial, net set to List(), history set to List(List()), forged set to 0 }.
```

### What the simulator tries

Both clients, the first few positions in the network and sequence numbers,
and five edits. Only `a` and `b` identify tabs accepted by the system's events.

```rules
Value whoValues equals Set("a", "b").
Value iValues equals Set(0, 1, 2).
Value seqValues equals Set(0, 1, 2).
Value opValues equals
  Set(Create({ id set to "x", title set to "milk" }))
    .union(Set(Create({ id set to "y", title set to "eggs" })))
    .union(Set(SetDone({ id set to "x", done set to true })))
    .union(Set(Rename({ id set to "y", title set to "bread" })))
    .union(Set(Remove({ id set to "x" }))).
```

### Paths through the network

For agreement, the tabs create different items. Both see the latest version
before tab A receives its older acknowledgement. One earlier push remains in
flight. For refusal, both tabs create the same item before either sees the
other edit. For a lone user, the second edit completes the item created by
the first.

```rules
Value eval_witness_sometimesBothTabsAgree equals (
  ("act", "a", Create({ id set to "x", title set to "milk" })),
  ("act", "b", Create({ id set to "y", title set to "eggs" })),
  ("serve", 0), ("serve", 0),
  ("deliver", 2), ("deliver", 2), ("deliver", 0)
).
Value eval_witness_sometimesARefusedEdit equals (
  ("act", "a", Create({ id set to "x", title set to "milk" })),
  ("act", "b", Create({ id set to "x", title set to "milk" })),
  ("serve", 0), ("serve", 0), ("deliver", 2)
).
Value eval_witness_sometimesALoneUsersEditsWereAccepted equals (
  ("act", "a", Create({ id set to "x", title set to "milk" })), ("serve", 0), ("deliver", 0),
  ("act", "a", SetDone({ id set to "x", done set to true })), ("serve", 1), ("deliver", 1)
).
```

### Helpers

```rules
Compute clientOf(sys of System, who of string) returning C's Client using if (who is "a") sys.a else sys.b.
Compute withClient(who of string, c of C's Client, sys of System) returning System using
  if (who is "a") { copy of sys, a set to c } else { copy of sys, b set to c }.
Compute other(who of string) returning string using if (who is "a") "b" else "a".
Check isClient(who of string) when who is "a" or who is "b".

Value noOp of Op equals Create({ id set to "", title set to "" }).
Value noMsg of Msg equals { kind set to Push, client set to "", seq set to 0, op set to noOp, version set to -1, todos set to List() }.
Compute msgAt(net of List[Msg], i of integer) returning Msg using if (i is at least 0 and i is less than net.length()) net.nth(i) else noMsg.

Check isRequest(m of Msg) when m.kind is Request or m.kind is Forged.
Compute oldest(c of C's Client) returning C's Pending using
  if (c.pending.length() is greater than 0) c.pending.nth(0) else { seq set to 0, op set to noOp }.

Compute request(who of string, p of C's Pending) returning Msg using
  { kind set to Request, client set to who, seq set to p.seq, op set to p.op, version set to 0, todos set to List() }.
Compute answer(kind of MsgKind, who of string, seq of integer, s of S's Server) returning Msg using
  { kind set to kind, client set to who, seq set to seq, op set to noOp, version set to s.version, todos set to s.todos }.
Compute pastAt(h of List[List[Todo]], v of integer) returning List[Todo] using if (v is at least 0 and v is less than h.length()) h.nth(v) else List().
Check isPast(h of List[List[Todo]], v of integer, todos of List[Todo]) when
  v is at least 0 and v is less than h.length() and pastAt(h, v) is todos.
```

## Story: Edit together, online or not

> As one of two people sharing a list, I want to queue edits while offline
> and retry the oldest unanswered edit while online, so that a bad connection
> does not erase the edits I have queued.

### Only a tab's oldest queued edit can be on its way unanswered

A tab has at most one edit on its way: the next one is sent once the server
has answered the one before. Sending the whole queue at once would let the
network reorder a user's own edits, so that ticking off a to-do could reach
the server before creating it, and be refused.

```rules
Check alwaysOnlyTheOldestQueuedEditIsOnItsWay(sys of System) when
  sys.net.every(m gives m.kind is not Request or S's answered(sys.server, m.client, m.seq)
    or (clientOf(sys, m.client).pending.length() is greater than 0 and m.seq is oldest(clientOf(sys, m.client)).seq)).
```

### A user edit is queued in the tab, and sent at once if the tab is online and has nothing else queued

The edit must make sense on the list the user sees, and only tabs `a` and `b`
act.

```rules
Check canAct(sys of System, who of string, op of Op) when isClient(who) and C's canQueue(clientOf(sys, who), op).
Compute act(sys of System, who of string, op of Op) returning System using
  Let c be clientOf(sys, who)
  Let queued be C's queue(c, op)
  Let sent be
    if (c.online and c.pending.length() is 0) sys.net.append(request(who, { seq set to queued.made, op set to op })) else sys.net
  withClient(who, queued, { copy of sys, net set to sent }).
```

### A tab can go offline, and sends its oldest queued edit when it comes back

```rules
Check canGoOffline(sys of System, who of string) when isClient(who) and C's canGoOffline(clientOf(sys, who)).
Compute goOffline(sys of System, who of string) returning System using withClient(who, C's goOffline(clientOf(sys, who)), sys).

Check canGoOnline(sys of System, who of string) when isClient(who) and C's canGoOnline(clientOf(sys, who)).
Compute goOnline(sys of System, who of string) returning System using
  Let c be clientOf(sys, who)
  Let sent be if (c.pending.length() is greater than 0) sys.net.append(request(who, oldest(c))) else sys.net
  withClient(who, C's goOnline(c), { copy of sys, net set to sent }).
```

### An online tab may send its oldest queued edit again at any time

That is how the next edit goes out after an answer, and how a lost request
or answer is made up for.

```rules
Check canResend(sys of System, who of string) when
  isClient(who) and clientOf(sys, who).online and clientOf(sys, who).pending.length() is greater than 0.
Compute resend(sys of System, who of string) returning System using
  { copy of sys, net set to sys.net.append(request(who, oldest(clientOf(sys, who)))) }.
```

## Story: The server answers every request once

> As the operator, I want the server to apply each edit once however often it
> arrives, to tell the other tab about every change, and to answer a repeated
> request the way it answered the first time.

### The server takes any request off the network and answers it

A request with a number it has answered before is acknowledged again only
if it carries the edit that was accepted under that number, and refused
otherwise. A new request is taken by the server's own `request`, which applies
its edit or refuses it; the system reads the verdict back from the log, as the
HTTP shell does. A change is pushed to the other tab. The answer to a forged
request goes to whoever forged it, not onto the network.

```rules
Compute reply(m of Msg, a of Msg, net of List[Msg]) returning List[Msg] using if (m.kind is Request) net.append(a) else net.

Compute repeatAnswer(m of Msg, rest of List[Msg], sys of System) returning System using
  Let kind be if (S's acceptedAs(sys.server, m.client, m.seq, m.op)) Ack else Refusal
  { copy of sys, net set to reply(m, answer(kind, m.client, m.seq, sys.server), rest) }.

Compute accepted(m of Msg, rest of List[Msg], s of S's Server, sys of System) returning System using
  { copy of sys, server set to s, history set to sys.history.append(s.todos),
    net set to reply(m, answer(Ack, m.client, m.seq, s), rest).append(answer(Push, other(m.client), 0, s)) }.

Compute refused(m of Msg, rest of List[Msg], s of S's Server, sys of System) returning System using
  { copy of sys, server set to s, net set to reply(m, answer(Refusal, m.client, m.seq, s), rest) }.

Compute answerNew(m of Msg, rest of List[Msg], sys of System) returning System using
  Let s be S's request(sys.server, m.client, m.seq, m.op)
  if (S's acceptedAs(s, m.client, m.seq, m.op)) accepted(m, rest, s, sys) else refused(m, rest, s, sys).

Check canServe(sys of System, i of integer) when isRequest(msgAt(sys.net, i)).
Compute serve(sys of System, i of integer) returning System using
  Let m be msgAt(sys.net, i)
  Let rest be sys.net.removeAt(i)
  if (S's answered(sys.server, m.client, m.seq)) repeatAnswer(m, rest, sys) else answerNew(m, rest, sys).
```

### An online tab takes any answer off the network

An answer here is an acknowledgement, a refusal or a push of a change, taken
in any order by the tab it is addressed to.

```rules
Compute receive(m of Msg, c of C's Client) returning C's Client using
  if (m.kind is Ack) C's receiveAck(c, m.seq, m.version, m.todos)
  else if (m.kind is Refusal) C's receiveRefusal(c, m.seq, m.version, m.todos)
  else C's receiveSnapshot(c, m.version, m.todos).

Check canDeliver(sys of System, i of integer) when
  Let m be msgAt(sys.net, i)
  i is at least 0 and i is less than sys.net.length() and not(isRequest(m)) and clientOf(sys, m.client).online.
Compute deliver(sys of System, i of integer) returning System using
  Let m be msgAt(sys.net, i)
  withClient(m.client, receive(m, clientOf(sys, m.client)), { copy of sys, net set to sys.net.removeAt(i) }).
```

### The network may lose or repeat any message

```rules
Check canLose(sys of System, i of integer) when i is at least 0 and i is less than sys.net.length().
Compute lose(sys of System, i of integer) returning System using { copy of sys, net set to sys.net.removeAt(i) }.

Check canDuplicate(sys of System, i of integer) when i is at least 0 and i is less than sys.net.length().
Compute duplicate(sys of System, i of integer) returning System using { copy of sys, net set to sys.net.append(msgAt(sys.net, i)) }.
```

### Anyone may send the server a request in a tab's name

The forger chooses the edit and the number. A number below 1 is never one a
tab gives, so forging it does nothing that forging an unused number does not.

```rules
Check canForge(sys of System, who of string, seq of integer, op of Op) when isClient(who) and seq is at least 1.
Compute forge(sys of System, who of string, seq of integer, op of Op) returning System using
  { copy of sys, forged set to sys.forged plus 1,
    net set to sys.net.append({ kind set to Forged, client set to who, seq set to seq, op set to op, version set to 0, todos set to List() }) }.
```

## Story: The tabs can synchronize with the server

> As one of two people sharing a list, I want my confirmed copy to be a list
> the server really had, with my queued edits shown over it. I want a
> successful synchronization in which both people finish their edits and
> see the server's current list.

### The server and both tabs keep their own state rules

Every `always` rule of the server's spec and of the client's holds of the
server and of each tab in every state of the system.

```rules
Check alwaysEachPartKeepsItsRules(sys of System) when and {
  S's alwaysTheVersionCountsTheChanges(sys.server),
  S's alwaysNoRequestIsAnsweredTwice(sys.server),
  S's alwaysIdsAreUnique(sys.server),
  C's alwaysEveryQueuedEditWasNumberedHere(sys.a),
  C's alwaysQueuedEditsHaveDistinctNumbers(sys.a),
  C's alwaysTheEditCountIsNotNegative(sys.a),
  C's alwaysTheConfirmedVersionIsNotNegative(sys.a),
  C's alwaysEveryQueuedEditWasNumberedHere(sys.b),
  C's alwaysQueuedEditsHaveDistinctNumbers(sys.b),
  C's alwaysTheEditCountIsNotNegative(sys.b),
  C's alwaysTheConfirmedVersionIsNotNegative(sys.b),
}.
```

### No tab is ahead of the server

```rules
Check alwaysNoTabIsAheadOfTheServer(sys of System) when
  sys.a.seen is at most sys.server.version and sys.b.seen is at most sys.server.version.
```

### The history has one list for each version, and the last is the current list

```rules
Check alwaysTheHistoryEndsWithTheCurrentList(sys of System) when
  sys.history.length() is sys.server.version plus 1
    and pastAt(sys.history, sys.server.version) is sys.server.todos.
```

### The history only grows: a step leaves it as it was or adds one list at its end

So the list recorded for an earlier version never changes.

```rules
Check stepTheHistoryOnlyGrows(before of System, after of System) when
  after.history is before.history
    or after.history is before.history.append(pastAt(after.history, before.history.length())).
```

### A tab's confirmed copy is the list exactly as it was at the version the tab has seen

The same holds for every copy on the network.

```rules
Check alwaysEveryCopyIsTheListAtItsVersion(sys of System) when
  isPast(sys.history, sys.a.seen, sys.a.confirmed)
    and isPast(sys.history, sys.b.seen, sys.b.confirmed)
    and sys.net.every(m gives isRequest(m) or isPast(sys.history, m.version, m.todos)).
```

### Both tabs can finish their edits and agree with the server

This is a reachable outcome. The network may lose messages, and no fairness
assumption requires retries or pushes to arrive, so eventual agreement is
not guaranteed.

```rules
Check sometimesBothTabsAgree(sys of System) when and {
  sys.a.made is at least 1, sys.b.made is at least 1,
  sys.a.pending.length() is 0, sys.b.pending.length() is 0,
  sys.a.seen is sys.server.version, sys.b.seen is sys.server.version,
  C's view(sys.a) is C's view(sys.b),
  C's view(sys.a) is sys.server.todos,
}.
```

### A tab can queue edits while offline, and an edit can be refused

A tab's edit is allowed offline exactly when it would be online. Offline, it
joins the tab's queue and nothing is sent. The simulator tries this on the
initial system and on one with an edit already queued.

```rules
Check sometimesQueuedOffline(sys of System) when not(sys.a.online) and sys.a.pending.length() is at least 2.
Check sometimesARefusedEdit(sys of System) when sys.a.refusals plus sys.b.refusals is at least 1.

Value sysValues equals Set(initial).union(Set({ copy of initial, a set to C's queue(C's initial, Create({ id set to "x", title set to "milk" })) })).

Check lawATabCanQueueAnEditWhileOffline(sys of System, who of string, op of Op) when
  Let c be clientOf(sys, who)
  Let off be withClient(who, { copy of c, online set to false }, sys)
  Let after be act(off, who, op)
  and {
    canAct(off, who, op) iff canAct(withClient(who, { copy of c, online set to true }, sys), who, op),
    clientOf(after, who).pending.length() is c.pending.length() plus 1,
    not(clientOf(after, who).online),
    after.net is sys.net,
  }.
```

## Story: Nobody can answer for my edits

> As a user, I want to be told that my edit was saved only if the server
> really applied it, even when someone else sends requests in my name, so
> that an acknowledged edit is never silently lost.

### An acknowledgement of a queued edit means the server applied that very edit

```rules
Check alwaysAnAcknowledgedEditWasApplied(sys of System) when
  sys.net.every(m gives m.kind is not Ack
    or clientOf(sys, m.client).pending.every(p gives p.seq is not m.seq or S's acceptedAs(sys.server, m.client, p.seq, p.op))).
```

### A tab's request carries the edit the tab queued under its number

So a request that arrives again is a retry of the same edit, and a request
in a tab's name with a different edit is not.

```rules
Check alwaysARetryIsTheSameEdit(sys of System) when
  sys.net.every(m gives m.kind is not Request
    or clientOf(sys, m.client).pending.every(p gives p.seq is not m.seq or p.op is m.op)).
```

### Every request, acknowledgement and refusal of a tab belongs to an edit the tab has numbered, and every acknowledgement and refusal to one the server answered

A push of a change carries no number, and a forged request is not the
tab's, so neither belongs to an edit. Discovered by the proof: without it, an
acknowledgement left on the network could carry the number the tab gives its
next edit, and acknowledge that edit before it was sent.

```rules
Check numbered(sys of System, who of string, seq of integer) when
  (who is "a" or who is "b") and seq is at least 1 and seq is at most clientOf(sys, who).made.

Check alwaysEveryMessageBelongsToANumberedEdit(sys of System) when
  sys.net.every(m gives m.kind is Forged or m.kind is Push
    or (numbered(sys, m.client, m.seq) and (m.kind is Request or S's answered(sys.server, m.client, m.seq)))).
```

### A forger can get an edit applied in a tab's name

```rules
Check sometimesAForgedEditWasApplied(sys of System) when
  sys.forged is at least 1 and sys.server.log.some(h gives h.ok and not(numbered(sys, h.client, h.seq))).
```

### The count of forged requests is never negative

Discovered by the proof: a negative count could become zero on a forgery,
incorrectly restoring the guarantee that nobody had forged a request.

```rules
Check alwaysTheForgeryCountIsNotNegative(sys of System) when sys.forged is at least 0.
```

## Story: Editing alone is never refused

> As someone editing the list on my own, I want none of my edits refused,
> however bad my connection, because every edit I make makes sense on the
> list I see.

### A lone user's edit is never refused

A user is alone when the other tab has never made an edit and nobody has
forged a request. Refused means the tab was told of a refusal of an edit it
still had queued, which is what its `refusals` counts.

```rules
Check lone(sys of System, who of string) when clientOf(sys, other(who)).made is 0 and sys.forged is 0.

Check alwaysALoneUsersEditIsNeverRefused(sys of System) when
  (lone(sys, "a") implies sys.a.refusals is 0) and (lone(sys, "b") implies sys.b.refusals is 0).
```

### A lone user can have several edits accepted

The user has made two or more edits and none is left queued; since a lone
user's edit is never refused, every one was acknowledged.

```rules
Check sometimesALoneUsersEditsWereAccepted(sys of System) when
  lone(sys, "a") and sys.a.made is at least 2 and sys.a.pending.length() is 0.
```

### Without forgeries, the network holds no forged request, the server has answered only numbered edits, and of a tab's queued edits only the oldest

Discovered by the proof: it is what lets a new edit, and every edit behind
the oldest, be sure that no answer is waiting for it.

```rules
Check onlyTheOldestAnswered(sys of System, who of string) when
  Let c be clientOf(sys, who)
  c.pending.every(p gives p.seq is oldest(c).seq or not(S's answered(sys.server, who, p.seq))).

Check alwaysWithoutForgeriesOnlyNumberedEditsWereAnswered(sys of System) when
  sys.forged is 0 implies and {
    sys.server.log.every(h gives numbered(sys, h.client, h.seq)),
    onlyTheOldestAnswered(sys, "a"),
    onlyTheOldestAnswered(sys, "b"),
    sys.net.every(m gives m.kind is not Forged),
  }.
```

### A tab is told of a change only after the other tab or a forger made an edit

Discovered by the proof: a lone user's tab hears only answers to its own
edits.

```rules
Check alwaysAPushFollowsAnotherEdit(sys of System) when
  sys.net.every(m gives m.kind is not Push or clientOf(sys, other(m.client)).made is at least 1 or sys.forged is at least 1).
```

### A lone user's tab keeps in step with the server

Discovered by the proof: these are what "never refused" rests on. While a
user is alone, the server has accepted every queued edit it answered, as
that edit; an acknowledgement of the oldest queued edit carries the current
version; once the oldest edit is applied, applying it again changes nothing;
until it is, and whenever nothing is queued, the tab has seen the current
version; a copy on its way to the tab that is newer than the tab's is at the
current version; what the user sees is the server's list with the queued
edits applied; each edit not yet applied makes sense after the ones
before it; and no refusal is on its way for a queued edit.

```rules
Record Plan has ok of boolean, todos of List[Todo].

Compute replay(todos of List[Todo], ps of List[C's Pending]) returning List[Todo] using ps.foldl(todos, (acc, p) gives applyOp(acc, p.op)).

Check allowedInTurn(todos of List[Todo], ps of List[C's Pending]) when
  ps.foldl({ ok set to true, todos set to todos }, (acc, p) gives { ok set to acc.ok and opAllowed(acc.todos, p.op), todos set to applyOp(acc.todos, p.op) }).ok.

Check oldestAnswered(sys of System, who of string) when
  clientOf(sys, who).pending.length() is greater than 0 and S's answered(sys.server, who, oldest(clientOf(sys, who)).seq).

Compute unapplied(sys of System, who of string) returning List[C's Pending] using
  if (oldestAnswered(sys, who)) clientOf(sys, who).pending.tail() else clientOf(sys, who).pending.

Check inStep(sys of System, who of string) when
  Let c be clientOf(sys, who)
  Let s be sys.server
  and {
    c.pending.every(p gives not(S's answered(s, who, p.seq)) or S's acceptedAs(s, who, p.seq, p.op)),
    sys.net.every(m gives m.kind is not Ack or m.client is not who or c.pending.length() is 0 or m.seq is not oldest(c).seq
      or m.version is s.version),
    not(oldestAnswered(sys, who)) or applyOp(s.todos, oldest(c).op) is s.todos,
    oldestAnswered(sys, who) or c.seen is s.version,
    sys.net.every(m gives isRequest(m) or m.client is not who or m.version is at most c.seen or m.version is s.version),
    C's view(c) is replay(s.todos, c.pending),
    allowedInTurn(s.todos, unapplied(sys, who)),
    sys.net.every(m gives m.kind is not Refusal or m.client is not who or not(C's waiting(c, m.seq))),
  }.

Check alwaysALoneUsersTabKeepsInStepWithTheServer(sys of System) when
  (lone(sys, "a") implies inStep(sys, "a")) and (lone(sys, "b") implies inStep(sys, "b")).
```
