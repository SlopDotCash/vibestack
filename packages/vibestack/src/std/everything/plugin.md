# Everything Plugin

The contract surface of an `everything.dev` plugin, as a kind that ships with
the tools. A spec declares each oRPC procedure (`EveryEndpoint`) and UI mount
(`EveryMount`) as an instance, imported with
`import plugin.* from "./everything/plugin"`, and gen checks every instance
against the rules below before generating anything (SPEC.md, "Kinds and
instances").

## Plugin surface

### An endpoint and UI mount declare their authorization policy and target machine

`procedure` names the oRPC procedure path, `does` names the machine step it
drives (empty for read-only queries), and `auth` states the Better Auth policy
required to call it. `EveryMount` binds a UI route to a plugin and its machine.

```rules
Use all of machine from "../machine".

Choice AuthPolicy is one of Public or Authenticated or Role(string) or OrgRole(string).
Record EveryEndpoint has procedure of string, does of string, auth of AuthPolicy, machine of MachineRef.
Record EveryMount has route of string, plugin of string, auth of AuthPolicy, machine of MachineRef.
```

### Every mutating endpoint drives a step of its machine

Read-only queries leave `does` empty; any non-empty `does` must name an existing
step of `machine`.

```rules
Compute wfEndpointDrives(e of EveryEndpoint) returning Set[string] using
  if (e.does is "") Set()
  else if (e.machine.steps.contains(e.does)) Set()
  else Set(e.does).
```

### An endpoint's authorization policy admits the step it drives

`Public` requires either a senderless machine or an `"Anonymous"` admission on
`does`. `Authenticated` requires either a senderless machine or at least one
non-`"Anonymous"` admitted sender. `Role(r)` and `OrgRole(r)` require `r` to be
admitted on `does`.

```rules
Compute wfEndpointAuthAdmitted(e of EveryEndpoint) returning Set[(string, string)] using
  if (e.does is "") Set()
  else match e.auth {
    case Public gives
      if (e.machine.senders.size() is 0 or e.machine.admits.contains((e.does, "Anonymous"))) Set()
      else Set((e.does, "Public"))
    case Authenticated gives
      if (e.machine.senders.size() is 0 or e.machine.senders.exists(s gives s is not "Anonymous" and e.machine.admits.contains((e.does, s)))) Set()
      else Set((e.does, "Authenticated"))
    case Role(r) gives
      if (e.machine.admits.contains((e.does, r))) Set()
      else Set((e.does, r))
    case OrgRole(r) gives
      if (e.machine.admits.contains((e.does, r))) Set()
      else Set((e.does, r))
  }.
```

### No two endpoints share a procedure path

```rules
Compute wfAllProceduresDistinct(es of List[EveryEndpoint]) returning Set[string] using
  es.indices().filter(i gives es.indices().exists(j gives i is not j and es.nth(i).procedure is es.nth(j).procedure)).map(i gives es.nth(i).procedure).
```

### No two UI mounts share a route

```rules
Compute wfAllRoutesDistinct(ms of List[EveryMount]) returning Set[string] using
  ms.indices().filter(i gives ms.indices().exists(j gives i is not j and ms.nth(i).route is ms.nth(j).route)).map(i gives ms.nth(i).route).
```
