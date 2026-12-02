---
name: remote
description: Set up, use and debug vibestack remote boxes (boat.dev sandboxes or SSH VMs) that run a repository's installs, builds, tests, proofs and dev servers while agents stay local. Use before enabling a repository, when a command prints [remote] lines or exits 75, when editing vibestack.json remote, when cleaning up worktrees, and when an agent itself runs in a cloud container.
---

# Remote boxes

In an enabled repository the `pnpm`, `npx`, `pnpx` and `vsr` shims send each
heavy command to a remote Linux box: a boat.dev sandbox, one per worktree, or
an always-on machine you reach over SSH, which each worktree sticks to.
Agents, inference and git stay on this machine; outside an enabled repository
the shims run the real binary. `vibestack-remote <command>` is the same as
`pnpm exec vibestack remote <command>`; `vibestack-remote help` lists them all.

## When

| When | Run |
|---|---|
| New machine | `setup`, then `add boat` or `add ssh <host>` |
| New repository | `enable`, then `doctor` |
| After editing `vibestack.json` `remote` | `doctor`: nothing else reads the block strictly, so a typo is silently ignored |
| A command prints `[remote]` lines or exits 75 | [Failures](#failures) |
| Out of memory, or limits to tune | `stats`, then `stats --write` |
| After `vibestack clean --apply` | `gc`; `gc --yes` once you have read what it lists |
| What is running, or what it costs | `status`; it never starts a sandbox |
| Leaving remote | `disable` |

`setup`, `add`, `enable` and `disable` change this machine or open a browser
login: propose them to the user and run them only when asked.

## Set up a machine

- **`setup`** copies the client to `~/.local/share/vibestack/remote/<digest>`
  (a `current` link names the live one) and writes the shims and the
  `vibestack-remote` command to `~/.local/bin`, or `$VIBESTACK_BIN_DIR`. It
  leaves a file there that is not its own alone. Put that directory first on
  PATH in `~/.zshrc` and `~/.zprofile`. Run it from a vibestack checkout
  (`pnpm exec vibestack remote setup`) or anywhere once installed; the
  installed client reinstalls from the checkout it came from, so rerun it
  after updating vibestack. `doctor` says when the client is stale.
- **`add boat [--max-type small|default|large|xlarge] [--idle-minutes N] [--name N]`**
  installs the boat CLI if needed, logs in through the browser and records
  the largest type the plan allows. Types, all x86_64 Ubuntu 24.04: `small`
  2 vCPU and 4 GB, `default` 4 and 8, `large` 8 and 16 (twice the `default`
  rate), `xlarge` 16 and 32. The $20 plan reaches `large`; `xlarge` needs the
  $100 plan. A sandbox stops after 10 idle minutes unless `--idle-minutes`
  says otherwise.
- **`add ssh <host> [--name N] [--user U] [--port P] [--identity FILE] [--provider NAME]`**
  adds a box to the `pool` provider (or `--provider`) and probes its
  architecture, CPUs and memory. The box needs `apt-get` with passwordless
  sudo, or git, curl and xz already installed; x86_64 for Dafny; systemd with
  linger for per-run memory limits; and sudo to mirror this machine's home
  path, without which worktrees live under `~/vs/<key>`. Node and pnpm install
  themselves on the first command, and Java and .NET where `apt-get` can.
- **Machine config** is `~/.config/vibestack/remote.json` (mode 0600):
  `defaultProvider`, `providers`, `homeFiles` (copied to each box's home when
  they change; by default `.config/vibestack/turbo-cache.json`, which shares
  the Turbo remote cache) and `onUnavailable`, `"fail"` (the default) or
  `"local"` to run a command here when no box can.

## Enable a repository

- **`enable [--provider NAME] [--box NAME] [--config FILE]`** writes
  `vibestack-remote.json` in the git common dir, so every worktree and branch
  of the repository is covered. `--box` pins one box of an SSH pool.
  `--config` stores FILE's `remote` block for branches that have none; a
  branch's own block wins over it.
- **`doctor`** checks end to end: the shim first on PATH, the client current,
  a provider, the repository enabled, the `remote` block parsed strictly, the
  project's needs (and on boat whether the largest fits the plan), then SSH,
  architecture, toolchain, memory limits and a `gh` token.
- **`disable`** removes the marker; commands run here again.

## Configure what the project needs

The project commits what it needs in `vibestack.json` `remote` (or
`package.json` `vibestack.remote`), never where it runs:

| Key | Default | Means |
|---|---|---|
| `memoryGb`, `cpus` | 6, 4 | each run's limit |
| `commands.<script>` | | `memoryGb`, `cpus`, `watch`, `local` for one script or subcommand; `"*"` matches any |
| `include` | `**/.env`, `**/.env.*`, `**/.dev.vars`, `**/.dev.vars.*` | ignored files that travel both ways: secrets |
| `outputs` | `gen/**`, `**/gen/**` | ignored files that only come back |
| `env` | none | variables copied from the invoking shell |
| `setup` | `pnpm install --frozen-lockfile --prefer-offline` | runs when `setupInputs` change or `node_modules` is missing |
| `setupInputs` | the lockfile, `pnpm-workspace.yaml`, `package.json`, `.npmrc`, `patches/**` | |
| `provision` | Dafny, Playwright's Chromium and Quint's evaluator, as the project uses them | runs once per box boot |
| `timeoutMinutes` | 360 | a run that is not watched stops after it |

- `timeoutMinutes` is top-level only: `commands.<script>` takes nothing else
  than the four keys above.
- Scripts named `dev`, `start`, `serve`, `preview`, `studio`, `storybook` or
  `watch` are watched: no timeout, live sync, a 2 GB reservation.
- A run reserves at most 2 GB to be admitted unless its command names its own
  `memoryGb`, which it then reserves in full. The box is sized for the
  largest command, with 25% headroom.
- Numbers are positive and bounded, globs relative without `..`, `env`
  entries valid variable names.

## Develop on a box

- **What runs here.** pnpm's own bookkeeping (`config`, `store`, `env`,
  `login` and the like), `vibestack remote`, `worktrees` and `clean`,
  `pnpm cli device`, and any command marked `local: true`. Everything else
  that goes through a shim runs on the box; `pnpx` becomes `pnpm dlx`, and
  `vsr <command>` (or `vibestack-remote run -- <command>`) sends any other.
- **Sync out.** Before each command the worktree, tracked, untracked and
  `include` files, is snapshotted with a private index and only new objects
  are pushed. The box fetches history from GitHub once with `gh auth token`.
  Files over 50 MB stay here, and submodules go in their committed state.
- **Sync back.** Files the command writes come back when it exits. A file you
  edited meanwhile keeps your version; the box's goes under
  `vibestack-remote/kept/<run>/` in the worktree's git dir. The box never
  pushes: commit and push here.
- **Setup and provision** run under the worktree's lock with `CI=true` and the
  run's memory limit; an install command skips setup. After a repository's
  first setup on boat, a template is saved in the background so new worktrees
  start warm; `template` saves a fresh one.
- **Dev servers.** Ports the command listens on are forwarded to `localhost`,
  on the same port when it is free here, else that port plus 1000 or any
  free one, and announced as
  `[remote] http://localhost:PORT`. Your edits reach the box while it runs.
- **Like a local process.** Piped stdin reaches the command; Ctrl-C and
  SIGTERM stop it. It survives a dropped connection and the client replays the
  output it missed. When the client goes away the box stops the run within 4
  minutes. A run that started and could not be reached again is never rerun.
- **On the box** `VIBESTACK_REMOTE_SIDE=1` turns the shims off, the Turbo
  remote cache is shared, and the box's Chrome is passed as `CHROME` for
  Bombadil.
- **Inspect** with `status`, `shell` (a login shell in the worktree on its
  box) and `VIBESTACK_REMOTE_DEBUG=1`, which traces each phase.

## Memory

Each run gets a systemd user scope capped at its limit, so one runaway proof
cannot take down the others. A run is admitted when what is already reserved
leaves room; a run alone always starts, and after 10 minutes of waiting it
starts with what is left, at least 1 GB. A command asking for more than the
box has runs with the box's limit. `stats` suggests each command's p95 peak
plus 30%, never more than 90% of the largest box, from the runs recorded in
`~/.cache/vibestack/remote/runs.jsonl`; `--write` merges the suggestions into
`remote.commands`.

## Failures

| `[remote]` says | Do |
|---|---|
| `no box available: …` (exit 75) | wait a minute and retry once, then run `doctor` and report it |
| `lost the box after the command started` (exit 75) | the runner never reruns it; wait a minute and retry once, then report it |
| `need … GB; … reserved by N run(s)`, `reconnecting` | it is queued or still running: wait, never interrupt or rerun it |
| `no room after N min …` | it started with less memory than it asked for |
| `no remote provider is configured`, `add a provider first` | `add boat` or `add ssh <host>` |
| `not inside a git worktree` | run it inside one |
| `box bootstrap failed`, `cannot create <home>` | the SSH box lacks passwordless sudo, packages or x86_64 |
| `setup failed with exit N` | fix `remote.setup` |
| `out of memory: … hit its … limit` | raise `remote.commands.<script>.memoryGb` (`stats` suggests one) |
| `out of memory: the box … is too small` | the plan or the command's limit must change: report it |
| `timed out after N minutes` | raise the top-level `remote.timeoutMinutes`, whatever key the message names |
| `cannot run X in …` (exit 127 or 126) | the program is not on the box's PATH |
| `kept your local edits to …` | yours stayed; compare with the box's copy it names |
| `not sent (over 50 MB)`, `uncommitted changes in … are not sent` | commit, shrink or `include` what the box needs |
| `could not fetch …; the first sync uploads history instead` | `gh auth login` makes the next first sync fast |
| `… your boat plan allows <type>`, `sandbox … is X; this project wants Y` | lower `memoryGb`, move to a bigger plan, or `destroy` to recreate it at the new size |
| `ssh boxes are always on`, `ssh boxes are not created by vibestack` | `stop` and `destroy` are boat's; manage SSH boxes with their host |
| `vibestack.json: remote …` | fix the block, then `doctor` |

`VIBESTACK_REMOTE=off` runs one command here. Never use it for builds, tests
or proofs; it is for making the local install that `worktrees`, `clean` and
`remote` need (`VIBESTACK_REMOTE=off pnpm install`).

## Clean up and cost

- A boat sandbox is created by its worktree's first command, stops after its
  idle minutes and resumes on the next command. `stop` and `destroy` act on
  the current worktree's.
- `vibestack clean` removes worktrees, never sandboxes. After
  `vibestack clean --apply`, run `gc`: it deletes the sandboxes whose
  worktree is gone, and lists `vs …` sandboxes this machine has no record of,
  which `gc --yes` deletes.

## Where state lives

- **This machine:** the client in `~/.local/share/vibestack/remote`, the
  config in `~/.config/vibestack/remote.json`, caches (run records, sandbox
  ids, box assignments, locks) in `~/.cache/vibestack/remote`, SSH control
  sockets in `~/.cache/vibestack/cm`; the marker in the git common dir, the
  private index and `kept/` in each worktree's git dir. `XDG_DATA_HOME`,
  `XDG_CONFIG_HOME` and `XDG_CACHE_HOME` move the first three.
- **The box:** `~/.vibestack/repos/<repo>.git`, shared by the repository's
  worktrees; each worktree at this machine's path; run state, reservations
  and run records under `~/.vibestack`.

## Agents running in a cloud container

The remote runner serves agents on a laptop. An agent that itself runs in a
cloud container (Codex cloud, Claude Code on the web, a devcontainer) has no
shims and no marker, so nothing here applies: install Node 26 and pnpm 10,
which switches itself to the version `packageManager` pins, then run
`pnpm install` and work as on a laptop.
