# Vibestack Studio

A local page for building an application from its stories. A person edits
the stories and rules of a project's specs, publishes them, has an agent
bring the rules and Quint in step, checks, and signs off. This spec is the
session around that work: what may happen when. Editing one spec is
[the outline](./outline.md).

The [component catalog](./components.md) shows the project's reusable
components and selects which story to preview.

The session is shared by the page, which knows whether there are edits not
yet published, and the server, which runs one job at a time, remembers
what the last check found, and runs the application beside them.

## Domain

### A session

`waiting` is how many published changes the agent has not synced yet: the
length of the manifest. The verdict is what the last finished check found.
It is unknown while a check runs and once the specs change, until a check
finishes. A check that was already running when they changed starts again on
them; a sign-off checks again before it records anything (`pnpm accept`), so
nothing unchecked is signed off. `previewing` is whether the project's app is
running beside the studio.

```rules
Choice Job is one of Idle or Checking or Syncing or SigningOff or Building.
Choice Verdict is one of Unknown or Failing or Reviewable or Green.
Record Session has unpublished of boolean, waiting of integer, job of Job, verdict of Verdict, previewing of boolean.
```

### A new session has nothing to do

```rules
Value initial of Session equals { unpublished set to false, waiting set to 0, job set to Idle, verdict set to Unknown, previewing set to false }.
```

### What the simulator tries

```rules
Value changesValues equals Set(0, 1, 3).
```

## Story: Edit, then publish

> As a spec author, I want my edits kept in the page until I publish them,
> and publishing to hand them to the agent and check them, so that nothing
> half-done reaches the specs and nothing published goes unchecked.

### Edits stay in the page until they are published or discarded

```rules
Compute edit(s of Session) returning Session using { copy of s, unpublished set to true }.
Check canDiscard(s of Session) when s.unpublished.
Compute discard(s of Session) returning Session using { copy of s, unpublished set to false }.
Check stepEditsLeaveOnlyByPublishOrDiscard(before of Session, via of string, after of Session) when
  (before.unpublished and not(after.unpublished)) implies (via is "publish" or via is "discard").
```

### Only edits can be published, and not while a job runs

Publishing writes the specs that changed, records how many changes now wait
for the agent, and starts a check.

```rules
Check canPublish(s of Session, changes of integer) when s.unpublished and s.job is Idle and changes is at least 0.
Compute publish(s of Session, changes of integer) returning Session using
  { copy of s, unpublished set to false, waiting set to changes, job set to Checking, verdict set to Unknown }.
```

### Publishing always starts a check

It also leaves no edit unpublished.

```rules
Check stepPublishingChecks(before of Session, via of string, after of Session) when
  via is "publish" implies (after.job is Checking and not(after.unpublished)).
```

### Edits can wait in the page while a check runs

```rules
Check sometimesEditingWhileChecking(s of Session) when s.unpublished and s.job is Checking.
```

### A change to the specs on disk makes the last verdict unknown

An agent or an editor may change a spec while the page is open.

```rules
Check stepATouchForgetsTheVerdict(before of Session, via of string, after of Session) when
  via is "touch" implies after.verdict is Unknown.
```

## Story: Sync with an agent

> As a spec author, I want an agent to bring the rules and Quint in step with
> what I published, and to see when that is done, so that I review a spec
> that checks rather than one in pieces.

### An agent syncs only what is published, and not while a job runs

```rules
Check canSync(s of Session) when not(s.unpublished) and s.job is Idle.
Compute sync(s of Session) returning Session using { copy of s, job set to Syncing }.
```

### A sync that ends well leaves nothing waiting and checks again

A sync that fails leaves what was waiting and starts no check; what the agent
did leaves the verdict unknown either way.

```rules
Check canSynced(s of Session) when s.job is Syncing.
Compute synced(s of Session, ok of boolean) returning Session using
  if (ok) { copy of s, waiting set to 0, job set to Checking, verdict set to Unknown }
  else { copy of s, job set to Idle, verdict set to Unknown }.
```

### What is waiting can be marked as synced by hand, when no job runs

For a sync done outside the studio.

```rules
Check canMarkSynced(s of Session) when s.job is Idle and s.waiting is greater than 0.
Compute markSynced(s of Session) returning Session using { copy of s, waiting set to 0 }.
```

### What is waiting goes down only by a sync, by hand, or by publishing what undoes a change

What waits is measured against the specs as last synced, so publishing an
edit that puts a story back as it was leaves less to sync.

```rules
Check stepWaitingGoesDownOnlyBySyncOrUndo(before of Session, via of string, after of Session) when
  (after.waiting is less than before.waiting) implies (via is "synced" or via is "markSynced" or via is "publish").
```

### A studio that starts again picks up what was waiting

It does so once, as a fresh session: with no job running and nothing yet
waiting.

```rules
Check canResume(s of Session, changes of integer) when s.job is Idle and s.waiting is 0 and changes is at least 0.
Compute resume(s of Session, changes of integer) returning Session using { copy of s, waiting set to changes }.
```

### A sync of published changes can be under way

```rules
Check sometimesSyncing(s of Session) when s.job is Syncing and s.waiting is greater than 0.
```

## Story: Check

> As a spec author, I want to check the project whenever I like and see what
> the check found, so that I know what is left to do.

### A check can start whenever no job runs

```rules
Check canCheck(s of Session) when s.job is Idle.
Compute check(s of Session) returning Session using { copy of s, job set to Checking, verdict set to Unknown }.
```

### A change to the specs on disk is checked when no job runs and nothing is unpublished

So an edit made outside the studio is checked without asking. The server
waits until the changes stop for a moment, so a burst of saves is checked
once. A check already running starts again on the changed specs, and a check
writes gen/ before anything else, so an app running beside the studio picks
up the change without a rebuild. While another job runs, or while none runs
and edits wait in the page, the verdict is only forgotten.

```rules
Compute touch(s of Session) returning Session using
  if (s.job is Idle and not(s.unpublished)) { copy of s, job set to Checking, verdict set to Unknown }
  else { copy of s, verdict set to Unknown }.
```

### A finished check gives its verdict

`Reviewable` means only review is left and every story has rules and every
rule has Quint, so the review can be recorded.

```rules
Check canChecked(s of Session, verdict of Verdict) when s.job is Checking and verdict is not Unknown.
Compute checked(s of Session, verdict of Verdict) returning Session using { copy of s, job set to Idle, verdict set to verdict }.
```

### A running job can be stopped, and then nothing is known of its result

```rules
Check canStop(s of Session) when s.job is not Idle.
Compute stop(s of Session) returning Session using { copy of s, job set to Idle, verdict set to Unknown }.
```

### While a check runs, its verdict is unknown

```rules
Check alwaysNoVerdictWhileChecking(s of Session) when s.job is Checking implies s.verdict is Unknown.
```

### A job starts only when none is running

Except that one job's end starts the next: a sync that ends well, and a
sign-off, each start a check.

```rules
Check stepOneJobAtATime(before of Session, via of string, after of Session) when
  (before.job is not Idle and after.job is not Idle and after.job is not before.job)
    implies (via is "synced" or via is "signedOff").
```

### A check can find everything green

```rules
Check sometimesGreen(s of Session) when s.verdict is Green.
```

## Story: Sign off

> As a spec author, I want to record my review once only review is left, so
> that the spec I sign off is the one that was checked.

Only a project whose `signOff` setting is on is signed off. Otherwise the
check records the review itself once everything else passes, so the verdict
it gives is never `Reviewable` and this story never starts.

### Sign-off needs a check that left only review, nothing unpublished and nothing waiting

No job may be running either.

```rules
Check canSignOff(s of Session) when
  s.job is Idle and s.verdict is Reviewable and not(s.unpublished) and s.waiting is 0.
Compute signOff(s of Session) returning Session using { copy of s, job set to SigningOff }.
```

### A sign-off is checked again when it ends

```rules
Check canSignedOff(s of Session) when s.job is SigningOff.
Compute signedOff(s of Session) returning Session using { copy of s, job set to Checking, verdict set to Unknown }.
```

### A sign-off starts only from a reviewable check

```rules
Check stepSignOffFollowsReview(before of Session, via of string, after of Session) when
  via is "signOff" implies (before.verdict is Reviewable and before.waiting is 0 and not(before.unpublished)).
```

### A sign-off can be under way

```rules
Check sometimesSigningOff(s of Session) when s.job is SigningOff.
```

## Story: Build the app

> As a spec author, I want to build the application the specs describe from
> the studio, so that I have what ships, built from what was checked.

### The app is built from published specs, when no job runs

The build is the project's own `build` script, or, at the root of a workspace,
the `build` script of every app under `apps/`.

```rules
Check canBuild(s of Session) when s.job is Idle and not(s.unpublished).
Compute build(s of Session) returning Session using { copy of s, job set to Building }.
```

### A build ends, and then no job runs

Whether it worked is in its log.

```rules
Check canBuilt(s of Session) when s.job is Building.
Compute built(s of Session) returning Session using { copy of s, job set to Idle }.
```

### Building changes nothing but the job

```rules
Check stepBuildChangesOnlyTheJob(before of Session, via of string, after of Session) when
  (via is "build" or via is "built") implies
    (after.unpublished is before.unpublished and after.waiting is before.waiting
      and after.verdict is before.verdict and after.previewing is before.previewing).
```

### A build can be under way

```rules
Check sometimesBuilding(s of Session) when s.job is Building.
```

## Story: Preview the app

> As a spec author, I want to run the application the specs describe beside
> the studio, and open it on a phone, a simulator or an emulator, so that I
> see what I am building while I build it, where it will be used.

The studio finds the app where a development server of the project answers
on this computer: on Vite's ports 5173 to 5192, whoever started it, or where
the studio started it. It looks when its App drawer opens, when the studio
starts or stops the app, and when asked to look again. It shows how a device
opens it: its address on this computer's network and a QR code of it while
it answers there, with the commands that open that same server in a
simulator or an emulator while it is served over http, and otherwise the
project's commands that serve the app it can name to a phone or open it in a
simulator or an emulator. The studio never puts the app on the network
itself.

### The app can be started and stopped whenever, beside any job

The app is the project's own development server: its `start` script, or its
`dev` script when that is not the studio.

```rules
Check canPreview(s of Session) when not(s.previewing).
Compute preview(s of Session) returning Session using { copy of s, previewing set to true }.
Check canEndPreview(s of Session) when s.previewing.
Compute endPreview(s of Session) returning Session using { copy of s, previewing set to false }.
```

### Running the app changes nothing else

```rules
Check stepPreviewChangesNothingElse(before of Session, via of string, after of Session) when
  (via is "preview" or via is "endPreview") implies
    (after.unpublished is before.unpublished and after.waiting is before.waiting
      and after.job is before.job and after.verdict is before.verdict).
```

### The app can run while an agent syncs

```rules
Check sometimesPreviewingWhileSyncing(s of Session) when s.previewing and s.job is Syncing.
```
