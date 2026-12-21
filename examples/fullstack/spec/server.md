# Todo server

The backend: one shared list of to-dos behind an HTTP API. Every request
names the client that sent it and that client's sequence number for it, so a
request that arrives twice, because the client retried after a lost reply,
is recognised, provided it carries the same edit. The server answers each
request once and remembers the answer and the edit it answered. Every
accepted edit raises the version by one, even if it leaves the list unchanged;
clients use the version to tell an old copy of the list from a newer one.

## Domain

### The server holds the list, its version and a log of every request it answered

Each entry of the log records the client, the number, the edit the request
carried and whether it was accepted, so that a later request with the same
number can be told apart from a retry.

```rules
Use all of todo from "./todo".

Record Answered has client of string, seq of integer, op of Op, ok of boolean.
Kind Server means {
  todos of List[Todo],
  version of integer,
  log of List[Answered],
}.
```

### A new server has an empty list at version 0

```rules
Value initial of Server equals { todos set to List(), version set to 0, log set to List() }.
```

### What the simulator tries

Two clients, the first three sequence numbers of each, and an edit of every
kind: the creation of either of two to-dos, the second without a title and so
always refused, and each other kind on the first.

```rules
Value clientValues equals Set("a", "b").
Value seqValues equals Set(1, 2, 3).
Value opValues equals
  Set(Create({ id set to "x", title set to "milk" }))
    .union(Set(Create({ id set to "y", title set to "" })))
    .union(Set(SetDone({ id set to "x", done set to true })))
    .union(Set(Rename({ id set to "x", title set to "eggs" })))
    .union(Set(Remove({ id set to "x" }))).
```

## Story: Change the list over HTTP

> As a client of the API, I want to create, tick off, rename and remove
> to-dos with one request each, so that the browser never has to send the
> whole list.

### The log tells which requests were answered, and with which edit each was accepted

A request the log already holds is not applied again. It is a retry only if
it carries the edit the log records for its client and number: the shell
answers it as accepted only if that edit was accepted, and refuses a request
that reuses a number for a different edit.

```rules
Check answered(s of Server, client of string, seq of integer) when
  s.log.some(h gives h.client is client and h.seq is seq).

Check acceptedAs(s of Server, client of string, seq of integer, op of Op) when
  s.log.some(h gives h.client is client and h.seq is seq and h.ok and h.op is op).
```

### A new request whose edit makes sense is applied, raising the version by one

New means the log holds no request with its client and number. The request is
logged as accepted, with its edit.

```rules
Check allows(s of Server, client of string, seq of integer, op of Op) when
  not(answered(s, client, seq)) and opAllowed(s.todos, op).

Compute commit(client of string, s of Server, seq of integer, op of Op) returning Server using
  { todos set to applyOp(s.todos, op), version set to s.version plus 1, log set to s.log.append({ client set to client, seq set to seq, op set to op, ok set to true }) }.
```

### A new request whose edit does not make sense is refused, which is logged with its edit and changes nothing else

Such as ticking off a to-do another client has just removed.

```rules
Compute refusal(client of string, s of Server, seq of integer, op of Op) returning Server using
  { copy of s, log set to s.log.append({ client set to client, seq set to seq, op set to op, ok set to false }) }.
```

### Every new request is answered by applying its edit if it makes sense and refusing it if not

The edit and the list alone decide which: a client cannot ask for refusal.
A request the log already holds is not taken again; the shell answers it from
the log.

```rules
Check canRequest(s of Server, client of string, seq of integer) when not(answered(s, client, seq)).
Compute request(s of Server, client of string, seq of integer, op of Op) returning Server using
  if (allows(s, client, seq, op)) commit(client, s, seq, op) else refusal(client, s, seq, op).
```

### The version counts the changes

A change here means one accepted edit, including setting a field to its
current value. Refused requests and retries do not increment the version.

```rules
Check alwaysTheVersionCountsTheChanges(s of Server) when
  s.version is s.log.select(h gives h.ok).length().
```

### No request is answered twice

```rules
Check alwaysNoRequestIsAnsweredTwice(s of Server) when
  s.log.every(a gives s.log.select(b gives b.client is a.client and b.seq is a.seq).length() is 1).
```

### Each request is logged once and raises the version by at most one

```rules
Check stepEachRequestRaisesTheVersionByAtMostOne(before of Server, after of Server) when
  after.log.length() is before.log.length() plus 1
    and (after.version is before.version or after.version is before.version plus 1).
```

### Two clients can both change the list, and a server that has accepted a change can also hold a refusal

The refusal is asked of a server that has also accepted an edit, before or
after it, so that it is not witnessed by a server that only ever refuses.

```rules
Check sometimesTwoClientsChangedIt(s of Server) when
  s.log.some(h gives h.client is "a" and h.ok) and s.log.some(h gives h.client is "b" and h.ok).

Check sometimesARefusal(s of Server) when s.log.some(h gives not(h.ok)) and s.version is at least 1.
```

## Story: A to-do keeps its id for ever

> As a user who mentions a to-do by its id, I want an id to stand for one
> to-do only, even after it is removed, so that an old link never leads to a
> different to-do.

### No two to-dos share an id

```rules
Check alwaysIdsAreUnique(s of Server) when
  s.todos.every(t gives s.todos.select(u gives u.id is t.id).length() is 1).
```

### A to-do is never taken out of the list, and a removed one stays removed

```rules
Check stepNoToDoIsForgotten(before of Server, after of Server) when
  before.todos.every(t gives after.todos.some(u gives u.id is t.id and (u.deleted or not(t.deleted)))).
```

### A to-do can be removed, leaving a tombstone

```rules
Check sometimesATombstone(s of Server) when s.todos.some(t gives t.deleted).
```

## Story: Reach the server over HTTP

> As the page, the program around it or a tool that speaks to the server, I
> want one address for each thing the server does, so that what is sent where
> is written once.

### Each change to the list is posted to one address

```rules
Use all of endpoint from "./kinds/endpoint".
Value eventsRoute of Endpoint equals { method set to Post, path set to "/api/events", does set to "request", as set to "", machine set to reflected }.
```

### The list is read, and followed as it changes, at addresses of their own

```rules
Value snapshotRoute of Endpoint equals { method set to Get, path set to "/api/snapshot", does set to "", as set to "", machine set to reflected }.
Value streamRoute of Endpoint equals { method set to Get, path set to "/api/stream", does set to "", as set to "", machine set to reflected }.
```
