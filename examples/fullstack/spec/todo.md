# Todo list

The shared vocabulary of the to-do application: what a to-do is, which edits
exist, when an edit makes sense and what it does. It has no state of its own;
the server, the client and the whole system import it, so all three apply an
edit in exactly the same way.

## Domain

### A to-do has an id, a title, a done mark and a deleted mark

The id is chosen by the client that creates the to-do, so that a client can
create a to-do while offline and keep editing it before the server has seen
it. A removed to-do stays in the list as a tombstone with `deleted` set, so an
id is never used for a second to-do.

```rules
Record Todo has id of string, title of string, done of boolean, deleted of boolean.
```

### An edit creates a to-do, sets its done mark, renames it or removes it

Each kind of edit carries the id of its to-do and only what it needs besides.
Setting the done mark carries the value to set, not "flip it", so that an
edit applied twice has the same effect as once.

```rules
Choice Op is one of Create({ id of string, title of string }) or SetDone({ id of string, done of boolean }) or Rename({ id of string, title of string }) or Remove({ id of string }).
```

### What the simulator tries

For the laws: edits of every kind, a few to-dos and lists of them.

```rules
Value changeValues equals
  Set(Create({ id set to "x", title set to "milk" }))
    .union(Set(Create({ id set to "y", title set to "" })))
    .union(Set(SetDone({ id set to "x", done set to true })))
    .union(Set(Rename({ id set to "x", title set to "eggs" })))
    .union(Set(Remove({ id set to "x" }))).
Value tValues equals
  Set({ id set to "x", title set to "milk", done set to false, deleted set to false })
    .union(Set({ id set to "x", title set to "eggs", done set to true, deleted set to true })).
Value xsValues equals
  Set(List()).union(Set(List({ id set to "x", title set to "milk", done set to false, deleted set to false })))
    .union(Set(List({ id set to "x", title set to "milk", done set to true, deleted set to false }, { id set to "y", title set to "eggs", done set to false, deleted set to true }))).
```

## Story: Keep a shared list of things to do

> As a member of a household, I want to add things to do, tick them off,
> rename them and remove them, so that everyone sees what is left.

### A to-do can be found by its id

`live` means it is there and not removed.

```rules
Check has(todos of List[Todo], id of string) when todos.some(t gives t.id is id).
Check live(todos of List[Todo], id of string) when todos.some(t gives t.id is id and not(t.deleted)).
```

### A new to-do needs a title and an id never used before; other edits need a live to-do

A rename also needs a title. An id that was removed stays used.

```rules
Check opAllowed(todos of List[Todo], op of Op) when
  match op {
    case Create(x) gives x.title is not "" and not(has(todos, x.id))
    case SetDone(x) gives live(todos, x.id)
    case Rename(x) gives x.title is not "" and live(todos, x.id)
    case Remove(x) gives live(todos, x.id)
  }.
```

### Applying an edit changes only the to-do it names

A new to-do is added at the end, not done. Creating an id that already exists
changes nothing. Setting the done mark sets it to the value the edit carries,
a rename sets the title, and removing sets the deleted mark.

```rules
Compute edit(t of Todo, op of Op) returning Todo using
  match op {
    case Create(x) gives t
    case SetDone(x) gives if (t.id is x.id) { copy of t, done set to x.done } else t
    case Rename(x) gives if (t.id is x.id) { copy of t, title set to x.title } else t
    case Remove(x) gives if (t.id is x.id) { copy of t, deleted set to true } else t
  }.

Compute applyOp(todos of List[Todo], op of Op) returning List[Todo] using
  match op {
    case Create(x) gives if (has(todos, x.id)) todos else todos.append({ id set to x.id, title set to x.title, done set to false, deleted set to false })
    case _ gives todos.listMap(t gives edit(t, op))
  }.
```

## Story: Edits survive being sent twice

> As someone on a bad connection, I want an edit that reaches the server twice
> to count once, so that a retry never undoes or doubles my change.

### Applying an edit to a to-do twice is the same as applying it once

```rules
Check lawEditingTwiceIsEditingOnce(t of Todo, change of Op) when
  edit(edit(t, change), change) is edit(t, change).
```

### Creating a to-do twice adds it once

```rules
Check lawCreatingTwiceAddsOnce(xs of List[Todo], change of Op) when
  match change {
    case Create(x) gives applyOp(applyOp(xs, change), change).length() is applyOp(xs, change).length()
    case _ gives true
  }.
```

### An edit other than a creation never changes the number of to-dos

```rules
Check lawAnEditKeepsTheLength(xs of List[Todo], change of Op) when
  match change {
    case Create(x) gives true
    case _ gives applyOp(xs, change).length() is xs.length()
  }.
```
