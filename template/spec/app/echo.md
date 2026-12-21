# Echo

After greeting someone, the visitor can ask for a reply. The page requests
`/echo/0.json` without credentials or a referrer. It retries a lost answer
once, then offers **Try again**. The model also covers repeated and reordered
copies on the network (`std/net`).

## Story: Hear back

> As a visitor, I want my hello answered even over a network that loses,
> repeats and reorders it, without my name ever leaving the page.

Keep the greeting visible and unchanged while the request is pending.
Announce the wait and disable the active action until this attempt finishes.
A second press cannot start another request. A missing, redirected, malformed,
empty or mismatched reply counts as a loss. The page retries once, then
announces the failure and offers **Try again**. Accept a reply only for the
current greeting and hello number. A late response to an earlier greeting
cannot replace the current reply. The reply can contain any nonempty text
under the server assumption below.

### The page keeps the name typed and what it heard, and has sent one hello or none, of which the network holds copies

Only the hello's number goes on the network: the name is the visitor's own.

```rules
Use net as N from "./net".

Kind SecretName means string.
Record Echo has name of SecretName, sent of integer, net of List[integer], heard of string.

Value initial of Echo equals { name set to "", sent set to 0, net set to List(), heard set to "" }.
Value iValues equals Set(0, 1).
```

### A name can be typed until the hello is sent

```rules
Check canEnter(e of Echo) when e.sent is 0.
Compute enter(e of Echo, name of SecretName) returning Echo using { copy of e, name set to name }.
```

### The page says hello once a name is typed, and again while nothing is in flight and nothing was heard

Of the name, only whether one was typed is let out.

```rules
Check declassifyTyped(name of SecretName) when name is not "".
Check canAsk(e of Echo) when e.sent is 0 and declassifyTyped(e.name).
Compute ask(e of Echo) returning Echo using { copy of e, sent set to 1, net set to N's send(e.net, 0) }.
Check canResend(e of Echo) when e.sent is 1 and e.heard is "" and e.net.length() is 0.
Compute resend(e of Echo) returning Echo using { copy of e, net set to N's send(e.net, 0) }.
```

### The server says something to each hello, but what it says is its own

```rules
Given reply of (integer) gives string.
Check lawTheServerSaysSomething(id of integer) when reply(id) is not "".
```

### The network loses or repeats a copy, or delivers it and the page hears the server's answer

The simulator loses a copy three times as often as it does anything else, so
that hellos are often sent again.

```rules
Check canLose(e of Echo, i of integer) when N's has(e.net, i).
Compute lose(e of Echo, i of integer) returning Echo using { copy of e, net set to N's take(e.net, i) }.
Check canRepeat(e of Echo, i of integer) when N's has(e.net, i).
Compute repeat(e of Echo, i of integer) returning Echo using { copy of e, net set to N's repeat(e.net, i) }.
Check canDeliver(e of Echo, i of integer) when N's has(e.net, i).
Compute deliver(e of Echo, i of integer) returning Echo using { copy of e, heard set to reply(N's at(e.net, i)), net set to N's take(e.net, i) }.
Value weight_lose equals 3.
```

### Only the hello sent is in flight

```rules
Check alwaysOnlyTheHelloIsInFlight(e of Echo) when N's below(e.net, e.sent).
```

### A hello sent is answered

On every run on which the network, while copies are in flight again and
again, delivers one, and the page, while nothing stays in flight and nothing
was heard, sends its hello again.

```rules
Check leadsToHeard(e of Echo, later of Echo) when e.sent is 1 implies later.heard is not "".
Value fair_deliver equals "strong".
Value fair_resend equals "weak".
```

### The page can hear back

```rules
Check sometimesHeard(e of Echo) when e.heard is not "".
```
