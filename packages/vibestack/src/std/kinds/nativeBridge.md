# Native bridge

A call across a native bridge from an application's UI or shell to a host
platform plugin, as a kind that ships with the tools. A spec declares each
bridge method as an instance, imported with
`import nativeBridge.* from "./kinds/nativeBridge"`, and gen checks every
instance against the rules below before it generates anything (SPEC.md,
"Kinds and instances").

## A native call

### A native call names a plugin method, the step and sender it drives, and its platforms and permissions

`plugin` and `method` identify the bridge entry point. `does` names the step the
call sends and `as` who sends it; a read-only device query drives no step and
has no sender, both empty. `platforms` lists where the call is available, and
`permissions` lists the host capabilities it requires.

```rules
Use all of machine from "../machine".
Choice Platform is one of Ios or Android or Desktop or Web.
Choice Permission is one of Camera or Location or Biometrics or Push or Filesystem or Keychain or Network or None.
Kind NativeCall means {
  plugin of string,
  method of string,
  does of string,
  as of string,
  platforms of Set[Platform],
  permissions of Set[Permission],
  machine of MachineRef
}.
```

### A native call with a non-empty step drives a step of its machine

```rules
Compute wfDrives(c of NativeCall) returning Set[string] using
  if (c.does is "") Set()
  else if (c.machine.steps.contains(c.does)) Set()
  else Set(c.does).
```

### A native call's sender is admitted by its step's guard, or empty where it drives no step or its machine names no sender

```rules
Compute wfSenderAdmitted(c of NativeCall) returning Set[(string, string)] using
  if (c.does is "") (if (c.as is "") Set() else Set((c.does, c.as)))
  else if (c.machine.senders.size() is 0) (if (c.as is "") Set() else Set((c.does, c.as)))
  else if (c.machine.admits.contains((c.does, c.as))) Set()
  else Set((c.does, c.as)).
```

### Every native call targets at least one platform

```rules
Compute wfPlatformsNonEmpty(c of NativeCall) returning Set[(string, string)] using
  if (c.platforms.size() is greater than 0) Set()
  else Set((c.plugin, c.method)).
```

### No two native calls of the project share a plugin and a method

```rules
Compute wfAllDistinct(cs of List[NativeCall]) returning Set[(string, string)] using
  cs.indices()
    .filter(i gives cs.indices().exists(j gives i is not j and cs.nth(i).plugin is cs.nth(j).plugin and cs.nth(i).method is cs.nth(j).method))
    .map(i gives (cs.nth(i).plugin, cs.nth(i).method)).
```
