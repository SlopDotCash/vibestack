# Dashboard arithmetic

The small calculations behind the dashboard's promises: the number a new task
row receives, when a task's owners hear about a change, which due-date reminder
is next, and where a page of a list begins. Whole numbers only.
`spec/tracker.md` imports it. The chat endpoint checks request freshness
before paging through a project's tasks.

## Story: An ID is never issued twice

> As a team member who mentions task numbers in chat, I want a number to
> stand for one task forever, so that an old message never leads to another task.

### A new number is above the stored counter and above every number seen

The caller must pass as `seen` every number in the spreadsheet and every
number a link refers to, dangling links included, and as `stored` the highest
number ever handed out, which survives row deletions.

```rules
Compute nextNumber(seen of List[integer], stored of integer) returning integer using
  seen.foldl(stored, (top, x) gives if (x is greater than top) x else top) plus 1.

Check lawNextIsAboveTheCounter(seen of List[integer], stored of integer) when
  nextNumber(seen, stored) is greater than stored.

Check lawNextIsAboveEverythingSeen(seen of List[integer], stored of integer) when
  seen.every(x gives nextNumber(seen, stored) is greater than x).
```

## Story: Owners hear about an edit once it has settled

> As a task owner, I want to hear about a change only once the editing has
> paused, so that a burst of small edits becomes a single message.

### An edit is due when it is unannounced and has been quiet for the whole debounce period

```rules
Check editIsDue(updatedAt of integer, notifiedAt of integer, at of integer, debounce of integer) when
  updatedAt is greater than notifiedAt and at minus updatedAt is at least debounce.

Check lawAnAnnouncedEditIsNeverDue(updatedAt of integer, at of integer, debounce of integer) when
  not(editIsDue(updatedAt, updatedAt, at, debounce)).

Check lawAFreshEditIsNotDue(updatedAt of integer, notifiedAt of integer, debounce of integer) when
  debounce is greater than 0 implies not(editIsDue(updatedAt, notifiedAt, updatedAt, debounce)).
```

## Story: A due date is reminded about once

> As a task owner, I want one heads-up a few days before a due date and one
> on the date itself, so that I am reminded without being pestered.

### A reminder that was sent is not sent again, and each goes out only at its distance from the due date

`left` counts the days until the due date; a negative value means overdue. A
reminder for the day itself that was missed still goes out up to `lateDays`
days afterwards.

```rules
Choice Reminder is one of NoReminder or DueToday or DueSoon.

Compute reminderFor(left of integer, lateDays of integer, soonDays of integer, toldDue of boolean, toldSoon of boolean) returning Reminder using
  if (left is at most 0 and left is at least 0 minus lateDays and not(toldDue)) DueToday
  else if (left is at least 1 and left is at most soonDays and not(toldSoon)) DueSoon
  else NoReminder.

Check lawNothingIsRepeated(left of integer, lateDays of integer, soonDays of integer, toldDue of boolean, toldSoon of boolean) when
  (toldDue implies reminderFor(left, lateDays, soonDays, toldDue, toldSoon) is not DueToday)
    and (toldSoon implies reminderFor(left, lateDays, soonDays, toldDue, toldSoon) is not DueSoon).

Check lawDueTodayMeansOnOrAfterTheDay(left of integer, lateDays of integer, soonDays of integer, toldDue of boolean, toldSoon of boolean) when
  reminderFor(left, lateDays, soonDays, toldDue, toldSoon) is DueToday implies (left is at most 0 and left is at least 0 minus lateDays).

Check lawDueSoonMeansAhead(left of integer, lateDays of integer, soonDays of integer, toldDue of boolean, toldSoon of boolean) when
  reminderFor(left, lateDays, soonDays, toldDue, toldSoon) is DueSoon implies (left is at least 1 and left is at most soonDays).
```

## Story: A list page never comes up empty

> As someone paging through tasks in the chat app, I want an outdated "next
> page" button to show the final page, so that I never get an empty list.

### A page starts inside the list: an existing page where it is, a page beyond the end at the final page

A page number beyond the end, because the list got shorter after the button
was shown, falls back to the final page. A page number of 0 or below gives the
first page.

```rules
Compute pageStart(total of integer, page of integer, pageSize of integer) returning integer using
  if (total is at most 0 or page is at most 0 or pageSize is at most 0) 0
  else if (page times pageSize is less than total) page times pageSize
  else ((total minus 1) divided by pageSize) times pageSize.

Check lawAPageStartsInsideTheList(total of integer, page of integer, pageSize of integer) when
  (total is greater than 0 and pageSize is at least 1) implies (pageStart(total, page, pageSize) is at least 0 and pageStart(total, page, pageSize) is less than total).

Check lawAnExistingPageIsNotMoved(total of integer, page of integer, pageSize of integer) when
  (page is at least 0 and pageSize is at least 1 and page times pageSize is less than total) implies pageStart(total, page, pageSize) is page times pageSize.

Check lawAPageBeyondTheEndIsTheFinalPage(total of integer, page of integer, pageSize of integer) when
  (total is greater than 0 and pageSize is at least 1 and page times pageSize is at least total)
    implies (pageStart(total, page, pageSize) plus pageSize is at least total and pageStart(total, page, pageSize) modulo pageSize is 0).
```

## Story: Only recent requests are accepted

> As the operator, I want a request from the chat app accepted only when its
> timestamp is near the current time, so that a recorded request cannot be
> replayed once the window has passed.

### A request is fresh within the window, either way

```rules
Check isFresh(at of integer, stamp of integer, window of integer) when
  at minus stamp is at most window and stamp minus at is at most window.

Check lawAnOldRequestIsRefused(at of integer, stamp of integer, window of integer) when
  at minus stamp is greater than window implies not(isFresh(at, stamp, window)).
```
