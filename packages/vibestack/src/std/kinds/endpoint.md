# Endpoint

A route of an application's HTTP interface, as a kind that ships with the
tools. A spec declares each route that drives its machine as an instance,
imported with `import endpoint.* from "./kinds/endpoint"`, and gen checks every
instance against the rules below before it generates anything (SPEC.md,
"Kinds and instances").

## An endpoint

### An endpoint is a method and a path that drives one step as one sender

`does` names the step the route sends and `as` who sends it. A GET only reads:
it drives no step and has no sender, both empty. A POST, PUT, PATCH or DELETE
drives a step, and its sender is empty only where its machine names none.

```rules
Use all of machine from "../machine".
Choice Method is one of Get or Post or Put or Patch or Delete.
Record Endpoint has method of Method, path of string, does of string, as of string, machine of MachineRef.
```

### A POST, PUT, PATCH or DELETE drives a step of its machine, and a GET drives none

```rules
Compute wfDrives(e of Endpoint) returning Set[string] using
  if (e.method is Get) (if (e.does is "") Set() else Set(e.does))
  else (if (e.machine.steps.contains(e.does)) Set() else Set(e.does)).
```

### An endpoint's sender is one its step's guard admits, or none where it is a GET or its machine names no sender

```rules
Compute wfSenderAdmitted(e of Endpoint) returning Set[(string, string)] using
  if (e.method is Get) (if (e.as is "") Set() else Set((e.does, e.as)))
  else if (e.machine.senders.size() is 0) (if (e.as is "") Set() else Set((e.does, e.as)))
  else if (e.machine.admits.contains((e.does, e.as))) Set()
  else Set((e.does, e.as)).
```

### No two endpoints of the project share a method and a path

```rules
Compute wfAllDistinct(es of List[Endpoint]) returning Set[string] using
  es.indices().filter(i gives es.indices().exists(j gives i is not j and es.nth(i).method is es.nth(j).method and es.nth(i).path is es.nth(j).path)).map(i gives es.nth(i).path).
```
