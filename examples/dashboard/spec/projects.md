# All the projects

The dashboard stores just one thing itself: the list of projects, each naming
the shared spreadsheet that holds its tasks and the chat channel where it is
discussed. All other data lives in the spreadsheets.

## Domain

### A project entry

```rules
Choice Writer is one of Admin or Sheet.
Record Entry has key of string, sheet of string, channel of string.
Record Registry has entries of List[Entry], last of Writer.

Value initial of Registry equals { entries set to List(), last set to Admin }.
```

### What the simulator tries

Three project keys, three spreadsheets, two channels, and the empty value of
each, plus four registries.

```rules
Value keyValues equals Set("", "a", "b", "c").
Value sheetValues equals Set("", "S1", "S2", "S3").
Value channelValues equals Set("", "C1", "C2").
Value rValues equals Set(
  { entries set to List(), last set to Admin },
  { entries set to List({ key set to "a", sheet set to "S1", channel set to "C1" }), last set to Admin },
  { entries set to List({ key set to "a", sheet set to "S1", channel set to "C1" }, { key set to "b", sheet set to "S2", channel set to "C1" }), last set to Sheet },
  { entries set to List({ key set to "a", sheet set to "S1", channel set to "C1" }, { key set to "b", sheet set to "S2", channel set to "C2" }), last set to Admin },
).
```

## Story: Connect a sheet as a project

> As an administrator, I want to register a spreadsheet and a chat channel
> as a project, and be stopped if either is already used by another project.

### A sheet is connected as at most one project

Two projects sharing a spreadsheet would hand out the same task numbers.

```rules
Check hasKey(r of Registry, key of string) when r.entries.some(e gives e.key is key).

Check channelIsFree(r of Registry, key of string, channel of string) when
  channel is "" or r.entries.every(e gives e.key is key or e.channel is not channel).

Check canConnect(r of Registry, key of string, sheet of string, channel of string) when
  key is not "" and sheet is not "" and not(hasKey(r, key))
    and r.entries.every(e gives e.sheet is not sheet) and channelIsFree(r, key, channel).

Compute connect(r of Registry, key of string, sheet of string, channel of string) returning Registry using
  { entries set to r.entries.append({ key set to key, sheet set to sheet, channel set to channel }), last set to Admin }.

Check alwaysASheetHasOneProject(r of Registry) when
  r.entries.every(a gives r.entries.select(b gives b.sheet is a.sheet).length() is 1).
```

### A project key names one project

Commands and links name a project by its key.

```rules
Check alwaysAKeyNamesOneProject(r of Registry) when
  r.entries.every(a gives r.entries.select(b gives b.key is a.key).length() is 1).
```

### Every project has a key and a sheet

An empty key would read as "no project" where the dashboard answers which
project a channel means, and an empty sheet names no spreadsheet.

```rules
Check alwaysEveryProjectHasAKeyAndASheet(r of Registry) when
  r.entries.every(e gives e.key is not "" and e.sheet is not "").
```

### Two projects can be connected

```rules
Check sometimesTwoProjectsAreConnected(r of Registry) when r.entries.length() is at least 2 and r.last is Admin.
```

### A project can be disconnected

```rules
Check canDisconnect(r of Registry, key of string) when hasKey(r, key).

Compute disconnect(r of Registry, key of string) returning Registry using
  { entries set to r.entries.select(e gives e.key is not key), last set to Admin }.
```

## Story: Know which project a channel means

> As someone running the `/tasks` command in a channel, I want the dashboard
> to use that channel's project, and to ask instead of guessing when it is
> unclear.

### The admin screen never gives two projects the same channel

A project whose channel the admin screen sets, or that it connects, does not
share that channel with any other project. A channel shared by hand edits may
stay shared. An empty channel is no channel, and any number of projects may
have one.

```rules
Check canSetChannel(r of Registry, key of string, channel of string) when
  hasKey(r, key) and channelIsFree(r, key, channel).

Compute setChannel(r of Registry, key of string, channel of string) returning Registry using
  { entries set to r.entries.listMap(e gives if (e.key is key) { copy of e, channel set to channel } else e), last set to Admin }.

Check stepTheAdminScreenNeverSharesAChannel(before of Registry, after of Registry) when
  after.last is Admin implies after.entries.every(a gives
    a.channel is ""
      or before.entries.some(b gives b.key is a.key and b.channel is a.channel)
      or after.entries.every(b gives b.key is a.key or b.channel is not a.channel)).
```

### A channel typed into a sheet by hand is accepted, even if another project has it

The channel of a project is stored in a cell of its spreadsheet, so anyone
can type any value there.

```rules
Check canHandSetChannel(r of Registry, key of string, channel of string) when hasKey(r, key).

Compute handSetChannel(r of Registry, key of string, channel of string) returning Registry using
  { entries set to r.entries.listMap(e gives if (e.key is key) { copy of e, channel set to channel } else e), last set to Sheet }.

Compute sharedChannels(r of Registry) returning List[string] using
  r.entries.select(a gives a.channel is not "" and r.entries.some(b gives b.key is not a.key and b.channel is a.channel))
    .listMap(e gives e.channel).

Check sometimesTwoProjectsClaimAChannel(r of Registry) when sharedChannels(r).length() is greater than 0.
```

### The dashboard never guesses which project a shared channel means

It returns the single project that claims the channel, and nothing when no
project or more than one does. Since no project has an empty key, an answer
is never mistaken for nothing.

```rules
Compute claimants(r of Registry, channel of string) returning List[Entry] using
  r.entries.select(e gives channel is not "" and e.channel is channel).

Compute projectFor(r of Registry, channel of string) returning string using
  if (claimants(r, channel).length() is 1) claimants(r, channel).nth(0).key else "".

Check lawAnAnswerIsTheOnlyClaimant(r of Registry, channel of string) when
  r.entries.every(e gives e.key is not "") implies
    ((claimants(r, channel).length() is 1)
      iff (projectFor(r, channel) is not "" and claimants(r, channel).every(e gives e.key is projectFor(r, channel)))).

```

### A channel can name a project

```rules
Check sometimesAChannelNamesAProject(r of Registry) when
  r.entries.some(e gives e.channel is not "" and projectFor(r, e.channel) is e.key).
```
