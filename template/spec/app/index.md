# App

What the application in `apps/app` does: it greets a person by name, says
hello, and counts the greetings. What it says is in [Words](./words.md); as
far as counting goes it is a [Tally](./tally.md). [Echo](./echo.md) is how a
visitor can ask for a reply without sending the name over the network.

## Story: Say hello

> As a visitor, I want to type my name, or open a link with it, and be
> greeted, so that I know the page heard me.

### A greeter holds the last name it greeted and how many greetings it gave

It starts with no name and no greetings. A name comes typed into the page or
in the link the page was opened with, which the program knows from where it
read it, never from the event.

```rules
Use tally as T from "./tally".
Use all of words from "./words".

Choice Via is one of Typed or Linked.
Record Greeter has name of string, count of integer.
Record Greeted has state of Greeter, out of List[Said].

Value initial of Greeter equals { name set to "", count set to 0 }.
Value nameValues equals Set("", "Ada", "Grace").
```

### Only a name that is not empty can be greeted, and a link greets only a name not greeted last

Greeting a name remembers it, counts one more greeting and says hello to it.
Opening the same link again, as a reload does, greets no one.

```rules
Check canGreet(g of Greeter, name of string, by of Via) when name is not "" and (by is Typed or name is not g.name).

Compute greet(g of Greeter, name of string, by of Via) returning Greeted using
  { state set to { name set to name, count set to g.count plus 1 }, out set to List(hello(name)) }.
```

### Once someone has been greeted, the greeter holds a name

```rules
Check alwaysGreetedHasName(g of Greeter) when g.count is greater than 0 implies g.name is not "".
```

### The number of greetings is never negative

Discovered by proof: the initial count is zero and each greeting adds one,
so a saved negative count cannot represent a history of this greeter.

```rules
Check alwaysCountIsNonnegative(g of Greeter) when g.count is at least 0.
```

### Every step adds exactly one greeting

```rules
Check stepCountsOne(before of Greeter, after of Greeter) when after.count is before.count plus 1.
```

### Every step says hello to the name it greeted, once

```rules
Check stepSaysHello(before of Greeter, after of Greeter, out of List[Said]) when out is List(hello(after.name)).
```

### A greeting is for the name it was given

Whoever the greeter greeted before, and however the name came, a greeting
holds the name given to it.

```rules
Check lawGreetsTheNameGiven(g of Greeter, name of string, by of Via) when greet(g, name, by).state.name is name.
```

### The greeter can give a second greeting

At least two greetings in all, to the same name or to different ones.

```rules
Check sometimesGreetedTwice(g of Greeter) when g.count is at least 2.
```

### As a tally, a greeter is its count

```rules
Compute refinesT(g of Greeter) returning T's Tally using { greetings set to g.count }.
```
