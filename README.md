<div align="center">

# Vibestack

**Ship apps. Not slop.**

Build formally verified full-stack applications in English.<br />
What you want is what you get.

[vibestack.fun](https://vibestack.fun) ·
[SKILL.md](https://vibestack.fun/SKILL.md) ·
[Quickstart](#quickstart) ·
[The stack](#the-stack) ·
[Studio](#studio) ·
[Commands](#commands) ·
[Examples](#examples)

</div>

[![Vibestack Studio](.github/assets/studio.png)](https://vibestack.fun)

## Quickstart

**Paste into your agent:**

```text
Read https://vibestack.fun/SKILL.md and create a new project.
```

[![ChatGPT (Codex)](https://img.shields.io/badge/ChatGPT_(Codex)-18181B?style=for-the-badge)](https://chatgpt.com/?q=Read%20https%3A%2F%2Fvibestack.fun%2FSKILL.md%20and%20create%20a%20new%20project.)
[![Claude](https://img.shields.io/badge/Claude-C86443?style=for-the-badge)](https://claude.ai/new?q=Read%20https%3A%2F%2Fvibestack.fun%2FSKILL.md%20and%20create%20a%20new%20project.)
[![Grok Bot](https://img.shields.io/badge/Grok_Bot-18181B?style=for-the-badge)](https://grok.com/?q=Read%20https%3A%2F%2Fvibestack.fun%2FSKILL.md%20and%20create%20a%20new%20project.)
[![Cursor](https://img.shields.io/badge/Cursor-18181B?style=for-the-badge)](https://cursor.com/link/prompt?text=Read%20https%3A%2F%2Fvibestack.fun%2FSKILL.md%20and%20create%20a%20new%20project.)
[![Muse](https://img.shields.io/badge/Muse-4F46E5?style=for-the-badge)](https://www.meta.ai/?prompt=Read%20https%3A%2F%2Fvibestack.fun%2FSKILL.md%20and%20create%20a%20new%20project.)

For desktop app deeplinks (`codex://`, `claude://`, `grokbot://`, `cursor://`) or an existing repository (`Read https://vibestack.fun/SKILL.md and upgrade an existing project.`), open [vibestack.fun](https://vibestack.fun).

**Or run from the terminal** (requires Node 26+ and [pnpm](https://pnpm.io)):

```bash
# New project (or scaffold an example: order | dashboard | fullstack | assistant)
pnpm dlx --package=https://github.com/lalalune/vibestack/releases/latest/download/create-vibestack.tgz create-vibestack my-app
cd my-app && pnpm exec vibestack doctor --install-dafny && pnpm dev

# Launch Vibestack Studio on any project with spec/
pnpm dlx --package=https://github.com/lalalune/vibestack/releases/latest/download/vibestack-studio.tgz vibestack-studio
```

> Packages are distributed as `.tgz` tarballs on [GitHub Releases](https://github.com/lalalune/vibestack/releases) (the unscoped `vibestack` name on npm belongs to an unrelated package).

## The stack

Stories and rules live in `spec/**/*.md` with formal [Quint](https://quint-lang.org) underneath. `gen/` is derived, simulated, and proved with [Dafny](https://dafny.org) and [LemmaScript](https://github.com/midspiral/LemmaScript). Effects run in [VibeLang](https://github.com/smithersai/vibelang) on [Effect](https://effect.website), interfaces in [React](https://react.dev) + [Tailwind](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com), and real journeys in Vitest, [Storybook](https://storybook.js.org), [Bombadil](https://github.com/antithesishq/bombadil), and [ESLint](https://eslint.org).

```mermaid
flowchart LR
  you(["You: stories"]) --> spec["spec/**/*.md<br/>stories · rules · Quint"]
  spec -- generate --> gen["gen/<br/>TypeScript core · Effect adapter"]
  gen --> shell["src/*.vibe<br/>VibeLang shell"]
  gen --> ui["src/*.tsx<br/>React interface"]
  shell --> tests["test/<br/>journeys · conformance"]
  ui --> tests
  spec -. simulate .-> sim([counterexample or witness])
  gen -. "Dafny + LemmaScript" .-> proof([proof for all states and inputs])
  tests -. "pnpm check" .-> review(["review → pnpm accept"])
```

| Layer | Owns | Verified by |
| --- | --- | --- |
| Requirements | Stories and rules in `spec/**/*.md`, edited in Markdown or [Studio](#studio) | `review` → `pnpm accept` |
| Model | Quint state, transitions, `always` / `step` / `sometimes` / `leadsTo` rules, laws | `model`, `always`, `sometimes` |
| Generated core | `gen/<name>.ts`, `gen/<name>.effect.vibe` (`Machine`), `gen/<name>.react.ts` | `replay`, `proof` (Dafny + LemmaScript) |
| Shell | HTTP, storage, queues, I/O in VibeLang on Effect 4 (or plain TS in `typescript` mode) | `types` (`vibelang` / `tsc`) |
| Interface | React, Vite, Tailwind v4, shadcn/ui on Radix, `@repo/design-system` tokens | `types`, ESLint token rules, Storybook |
| Deployment | Alchemy v2 (`alchemy.run`) on Cloudflare Workers, Static Assets, and SQLite Durable Objects | `pnpm test:deploy` (`workerd`), post-deploy `Alchemy.Action` |
| Tests | Vitest + Playwright journeys, spec conformance drivers, Bombadil page exploration | `tests`, `traces`, `explore` |

Agents follow [AGENTS.md](AGENTS.md), [SPEC.md](SPEC.md), and [`.agents/skills/`](.agents/skills/), iterating on `pnpm check` until only your sign-off (`pnpm accept`) remains. See [CONTRIBUTING.md](CONTRIBUTING.md#architecture) for caching, test policy, and CI details.

## Studio

```bash
# open Vibestack Studio on the current project
pnpm dlx --package=https://github.com/lalalune/vibestack/releases/latest/download/vibestack-studio.tgz vibestack-studio

# open Vibestack Studio on any directory with spec/
npx --yes --package=https://github.com/lalalune/vibestack/releases/latest/download/vibestack-studio.tgz vibestack-studio ./path/to/project

# in a scaffolded app: Studio + app dev servers
pnpm dev
```

`vibestack-studio` is a standalone package with zero runtime npm dependencies and a prebuilt React UI. Inspect and edit **Stories**, live **Layout** previews, and interactive **States** graphs side by side, run checks, and sign off directly in the browser.

## Add to an existing project

`vibestack init` is non-destructive and auto-detects `vibelang` vs. plain `typescript` mode (pass `--mode vibelang|typescript|specs-only` or `--exclude <dirs>` to customize):

```bash
pnpm add -D https://github.com/lalalune/vibestack/releases/latest/download/vibestack.tgz
pnpm exec vibestack init
pnpm exec vibestack doctor --install-dafny
pnpm exec spec new
pnpm check
```

Upgrade an existing project to the latest release without clobbering custom edits:

```bash
pnpm vibestack upgrade                     # upgrade to latest release
pnpm exec vibestack upgrade --dry-run      # preview managed file updates first
```

## Configuration

Configure Vibestack in an optional root `vibestack.json` (or under `"vibestack"` in `package.json`):

```json
{
  "mode": "vibelang",
  "spec": {
    "dir": "spec",
    "exclude": ["models", "product"],
    "owners": { "assistant": "packages/plugin-assistant" }
  },
  "cacheDir": ".spec-cache",
  "stages": { "types": "vibelang", "tests": "vitest", "explore": "auto" }
}
```

## Commands

`vibestack` and `spec` are identical binaries provided by the `vibestack` package.

| Command | Does |
| --- | --- |
| `pnpm dlx --package=https://github.com/lalalune/vibestack/releases/latest/download/create-vibestack.tgz create-vibestack <name> [--example order\|dashboard\|fullstack\|assistant]` | Scaffolds a clean project from `template/` or a standalone example |
| `pnpm exec vibestack init [<dir>] [--mode vibelang\|typescript\|specs-only]` | Non-destructively initializes an existing repository |
| `pnpm vibestack upgrade [version] [--dry-run]` | Upgrades `vibestack`, refreshes managed skills/docs, and aligns toolchain pins |
| `pnpm exec vibestack doctor [--install-dafny]` | Checks Node 26+, pnpm, Dafny 4.11, Quint, Chromium, and installs Dafny 4.11 if missing |
| `pnpm dlx --package=https://github.com/lalalune/vibestack/releases/latest/download/vibestack-studio.tgz vibestack-studio [<dir>]` | Launches standalone Vibestack Studio on any project with `spec/` |
| `pnpm dev` | Starts Vibestack Studio and every workspace package's `dev` script together |
| `pnpm dev:cf` | Starts local Cloudflare `workerd` runtime via Alchemy (`ALCHEMY_FAST_DISTILLED=1 alchemy dev`) in scaffolded apps and examples |
| `pnpm deploy` / `pnpm deploy:plan` | Plans or deploys Cloudflare infrastructure via `pnpm cli deploy` and verifies live endpoints |
| `pnpm test:deploy` | Verifies built Workers and static assets inside offline local `workerd` |
| `pnpm check [<dir>] [--json] [--timings]` | Runs generation, simulation, proofs, types, tests, conformance, and exploration |
| `pnpm gen [<dir>]` | Generates `gen/` only |
| `pnpm accept [<dir>] [unproved] [--timings]` | User sign-off: checks again, rerunning only what changed since the last check, and records reviewed rules in `spec/lock.json` |
| `pnpm new [<path>]` | Fills an empty root spec or creates a starter `spec/<path>/index.md` |
| `pnpm cli <command> [--json]` | Runs project CLI subcommands (`packages/cli`); `pnpm cli --help` lists registered levers |
| `pnpm quick` | Fast local types, lint, and tests of changed packages |
| `pnpm verify` | Full CI suite: build, types, tests, browser tests, checks, lint, analyze, selftests |
| `pnpm exec vibestack remote <command>` | Runs this repository's builds, tests, checks and dev servers on boat.dev or SSH boxes; after `setup`, also `vibestack-remote <command>`; see [Remote boxes](#remote-boxes) |

## Remote boxes

Twenty agents running `pnpm check` at once will saturate any laptop. `vibestack remote`
moves the heavy work (installs, builds, tests, Quint model checking, Dafny proofs, browser
tests, dev servers) to remote Linux boxes. Agents keep running locally and type the same
commands; nothing in Claude Code, Codex or Antigravity changes.

```sh
node <vibestack checkout>/packages/vibestack/src/spec.ts remote setup
                                          # once per machine, from any directory: the client, the pnpm/npx/pnpx/vsr
                                          # shims and vibestack-remote in ~/.local/bin; rerun after updating vibestack
vibestack-remote add boat                 # boat.dev sandboxes: installs the CLI, logs in, records the largest box your plan allows
vibestack-remote enable                   # once per repository: every worktree of it now runs remotely
pnpm check                                # runs on the box; output, exit code and files it writes come back
pnpm dev                                  # runs on the box; prints [remote] http://localhost:5173
```

- **Where.** `add boat` gives each worktree its own boat.dev sandbox (x86_64 Ubuntu),
  sized from the project's largest memory need. The boat plan sets the ceiling: the
  $20 plan offers up to `large` (8 vCPU, 16 GB), `xlarge` (16 vCPU, 32 GB) needs the
  $100 plan. `add ssh <host>` adds an always-on box you reach over SSH (a Hetzner
  dedicated server, exe.dev, any VM); worktrees stick to the box with the most free
  memory. Both kinds can be configured; `enable --provider <name>` picks one.
- **Cost.** One sandbox per worktree, created by its first command and stopped 10
  minutes after its last; the next command resumes it in seconds. `large` bills at
  twice the rate of `default` (4 vCPU, 8 GB), so keep `memoryGb` honest. The first
  setup in a repository saves a template automatically, so new worktrees start warm;
  `vibestack-remote template` saves a fresh one.
- **Sync.** Before each command the worktree (tracked, untracked and the `include`
  files below) is snapshotted as a git commit with a private index and pushed over one
  multiplexed SSH connection; only new objects travel. The box fetches history from
  GitHub once, using your `gh` token for that fetch only. It rewrites only the files that
  changed, at the same absolute path as on your machine, so error paths are real local
  paths and mtime caches stay warm. Files the command writes (the lockfile, snapshots,
  and ignored files matching `outputs`, by default `gen/**`) come back when it exits; a
  file you edited meanwhile keeps your version and the box's copy is saved under
  `.git/vibestack-remote/kept/`. Dev servers also get your edits live. SSH compresses
  the traffic, which matters most on a slow link.
- **Git stays local.** Commit and push as usual; the box never pushes.
- **Like a local process.** Piped stdin reaches the command, and Ctrl-C and SIGTERM stop it.
  The command runs detached from the SSH connection: when the connection drops it keeps
  running, and the client reconnects and receives the output it missed, exactly once.
  When the agent that ran it goes away, the box stops it within 4 minutes. A command
  that started and could not be reached again is never rerun; it exits 75.
- **Ports.** Ports a command listens on are forwarded to `localhost` while it runs.
- **Secrets.** Ignored files matching `include` (default `.env`, `.env.*`, `.dev.vars`)
  travel with the worktree (and so into a boat template saved from it, which stays
  private to your account); variables named in `env` are copied from your shell.
  `~/.config/vibestack/turbo-cache.json` is copied to each box, so boxes share the
  Turbo remote cache with your machine and CI.
- **Memory.** Every command runs in its own cgroup capped at its `memoryGb`; a box admits
  a command only when the limits of what already runs leave room, so one runaway proof
  cannot take down the others. The box is sized for the largest limit, so a small
  project limit with one large command keeps most runs light. `vibestack-remote stats`
  reports peak memory per command and `--write` records suggested limits in
  `vibestack.json`, never more than the largest box your plan offers.

The project commits what it needs, never where it runs:

```json
{
  "remote": {
    "memoryGb": 4,
    "commands": { "check": { "memoryGb": 12 }, "dev": { "watch": true }, "deploy": { "local": true } },
    "include": ["**/.env", "**/.dev.vars"],
    "outputs": ["gen/**", "**/gen/**"],
    "env": ["CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID"],
    "provision": ["node packages/vibestack/src/spec.ts doctor --install-dafny"]
  }
}
```

`setup` (default: a frozen, offline-preferred pnpm install) runs on the box when the
lockfile or `setupInputs` change; `provision` runs once per box. `enable --config <file>`
stores a file's `remote` block for branches that have none; a branch's own
`vibestack.json` wins over it. The other `vibestack-remote` commands:

| Command | Does |
|---|---|
| `status` | the worktree's sandbox and plan, the box's memory, load and running commands; never starts a sandbox |
| `stats [--write]` | peak memory per command and suggested limits |
| `doctor` | checks the client, plan, box and memory limits end to end |
| `shell` | opens a shell in the worktree on its box |
| `template` | saves the warmed sandbox as the repository's template |
| `stop`, `destroy` | stops or deletes the worktree's sandbox |
| `gc [--yes]` | deletes sandboxes of removed worktrees; `--yes` also deletes `vs …` sandboxes this machine has no record of |

`VIBESTACK_REMOTE=off` runs one command locally.

## Examples

Each example is a standalone project consuming `vibestack` as a package:

| Project | What it covers | Scaffold / Open in Studio |
| --- | --- | --- |
| [Order checkout](examples/order/README.md) | Guards, payments, cancellation, and a proved event ledger | `create-vibestack demo --example order` · `vibestack-studio examples/order` |
| [Team dashboard](examples/dashboard/README.md) | Shared spreadsheets, chat notifications, and a project registry | `create-vibestack demo --example dashboard` · `vibestack-studio examples/dashboard` |
| [Shared to-do list](examples/fullstack/README.md) | HTTP server, browser client, and two tabs over an unreliable network | `create-vibestack demo --example fullstack` · `vibestack-studio examples/fullstack` |
| [Assistant](examples/assistant/README.md) | Trusted senders, bounded turns, confirmation before payment, secret card | `create-vibestack demo --example assistant` · `vibestack-studio examples/assistant` |

## Repository

| Path | Holds |
| --- | --- |
| `packages/vibestack` | Released as `vibestack.tgz`: CLI, generator, simulator, prover, testing/design/eslint exports, and bundled skills |
| `packages/studio` | Released as `vibestack-studio.tgz`: standalone Vibestack Studio server and prebuilt React UI |
| `packages/create-vibestack` | Released as `create-vibestack.tgz`: project scaffolder bundling `template/` |
| `apps/site` | Marketing landing page deployed to [vibestack.fun](https://vibestack.fun) |
| `template/` | Starter workspace (`template/apps/app`, `template/packages/cli`, `template/packages/design-system`, `template/packages/ui`, `template/spec/`) |
| `examples/` | Standalone example applications (`examples/order`, `examples/dashboard`, `examples/fullstack`, `examples/assistant`) |
| `selftest/` | Tool self-tests, docs/example checks, and spec fixtures |
| `.agents/skills/` | Canonical agent skills and references |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
