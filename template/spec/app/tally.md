# Tally

A count of greetings and nothing else. The greeter of [the app](./index.md)
refines it, so every rule here holds of the greeter's count.

## Story: Count greetings

> As a visitor, I want every greeting counted, one at a time.

### A tally starts at zero and counts one greeting at a time

```rules
Record Tally has greetings of integer.

Value initial of Tally equals { greetings set to 0 }.

Compute greet(t of Tally) returning Tally using { greetings set to t.greetings plus 1 }.
```

### A tally is never below zero

```rules
Check alwaysNeverBelowZero(t of Tally) when t.greetings is at least 0.
```
