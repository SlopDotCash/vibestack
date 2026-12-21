# One project's sheet

The tasks of one project and the people responsible for them. Everything is
stored in a shared spreadsheet that anyone may edit directly, so changes come
from two kinds of writer: the dashboard, which checks its edits, and a person
editing the spreadsheet, who is not checked. Task numbers are plain integers
here (task `#12` is 12) and time is counted in ticks.

## Domain

### Tasks, owners and notes

Each task lists its owners, the tasks it waits on (its parents) and the tasks
linked to it as related. Children are derived from parents and not stored. A
note is a single message to a single person. `by` names the editor an
announced edit came from and is empty for a reminder. `authorIsMember`
distinguishes a current member from a former member or the spreadsheet
editor, even when their names coincide. Notes retain that distinction as
it stood when they were sent.

```rules
Use all of kernel from "./kernel".

Choice Status is one of Blocked or Review or Todo or Doing or Done.
Choice Writer is one of App or Sheet or Fix or Clock or Notifier.
Kind Task means {
  id of integer, status of Status, owners of List[string], parents of List[integer], related of List[integer], due of integer,
  updatedAt of integer, updatedBy of string, authorIsMember of boolean, notifiedAt of integer, toldSoon of List[integer], toldDue of List[integer],
}.
Choice NoteKind is one of Update or Soon or Today.
Record Note has kind of NoteKind, task of integer, to of string, version of integer, at of integer, by of string, authorIsMember of boolean.
Record Tracker has tasks of List[Task], owners of List[string], lastId of integer, now of integer, sent of List[Note], last of Writer.
```

### A new project starts with its team and no tasks

The names are an example.

```rules
Value initial of Tracker equals
  { tasks set to List(), owners set to List("ana", "ben", "cal"), lastId set to 0, now set to 0, sent set to List(), last set to Clock }.
```

### Timing

A tick is 12 hours, so a day lasts 2 ticks. An edit is announced once 3 ticks
pass without further changes. Reminders are sent up to 3 days early, and a
missed reminder for the day itself up to 2 days late.

```rules
Value debounce equals 3.
Value ticksPerDay equals 2.
Value soonDays equals 3.
Value lateDays equals 2.
Compute today(at of integer) returning integer using at divided by ticksPerDay.
```

### What the simulator tries

Four task numbers, the three team members and one misspelling, and a few
small spreadsheets that between them show every kind of problem.
Clock and notifier steps are sampled more often so a quiet period can pass
before another edit resets it.

```rules
Value idValues equals Set(1, 2, 3, 4).
Value otherValues equals idValues.
Value ownerValues equals Set("ana", "ben", "cal", "ama").
Value byValues equals ownerValues.
Value nameValues equals ownerValues.
Value weight_tick equals 5.
Value weight_notify equals 5.

Value sValues equals
  Let blank be {
    id set to 1, status set to Todo, owners set to List("ana"), parents set to List(), related set to List(), due set to 0,
    updatedAt set to 0, updatedBy set to "ana", authorIsMember set to true, notifiedAt set to -1, toldSoon set to List(), toldDue set to List(),
  }
  Set(
    initial,
    { copy of initial, lastId set to 2, tasks set to List(
      { copy of blank, related set to List(2) },
      { copy of blank, id set to 2, parents set to List(1), related set to List(1) }) },
    { copy of initial, lastId set to 1, tasks set to List({ copy of blank, owners set to List("ama"), parents set to List(5), related set to List(6) }) },
    { copy of initial, lastId set to 1, tasks set to List({ copy of blank, parents set to List(1), related set to List(1) }) },
    { copy of initial, lastId set to 2, tasks set to List(
      { copy of blank, parents set to List(2), related set to List(2) },
      { copy of blank, id set to 2, parents set to List(1) }) },
  ).
```

### Notification paths

Ana creates a task for Ben. Three quiet ticks let the edit announcement
through. For a task due tomorrow, the first pass can send an early reminder
and a pass two ticks later can send the reminder for the due day.

```rules
Value eval_witness_sometimesAnOwnerIsToldOfAnEdit equals (
  ("create", "ana"), ("addOwner", 1, "ben", "ana"),
  ("tick", "ana"), ("tick", "ana"), ("tick", "ana"), ("notify", "ana")
).
Value eval_witness_sometimesAHeadsUpGoesOut equals (
  ("create", "ana"), ("addOwner", 1, "ben", "ana"), ("setDue", 1, 1, "ana"),
  ("notify", "ana")
).
Value eval_witness_sometimesADueDayReminderGoesOut equals (
  ("create", "ana"), ("addOwner", 1, "ben", "ana"), ("setDue", 1, 1, "ana"),
  ("notify", "ana"), ("tick", "ana"), ("tick", "ana"), ("notify", "ana")
).
```

### Small helpers

```rules
Check hasTask(s of Tracker, id of integer) when s.tasks.some(t gives t.id is id).
Compute add(xs of List[integer], x of integer) returning List[integer] using if (xs.includes(x)) xs else xs.append(x).
Compute drop(xs of List[integer], x of integer) returning List[integer] using xs.select(y gives y is not x).
Compute addName(xs of List[string], x of string) returning List[string] using if (xs.includes(x)) xs else xs.append(x).
Compute dropName(xs of List[string], x of string) returning List[string] using xs.select(y gives y is not x).
Compute distinctNames(xs of List[string]) returning List[string] using
  xs.foldl(List(), (acc, x) gives if (acc.includes(x)) acc else acc.append(x)).
Compute touched(t of Task, editor of string, at of integer, member of boolean) returning Task using
  { copy of t, updatedAt set to at, updatedBy set to editor, authorIsMember set to member }.
```

## Story: See what is wrong with the data

> As the person keeping a project tidy, I want each broken reference shown
> together with a fix, so that direct spreadsheet edits do not silently
> degrade the data.

### Everything a task depends on, however far back

A task that names itself is flagged as a separate problem, so links to itself
are skipped here. The search runs once for each task in the spreadsheet,
which is enough rounds to find every ancestor.

```rules
Compute parentsOfAll(s of Tracker, ids of List[integer]) returning List[integer] using
  s.tasks.select(t gives ids.includes(t.id))
    .foldl(List(), (acc, t) gives acc.concat(t.parents.select(p gives p is not t.id and not(acc.includes(p))))).

Compute ancestors(s of Tracker, id of integer) returning List[integer] using
  s.tasks.foldl(parentsOfAll(s, List(id)), (acc, t) gives acc.concat(parentsOfAll(s, acc).select(p gives not(acc.includes(p))))).
```

### The problems of one task

An owner who is not a member of the project; a parent or related task that is
missing; a task that waits on or is related to itself; a chain of dependencies
that loops back to the task; a related link that the other task does not link
back.

```rules
Choice Code is one of UnknownOwner or UnknownParent or UnknownRelated or SelfParent or SelfRelated or Cycle or OneSided.
Record Problem has code of Code, task of integer, ref of integer, name of string.

Check linksBack(s of Tracker, other of integer, id of integer) when
  s.tasks.some(t gives t.id is other and t.related.includes(id)).

Compute problemsOf(s of Tracker, t of Task) returning List[Problem] using
  t.owners.select(o gives not(s.owners.includes(o))).listMap(o gives { code set to UnknownOwner, task set to t.id, ref set to 0, name set to o })
    .concat(t.parents.select(p gives p is not t.id and not(hasTask(s, p))).listMap(p gives { code set to UnknownParent, task set to t.id, ref set to p, name set to "" }))
    .concat(t.related.select(r gives r is not t.id and not(hasTask(s, r))).listMap(r gives { code set to UnknownRelated, task set to t.id, ref set to r, name set to "" }))
    .concat(if (t.parents.includes(t.id)) List({ code set to SelfParent, task set to t.id, ref set to t.id, name set to "" }) else List())
    .concat(if (t.related.includes(t.id)) List({ code set to SelfRelated, task set to t.id, ref set to t.id, name set to "" }) else List())
    .concat(if (ancestors(s, t.id).includes(t.id)) List({ code set to Cycle, task set to t.id, ref set to t.id, name set to "" }) else List())
    .concat(t.related.select(r gives r is not t.id and hasTask(s, r) and not(linksBack(s, r, t.id))).listMap(r gives { code set to OneSided, task set to t.id, ref set to r, name set to "" })).

Compute problems(s of Tracker) returning List[Problem] using
  s.tasks.foldl(List(), (acc, t) gives acc.concat(problemsOf(s, t))).
```

### The warning list is empty exactly when the data is well formed

Well formed, stated directly: each owner is a member, each link leads to an
existing task, no task links to itself, no dependency chain loops, and each
related link is mirrored. This holds of every spreadsheet, not only of those
the dashboard can reach.

```rules
Check wellFormed(s of Tracker) when
  s.tasks.every(t gives and {
    t.owners.every(o gives s.owners.includes(o)),
    t.parents.every(p gives hasTask(s, p)),
    t.related.every(r gives hasTask(s, r)),
    not(t.parents.includes(t.id)),
    not(t.related.includes(t.id)),
    not(ancestors(s, t.id).includes(t.id)),
    t.related.every(r gives linksBack(s, r, t.id)),
  }).

Check lawTheWarningListIsTheTruth(s of Tracker) when
  (problems(s).length() is 0) iff wellFormed(s).
```

## Story: Edit through the dashboard

> As a team member, I want to edit tasks from the chat app or the web
> dashboard and be stopped when an edit would break a reference, so that the
> dashboard itself never damages the data.

### Only a project member can edit through the dashboard

Every edit made through the dashboard is sent by a signed-in person, and is
refused unless that person is on the project's team. A hand edit, the clock
and the notifier are not checked for who sent them.

```rules
Check isMember(s of Tracker, name of string) when s.owners.includes(name).
```

### A task edited through the dashboard is signed by a member

After any edit through the dashboard, each task either carries a signature
(when and by whom it was last updated) that a task of the same number had
before the edit, or is signed by someone who is on the team after the edit.
The rule does not say which member signs, nor that only the edited task's
signature changes: it rules out an edit through the dashboard leaving a task
signed by someone outside the team. A fix, a hand edit and the notifier are
not edits through the dashboard. This rule sees only signatures, so deleting
a task, renaming or removing a person, and a fix are kept to members by their
guards alone.

```rules
Check keepsItsSignature(before of Tracker, t of Task) when
  before.tasks.some(b gives b.id is t.id and b.updatedAt is t.updatedAt and b.updatedBy is t.updatedBy).

Check stepADashboardEditIsSignedByAMember(before of Tracker, after of Tracker) when
  after.last is App implies after.tasks.every(t gives keepsItsSignature(before, t) or isMember(after, t.updatedBy)).
```

### Only a hand edit can make the data worse

An edit made through the dashboard never introduces a problem, even when the
data is already broken. Neither do the clock, the notifier or a fix.

```rules
Check sameProblem(a of Problem, b of Problem) when
  a.code is b.code and a.task is b.task and a.ref is b.ref and a.name is b.name.

Check addsNoProblem(before of Tracker, after of Tracker) when
  Let old be problems(before)
  problems(after).every(p gives old.some(q gives sameProblem(p, q))).

Check stepOnlyAHandEditCorrupts(before of Tracker, after of Tracker) when
  after.last is not Sheet implies addsNoProblem(before, after).
```

### A new task gets a number that was never issued and that nothing points at

Otherwise a dangling reference left by a direct edit, or an old message
mentioning a deleted task, would suddenly refer to the new task.

```rules
Compute numbersInUse(s of Tracker) returning List[integer] using
  s.tasks.foldl(List(), (acc, t) gives acc.append(t.id).concat(t.parents).concat(t.related)).

Check canCreate(s of Tracker, by of string) when isMember(s, by).

Compute create(s of Tracker, by of string) returning Tracker using
  Let id be nextNumber(numbersInUse(s), s.lastId)
  { copy of s, last set to App, lastId set to id, tasks set to s.tasks.append({
    id set to id, status set to Todo, owners set to List(), parents set to List(), related set to List(), due set to 0,
    updatedAt set to s.now, updatedBy set to by, authorIsMember set to true, notifiedAt set to -1, toldSoon set to List(), toldDue set to List(),
  }) }.

Check stepANewNumberIsUnreferenced(before of Tracker, after of Tracker) when
  after.tasks.every(t gives hasTask(before, t.id) or not(numbersInUse(before).includes(t.id))).
```

### Task numbers are unique, and the counter is never negative and never below a task number

```rules
Check alwaysTaskNumbersAreUnique(s of Tracker) when
  s.tasks.every(a gives s.tasks.select(b gives b.id is a.id).length() is 1).

Check alwaysTheCounterCoversEveryTask(s of Tracker) when
  s.lastId is at least 0 and s.tasks.every(t gives t.id is at most s.lastId).
```

### The counter never goes back, and a number is never reissued

```rules
Check stepTheCounterNeverGoesBack(before of Tracker, after of Tracker) when
  after.lastId is at least before.lastId.

Check stepANumberIsNeverReissued(before of Tracker, after of Tracker) when
  after.tasks.every(t gives before.tasks.some(b gives b.id is t.id) or t.id is greater than before.lastId).
```

### Status and due date can be changed on any task that exists

```rules
Check canSetStatus(s of Tracker, id of integer, status of Status, by of string) when isMember(s, by) and hasTask(s, id).

Compute setStatus(s of Tracker, id of integer, status of Status, by of string) returning Tracker using
  { copy of s, last set to App, tasks set to s.tasks.listMap(t gives if (t.id is id) touched({ copy of t, status set to status }, by, s.now, true) else t) }.

Check canSetDue(s of Tracker, id of integer, due of integer, by of string) when isMember(s, by) and hasTask(s, id).

Compute setDue(s of Tracker, id of integer, due of integer, by of string) returning Tracker using
  { copy of s, last set to App, tasks set to s.tasks.listMap(t gives if (t.id is id) touched({ copy of t, due set to due }, by, s.now, true) else t) }.
```

### An owner added through the dashboard must be a project member

A misspelled name that is already in the cell may remain until someone fixes
it.

```rules
Check canAddOwner(s of Tracker, id of integer, owner of string, by of string) when
  isMember(s, by) and hasTask(s, id) and s.owners.includes(owner).

Compute addOwner(s of Tracker, id of integer, owner of string, by of string) returning Tracker using
  { copy of s, last set to App, tasks set to s.tasks.listMap(t gives if (t.id is id) touched({ copy of t, owners set to addName(t.owners, owner) }, by, s.now, true) else t) }.

Check canRemoveOwner(s of Tracker, id of integer, owner of string, by of string) when isMember(s, by) and hasTask(s, id).

Compute removeOwner(s of Tracker, id of integer, owner of string, by of string) returning Tracker using
  { copy of s, last set to App, tasks set to s.tasks.listMap(t gives if (t.id is id) touched({ copy of t, owners set to dropName(t.owners, owner) }, by, s.now, true) else t) }.
```

### A parent must exist and must not already depend on the task

The parent must be another task. Any parent link can be removed, including one
to a missing task or to the task itself.

```rules
Check canAddParent(s of Tracker, id of integer, other of integer, by of string) when
  isMember(s, by) and hasTask(s, id) and hasTask(s, other) and id is not other and not(ancestors(s, other).includes(id)).

Compute addParent(s of Tracker, id of integer, other of integer, by of string) returning Tracker using
  { copy of s, last set to App, tasks set to s.tasks.listMap(t gives if (t.id is id) touched({ copy of t, parents set to add(t.parents, other) }, by, s.now, true) else t) }.

Check canRemoveParent(s of Tracker, id of integer, other of integer, by of string) when isMember(s, by) and hasTask(s, id).

Compute removeParent(s of Tracker, id of integer, other of integer, by of string) returning Tracker using
  { copy of s, last set to App, tasks set to s.tasks.listMap(t gives if (t.id is id) touched({ copy of t, parents set to drop(t.parents, other) }, by, s.now, true) else t) }.
```

### Related is written on both tasks at once

A link is added only to another task that exists. Only the task the person
edits counts as edited, so the other task's owners are not told. Any related link can be removed, including one to a missing
task or to the task itself.

```rules
Check canRelate(s of Tracker, id of integer, other of integer, by of string) when
  isMember(s, by) and hasTask(s, id) and hasTask(s, other) and id is not other.

Compute relate(s of Tracker, id of integer, other of integer, by of string) returning Tracker using
  { copy of s, last set to App, tasks set to s.tasks.listMap(t gives
    if (t.id is id) touched({ copy of t, related set to add(t.related, other) }, by, s.now, true)
    else if (t.id is other) { copy of t, related set to add(t.related, id) }
    else t) }.

Check canUnrelate(s of Tracker, id of integer, other of integer, by of string) when isMember(s, by) and hasTask(s, id).

Compute unrelate(s of Tracker, id of integer, other of integer, by of string) returning Tracker using
  { copy of s, last set to App, tasks set to s.tasks.listMap(t gives
    if (t.id is id) touched({ copy of t, related set to drop(t.related, other) }, by, s.now, true)
    else if (t.id is other) { copy of t, related set to drop(t.related, id) }
    else t) }.
```

### Deleting a task through the dashboard removes every link to it

```rules
Check canDeleteTask(s of Tracker, id of integer, by of string) when isMember(s, by) and hasTask(s, id).

Compute deleteTask(s of Tracker, id of integer, by of string) returning Tracker using
  { copy of s, last set to App, tasks set to s.tasks.select(t gives t.id is not id)
    .listMap(t gives { copy of t, parents set to drop(t.parents, id), related set to drop(t.related, id) }) }.
```

### Renaming or removing a person through the dashboard rewrites every cell that names them

A person can be renamed only to a name no team member has. Renaming a person
removes duplicate names from every owners cell, even if the new name had
already been entered there directly. It also renames them as the author of
each task's last edit: every task they last edited is signed with the name
that joined the team, and every other task keeps its author, so they are
still not told of their own edits and no one else is left out instead.
Removing a person takes them off the team and out of every owners cell.
Their recorded author name stays, with `authorIsMember` set to false, so
reusing that name does not suppress another member's notifications. A later
rename changes author names only for current members.

```rules
Check canRenameOwner(s of Tracker, owner of string, name of string, by of string) when
  isMember(s, by) and s.owners.includes(owner) and not(s.owners.includes(name)).

Compute renameOwner(s of Tracker, owner of string, name of string, by of string) returning Tracker using
  { copy of s, last set to App,
    owners set to s.owners.listMap(o gives if (o is owner) name else o),
    tasks set to s.tasks.listMap(t gives { copy of t,
      owners set to distinctNames(t.owners.listMap(o gives if (o is owner) name else o)),
      updatedBy set to if (t.authorIsMember and t.updatedBy is owner) name else t.updatedBy }) }.

Check stepARenamedPersonSignsTheirEditsUnderTheNewName(before of Tracker, via of string, after of Tracker) when
  via is "renameOwner" implies after.tasks.every(t gives before.tasks.some(b gives b.id is t.id and
    (if (b.authorIsMember and isMember(before, b.updatedBy) and not(isMember(after, b.updatedBy)))
       isMember(after, t.updatedBy) and not(isMember(before, t.updatedBy))
     else t.updatedBy is b.updatedBy))).

Check canDeleteOwner(s of Tracker, owner of string, by of string) when isMember(s, by) and s.owners.includes(owner).

Compute deleteOwner(s of Tracker, owner of string, by of string) returning Tracker using
  { copy of s, last set to App, owners set to dropName(s.owners, owner),
    tasks set to s.tasks.listMap(t gives { copy of t, owners set to dropName(t.owners, owner),
      authorIsMember set to t.authorIsMember and t.updatedBy is not owner }) }.
```

## Story: Edit the spreadsheet directly

> As someone who prefers working in the spreadsheet, I want to edit it
> directly, mistakes included, and have the dashboard take it and point out
> what needs fixing.

### A hand edit is accepted whatever it says

Any name may be entered as an owner, including one already present, and any
number as a link. Rows may be removed, leaving references to them dangling,
and a person may be removed from the team, leaving their name in owners cells;
each task they last edited keeps their name as its editor, with
`authorIsMember` false, as when the dashboard removes them. Rows are added only through the dashboard. The task number and bookkeeping
columns (last edit, last announcement, reminders sent) are protected from
direct edits; when a hand edit to a row arrives, the system records the time,
and `sheet` as the editor, with `authorIsMember` false. Every current owner
is eligible for its announcement, including a member named `sheet`.

```rules
Check canHandAddOwner(s of Tracker, id of integer, name of string) when hasTask(s, id).

Compute handAddOwner(s of Tracker, id of integer, name of string) returning Tracker using
  { copy of s, last set to Sheet, tasks set to s.tasks.listMap(t gives if (t.id is id) touched({ copy of t, owners set to t.owners.append(name) }, "sheet", s.now, false) else t) }.

Check canHandAddParent(s of Tracker, id of integer, other of integer) when hasTask(s, id).

Compute handAddParent(s of Tracker, id of integer, other of integer) returning Tracker using
  { copy of s, last set to Sheet, tasks set to s.tasks.listMap(t gives if (t.id is id) touched({ copy of t, parents set to add(t.parents, other) }, "sheet", s.now, false) else t) }.

Check canHandAddRelated(s of Tracker, id of integer, other of integer) when hasTask(s, id).

Compute handAddRelated(s of Tracker, id of integer, other of integer) returning Tracker using
  { copy of s, last set to Sheet, tasks set to s.tasks.listMap(t gives if (t.id is id) touched({ copy of t, related set to add(t.related, other) }, "sheet", s.now, false) else t) }.

Check canHandDeleteTask(s of Tracker, id of integer) when hasTask(s, id).

Compute handDeleteTask(s of Tracker, id of integer) returning Tracker using
  { copy of s, last set to Sheet, tasks set to s.tasks.select(t gives t.id is not id) }.

Check canHandDeleteOwner(s of Tracker, owner of string) when s.owners.includes(owner).

Compute handDeleteOwner(s of Tracker, owner of string) returning Tracker using
  { copy of s, last set to Sheet, owners set to dropName(s.owners, owner),
    tasks set to s.tasks.listMap(t gives { copy of t, authorIsMember set to t.authorIsMember and t.updatedBy is not owner }) }.
```

### A hand edit can leave a problem behind

```rules
Check sometimesTheDataHasAProblem(s of Tracker) when s.last is Sheet and problems(s).length() is greater than 0.
```

### A one-click fix removes a problem and adds none

Only a member of the team can apply a fix, and a fix does not change who last
edited a task. A fix is picked by its position in the warning list; a
position outside the list is refused, and so is a loop, which has no
automatic fix because someone must decide which link to remove. An owner who
is not a member is removed from the owners cell. Every other problem is fixed
by deleting the faulty link, except a one-sided related link, which is fixed
by adding the missing link on the other task. A fix leaves fewer problems than before and adds
none, and sometimes a fix clears the list.

```rules
Value noProblem of Problem equals { code set to Cycle, task set to 0, ref set to 0, name set to "" }.

Compute problemAt(s of Tracker, index of integer) returning Problem using
  Let found be problems(s)
  if (index is at least 0 and index is less than found.length()) found.nth(index) else noProblem.

Check canFix(s of Tracker, index of integer, by of string) when
  isMember(s, by) and problemAt(s, index).code is not Cycle.

Compute fix(s of Tracker, index of integer, by of string) returning Tracker using
  Let p be problemAt(s, index)
  { copy of s, last set to Fix, tasks set to s.tasks.listMap(t gives
    if (p.code is OneSided and t.id is p.ref) { copy of t, related set to add(t.related, p.task) }
    else if (t.id is not p.task) t
    else if (p.code is UnknownOwner) { copy of t, owners set to dropName(t.owners, p.name) }
    else if (p.code is UnknownParent or p.code is SelfParent) { copy of t, parents set to drop(t.parents, p.ref) }
    else if (p.code is UnknownRelated or p.code is SelfRelated) { copy of t, related set to drop(t.related, p.ref) }
    else t) }.

Check stepAFixRemovesAProblem(before of Tracker, after of Tracker) when
  after.last is Fix implies problems(after).length() is less than problems(before).length().

Check sometimesAProblemIsFixed(s of Tracker) when s.last is Fix and problems(s).length() is 0.
```

## Story: Be told what changed and what is due

> As a task owner, I want a message when another person changes my task, a
> few days ahead of its due date and on the date itself, each exactly once.

### Time passes

```rules
Compute tick(s of Tracker) returning Tracker using { copy of s, last set to Clock, now set to s.now plus 1 }.
```

### One pass of the notifier sends everything that is due and records that it was sent

An edit is announced to the task's owners who are project members, apart from
the current member who made it. A hand edit is announced with `sheet` as its
editor and reaches every such owner. An edit by a former member also reaches
every current owner, including someone who now uses that former name. When two people
edit a task within the quiet period, only the last of them is left out.
Deleting a task, renaming or removing a person, and a fix are not announced.
A reminder goes to all such owners. A finished task, or one without a due date
(a due date of 0 or less), gets no reminder.

```rules
Compute knownOwners(s of Tracker, t of Task) returning List[string] using distinctNames(t.owners.select(o gives s.owners.includes(o))).

Check updateIsDue(t of Task, at of integer) when editIsDue(t.updatedAt, t.notifiedAt, at, debounce).

Compute reminder(t of Task, at of integer) returning Reminder using
  if (t.status is Done or t.due is at most 0) NoReminder
  else reminderFor(t.due minus today(at), lateDays, soonDays, t.toldDue.includes(t.due), t.toldSoon.includes(t.due)).

Compute notesFor(s of Tracker, t of Task) returning List[Note] using
  (if (updateIsDue(t, s.now))
     knownOwners(s, t).select(o gives not(t.authorIsMember) or o is not t.updatedBy).listMap(o gives { kind set to Update, task set to t.id, to set to o, version set to t.updatedAt, at set to s.now, by set to t.updatedBy, authorIsMember set to t.authorIsMember })
   else List())
    .concat(if (reminder(t, s.now) is DueSoon) knownOwners(s, t).listMap(o gives { kind set to Soon, task set to t.id, to set to o, version set to t.due, at set to s.now, by set to "", authorIsMember set to false }) else List())
    .concat(if (reminder(t, s.now) is DueToday) knownOwners(s, t).listMap(o gives { kind set to Today, task set to t.id, to set to o, version set to t.due, at set to s.now, by set to "", authorIsMember set to false }) else List()).

Compute recorded(t of Task, at of integer) returning Task using
  { copy of t,
    notifiedAt set to if (updateIsDue(t, at)) t.updatedAt else t.notifiedAt,
    toldSoon set to if (reminder(t, at) is DueSoon) t.toldSoon.append(t.due) else t.toldSoon,
    toldDue set to if (reminder(t, at) is DueToday) t.toldDue.append(t.due) else t.toldDue }.

Record Notified has state of Tracker, out of List[Note].

Compute notify(s of Tracker) returning Notified using
  Let notes be s.tasks.foldl(List(), (acc, t) gives acc.concat(notesFor(s, t)))
  { state set to { copy of s, last set to Notifier, sent set to s.sent.concat(notes), tasks set to s.tasks.listMap(t gives recorded(t, s.now)) }, out set to notes }.
```

### A pass sends exactly the notes it records

The notes a pass of the notifier hands to the shell to post are the ones it
adds to the record of what was sent, in the same order. No other change
sends anything or changes that record. The record is written before anything is posted, so a note
is recorded as sent whether or not the chat app takes it.

```rules
Check stepAPassSendsWhatItRecords(before of Tracker, via of string, after of Tracker, out of List[Note]) when
  after.sent is before.sent.concat(out) and (via is "notify" or out.length() is 0).
```

### No one is told of their own edit

A notification skips its author while that author is still a member.
Former authors and spreadsheet edits retain their recorded labels without
excluding a current member who happens to use the same name.

```rules
Check alwaysNoOneIsToldOfTheirOwnEdit(s of Tracker) when
  s.sent.every(n gives (n.kind is Update and n.authorIsMember) implies n.to is not n.by).
```

### Owners hear about an edit only after the quiet period

```rules
Check alwaysAnEditIsAnnouncedAfterTheQuietPeriod(s of Tracker) when
  s.sent.every(n gives n.kind is Update implies n.at minus n.version is at least debounce).

Check sometimesAnOwnerIsToldOfAnEdit(s of Tracker) when s.sent.some(n gives n.kind is Update).
```

### Nothing is sent twice

Each settled version of an edit is announced to each person once. Each kind of
reminder goes to each person once per due date, even when the date is changed and later
changed back, because the spreadsheet keeps every date already reminded for.

Discovered by simulation: when a name appeared twice in an owners cell, the
notifier sent that person an identical message twice. The notifier now treats
each cell as a set of people, in which each name is listed once.

```rules
Check alwaysNothingIsSentTwice(s of Tracker) when
  s.sent.every(a gives s.sent.select(b gives a.kind is b.kind and a.task is b.task and a.to is b.to and a.version is b.version).length() is 1).

Check lawEachNameIsListedOnce(xs of List[string]) when
  distinctNames(xs).every(o gives distinctNames(xs).select(x gives x is o).length() is 1).
```

### Every note sent is recorded on its task

A note only ever names a task number no higher than the last one issued, and
while that task exists it records the note: an announced edit is no newer than the task's last
announced version, and a reminder's date is among the dates already reminded
for, ahead or on the day.

Discovered by the proof: without it, "Nothing is sent twice" can be broken by
the notifier from a state that satisfies every other rule, one where a note for
a task was sent but the task does not record it, so the same note goes out again.

```rules
Check alwaysWhatWasSentIsRecorded(s of Tracker) when
  s.sent.every(n gives n.task is at most s.lastId and s.tasks.every(t gives t.id is n.task implies and {
    n.kind is Update implies n.version is at most t.notifiedAt,
    n.kind is Soon implies t.toldSoon.includes(n.version),
    n.kind is Today implies t.toldDue.includes(n.version),
  })).
```

### Reminders go out at the right distance from the due date

A heads-up goes out 1 to `soonDays` days before the due date, and a due-day
reminder on the day or up to `lateDays` days after it. Both kinds of reminder
do go out.

```rules
Check alwaysRemindersAreTimely(s of Tracker) when
  s.sent.every(n gives and {
    n.kind is Today implies (n.version is at most today(n.at) and today(n.at) minus n.version is at most lateDays),
    n.kind is Soon implies (n.version minus today(n.at) is at least 1 and n.version minus today(n.at) is at most soonDays),
  }).

Check sometimesADueDayReminderGoesOut(s of Tracker) when s.sent.some(n gives n.kind is Today).

Check sometimesAHeadsUpGoesOut(s of Tracker) when s.sent.some(n gives n.kind is Soon).
```

### The bookkeeping never runs ahead of the clock

A task's last announced version is never newer than its last edit, and its
last edit is never later than now.

```rules
Check alwaysTheBookkeepingIsSane(s of Tracker) when
  s.tasks.every(t gives t.notifiedAt is at most t.updatedAt and t.updatedAt is at most s.now).
```

### The clock never reads below zero

Discovered by the proof: without it, "The bookkeeping never runs ahead of the
clock" can be broken by creating a task in a state whose clock is negative,
since a new task counts as never announced and so is announced before it was
written.

```rules
Check alwaysTheClockIsNeverNegative(s of Tracker) when s.now is at least 0.
```
