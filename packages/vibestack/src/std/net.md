# Network

A network between the parts of a system that may lose, repeat and reorder
what is sent. It ships with the tools: a spec imports it under a name,
`import net as N from "./net"`, keeps the messages it sends in a list of its
own, and puts their positions in that list on the network. Its events then
take a message off the network, at any position, to deliver it or to lose
it, and repeat one.

## Messages in flight

### The network holds the numbers of the messages in flight, oldest first

A message is sent by appending its number. Any message in flight can be the
next to arrive, so the network reorders; taking only the one at position 0
makes it a queue.

```rules
Compute send(flight of List[integer], id of integer) returning List[integer] using flight.append(id).
Check has(flight of List[integer], i of integer) when 0 is at most i and i is less than flight.length().
Compute at(flight of List[integer], i of integer) returning integer using if (has(flight, i)) flight.nth(i) else -1.
```

### A message taken off the network is delivered or lost

Taking it removes that one copy and keeps the others in their order.

```rules
Record Cut has kept of List[integer], k of integer.
Compute take(flight of List[integer], i of integer) returning List[integer] using
  flight.foldl({ kept set to List(), k set to 0 }, (c, id) gives { kept set to if (c.k is i) c.kept else c.kept.append(id), k set to c.k plus 1 }).kept.
```

### A message in flight can be repeated

```rules
Compute repeat(flight of List[integer], i of integer) returning List[integer] using if (has(flight, i)) flight.append(flight.nth(i)) else flight.
```

## What a system can rely on

### Only messages that were sent are in flight

A system that numbers its messages from 0 states this of its network as an
`always` rule, `N::below(s.net, s.sent.length())`, and proves its transitions
keep it with these laws: a proof file calls `net_lawTakingStaysBelow_ensures(…)`
and the others as it would a law of any spec it imports.

```rules
Check below(flight of List[integer], n of integer) when flight.every(id gives 0 is at most id and id is less than n).
Check lawABoundCanGrow(flight of List[integer], n of integer) when
  below(flight, n) implies below(flight, n plus 1).
Check lawSendingStaysBelow(flight of List[integer], id of integer, n of integer) when
  (below(flight, n) and 0 is at most id and id is less than n) implies below(send(flight, id), n).
Check lawTakingStaysBelow(flight of List[integer], i of integer, n of integer) when
  below(flight, n) implies below(take(flight, i), n).
Check lawRepeatingStaysBelow(flight of List[integer], i of integer, n of integer) when
  below(flight, n) implies below(repeat(flight, i), n).
Check lawWhatIsAtAPositionIsBelow(flight of List[integer], i of integer, n of integer) when
  (below(flight, n) and has(flight, i)) implies (0 is at most at(flight, i) and at(flight, i) is less than n).
```

### Taking a message leaves one fewer in flight

```rules
Check lawTakingRemovesOne(flight of List[integer], i of integer) when
  has(flight, i) implies take(flight, i).length() is flight.length() minus 1.
```
