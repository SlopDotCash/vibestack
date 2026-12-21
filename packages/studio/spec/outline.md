# The outline of one spec

The studio shows one spec at a time as an outline: its title and
introduction, then its stories in order, each with its rules in order. Every
change a person makes is an event on that outline, and the page offers only
the events the outline allows. Text arrives whole: the page sends a heading
as it was typed, trimmed, and a body as a Markdown block, and the outline
keeps each as it is.

## Domain

### A story and its rules

Each story and rule has a number, given when it is added and kept while it
moves, and the key it had on disk when the spec was loaded, or none if it
was added here. The number tells the page which story or rule is which; the
key tells the agent what each one was.

```rules
Record Rule has id of integer, title of string, body of string, origin of string.
Record Story has id of integer, title of string, body of string, origin of string, rules of List[Rule].
Record Outline has title of string, body of string, stories of List[Story], counter of integer.
```

### A new spec's outline is empty

A spec on disk is loaded as an outline that keeps every rule below.

```rules
Value initial of Outline equals { title set to "", body set to "", stories set to List(), counter set to 1 }.
```

### Positions

A story is found by its position in the outline, and a rule by its story's
position and its own.

```rules
Value noRule of Rule equals { id set to 0, title set to "", body set to "", origin set to "" }.
Value noStory of Story equals { id set to 0, title set to "", body set to "", origin set to "", rules set to List() }.
Compute storyAt(o of Outline, s of integer) returning Story using o.stories.nthOr(s, noStory).
Check hasStory(o of Outline, s of integer) when 0 is at most s and s is less than o.stories.length().
Check hasRule(o of Outline, s of integer, r of integer) when hasStory(o, s) and 0 is at most r and r is less than storyAt(o, s).rules.length().

Note `xs` with `x` placed at position `at`, or after the last if `at` is past it. Until `x` is placed, what is built
Note so far is exactly as long as the position of the next item.
Compute storiesWith(xs of List[Story], at of integer, x of Story) returning List[Story] using
  Let placed be xs.foldl(List(), (acc, y) gives if (acc.length() is at) acc.append(x).append(y) else acc.append(y))
  if (at is less than xs.length()) placed else placed.append(x).

Compute rulesWith(xs of List[Rule], at of integer, x of Rule) returning List[Rule] using
  Let placed be xs.foldl(List(), (acc, y) gives if (acc.length() is at) acc.append(x).append(y) else acc.append(y))
  if (at is less than xs.length()) placed else placed.append(x).

Compute storiesReplaced(xs of List[Story], s of integer, x of Story) returning List[Story] using storiesWith(xs.removeAt(s), s, x).
```

### What the simulator tries

```rules
Value sValues equals Set(-1, 0, 1, 2).
Value rValues equals Set(-1, 0, 1).
Value destValues equals Set(0, 1, 2).
Value atValues equals Set(0, 1, 2, 3).
Value titleValues equals Set("", "Pay", "Ship").
Value bodyValues equals Set("", "As a shopper").
Value originValues equals Set("", "## Story: Pay").
```

## Story: Shape the outline

> As a spec author, I want to add, rename, remove and reorder the stories of
> a spec, so that it tells them in the order I mean.

### The spec's title and introduction can be changed

```rules
Compute retitle(o of Outline, title of string, body of string) returning Outline using { copy of o, title set to title, body set to body }.
```

### A story can be added anywhere, empty or with the text it had elsewhere

A story moved here from another spec arrives with its text and its key, and
its rules follow one at a time.

```rules
Check canAddStory(o of Outline, at of integer) when 0 is at most at and at is at most o.stories.length().
Compute addStory(o of Outline, at of integer, title of string, body of string, origin of string) returning Outline using
  { copy of o, stories set to storiesWith(o.stories, at, { id set to o.counter, title set to title, body set to body, origin set to origin, rules set to List() }), counter set to o.counter plus 1 }.
```

### A story's heading and text can be changed

```rules
Check canEditStory(o of Outline, s of integer) when hasStory(o, s).
Compute editStory(o of Outline, s of integer, title of string, body of string) returning Outline using
  { copy of o, stories set to storiesReplaced(o.stories, s, { copy of storyAt(o, s), title set to title, body set to body }) }.
```

### Removing a story removes its rules with it

```rules
Check canRemoveStory(o of Outline, s of integer) when hasStory(o, s).
Compute removeStory(o of Outline, s of integer) returning Outline using { copy of o, stories set to o.stories.removeAt(s) }.
```

### A story can be moved to any position, and its rules move with it

```rules
Check canMoveStory(o of Outline, s of integer, dest of integer) when hasStory(o, s) and hasStory(o, dest).
Compute moveStory(o of Outline, s of integer, dest of integer) returning Outline using
  { copy of o, stories set to storiesWith(o.stories.removeAt(s), dest, storyAt(o, s)) }.
```

### Only retitling changes the spec's title and introduction

```rules
Check stepHeadChangesOnlyByRetitling(before of Outline, via of string, after of Outline) when
  via is not "retitle" implies (after.title is before.title and after.body is before.body).
```

### An outline can hold several stories, each with rules

```rules
Check sometimesSeveralStoriesWithRules(o of Outline) when
  o.stories.length() is at least 2 and o.stories.every(x gives x.rules.length() is at least 1).
```

## Story: Group rules under stories

> As a spec author, I want to add, rename, remove and reorder the rules of a
> story, and move a rule to another story, so that each story holds the
> rules it implies.

### A rule can be added anywhere in a story, empty or with the text it had elsewhere

```rules
Check canAddRule(o of Outline, s of integer, at of integer) when hasStory(o, s) and 0 is at most at and at is at most storyAt(o, s).rules.length().
Compute addRule(o of Outline, s of integer, at of integer, title of string, body of string, origin of string) returning Outline using
  Let st be storyAt(o, s)
  { copy of o, stories set to storiesReplaced(o.stories, s, { copy of st, rules set to rulesWith(st.rules, at, { id set to o.counter, title set to title, body set to body, origin set to origin }) }), counter set to o.counter plus 1 }.
```

### A rule's heading and body can be changed

The body is the rule's prose and its Quint blocks, as Markdown.

```rules
Check canEditRule(o of Outline, s of integer, r of integer) when hasRule(o, s, r).
Compute editRule(o of Outline, s of integer, r of integer, title of string, body of string) returning Outline using
  Let st be storyAt(o, s)
  Let rule be st.rules.nthOr(r, noRule)
  { copy of o, stories set to storiesReplaced(o.stories, s, { copy of st, rules set to rulesWith(st.rules.removeAt(r), r, { copy of rule, title set to title, body set to body }) }) }.
```

### A rule can be removed

```rules
Check canRemoveRule(o of Outline, s of integer, r of integer) when hasRule(o, s, r).
Compute removeRule(o of Outline, s of integer, r of integer) returning Outline using
  Let st be storyAt(o, s)
  { copy of o, stories set to storiesReplaced(o.stories, s, { copy of st, rules set to st.rules.removeAt(r) }) }.
```

### A rule can be moved to any position of any story, keeping its number and key

`at` is the rule's position in the story it moves to, counted without it.

```rules
Check canMoveRule(o of Outline, s of integer, r of integer, dest of integer, at of integer) when
  hasRule(o, s, r) and hasStory(o, dest) and 0 is at most at
  and at is at most storyAt(o, dest).rules.length() minus (if (dest is s) 1 else 0).
Compute moveRule(o of Outline, s of integer, r of integer, dest of integer, at of integer) returning Outline using
  Let st be storyAt(o, s)
  Let rule be st.rules.nthOr(r, noRule)
  Let without be storiesReplaced(o.stories, s, { copy of st, rules set to st.rules.removeAt(r) })
  Let target be without.nthOr(dest, noStory)
  { copy of o, stories set to storiesReplaced(without, dest, { copy of target, rules set to rulesWith(target.rules, at, rule) }) }.
```

### A new story or rule takes a number no story or rule has

Every story and rule has a number below the counter, and the counter never
goes back, so the counter, which a new story or rule takes, is above every
number in use.

```rules
Check numberedBelow(x of Story, c of integer) when
  1 is at most x.id and x.id is less than c and x.rules.every(y gives 1 is at most y.id and y.id is less than c).
Check alwaysNumberedBelowTheCounter(o of Outline) when
  o.counter is at least 1 and o.stories.every(x gives numberedBelow(x, o.counter)).
Check stepCounterNeverGoesBack(before of Outline, after of Outline) when after.counter is at least before.counter.
```

### A move keeps the number of stories and of rules

```rules
Compute ruleCount(o of Outline) returning integer using o.stories.foldl(0, (n, x) gives n plus x.rules.length()).
Check stepMovesKeepEverything(before of Outline, via of string, after of Outline) when
  (via is "moveStory" or via is "moveRule") implies
    (after.stories.length() is before.stories.length() and ruleCount(after) is ruleCount(before)).
```

## Story: Review a proposed rule

> As a spec author, I want to see how my wording changes an existing controlled
> rule, including the inputs for which its decision changes, before I decide
> whether to edit it.

### A proposal reviews one saved rule and leaves its source and approvals intact

Submit only a saved rule, its allowed symbols, the selected components and
the wording I enter. With no reply or model, show the offline request. I can
inspect either a pasted reply or an explicitly chosen local model. If the
source changed, the wording is empty or I gave two providers, refuse. Show
unanswered questions, terms and assumptions next to both readings, the
corresponding clauses and the actual accepted and refused examples. Nothing
in a reply accepts or publishes a rule.

```rules
Check reviewAvailable(matchesBase of boolean, hasWords of boolean, hasReply of boolean, hasModel of boolean) when
  matchesBase and hasWords and not(hasReply and hasModel).

Check lawReviewNeedsOneSource(matchesBase of boolean, hasWords of boolean, hasReply of boolean, hasModel of boolean) when
  reviewAvailable(matchesBase, hasWords, hasReply, hasModel) implies
    (matchesBase and hasWords and (not(hasReply) or not(hasModel))).
```

### A decision applies only the reviewed meaning to the same saved owner

Show the original English and each changed clause with the file, line and
stable rule ID. Show imported definitions, contract annotations, controls,
assumptions, changed examples and outstanding proof work. A changed example
shows both decisions and their effects. An inspected rule is still unaccepted.
A projected version 2 action is read-only. A generated annotation never owns
a rule.

Apply only a complete version 1 comparison I explicitly confirm against the
same saved source, bindings, inputs and approval ledger. Reopen a changed
base as a conflict. Rebase prepares a fresh comparison and clears confirmation.
Reject dismisses the change. Cancel interrupts a pending request. Both leave
my files in place. Help me continue offline if a provider is unavailable.
Keep private wording out of logs and generated pages. No decision signs off
the result or accepts a proof obligation.

```rules
Check applyReviewed(matchesBase of boolean, isAuthor of boolean, isComplete of boolean, isConfirmed of boolean) when
  matchesBase and isAuthor and isComplete and isConfirmed.

Check rebaseReview(matchesBase of boolean, isAuthor of boolean) when not(matchesBase) and isAuthor.
Check rejectReview(isOpen of boolean) when isOpen.
Check cancelReview(inProgress of boolean) when inProgress.

Check lawRebasedReviewNeedsFreshConfirmation(matchesBase of boolean, isAuthor of boolean, isComplete of boolean) when
  rebaseReview(matchesBase, isAuthor) implies
    (not(applyReviewed(matchesBase, isAuthor, isComplete, true)) and
     not(applyReviewed(true, isAuthor, isComplete, false))).

Check lawReviewProtectsOwner(matchesBase of boolean, isAuthor of boolean, isComplete of boolean, isConfirmed of boolean) when
  applyReviewed(matchesBase, isAuthor, isComplete, isConfirmed) implies
    (matchesBase and isAuthor and isComplete and isConfirmed).
```

## Story: Publish only what reads as a spec

> As a spec author, I want the studio to stop me publishing a spec whose
> headings would be read differently from what I see, so that what the agent
> and the checks read is what I wrote.

### Every story and rule needs a heading, unique where it is

A story's heading is its key in the spec, and a rule's is its key within its
story, so two that share one would be read as one. While a person types, the
outline lets a heading be empty or repeat another; the page publishes a spec
only when this holds of it.

```rules
Check headingsAreSound(o of Outline) when
  o.stories.every(x gives
    x.title is not "" and o.stories.select(y gives y.title is x.title).length() is 1
    and x.rules.every(r gives r.title is not "" and x.rules.select(q gives q.title is r.title).length() is 1)).
```

### An outline can have headings that would not publish

```rules
Check sometimesHeadingsClash(o of Outline) when o.stories.length() is at least 2 and not(headingsAreSound(o)).
```
