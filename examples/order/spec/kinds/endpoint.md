# Endpoint

A route of the shop's HTTP interface, as a kind. Every route of the project is
an instance of it, declared in the spec whose machine it drives, and each must
meet the rules below before anything is generated.

## An endpoint

### An endpoint is a method and a path that drives one step as one sender

`does` names the step the route sends and `as` who sends it. A route that only
reads drives no step and has no sender: both are empty.

```quint
import machine.* from "../machine"
type Method = Get | Post
type Endpoint = { method: Method, path: str, does: str, as: str, machine: MachineRef }
```

### A POST drives a step of its machine, and a GET drives none

```quint
pure def wfDrives(e: Endpoint): Set[str] =
  if (e.method == Get) (if (e.does == "") Set() else Set(e.does))
  else (if (e.machine.steps.contains(e.does)) Set() else Set(e.does))
```

### An endpoint's sender is one its step's guard admits

```quint
pure def wfSenderAdmitted(e: Endpoint): Set[(str, str)] =
  if (e.method == Get or e.machine.admits.contains((e.does, e.as))) Set() else Set((e.does, e.as))
```

### No two endpoints of the project share a method and a path

```quint
pure def wfAllDistinct(es: Set[Endpoint]): Set[str] =
  es.filter(a => es.exists(b => a != b and a.method == b.method and a.path == b.path)).map(a => a.path)
```
