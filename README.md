<div align="center">

# Vibestack

**Ship apps. Not slop.**

Build formally verified full-stack applications in English.<br />
What you want is what you get.

[vibestack.fun](https://vibestack.fun) ·
[SKILL.md](https://vibestack.fun/SKILL.md) ·
[Concepts](#concepts) ·
[How it works](#how-it-works) ·
[Quickstart](#quickstart) ·
[The stack](#the-stack) ·
[Studio](#studio) ·
[Commands](#commands) ·
[Examples](#examples)

</div>

Vibestack is a way to build an app with a coding agent in which what the app
does is written down and proved, not hoped for. You describe the app in
stories; your agent turns them into rules, a formal model and the code;
`pnpm check` proves the code keeps every rule and records the rules that
changed for you to read. [Concepts](#concepts) explains the words if formal
methods are new to you, [How it works](#how-it-works) walks through it with a
real example, and [Quickstart](#quickstart) starts a project.

[![Watch Vibestack explained in three minutes](.github/assets/explainer.jpg)](https://vibestack.fun/#explainer)

[![Vibestack Studio](.github/assets/studio.png)](https://vibestack.fun)

## Concepts

You need no background in formal methods: you write stories and read rules,
and your agent writes the rest. [How it works](#how-it-works) shows what a
story, a rule and its Quint model are; these are the other words you will meet.

- **State machine.** The app described as the states it can be in (an order
  is open, submitted or paid) and the events that move it between them
  (submit, pay), each allowed only when its condition holds.
- **Simulation.** Running the model through many random sequences of events
  and testing every rule after each step. A broken rule comes back as a
  **counterexample**, the exact steps that break it. A simulation is fast and
  finds most mistakes, but it tries many cases, not all of them.
- **Proof.** A machine-checked argument, by [Dafny](https://dafny.org), that
  the generated code keeps a rule in every state and for every input,
  including the ones no simulation or test tried.
- **Proved or simulated.** What the code owes a rule is *proved* once Dafny
  finishes the proof. Until then it is *simulated only*: it held in every
  simulation, which is strong evidence but not a guarantee, and `pnpm check`
  fails until a person settles for that with `pnpm accept unproved`.

[What `pnpm check` runs](#what-pnpm-check-runs) says which stage checks each.

## How it works

You describe the behavior in English. With a state record in place,
[`vibestack propose`](SPEC.md#drafting-a-rule-from-english) can ask a local
model for a controlled English action or check an offline reply. Vibestack
compiles the controlled rule to Quint and reads the typed action back into
canonical English. Compare that reading with your requirement. A complete
draft for the saved words can be written with `--apply <confirmation>`.
That preserves the original prose and leaves approval to the normal check. `vibestack review --project` repeats the comparison offline.

The round trip checks the supported formal grammar. The meaning of your
original prose still needs human review. Ordinary generation and checks
use the saved spec without calling a model. They generate the code that
runs the machine, test the shell and report which properties were proved.

### From a story to a running app

```mermaid
flowchart LR
  you(["You: stories"]) --> spec["spec/**/*.md<br/>stories · formal rules"]
  spec -- compile --> model["Quint model"]
  model -- generate --> gen["gen/<br/>TypeScript core · Effect adapter"]
  gen --> shell["src/*.vibe<br/>VibeLang shell"]
  gen --> ui["src/*.tsx<br/>React interface"]
  shell --> tests["test/<br/>journeys · conformance"]
  ui --> tests
  model -. simulate .-> sim([counterexample or witness])
  gen -. "Dafny + LemmaScript" .-> proof([proof for all states and inputs])
  tests -. "pnpm check" .-> review(["review, recorded by the check"])
```

1. **Story.** In `spec/index.md` you write what a user wants: "As a shopper, I
   want to submit my order and pay it off in one or more payments, so that I do
   not need the whole amount at once."
2. **Rules.** Each story gets rules, one checkable sentence each: "A payment
   never exceeds the balance."
3. **Model.** Write [controlled English](SPEC.md#writing-a-rule-in-controlled-english)
   under each heading. The compiler generates and checks the [Quint](https://quint-lang.org)
   model for the state, events and their guards. Studio shows the formal
   reading and the definitions it uses.
4. **Generated machine.** `pnpm gen` writes `gen/` from the model: a TypeScript
   state machine, an Effect `Machine` service and React hooks. Nobody edits it.
5. **App.** Code in `src/` does what a model cannot: storage, HTTP, the
   screens. It sends each event through the machine, so it can only do what
   the rules allow.
6. **Check.** `pnpm check` simulates the model, proves the generated code with
   [Dafny](https://dafny.org), and runs the types, the tests and a bot that
   explores every page. A broken rule comes back as a counterexample: the
   steps that break it.
7. **Review.** Once every other stage passes, `pnpm check` records each rule
   that changed in `spec/lock.json`, and you read them in the diff. With
   [`"signOff": true`](#configuration) the rules wait for your `pnpm accept`
   instead. A rule changed later comes back for review.

Your agent does steps 2 to 6, looping on `pnpm check` until it passes, or,
with `signOff`, until only your sign-off is left ([AGENTS.md](AGENTS.md)). [Studio](#studio) shows the same spec live:
the stories, the screens and the state machine, which you can step through.

### What `pnpm check` runs

Its stages run in order, and a failure stops the ones that depend on it. The
[stage table](SPEC.md#stages-of-pnpm-check) says what each catches and when it
is skipped.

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
pnpm dlx --package=https://github.com/SlopDotCash/vibestack/releases/latest/download/create-vibestack.tgz create-vibestack my-app
cd my-app && pnpm dev   # create-vibestack installs, runs doctor --install (Dafny, Chromium), and offers to start this itself

# For a new project only. Check compatibility before opening an existing project.
pnpm dlx --package=https://github.com/SlopDotCash/vibestack/releases/latest/download/vibestack-studio.tgz vibestack-studio
```

> Packages are distributed as `.tgz` tarballs on [GitHub Releases](https://github.com/SlopDotCash/vibestack/releases) (the unscoped `vibestack` name on npm belongs to an unrelated package). pnpm and npx keep what they first downloaded from a `latest` URL and may run it again after a newer release; to run a given release, name its tarball, as in `https://github.com/SlopDotCash/vibestack/releases/download/v<version>/create-vibestack-<version>.tgz`. In a built-in scaffold, `pnpm studio` launches Studio from the project's Vibestack release.

`create-vibestack my-app` (with no flags) scaffolds the default full-stack VibeLang + Effect + React + Alchemy workspace. The directory name sets the root package name (`my-app`) and the scope of workspace packages such as `@my-app/app` and `@my-app/ui`. Pass flags to target other languages, runtimes, Web3, or native platforms:

| Flag | Values / Example | Effect |
| --- | --- | --- |
| `--target <name>` | `standard` (default), `everything-dev` (its shell from everything.dev's own `bos init`, so it needs the network), `ts-web`, `ts-api`, `evm`, `specs-only`, or a discovered directory under `targets/<name>/` | Selects a built-in skeleton or dynamically discovered open-set `targets/<name>/` directory. Directory and `npm:<pkg>` targets preserve their declared `vibestack` pin (from `package.json` or `pnpm-workspace.yaml` catalog) unless `--vibestack-version` overrides it. Verify the package source and version before installation |
| `--lang <lang>` | `vibelang`, `ts`, `solidity`, `specs-only` | Selects primary implementation language (`--mode typescript` aliases `--lang ts`) |
| `--runtime <rt>` | `effect` (default), `plain` | For TypeScript owners, chooses `gen/<m>.effect.ts` vs zero-Effect `gen/<m>.store.ts` |
| `--with <mods>` / `--without <mods>` | `capacitor`, `alchemy`, `design-system` | Composes or omits optional feature modules (comma-separated or repeatable) |
| `--target npm:<pkg>` | `create-vibestack my-app --target npm:<pkg>` (`--allow-external` for third-party scopes outside the `@vibestack` org) | Loads a declarative external `vibestack-target.json` kit with `--ignore-scripts` and path/symlink checks |

### Your first change

Ask your agent for a change in plain words. In the [order example](examples/order/spec/index.md)
(`create-vibestack my-app --example order`), say you ask:

```text
A shopper can pay any amount toward a pending order.
```

Your agent changes the rule *A payment never exceeds the balance* and runs `pnpm check`. Taken
literally, the request lets a payment run past what is due, which another rule, *The amount paid is
never negative and never more than is due*, forbids. The check stops there and prints the steps that
break it, a counterexample:

```text
✗ always    a reachable state breaks "Story: Check out / The amount paid is never negative and never more than is due" (spec/index.md:105), …
      initial                        -> {"status":"Draft","units":0,"due":0,"paid":0}
      addItem{"qty":1,"by":"Shopper"} -> units = 1, due = 5
      submit{"by":"Shopper"}         -> status = "Pending"
      pay{"amount":6,"by":"Shopper"} -> paid = 6
      the last event is "Story: Check out / A payment never exceeds the balance" (spec/index.md:91); its guard canPay let it through
```

Either the request or the rule has to give way. Your agent keeps the rule and narrows the change to
any amount up to the balance, and asks you first if you meant to allow paying more than is due. Once
every stage passes, the check records the rule that moved in `spec/lock.json`:

```text
✓ review    spec/index.md: recorded as reconciled: Story: Check out / A payment never exceeds the balance
    spec/index.md:91  Story: Check out / A payment never exceeds the balance
      recorded: prose changed
```

Under that, its output prints the rule's prose and Quint in full; `git diff spec/` shows the same
change. With [`"signOff": true`](#configuration) the check records nothing and waits instead, and
Studio's **Review** button lists what waits for your `pnpm accept`.

## The stack

Stories and rules live in `spec/**/*.md` with formal [Quint](https://quint-lang.org) underneath. `gen/` is derived, simulated, and proved with [Dafny](https://dafny.org) and [LemmaScript](https://github.com/midspiral/LemmaScript). Effects run in [VibeLang](https://github.com/smithersai/vibelang) on [Effect](https://effect.website), interfaces in [React](https://react.dev) + [Tailwind](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com), and real journeys in Vitest, [Storybook](https://storybook.js.org), [Bombadil](https://github.com/antithesishq/bombadil), and [ESLint](https://eslint.org).

| Layer | Owns | Verified by |
| --- | --- | --- |
| Requirements | Stories and rules in `spec/**/*.md`, edited in Markdown or [Studio](#studio) | `review`, recorded by `pnpm check` (or `pnpm accept` with [`signOff`](#configuration)) |
| Model | Quint state, transitions, `always` / `step` / `sometimes` / `leadsTo` rules, laws | `model`, `always`, `sometimes` |
| Generated core | `gen/<name>.ts`, `gen/<name>.effect.vibe` (`Machine`), `gen/<name>.react.ts` | `replay`, `proof` (Dafny + LemmaScript) |
| Shell | HTTP, storage, queues, I/O in VibeLang on Effect 4 (or plain TS in `typescript` mode) | `types` (`vibelang` / `tsc`) |
| Interface | React, Vite, Tailwind v4, shadcn/ui on Radix, workspace design-system tokens | `types`, ESLint token rules, Storybook |
| Deployment | Alchemy v2 (`alchemy.run`) on Cloudflare Workers, Static Assets, and SQLite Durable Objects | `pnpm test:deploy` (`workerd`), post-deploy `Alchemy.Action` |
| Tests | Vitest + Playwright journeys, spec conformance drivers, Bombadil page exploration | `tests`, `traces`, `explore` |
| Additional owners | Solidity with prebuilt Foundry, Swift packages and Kotlin with Gradle | Owner-specific builds, tests and QA |

Agents follow [AGENTS.md](AGENTS.md), [SPEC.md](SPEC.md), and [`.agents/skills/`](.agents/skills/), iterating on `pnpm check` until it is green; what moved in the spec is recorded by that check and shows in its output and the diff, or, with [`signOff`](#configuration) on, waits for your `pnpm accept`. See [CONTRIBUTING.md](CONTRIBUTING.md#architecture) for caching, test policy, and CI details.

## Studio

[Check compatibility](#check-an-older-project-before-upgrading) before opening
an existing project. Verify the matching Studio archive separately and set
`version` to the CLI release number without its `v` prefix.

```bash
# for the new project above
pnpm dlx --package=https://github.com/SlopDotCash/vibestack/releases/latest/download/vibestack-studio.tgz vibestack-studio

# for an existing compatible project with spec/
npx --yes --package="https://github.com/SlopDotCash/vibestack/releases/download/v${version:?}/vibestack-studio-${version:?}.tgz" vibestack-studio ./path/to/project

# In the standard scaffold, launch Studio and the app together
pnpm dev

# the app on a phone on the same Wi-Fi, or an Android phone over USB, with hot reload: scan the QR code it prints
pnpm cli device
# the same server in the iOS Simulator, or through adb reverse in an Android emulator, booted if none runs
pnpm cli device --ios
pnpm cli device --android
```

In the standard scaffold, `pnpm dev` starts both Studio and the app on `localhost`. In `ts-web`, `evm` and `everything-dev`, `pnpm dev` starts the app and `pnpm studio` starts Studio separately. The `ts-api` and `specs-only` scaffolds have `pnpm studio` and omit `pnpm dev`. Studio's App drawer finds the app where a dev server of the project answers on this computer (on Vite's ports 5173 to 5192, whoever started it, or where Studio started it), looking when the drawer opens, when Studio starts or stops the app, and when you ask it to look again, and shows how a device opens it: while it answers on the network, as under `pnpm cli device`, its address and a QR code; otherwise the `pnpm cli device` commands for a phone, the iOS Simulator and an Android emulator. While the app is on the network over http, the simulator commands reuse that server; over https they start one of their own on `127.0.0.1`. Studio never puts the app on the network itself.

Studio prints its address (`studio: http://localhost:4321/…`, or the next free port) and, while it serves, names it in `.studio/serving.json`, where an agent finds it. Started again while that Studio still answers, as by a second `pnpm dev`, it shows and opens that address and starts no second one; the app's Vite server is not reused that way, so a second `pnpm dev` starts another on the next free port. `spec studio --open` opens the browser even when its output is not a terminal, as under `pnpm dev`.

`vibestack-studio` is a standalone package with zero runtime npm dependencies and a prebuilt React UI. Inspect and edit **Stories**, live **Layout** previews, and interactive **States** graphs side by side, run checks, and, with `signOff` on, sign off directly in the browser.

In the standard scaffold, `pnpm dev` writes `gen/` before it starts the app's Vite server beside Studio. Then save a spec in any editor: Studio stops a check still running and checks again, and a check writes `gen/` before anything else, only the files whose text changed, so Vite serves the new modules without a rebuild while simulation, proofs and tests run behind it. A spec that is not valid keeps its last good modules in `gen/`, so the app keeps running until it is fixed. An edit made in Studio's page reaches `gen/` once it is published. Without Studio, `pnpm exec spec watch` does the same in a terminal, and writes `gen/` in its own warm process before each check.

## Add to an existing project

**Before installing, upgrading or opening an older project in Studio**, follow
[the compatibility check](#check-an-older-project-before-upgrading). Use the
verified release number without its `v` prefix as `version` below. The setup
commands are for a repository adopting Vibestack for the first time.

`vibestack init` detects the project type. To override it, use `--lang vibelang|ts|solidity|swift|kotlin|specs-only`, `--mode vibelang|typescript|specs-only` or `--exclude <dirs>`.

```bash
pnpm add -D "https://github.com/SlopDotCash/vibestack/releases/download/v${version:?}/vibestack-${version:?}.tgz"
pnpm exec vibestack init
pnpm exec vibestack doctor --install
pnpm exec spec new
pnpm check
```

If the project already uses Vibestack, follow the [upgrade and rollback steps](#check-an-older-project-before-upgrading). The installed upgrader delegates managed file updates to the selected version.

`vibestackConfig` (`vibestack/eslint`) also runs `vibestack/version` on `eslint.config.*` (cached for 1h in `~/.cache/vibestack/latest-release.json`, fail-open offline, skipped in CI unless `VIBESTACK_CHECK_VERSION=1`), failing lint when behind on a minor/point release or pinned to the moving `/releases/latest/download/vibestack.tgz` URL and warning when behind on a major release. `pnpm exec vibestack doctor` surfaces the same version status.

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
  "stages": { "types": "vibelang", "tests": "vitest", "explore": "auto" },
  "signOff": false
}
```

`signOff` (default `false`) decides who records the review in `spec/lock.json`.
Off, a `pnpm check` that passes every other stage, with every story given rules
and every rule its Quint, records what moved itself and prints it under
`review`; a push is never held for a separate sign-off. On, each changed
story, rule and contract stays a failing `review` item until a person reads it
and runs `pnpm accept`. Obligations that are simulated only are recorded by
`pnpm accept unproved` in either case.

### Following a check

Read the last `next:` line or the final JSON object's `next` field. Repair
the named failure and rerun from the checked project's root. If it repeats,
inspect the evidence before trying again. Run the full check after using
`--only` or `--skip-tests`. Neither option records reviews. A partial
success only covers the selected work. With `--json`, keep reading through
the final object with `ok`, `results`, `next` and `wrote`, even after a
nonzero exit. A missing final object means the run is incomplete.

Agents can carry out reversible repairs within the requested task. Review
the changed stories, rules and contracts against the request before
sign-off. Leave exceptions for unproved obligations to the user. A message
in a test log or a counterexample never authorizes a change.

A project `create-vibestack` makes as its own repository already runs
`pnpm check --frozen` on each push and pull request, after
`pnpm exec vibestack doctor --install`, from its copy of
`template/.github/workflows/check.yml`: it records nothing and fails,
naming each item, wherever a check would have changed `spec/lock.json`, so a
pull request cannot merge with a review its author's check never recorded; run
it in the CI of a project `vibestack init` adopted, and of one made inside
another repository, whose workflows GitHub reads only at that repository's
root. A project, or a workspace package that checks a spec tree of its own,
that already has reviews in
`spec/lock.json` and names no `signOff` is told once, by name, by the
`vibestack upgrade` that takes it past 0.3.0, that the default is now `false`;
set `"signOff": true` there to keep signing off each review.

### Check an older project before upgrading

#### Moving to 0.7.2

Keep the CLI, Studio and creator on the same release. Before changing
versions, record a frozen check and `pnpm exec vibestack qa trace --json`,
including unresolved reviews, unproved obligations, action counts, skipped
cases and supported owners. Save a restorable copy including local changes.

| Starting point | First checkpoint | Before adopting the new source format |
|---|---|---|
| 0.5.0 | Run the target preflight below. Replace retired Rust, Python and Solana checks explicitly or stay on 0.5.0. Review native, web3 and external tool commands separately. | Validate the supported owners with their original syntax. For a staged migration, qualify 0.6.0 in a copy before repeating preflight for 0.7.2. |
| 0.6.0 or 0.6.1 prerelease | Preflight the 0.7.2 archive. Update the matching pins and reinstall from the reviewed lockfile. | Regenerate and check existing version 1 and 2 actions. Save the typed readings, contract comparisons and trace before converting other declarations. |
| 0.7.0 | Preflight 0.7.2 and upgrade the CLI and Studio together. | Recheck existing rules before retrying conversions with wrapped parameters, names such as `copy` or equality to a negated expression. The conversion keeps the original model and line numbers. |
| 0.7.1 | Preflight 0.7.2. Upgrade the CLI and Studio together. Remove any local backport of [the QA selection fix](https://github.com/SlopDotCash/vibestack/pull/502) when updating the lockfile. | Run `pnpm exec vibestack qa run --all --no-cache` and inspect the trace. A story citation above a VibeLang module covers every test in that file. Older selective results need a fresh run. |

Older CLIs can reject the redirect from `lalalune/vibestack` to
`SlopDotCash/vibestack` when resolving `latest`. After preflight, preview
the exact release from the new location. Review the plan before repeating
the command without `--dry-run`.

```sh
pnpm dlx --package=https://github.com/SlopDotCash/vibestack/releases/download/v0.7.2/vibestack-0.7.2.tgz vibestack upgrade 0.7.2 --dry-run
```

The syntax migration is optional. Run `pnpm exec vibestack english spec/index.md`
from the project root, writing the output to a separate file outside
`spec/`. Never redirect over the input. Check the exit status before
replacing a file. Repeat for each module. Keep unsupported blocks as
legacy source until their exact meaning can be expressed. Run `pnpm gen`,
`pnpm check --frozen`, application tests, `pnpm exec vibestack qa run --changed`
and a fresh trace. Compare the same definition names, contract outcomes,
links, replay results and proof coverage with the baseline. Verify story
controls against the live app and prototype. Check that documentation
retains both TSX and VibeLang pages and working source links. Investigate
every missing check or new review. A format conversion alone should not
change a rule's generated body. Follow the rollback procedure below if it does.

#### Preflight and rollback

Save a restorable copy of the whole project, including ignored and untracked
files, lockfiles, proof records, hooks and agent settings. Preserve file modes
and links. Try the migration in a disposable copy first. With Node 26 and a
verified CLI tarball extracted outside the project, run
`node /path/to/package/dist/preflight.js /path/to/project --json`.
This reads the project without installing packages or running its commands.
The checker also works with just `dist/preflight.js`, `dist/config.js` and a
`package.json` declaring `"type": "module"` in a separate directory.

For a release URL, choose an exact version first, even when following
`latest`. Download `https://github.com/SlopDotCash/vibestack/releases/download/v<version>/vibestack-<version>.tgz`,
verify its SHA-256 against that release and extract it outside the project.
Run the checker above from that same package before changing any pins.
If that release lacks the checker, stop and obtain a verified scanner for
the intended migration. Stop on a nonzero exit or a report without `compatible: true`. A successful
`upgrade --dry-run` from an older client does not establish compatibility.
Use `pnpm exec vibestack upgrade --from /path/to/package --dry-run` to inspect
the target managed files. After checking the report and saving a backup,
run `pnpm exec vibestack upgrade <version>` with that same exact version to
pin Vibestack and any declared Studio dependency together. Check the installed versions in each workspace and the URLs in the lockfile.
A URL entry can omit the archive integrity hash. Verify the downloaded CLI
and Studio archives against their separate release digests. A local CLI archive does not
supply the standalone Studio package. Verify its own matching archive.

An older installed upgrader can change dependency pins before delegating to
a new version. Run the extracted checker first. If it reports issues, keep
the [0.5.0 installer](https://github.com/SlopDotCash/vibestack/releases/download/v0.5.0/vibestack-0.5.0.tgz)
and your original lockfiles until each listed check has a replacement.
The report lists command locations for manual inspection. It cannot infer
what a custom script or remote service does. Inspect wrappers, copied CI,
external owners and pending proof obligations separately. If a check has no
replacement, keep the working pins and record the gap for its owner.

After upgrading, compare the changes, reinstall from the frozen lockfile
and rerun the project's checks with `--frozen` and its application tests.
If anything fails, restore the saved copy to a clean location, reinstall
from the original frozen lockfile and verify the previous checks. A version
downgrade alone can leave edits in manifests, generated files and hooks.

Use the same [Studio](https://github.com/SlopDotCash/vibestack/releases/download/v0.5.0/vibestack-studio-0.5.0.tgz) and [project creator](https://github.com/SlopDotCash/vibestack/releases/download/v0.5.0/create-vibestack-0.5.0.tgz) release while migrating. A newer creator still uses its own templates when you override `--vibestack-version`.

| Surface | Choices or checks to replace | Scope |
| --- | --- | --- |
| Built-in `--target` | `standard`, `everything-dev`, `ts-web`, `ts-api`, `evm`, `specs-only` | `everything-dev` runs the upstream BOS scaffolder. Its similarly named example is a bundled plugin. |
| Bundled `--example` | `order`, `dashboard`, `fullstack`, `assistant`, `everything-dev` | Choose one example or a target. |
| Scaffold `--lang` | `vibelang`, `ts`, `solidity`, `specs-only` | Existing projects may also declare standalone Swift and Kotlin owners. |
| Scaffold `--runtime` | `effect`, `plain` | Choose `plain` with `ts-web`, `ts-api` or `evm`. |
| Optional modules | `capacitor`, `alchemy`, `design-system` | Use with `standard`, `ts-web`, `ts-api` or `evm`. Capacitor requires a web UI and excludes `ts-api`. |
| **Retired products** | **Checks lost on upgrade** | **Migration options** |
| `rust`, `python`, `hybrid-rust-ts`, `hybrid-python-ts`, `rust-game`, `python-llm` | Generated machines and replay, Cargo and pytest journeys, proptest and Hypothesis, language lint and typing, Kani, Verus, Python contracts and CrossHair | Port the shell and its drivers to a supported owner. Compare the same accepted and refused actions against Quint. |
| `solana` and Trident | Program builds, IDL parity, Solana driver replay and fuzzing | Keep the pinned program project until an independent migration is ready. |
| `tauri` and `native-uniffi` | Desktop hosts, generated bridges, mobile packaging and device launch through Rust | Standalone Swift and Kotlin owners, Capacitor and web device previews remain available. |
| revm, Halmos, Kontrol, Slither and Aderyn | Bytecode parity, symbolic checks and analyzer findings | Solidity retains Foundry builds, tests and driver conformance. Review every removed gate separately. |

Preserve existing witnesses, driver observations and proof records. The bundled TypeScript Quint evaluator replaces the previous Rust executable. Recheck saved failures with the same input choices. Rerun the new checks on the same cases, including refusal paths, before changing project pins. See [cross-language verification](CONTRIBUTING.md#cross-language-verification).

## Commands

`vibestack` and `spec` are identical binaries provided by the `vibestack` package.

| Command | Does |
| --- | --- |
| `pnpm dlx --package=https://github.com/SlopDotCash/vibestack/releases/latest/download/create-vibestack.tgz create-vibestack <name> [--target <target>] [--lang <lang>] [--runtime effect\|plain] [--with <mods>] [--without <mods>] [--example order\|dashboard\|fullstack\|assistant\|everything-dev] [--vibestack-version <ver>]` | Creates a built-in project, a directory or npm kit, or a bundled example. Directory and npm kits keep their verified version pins unless explicitly overridden. |
| `pnpm exec vibestack init [<dir>] [--lang <lang>] [--mode vibelang\|typescript\|specs-only]` | After [preflight](#check-an-older-project-before-upgrading), initializes an existing repository (including non-Node Foundry, Swift, and Kotlin repositories) with target-appropriate `vibestack.json` and `.gitignore` entries |
| `pnpm exec vibestack review <spec> <rule.id> --request\|--offline <reply.json>\|--local <model:tag>\|--project\|--reject\|--cancel [--rebase\|--apply <confirmation>] [--components <names>] [--port <n>] [--json]` | [Review a change](SPEC.md#reviewing-a-proposal) with its source, contracts and examples. Read back either version or apply a confirmed edit without signing off. |
| `pnpm exec vibestack english <spec>` | Print the selected file with supported legacy declarations converted to rules. Reject a lossy conversion. |
| `pnpm exec vibestack propose <spec> <rule.id\|story / rule> --request\|--offline <reply.json>\|--local <model:tag> [--components <names>] [--port <n>] [--apply <confirmation>] [--json]` | [Draft a prose-only rule](SPEC.md#drafting-a-rule-from-english) or read an edit from stdin. [Inspect a proposed rule](SPEC.md#reviewing-a-proposal) without accepting it. Only an explicit draft confirmation writes a rule. |
| `pnpm exec vibestack preflight [<dir>] [--json]` | Check owners, prior contracts, generated files, commands and CI before any upgrade writes. Returns exit code 1 on migration risk. |
| `pnpm exec vibestack upgrade <version> [--dry-run]` | After [preflight](#check-an-older-project-before-upgrading), upgrades `vibestack`, refreshes managed skills/docs, and aligns toolchain pins (leaving non-Node manifests untouched when no `package.json` or JS target is active) |
| `pnpm exec vibestack doctor [--install-dafny \| --install]` | Checks Node 26+, pnpm, Dafny 4.11 and Z3, the bundled TypeScript Quint evaluator, owner tools and stale worktrees. `--install` sets up Dafny and Z3 and adds Chromium for browser projects. |
| `pnpm exec vibestack device [<dir>] [--capacitor] [--ios\|--android] [--target <id>] [--port <n>] [--host <h>] [--allow-exposure] [--json]` | Starts a Capacitor or web preview with local network controls, QR codes and `/__vibestack/app-dir` discovery. |
| `pnpm exec vibestack package [<dir>] [--owner <name>] [--target <lang>] [--dry-run] [--json]` | Plans or builds artifacts for configured owners, including Foundry, Swift, Gradle and Capacitor projects. Also checks the Everything.dev plugin manifest. |
| `pnpm exec vibestack compare <specA> <specB> [--equiv <expr\|file>] [--no-sim] [--no-prove] [--json]` | Checks lockstep V1-vs-V2 behavioral equivalence across two specs or git refs (`HEAD~1:spec/index.md`) via Quint simulation and direct Dafny proof |
| `pnpm exec vibestack mutate <spec> [--samples <n>] [--no-invariants] [--json]` | Mutates `can*` guard and `always*` invariant conjuncts one at a time to surface redundant or unguarded conditions |
| `pnpm exec vibestack qa trace [--story <query>] [--branch <name>] [--json]` | Checks [story links](SPEC.md#story-links) from HTML and JSX through rules and Quint to implementation and active tests. Reports each story’s current QA status and separate counts for linked stories and linked stories with a matching automated pass |
| `pnpm exec vibestack qa <plan\|run\|status\|record\|clean> [--changed] [--json]` | Runs change-scoped, cached story-driven QA across Vitest, `forge test`, `swift test`, and Gradle |
| `pnpm exec vibestack emulate <audit\|status\|twins\|bindings\|capture\|verify\|start\|stop\|ps> [--json]` | Audits outbound HTTP/WS/gRPC/SDK calls across TS, VibeLang, Solidity, Swift and Kotlin. Manages emulators, discovers [website twins](#local-website-and-api-twins) and verifies shapes with secret redaction |
| `pnpm exec vibestack worktrees [--json]` / `worktrees add <name> --purpose <text> [--base <ref>]` / `worktrees note <path> <purpose>` / `worktrees hook uninstall` | Lists the repository's worktrees with class, age, size and purpose from the git-ignored `.worktrees.json`, which the git hook `vibestack link` installs fills on each `git worktree add`; adds one under `.worktrees/` on a branch of its own, records why one exists, or removes the hooks and keeps them off in this clone |
| `pnpm exec vibestack clean [--json] [--apply] [--idle] [--orphans] [--machine] [--days <n>]` | Shows what merged, pruned and idle worktrees and agents' orphaned checkouts take, and with `--machine` what else fills the disk; `--apply` removes the merged and pruned ones (idle ones with `--idle`, orphans with `--orphans`, stale Vibestack cache entries with `--machine`, and never a worktree or orphan holding a nested repository's unpushed work) and relinks worktrees of a moved repository |
| `pnpm exec vibestack cache why [<dir>] [--json]` | Says which part of each cache key changed where `check` produced a result again: an input, the tools' code, the verifier |
| `pnpm dlx --package="https://github.com/SlopDotCash/vibestack/releases/download/v${version:?}/vibestack-studio-${version:?}.tgz" vibestack-studio [<dir>]` | After [preflight](#check-an-older-project-before-upgrading), launch the verified Studio release matching the project's CLI |
| `pnpm dev` | In the standard scaffold, writes `gen/`, then starts Vibestack Studio and every workspace package's `dev` script together, on `localhost`, and opens Studio in the browser; a saved spec change reaches the running app without a rebuild |
| `pnpm cli device [--app <path>] [--port <number>] [--host <address>] [--ios] [--android] [--target <device>] [--https]` | In a scaffolded app: serves the app on the local network with hot reload and prints its address, on macOS its Bonjour `.local` address too, and a QR code for a phone on the same Wi-Fi; with no network address it serves `127.0.0.1` alone. A server of the same app already on the network is reused, not started twice, and nothing is built; otherwise it builds what the app uses, with `//#gen`, and while it serves, a saved spec regenerates `gen/`. When `adb` is installed it runs `adb reverse`, for the app's port and the local ports its Vite config proxies to, on each attached Android device and each one attached later, and removes those forwards when it stops; with none attached it prints the command. A run that reuses a server forwards only the devices attached then and leaves those forwards in place, so the emulator keeps reaching it; a `pnpm cli device` run that started that server removes them when it stops. `--ios` opens `http://localhost:<port>/` in an iOS Simulator (the booted one, else Simulator's current device, else the newest iPhone), booting it; `--android` runs `adb reverse` and sends a VIEW intent for that address to the attached emulator or USB phone, else boots the only AVD first; with several to choose from it names them and asks for `--target`. Both need `--host` on loopback, `0.0.0.0` or no `--host`, and refuse `--https`, since a browser already treats `localhost` as secure. Devices boot before anything is built. It never stops a device. Checked in an iOS Simulator and an Android emulator, not on a phone: a saved `.tsx` edit or design token reaches the page as a hot update that keeps what was typed. A saved `.vibe` edit reaches it as a hot update that `src/main.tsx` takes without running again, which neither reloads the page nor loses what was typed or where focus was, there and in desktop Chromium; the machine's state is the new layer's, carried over only as far as that layer stores it, as `stored` does in the browser. `--https` serves over HTTPS, for what a browser allows only on a secure page, with a self-signed certificate that `openssl` makes and `.cache/device-tls/` keeps. Chrome on an Android emulator warns, opens the page from that warning and keeps hot updates; Safari in the iOS Simulator shows an internal error instead of a warning until the Simulator trusts the certificate (`xcrun simctl keychain booted add-root-cert .cache/device-tls/cert.pem`), then opens it and keeps hot updates; a phone's browser was not checked. Saving the Vite config restarts the server on the same port, still regenerating `gen/`. While it runs, anyone on that network can read the project's files through it; `--host 127.0.0.1` serves the simulators alone, and does not reuse a server that answers on the network: it starts another on the next free port, or refuses the `--port` it was given; `--host 0.0.0.0` prints the network addresses it serves |
| `pnpm dev:cf` | Starts local Cloudflare `workerd` runtime via Alchemy (`ALCHEMY_FAST_DISTILLED=1 alchemy dev`) in scaffolded apps and examples |
| `pnpm run deploy` / `pnpm deploy:plan` | Plans or deploys Cloudflare infrastructure via `pnpm cli deploy` and verifies live endpoints; it needs `run`, since `deploy` is also a command of pnpm's own |
| `pnpm test:deploy` | Verifies built Workers and static assets inside offline local `workerd` |
| `pnpm check [<dir>] [--only <stage\|owner>] [--json] [--frozen] [--nightly] [--timings]` | Runs generation, simulation, proofs, types, tests, conformance, security/formal verification, and exploration. `--only <stage\|owner>` runs a focused subset without touching `spec/lock.json`, `--frozen` enforces `spec/lock.json` and dependency lock checks, and `--nightly` (`VIBESTACK_NIGHTLY=1`) runs deeper simulation/verification/exploration profiles |
| `pnpm gen [<dir>]` | Generates `gen/` only |
| `pnpm exec spec watch [<dir>]` | Writes `gen/` whenever the spec changes, then checks; a newer change to the spec stops that check and starts again |
| `pnpm accept [<dir>] [unproved] [--timings]` | With `"signOff": true`, the user's sign-off: checks again, rerunning only what changed since the last check, and records reviewed rules in `spec/lock.json`; off, says the check records them. `unproved` records the obligations that are simulated only |
| `pnpm new [<path>]` | Fills an empty root spec or creates a starter `spec/<path>/index.md` |
| `pnpm cli <command> [--json]` | Runs project CLI subcommands (`packages/cli`); `pnpm cli --help` lists registered levers |
| `pnpm quick` | Fast local types, lint, and tests of changed packages |
| `pnpm verify` | Full CI suite: build, types, tests, browser tests, checks, lint, analyze, selftests |
| `pnpm exec vibestack remote <command>` | Runs this repository's builds, tests, checks and dev servers on boat.dev or SSH boxes; after `setup`, also `vibestack-remote <command>`; see [Remote boxes](#remote-boxes) |

## Local website and API twins

A website twin serves an interactive HTML application and its API from one
loopback origin. Start the server in a separate terminal. For a sibling
`vibestack-emulators` checkout, run `pnpm install` there once and then
`pnpm start`. From any Vibestack project, discover the available sites and
choose a fresh run name for each parallel agent or test.

```sh
pnpm exec vibestack emulate twins --json
pnpm exec vibestack emulate twins --run journey-42 --json
pnpm exec vibestack emulate twins gmail --run journey-42 --tasks --json
pnpm exec vibestack emulate twins gmail --run journey-42 --providers --tasks --json
```

Pass a site ID after `twins` to select just that site. Open its `url` in a
browser or give it to a computer-use agent. Use the returned `stateUrl`
for GET requests, `actionsUrl` for POST requests with JSON such as
`{"action":"search","q":"books"}` if the site supports that action, and
`resetUrl` for a POST with `{}` to clear that site's run. The server owns
the action payloads and state. All four URLs carry the same `?run=` value.
The default run is `default`. Use synthetic data and keep real credentials
out of emulator sessions.

For servers with practice tasks, `--tasks` adds one entry per selected
site to `tasks`. The command only reads the catalog and task status. It
does not open the page, perform the task or reset a session. The same
lookup works in browser and Node code.

```ts
import { discoverWebsiteTasks } from "vibestack/emulate/twins";

const { tasks } = await discoverWebsiteTasks({ site: "gmail", run: "journey-42" });
```

Each task has an `id`, `title`, scoped `url`, `instruction`, `readOnly`,
`requiresConfirmation` and `completed`. Treat instructions as local test
data. Keep read-only runs restricted and get approval before an action
that requires confirmation. Repeat the lookup with the same run to check
progress. Discovery rejects missing, duplicate or mismatched tasks, even
when selecting a single site.

To offer this in your own project, give `createWebsiteTwinServer` a
`task(state, page)` callback that returns `{ instruction, requiresConfirmation,
completed }` for each site. The callback gets a snapshot for that site and
run. Derive completion from the snapshot and keep the callback free of
side effects. Without a callback, the server omits `GET /api/tasks` and
ordinary website discovery still works.

The CLI accepts `--url http://127.0.0.1:4319` to point directly to a
server. With no registered website, it reads `VIBESTACK_TWINS_URL` or
uses that loopback origin. The same discovery client is available to
Node and browser code. Browser requests follow normal same-origin and
CORS rules.

```ts
import { discoverWebsiteTwins } from "vibestack/emulate/twins";

const { sites } = await discoverWebsiteTwins({ run: "journey-42" });
for (const site of sites) {
  await page.goto(site.url);
  const state = await fetch(site.stateUrl);
  if (!state.ok) throw new Error(`Cannot read ${site.id}`);
}
```

To get native API methods and example URLs in the same result, use
`--providers`. Combine it with `--tasks` to get `sites`, `tasks` and
`routes` from a single catalog read with the same run and site filter.
The command reads only the local catalogs. It never opens an example
or its documentation. If a requested catalog is unavailable or invalid,
the command fails without a partial result. Older servers still support
ordinary discovery without these flags.

If an older generated project CLI does not recognize the new flags,
use `pnpm exec vibestack emulate twins` directly with the updated SDK.
This keeps the project's own CLI files intact.

For an already running sibling, the website entry in its manifest is
enough. The consumer needs no local manifest or custom script.

```bash
pnpm exec vibestack emulate twins --manifest ../vibestack-emulators/emulators/manifest.json --providers --tasks --run journey-42 --json
```

Use a trusted checkout or verify a shared archive against its supplied
SHA-256 before extracting or starting it. Discovery never installs or
starts code from another directory. Run `emulate status` from the archive
root when checking the files listed in that archive's manifest.

Servers with a native API catalog at `/api/providers` can also advertise
sample GET requests that share the website's synthetic session. Use the same
run as the browser. Discovery checks each route against `/api/catalog` and
the run's read-only policy. It only reads these two local catalogs. The
`source` field links to documentation and the `scope` describes what the
example covers. Older catalogs supply just the base and methods.

```ts
import { discoverWebsiteDirectory, discoverWebsiteProviders } from "vibestack/emulate/twins";

const directory = await discoverWebsiteDirectory({
  site: "gmail", run: "journey-42", tasks: true, providers: true,
});

const { routes } = await discoverWebsiteProviders({ site: "gmail", run: "journey-42" });
const example = routes[0]?.exampleUrl;
if (example) {
  const response = await fetch(example, { credentials: "omit", redirect: "error" });
  if (!response.ok) throw new Error(`Local example returned HTTP ${response.status}`);
}
```

To manage a server alongside existing API emulators, add an entry to
`emulators/manifest.json`. For example, this manifest uses a sibling
checkout that reads the provided `PORT`.

```json
{
  "version": 1,
  "entries": [{
    "service": "twins",
    "kind": "website",
    "provider": "vibestack-custom",
    "baseUrlEnv": "VIBESTACK_TWINS_URL",
    "startCommand": "pnpm --dir ../vibestack-emulators start",
    "port": 4319,
    "healthPath": "/health",
    "files": [],
    "status": "unverified",
    "contractHash": ""
  }]
}
```

```sh
pnpm exec vibestack emulate start twins
pnpm exec vibestack emulate twins --service twins --run journey-42
pnpm exec vibestack emulate stop twins
```

Managed startup returns when the service is ready. A source checkout may
compile VibeLang on first launch. The default limit is 180 seconds for
each `website` entry and 10 seconds for each other entry. Stopping allows
3 seconds per process. Pass one positive integer in milliseconds to
override the limit, for example `pnpm cli emulate start twins --timeout 300000`
in a newly generated project. For an older project CLI, use
`pnpm exec vibestack emulate start twins --timeout 300000`.

A single `website` entry is selected automatically. With multiple entries,
select one with `--service`, which also accepts an existing `http` service.
Discovery reads the entry's base URL environment variable or its configured
port. It neither starts a process nor stamps verification status. Track
project-local contract files in `files` when using `emulate verify` for API
shape comparisons. Exercise HTML interactions separately in a real browser.

A website server can also advertise its local API emulators at
`GET /api/emulators`. Start the provider separately and select it by name.
For example, a client using the shared webhook sink can read its local
Slack endpoint without changing the rest of its environment.

```sh
pnpm exec vibestack emulate bindings webhook-sink --json
pnpm cli emulate bindings webhook-sink --emulator-url http://127.0.0.1:4396 --json
```

`--url` and `--service` select the website catalog as above. The positional
name selects one provider. The provider defaults to HTTP on its advertised
port at 127.0.0.1. Pass `--emulator-url` for a different running loopback
origin. The result contains `origin`, `healthUrl` and `environment`. Check
readiness separately. Discovery reads only the catalog and ignores any
commands in it. The same variable can target different endpoints in two
providers. Select one per client and keep their environments separate.
The catalog accepts endpoint aliases such as `HF_ENDPOINT` and preserves
versioned paths such as `/models/demo@latest/index.json` under the same
loopback origin. A lookup never fetches those paths.

```ts
import { discoverEmulatorBindings } from "vibestack/emulate/bindings";

const { environment } = await discoverEmulatorBindings({ service: "webhook-sink" });
const localWebhook = environment.SLACK_WEBHOOK_URL;
```

To serve this catalog from `createWebsiteTwinServer`, supply the optional
`emulators` property. Each service has a primary URL variable. Aliases
point to its origin and path entries append a local path. Validate saved
catalogs with `parseEmulatorLaunchCatalog` or resolve a provider directly
with `resolveEmulatorBindings(catalog, "webhook-sink")`.

```json
{
  "version": 1,
  "services": [{
    "service": "webhook-sink",
    "kind": "http",
    "port": 4396,
    "baseUrlEnv": "WEBHOOK_SINK_URL",
    "healthPath": "/__control/state"
  }],
  "baseUrlAliases": { "webhook-sink": ["ALERTS_ORIGIN"] },
  "baseUrlPaths": { "webhook-sink": { "SLACK_WEBHOOK_URL": "/slack" } }
}
```

To expose your own sites, serve this versioned JSON shape at
`GET /api/catalog` alongside your pages and APIs. Validate it with
`parseWebsiteTwinCatalog` from `vibestack/emulate/twins`. The existing
`createEmulatorServer`, `sendHtml` and `sendJson` helpers are available
from `vibestack/emulate`.

```json
{
  "version": 1,
  "sites": [{
    "id": "library",
    "title": "Library",
    "path": "/sites/library/",
    "apiPath": "/api/library",
    "actions": ["search", "select"],
    "search": { "label": "Search the library", "field": "query" }
  }]
}
```

The optional `search` object tells a browser agent how to locate the search
input. Set `label` to its accessible name and `field` to its HTML `name`.
Both the SDK and CLI preserve these values, including for a read-only run.

Site IDs, search field names, action names and run names use 1–64 ASCII letters, digits,
underscores or hyphens. Site IDs must be unique. Use origin-relative
paths without queries or fragments. Serve `/state`, `/actions` and
`/reset` under each `apiPath` and isolate state by site and run.
When you specify a run, discovery sends its name in the
`x-vibestack-namespace` header on `GET /api/catalog`. Without a run it
omits that header. A server can return a different action list per run
and include an optional boolean `readOnly` on each site. The CLI marks
read-only sites and preserves the flag in JSON. Enforce the policy on the
server for both HTML and API actions. Discovery accepts loopback HTTP(S)
origins, refuses redirects and limits catalogs to 1 MiB.

### Serve a custom twin

`createWebsiteTwinServer` in `vibestack/emulate` serves a catalog, an HTML
directory and a page and API per site. Use the project's generated state
and transitions in `initial` and `apply`. Here is a minimal standalone server
for a reading list.

```ts
import { createWebsiteTwinServer, escapeHtml } from "vibestack/emulate";

await createWebsiteTwinServer({
  options: { port: Number(process.env.PORT ?? 4319) },
  sites: [{ id: "library", title: "Library", actions: ["save"] }],
  initial: () => ({ title: "" }),
  render: (state, page) => `<main>
    <p>Saved book ${escapeHtml(state.title)}</p>
    <form method="post" action="${page.url}">
      <label>Book <input name="title" required></label>
      <button name="operation" value="save">Save</button>
    </form>
  </main>`,
  apply: (_state, action, fields) =>
    action === "save" && typeof fields.title === "string" && fields.title.trim()
      ? { title: fields.title.trim() }
      : undefined,
});
```

Use `name="operation"` for a form's submit button. This keeps
`HTMLFormElement.action` available to browser agents as the target URL.
A JSON request uses `{"action":"save","title":"Dune"}`. Both paths call
`apply`. Returning `undefined` refuses an action with HTTP 409 and preserves
the previous state. A successful form submission redirects to the same run.
`render` supplies trusted HTML.
Escape user text with `escapeHtml`. Supply trusted static assets in the
`assets` map as filenames such as `/assets/main.css` mapped to strings or
bytes. CSS, JS, PNG, JPG and WebP files are supported.

The server listens on `127.0.0.1`, keeps state in memory and rejects
cross-origin requests. Use `createEmulatorControlClient` in a local test
process with namespace `library:journey-42` for reset, fault injection and
request metadata. The request log omits headers, query parameters and
bodies. A run name isolates fixtures, and anyone with local process access
can use the control API.

## Remote boxes

Twenty agents running `pnpm check` at once will saturate any laptop. `vibestack remote`
moves the heavy work (installs, builds, tests, Quint model checking, Dafny proofs, browser
tests, dev servers) to remote Linux boxes. Agents keep running locally and type the same
commands; nothing in Claude Code, Codex or Antigravity changes.

```sh
node <vibestack checkout>/packages/vibestack/src/spec.ts remote setup
                                          # once per machine, from any directory: the client, the pnpm/npx/pnpx/vsr
                                          # shims and vibestack-remote in ~/.local/bin, and a block in ~/.zshenv and
                                          # ~/.bash_profile that keeps them in front of nvm; rerun after updating vibestack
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
- **Cost.** One sandbox per worktree, created by its first command and stopped 30
  minutes after its last ends (the box keeps itself on while a command runs; if it prints
  `[remote] the box cannot keep itself on`, only a connected client does, so stay attached
  to a long run); the next command resumes it in seconds. `large` bills at
  twice the rate of `default` (4 vCPU, 8 GB), so keep `memoryGb` honest. New worktrees
  start from the repository's image, a saved copy of a warmed sandbox, re-saved in the
  background after a green run when it has fallen behind (at most every 6 hours; a failed
  save is printed by the next run); `vibestack-remote template --refresh` saves one now. A
  save keeps the image it replaced until the next save removes it. Boat's plan includes a
  number of sandbox starts a minute, an hour and a day, and of saved images: a start past
  them waits up to three minutes for a free one, then says when one frees, and an image
  past them is not saved. `"paidExtras": true` on the provider in
  `~/.config/vibestack/remote.json` pays for both instead.
- **Logins.** A sandbox gets the account's default boat environment, which passes on the
  GitHub and agent logins boat holds. `"environment": "<name>"` on the provider names
  another: one that passes only the sandbox credentials, which a box needs to keep itself on.
- **Side by side.** `vibestack-remote spread "pnpm lint" "pnpm test" "pnpm build"` (or
  `vsr spread`) runs two to eight commands at once, each on a boat sandbox of its own: the
  first on the worktree's, the others on ones made from the repository's image. Output
  lines carry the command's number, files come back as they do from one command, the exit
  code is the first failure's, and each extra sandbox stops when its command ends, so it
  costs only the time it worked. `VIBESTACK_REMOTE_LANE=2 vibestack-remote status` (or
  `runs`, `attach`, `destroy`) looks at the second one.
- **Sync.** Before each command the worktree (tracked, untracked and the `include`
  files below) is snapshotted as a git commit with a private index and pushed over one
  multiplexed SSH connection; only new objects travel. Commits origin has never cross
  your link: a box that lacks them fetches them from GitHub itself, asking the client
  for your `gh` token for that fetch only (it is never stored), and your machine sends
  only its own commits. It refuses to upload more than 50 MB of history the box lacks
  (one that could not fetch origin, or made from an old image), runs nothing and says
  why; `VSR_UPLOAD_HISTORY=1` before the command uploads it. The box rewrites only the
  files that changed, at the same absolute path as on your machine, so error paths are
  real local paths and mtime caches stay warm. Files the command writes (the lockfile,
  snapshots, and ignored files matching `outputs`, by default `gen/**`) come back when it
  exits; a file you edited meanwhile keeps your version and the box's copy is saved under
  `.git/vibestack-remote/kept/`. Files matching `lazyOutputs` (by default
  `gen/traces/**`, often thousands of files) stay on the box, and one `[remote]` line says
  how many when that changed; `vsr pull` brings them all back, `vsr pull '<glob>'` the
  ones you need (globs relative to the current directory), with the same rule for files
  you edited. Dev servers also get your edits
  live. SSH compresses the traffic, which matters most on a slow link.
- **Git stays local.** Commit and push as usual; the box never pushes.
- **Like a local process, that survives you.** Piped stdin reaches the command and Ctrl-C
  stops it. The command runs on the box as a job, detached from the SSH connection and
  from the client: when the connection drops it keeps running, and the client reconnects
  and receives the output it missed, exactly once; after 30 minutes awake without the box
  (a sleep of your machine does not count) it detaches (exit 75), the run still going.
  Without a network it asks boat again for a minute before it gives up. SIGTERM or
  SIGHUP (an agent's tool timeout, a closed terminal) detaches a check, build or test: it
  keeps running and the client exits 75. Running the same command again on the same files
  picks it up, live or finished, with the last 400 lines it wrote so far and its exit
  code, whether or not you committed those files meanwhile, for an hour after it ended;
  later the same command runs anew, and `vsr attach` collects it for 7 days. Once one
  command has taken its exit, the same command runs anew: a
  retry is never served a result it may already have had. `vsr attach` picks up the newest run whatever the files are now and
  shows all its output (`--tail N`: its last N lines). Several commands can follow one
  run, and each gets its exit code. A run whose box worktree another command moved to
  other files is never picked up: it goes on, on a mix of both, says so, and its files
  are not brought back; the same command run again replaces it. A newer
  start of the same command in the same directory on changed files (a new log or scratch
  file in the worktree counts) stops an older one no client is following and says which
  run it replaced; a run that was replaced or cancelled is not kept, so asking for it
  again runs it from the beginning. A dev server (`watch`) stops on any signal, 12 hours
  (`detachHours`) after its client went silent, and when its script is started again in
  that directory while no client follows it. Any other command detaches like a check, so
  a server started without `watch` (`pnpm exec vite`, `vsr node server.js`) keeps running
  after a signal until it has done nothing for 10 minutes with no client, as a server
  nobody can reach: give its script `watch: true` or stop it with `vsr cancel`.
- **Exit code.** Always the command's own. Files that could not be brought back are a
  `[remote]` line, and the next run brings them.
- **Ports.** Ports a command listens on are forwarded to `localhost` while it runs,
  on the same port when it is free here. Dev servers (`watch`) print the forwarded URL as
  `[remote] http://localhost:PORT`. Other commands are checked for ports after their first three seconds.
- **Secrets.** Ignored files matching `include` (default `.env`, `.env.*`, `.dev.vars`)
  travel with the worktree (and so into the repository's image saved from it, which
  stays private to your account); variables named in `env` are copied from your shell, and an
  `env` entry `NAME=value` sets the variable for every command whatever your shell holds
  (`VITEST_MAX_WORKERS=2`).
  `~/.config/vibestack/turbo-cache.json` is copied to each box, so boxes share the
  Turbo remote cache with your machine and CI. When it also has a `boxToken` (the
  cache worker's optional `CACHE_BOX_TOKEN`), a box receives only the `apiUrl` and
  that token, never the write token: what boxes write stays in a box namespace that
  CI never reads, and boxes share their spec results with each other through it.
  Set the worker's secret before adding `boxToken`: a box whose token the worker
  does not accept says so in one `[remote]` line and runs without the remote Turbo
  cache and without shared spec results. `"sharedCache": { "spec": "r" }` in
  `~/.config/vibestack/remote.json` makes boxes only import spec results, and
  `"off"` stops the sharing.
- **Memory.** A command's `memoryGb` is what it reserves to start, not a cap: a box admits
  a command once what already runs takes (each run its reservation or what it holds,
  whichever is more) leaves that much, and its own cgroup may then grow into whatever the
  others have not taken (at most 90% of the box), rising again as they end, so a run alone
  uses the whole box and a bigger box gives it more. Inside a run, `vibestack
  check`'s programs and turbo's tasks start only when the memory left covers each one's
  peak, learned from earlier runs, so a run holds as many at once as fit, with no
  concurrency to set. On supported boxes, zswap can compress memory overflow in RAM.
  Bootstrap enables swap for the system-wide `user.slice`. Scoped Vibestack runs block
  swap writes to disk while zswap stays enabled. Other processes follow the box's swap
  policy. The box is sized for the largest reservation. `vibestack-remote stats`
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
    "lazyOutputs": ["gen/traces/**", "**/gen/traces/**"],
    "env": ["CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID", "VITEST_MAX_WORKERS=2"],
    "provision": ["pnpm exec vibestack doctor --install"],
    "start": ["docker compose up -d"]
  }
}
```

`setup` (default: a frozen, offline-preferred pnpm install) runs on the box step by step:
a worktree runs only the commands it has not yet run against the current lockfile and
`setupInputs` (files inside submodules included), so appending a command runs just that
one. A plain install step (`pnpm install …`) followed by another step runs again only when
what it installs changes: the lockfiles, manifests, `.npmrc`, pnpmfile and patches among
`setupInputs`; the steps after it answer for the other inputs. `provision` installs what the box needs: it runs when its commands change, when it
has not run against the lockfiles among `setupInputs` and the files among
`provisionInputs` (default `**/vibestack/src/doctor.ts`, which decides what
`doctor --install` installs), or when a tool it installed is gone, and not again because the box stopped and
resumed. `start` runs once per boot of
the box in each worktree, after both: the commands that start what the project needs
running, such as a local database, which no stop survives. An install command (`pnpm
install`, `pnpm add`) is its own setup, and neither runs before it. Commands run on the
exact Node `node` names (default 26.13.1). The worktrees of a box share one pnpm store,
one Turbo cache per repository and every spec result (`.spec-cache` entries) any of them
computed, so a new worktree starts warm, and the image carries all three to new boxes
(a box made from it keeps them and drops the image's own worktree and runs; one saved by
an older vibestack holds none and is replaced after the next green run). A command that
is not watched stops `timeoutMinutes` (default 1440) after it started, the box's
preparation not counted (that has its own bound of 3 hours), or when its processes wrote
nothing and used under 2% of one core for `stallMinutes` (default 45);
`commands.<script>` sets either for one command. `enable --config <file>`
stores a file's `remote` block for branches that have none; a branch's own
`vibestack.json` wins over it. The other `vibestack-remote` commands (in an enabled
repository `vsr status`, `vsr runs`, `vsr attach`, `vsr cancel` and `vsr pull` are the same as the five here):

| Command | Does |
|---|---|
| `status` | the worktree's sandbox, plan and image, the box's memory, load and running commands; never starts a sandbox |
| `stats [--write]` | peak memory per command and suggested limits |
| `doctor` | checks the client, plan, box and memory limits end to end |
| `shell` | opens a shell in the worktree on its box |
| `runs` | the worktree's runs on its box, live and not yet collected: id, age, state, command; never starts or resumes a sandbox |
| `attach [run] [--tail N]` | follows a run to its end, files and exit code included; resumes a stopped sandbox |
| `cancel [run]` | stops a run on the box, the newest live one when none is named; naming a finished run drops it; never starts or resumes a sandbox |
| `pull [glob...]` | brings back the `lazyOutputs` the worktree's box holds, all or the ones the globs match; resumes a stopped sandbox |
| `template --refresh` | saves the worktree's sandbox as the repository's image now; `status` and `doctor` show the image's age, whether it is behind and the last save's failure |
| `stop`, `destroy` | stops or deletes the worktree's sandbox |
| `gc [--yes] [--stopped]` | deletes sandboxes of removed worktrees and `vs …` sandboxes stopped longer than `deleteStoppedAfterHours` (boat provider setting, default 168, a week: as long as `vsr attach` keeps a result; runs by itself every 6 hours after a command); `--stopped` only those; `--yes` also deletes `vs …` sandboxes this machine has no record of |

`VIBESTACK_REMOTE=off` runs one command locally.

### Agents in a cloud container

An agent that itself runs in a cloud container (Claude Code on the web, Codex cloud, a
devcontainer) has no shims: the container is its box. `CLAUDE.md`, `.claude/skills`, the
other agents' skill links and the hooks are git-ignored links that `pnpm install` makes
(`vibestack link`), so the container installs before the agent starts. Paste this as the
environment's setup script (a devcontainer's `postCreateCommand`):

```bash
set -e
nvm install 26 && nvm alias default 26   # or however the image installs Node 26
npm install -g pnpm@10                   # it switches itself to the version packageManager pins
pnpm install                             # also runs vibestack link: CLAUDE.md, the skill links, the hooks
pnpm exec vibestack doctor --install     # Dafny and Z3 (x86_64), Chromium and its libraries
```

In the vibestack checkout the last line is `node packages/vibestack/src/spec.ts doctor --install`.
Dafny publishes no Linux arm64 build, so on an arm64 host (a devcontainer on Apple Silicon)
use an x64 image (`--platform linux/amd64`) or put Dafny 4.11 and its Z3 on PATH.
The setup script is the phase with network access, and Codex cloud's agent phase has none by
default, so nothing `pnpm check` needs is left to download later. It reaches the npm registry
(or the one `.npmrc` names), `github.com` and `release-assets.githubusercontent.com` (Dafny),
`cdn.playwright.dev` and `playwright.download.prss.microsoft.com`
(Chromium) and the distribution's package mirrors (Chromium's libraries, as root or with
sudo: a sudo that asks for a password asks on the terminal, and with no terminal `doctor`
names the `sudo` command to run). Add what the project's `remote.setup`, `provision` and `start` run on a box, and set
its `remote.env` variables as the environment's variables or secrets: no box runs them here.
Java 17+ is needed only for the optional `quint verify`
([SPEC.md, "Checking harder"](SPEC.md#checking-harder)), never by `pnpm check`. A fresh
container has no Turbo or spec cache, so its first `pnpm check` runs everything. Where the
agent's phase has network, a `~/.config/vibestack/turbo-cache.json` the setup script writes
from a secret shares the Turbo remote cache; give it `apiUrl` and `boxToken` alone, as a box
receives it, so the container writes only where CI never reads. The [`remote` skill](.agents/skills/remote/SKILL.md#agents-running-in-a-cloud-container)
says how an agent develops there.

## Examples

Each example is a standalone project consuming `vibestack` as a package:

| Project | What it covers | Scaffold / Open in Studio |
| --- | --- | --- |
| [Order checkout](examples/order/README.md) | Guards, payments, cancellation, and a proved event ledger | `create-vibestack demo --example order` · `vibestack-studio examples/order` |
| [Team dashboard](examples/dashboard/README.md) | Shared spreadsheets, chat notifications, and a project registry | `create-vibestack demo --example dashboard` · `vibestack-studio examples/dashboard` |
| [Shared to-do list](examples/fullstack/README.md) | HTTP server, browser client, and two tabs over an unreliable network | `create-vibestack demo --example fullstack` · `vibestack-studio examples/fullstack` |
| [Assistant](examples/assistant/README.md) | Trusted senders, bounded turns, confirmation before payment, secret card | `create-vibestack demo --example assistant` · `vibestack-studio examples/assistant` |
| [Everything.dev Plugin (TypeScript + Effect)](examples/everything-dev/README.md) | Local `everything.dev` full-stack plugin on the `bosApp` plugin descriptor (`std/everything/plugin`; `--target everything-dev` instead scaffolds an app from everything.dev's own `bos init`): demo roles and webhook redaction, direct Dafny 4.11 proof, in-memory PGlite storage, oRPC Standard Schema v1 procedures, React 19 UI, loopback webhook emulator, and Bombadil exploration | `create-vibestack demo --example everything-dev` · `vibestack-studio examples/everything-dev` |

## Repository

| Path | Holds |
| --- | --- |
| `packages/vibestack` | Released as `vibestack.tgz`: CLI, generator, simulator, prover, testing/design/eslint exports, and bundled skills |
| `packages/studio` | Released as `vibestack-studio.tgz`: standalone Vibestack Studio server and prebuilt React UI |
| `packages/create-vibestack` | Released as `create-vibestack.tgz`: project scaffolder bundling `template/` |
| `apps/site` | [vibestack.fun](https://vibestack.fun): the landing page, and the docs rendered from `README.md` and `SPEC.md` |
| `template/` | Starter workspace (`template/apps/app`, `template/packages/cli`, `template/packages/design-system`, `template/packages/ui`, `template/spec/`) |
| `examples/` | Standalone example applications (`examples/order`, `examples/dashboard`, `examples/fullstack`, `examples/assistant`, `examples/everything-dev`) |
| `selftest/` | Tool self-tests, docs/example checks, and spec fixtures |
| `.agents/skills/` | Canonical agent skills and references |

## More from Slop

Vibestack is one of four open-source Slop projects:

- [Slop Tech](https://slop.cash/go/vibestack/slop-tech) builds and hosts Vibestack apps from the browser.
- [Slop Cash](https://slop.cash/go/vibestack) lists open-source projects and splits funded pools among the contributors whose work was merged. [List your repository](https://slop.cash/go/vibestack/projects/new) for free.
- [Sloperator](https://slop.cash/go/vibestack/sloperator) reviews pull requests and contributes to projects with your own AI subscriptions.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
