---
name: vibestack
description: Create a new Vibestack application, adopt or upgrade Vibestack in an existing repository, and launch Vibestack Studio.
---

# Vibestack

Build formally verified full-stack applications in English. Stories and rules live in `spec/**/*.md` with formal Quint models underneath; `gen/` is derived, simulated, and proved with Dafny and LemmaScript; the shell is built in VibeLang on Effect 4 with a React + Tailwind + shadcn/ui interface.

Repository: https://github.com/SlopDotCash/vibestack
Website: https://vibestack.fun

## Prerequisites

- **Node 26+**
- **pnpm** (`corepack enable` or https://pnpm.io)
- **Dafny 4.11, Z3 and Chromium** for proofs, exploration and browser tests. `pnpm exec vibestack doctor --install` installs missing tools. The bundled TypeScript Quint evaluator comes with `pnpm install`.

---

## 1. Create a new project

1. If the user has not already described the product, ask what they want to build, who it is for, and its main workflows.
2. Scaffold a new project (or start from an example: `order`, `dashboard`, `fullstack`, `assistant`, `everything-dev`):

```bash
pnpm dlx --package=https://github.com/SlopDotCash/vibestack/releases/latest/download/create-vibestack.tgz create-vibestack <project-name>
# Or scaffold from a standalone example:
pnpm dlx --package=https://github.com/SlopDotCash/vibestack/releases/latest/download/create-vibestack.tgz create-vibestack <project-name> --example order
```

> Packages are installed from [GitHub Releases](https://github.com/SlopDotCash/vibestack/releases) `.tgz` tarballs — do not run `pnpm add -D vibestack` or `pnpm create vibestack` against npm (the unscoped `vibestack` npm name belongs to an unrelated package).

3. Enter the project directory and make sure the tools `pnpm check` runs are installed (`create-vibestack` already runs `pnpm install`, `vibestack init --yes`, and `vibestack doctor --install`, which installs missing Dafny, Z3 and Chromium tools):

```bash
cd <project-name>
pnpm exec vibestack doctor --install
```

4. Read `AGENTS.md`. `pnpm check` and the lint name what to fix and the `SPEC.md` section to read; the skills in `.agents/skills/` (`prove`, `alchemy`, `remote`, `branches`) load when their work comes up.
5. Write the product overview in `spec/index.md` and the application's stories, rules, and Quint models in `spec/app/index.md` (use `pnpm new <name>` for additional spec areas).
6. Build the application in `apps/app`:
   - Shell effects and I/O in VibeLang (`src/*.vibe`) over the generated `gen/<name>.effect.vibe` `Machine` service.
   - Interface in React (`src/*.tsx`) using tokens and components from the project's `packages/design-system` and `packages/ui` workspaces.
   - Whole-journey tests (`test/*.test.{vibe,tsx}`) against real services, citing the story or rule heading each test verifies.
7. Run checks and iterate until they are green (with `"signOff": true`, until only user review remains):

```bash
pnpm check
```

   Commit the `spec/lock.json` it writes: where the project is its repository's root, its `.github/workflows/check.yml` runs `pnpm check --frozen` on each push and pull request (inside another repository, that repository's CI must run it in the project's directory), which records nothing and fails where a check would change it.

8. Never edit `gen/`, `.spec-cache/`, `.studio/`, or `spec/lock.json`, and never weaken or delete a rule to pass checks.
9. Check the project's scripts. In the standard scaffold, `pnpm dev` serves Studio and the app. In `ts-web`, `evm` and `everything-dev`, start the app with `pnpm dev` and Studio with `pnpm studio`. In `ts-api` and `specs-only`, use `pnpm studio` alone. While Studio serves, `.studio/serving.json` names its `url`. If that file is missing or its `url` does not answer (`curl -sf <url>`), start `pnpm dev` in the standard scaffold or `pnpm studio` in the other scaffolds as a background task without asking (Claude Code's `run_in_background`, or your client's equivalent). Skip starting it for pure read-only questions and in a headless or remote environment without a browser, such as a cloud container, where you give no Studio address. Give the user Studio's address and, when the app runs, its printed address. Then always read out any new, changed, or removed stories, rules, or contracts from `review` with an explanation — whether accepted or not. Where the project sets `"signOff": true`, run `pnpm accept` when the user explicitly asked to change a feature or how it works and the rules accurately reflect their requested change; if changes go beyond or sit separate from the request, might not be clear to the user, or require `pnpm accept unproved`, do not auto-accept — explain the changes and prompt the user to accept to finish.

---

## 2. Adopt or upgrade an existing project

### Check compatibility first

Before installing, upgrading or opening an existing project in Studio, save a
restorable copy including lockfiles, generated files, hooks and agent settings.
Select an exact CLI version. Verify its GitHub Release archive against the
release SHA-256 and extract it outside the project. Verify Studio separately
when installed. A URL entry in the lockfile can omit the integrity hash. From the extracted CLI run
`node /path/to/package/dist/preflight.js /path/to/project --json`.
Stop if the scanner is missing, exits nonzero or omits `compatible: true`.
An old upgrader can change pins before it fails. Review copied workflows,
custom commands and the lost checks in the extracted README's support table.
Keep working pins until each replacement has evidence.

Set `version` to that release number without the leading `v`. Try the change
in a disposable copy. If it fails, restore the saved copy, reinstall with
the original frozen lockfile and rerun its checks.

### Adopt Vibestack in an existing repository

`vibestack init` is non-destructive and auto-detects `vibelang` vs. plain `typescript` mode:

```bash
pnpm add -D "https://github.com/SlopDotCash/vibestack/releases/download/v${version:?}/vibestack-${version:?}.tgz"
pnpm exec vibestack init
pnpm exec vibestack doctor --install
```

Optional flags:

```bash
pnpm exec vibestack init --mode vibelang|typescript|specs-only
pnpm exec vibestack init --exclude <dirs>
pnpm exec spec new           # fill an empty spec/index.md
pnpm exec spec new <name>    # create a starter spec/<name>/index.md
```

### Upgrade an existing Vibestack repository

After preflight, preview the extracted package's managed files and inspect the changes before applying that exact version.

```bash
pnpm exec vibestack upgrade --from /path/to/package --dry-run
```

Stop if the proposed changes are unexpected. After review, use the same release.

```bash
pnpm exec vibestack upgrade "${version:?}"
pnpm install --frozen-lockfile
pnpm exec vibestack doctor --install
pnpm check --frozen
```

Read `AGENTS.md` and `SPEC.md` in full after initializing or upgrading, fix any check failures until the check is green (with `"signOff": true`, always read out any new, changed, or removed stories, rules, or contracts with an explanation; run `pnpm accept` only when the user explicitly asked for that feature or behavior change and the rules accurately reflect it, otherwise do not auto-accept and prompt the user to accept to finish).

---

## 3. Run Vibestack Studio

Launch the self-contained Vibestack Studio GUI (stories, live layout preview, interactive state graph, checks, and sign-off) on a compatible project with `spec/`. For an existing project, use the separately verified Studio archive matching its CLI. Reserve the moving URL below for new projects.

```bash
pnpm dlx --package=https://github.com/SlopDotCash/vibestack/releases/latest/download/vibestack-studio.tgz vibestack-studio
# Or with npx:
npx --yes --package=https://github.com/SlopDotCash/vibestack/releases/latest/download/vibestack-studio.tgz vibestack-studio
# For an existing project, after checking compatibility:
pnpm dlx --package="https://github.com/SlopDotCash/vibestack/releases/download/v${version:?}/vibestack-studio-${version:?}.tgz" vibestack-studio ./path/to/project
```

pnpm and npx keep what they first downloaded from a `latest` URL; to run a given release, name its tarball (`https://github.com/SlopDotCash/vibestack/releases/download/v<version>/vibestack-studio-<version>.tgz`). In the standard scaffold, `pnpm dev` runs Vibestack Studio, from the release of the project's `vibestack`, alongside your application's dev server and opens Studio in the browser, and `pnpm studio` runs Vibestack Studio alone. Docs: https://vibestack.fun/docs

---

## Command reference

| Command | Does |
| --- | --- |
| `pnpm dlx --package=https://github.com/SlopDotCash/vibestack/releases/latest/download/create-vibestack.tgz create-vibestack <name> [--example order\|dashboard\|fullstack\|assistant\|everything-dev]` | Scaffolds a new Vibestack project or standalone example |
| `pnpm add -D "https://github.com/SlopDotCash/vibestack/releases/download/v${version:?}/vibestack-${version:?}.tgz" && pnpm exec vibestack init` | Adds Vibestack to a repository that passed [preflight](#check-compatibility-first) |
| `pnpm exec vibestack upgrade <version>` | After [preflight](#check-compatibility-first), upgrades Vibestack, refreshes managed agent skills/docs, and aligns pins |
| `pnpm exec vibestack doctor [--install-dafny \| --install]` | Checks Node 26+, pnpm, Dafny 4.11, Z3, the bundled TypeScript Quint evaluator, Chromium and stale worktrees. `--install-dafny` installs Dafny and its Z3. `--install` also installs Chromium with its system libraries. A `!` marks a missing tool. |
| `pnpm exec vibestack cache why [--json]` | Says which part of each cache key changed where `check` produced a result again |
| `pnpm dlx --package="https://github.com/SlopDotCash/vibestack/releases/download/v${version:?}/vibestack-studio-${version:?}.tgz" vibestack-studio [<dir>]` | After [preflight](#check-compatibility-first), launch the verified Studio release matching the project's CLI |
| `pnpm dev` | In the standard scaffold, starts Vibestack Studio and every workspace app dev server together, on `localhost` |
| `pnpm cli device` | Serves the app on the local network with hot reload and prints a QR code for a phone on the same Wi-Fi; anyone on that network can read the project's files through it while it runs. `--ios` opens it in the iOS Simulator and `--android` sends an Android emulator a VIEW intent for it through `adb reverse`, booting one when none runs; in a simulator and an emulator, where this was checked, a saved `.tsx` edit or design token is a hot update that keeps what was typed, and a saved `.vibe` edit a hot update that does not reload the page and keeps what was typed, where focus was and what the app's components hold, while the machine's state is the new layer's, kept as far as that layer stores it; an Android phone attached over USB reaches it at `localhost` without a flag, and `--https` serves it with a self-signed certificate for a phone; `--ios` and `--android` refuse it, since `localhost` is already secure |
| `pnpm dev:cf` | Runs the app locally inside Cloudflare `workerd` via Alchemy (`alchemy dev`) |
| `pnpm run deploy` / `pnpm deploy:plan` | Plans or deploys Cloudflare infrastructure via Alchemy (`pnpm cli deploy`); it needs `run`, since `deploy` is also a command of pnpm's own |
| `pnpm test:deploy` | Verifies built Workers and static assets inside offline local `workerd` |
| `pnpm check` | Generates core, simulates traces, runs Dafny/LemmaScript proofs, typechecks, runs tests, conformance, and Bombadil exploration |
| `pnpm gen` | Regenerates `gen/` only |
| `pnpm accept` | With `"signOff": true`, user sign-off: checks again, rerunning only what changed since the last check, and records reviewed rules in `spec/lock.json`; otherwise `pnpm check` records them |
