# create-vibestack

Create a new [Vibestack](https://github.com/lalalune/vibestack) project from the starter template or an official example.

## Usage

```sh
pnpm dlx --package=https://github.com/lalalune/vibestack/releases/latest/download/create-vibestack.tgz create-vibestack my-app
```

The project directory supplies the npm-style name. For example, `"My App"` creates a root package named `my-app`
and built-in workspace packages such as `@my-app/app` and `@my-app/ui`. Examples, directory targets, and external
kits keep their workspace members' names. Starter packages are private. To publish a scoped package, set it up for
publication and use an [npm scope you can publish to](https://docs.npmjs.com/about-scopes/).

It needs Node 26 or later, and refuses an older Node before it writes anything. It runs `git init` in the new
project unless the project is already inside a git repository, so the install's `vibestack link` gives it the hook
that registers each `git worktree add`, and commits the new project once setup is done, so what changes next shows
in `git diff`. Inside another repository the project's `.github/workflows/check.yml` does not run, since GitHub reads
workflows only at a repository's root, and the next steps say that repository's CI must run the check there. Setup installs again after `vibestack init` when init adds to `package.json`, so the committed
`pnpm-lock.yaml` is the one the project's `.github/workflows/check.yml` installs with `--frozen-lockfile`.

### Options

| Flag | Description |
| --- | --- |
| `--target <name\|npm:<pkg>>` | Select a target skeleton, a dynamically discovered directory under `targets/<name>/`, or a declarative external kit (`npm:<pkg>`); cannot be combined with `--example` |
| `--example <name>` | Scaffold an example instead of the starter template (`order`, `dashboard`, `fullstack`, `assistant`, `everything-dev`, `python-llm`, `rust-game`); Node examples also include the template's `.github/workflows/check.yml` and `.nvmrc` |
| `--mode <mode>` | Set `mode` (`vibelang`, `typescript`, or `specs-only`) in `vibestack.json`, merging into an existing `vibestack.json` (preserving `spec.owners`, `defaults`, and `stages`) when present |
| `--no-install` | Skip `pnpm install`, `vibestack init`, and `vibestack doctor --install` (which downloads Dafny 4.11 and its Z3, Quint's evaluator and Chromium once, where they are missing); the next steps it prints list them, with a second `pnpm install` for what `vibestack init` adds to `package.json`, and, where it made the repository, a `git add --all && git commit` of the lockfile and agent files they write, which the project's `.github/workflows/check.yml` installs from |
| `--dev` / `--no-dev` | Start `pnpm dev` (Studio and the app) when done, or do not; by default a person in a terminal is asked |
| `--vibestack-version <ver\|path>` | Pin `vibestack` to a specific release URL, `latest`, semver range, local directory, or tarball; always overrides target-locked pins |

### Open-set targets and version locking

Targets are an open set. Any subdirectory under `targets/<name>/` whose name matches `^[a-z0-9][a-z0-9-]*$` and contains a project manifest (`package.json`, `Cargo.toml`, `pyproject.toml`, or `vibestack.json`) is discovered automatically without CLI enum edits. Precedence for `--target <name>` is:

1. `npm:<pkg>` external target kit
2. Discovered directory in `targets/<name>/` (overrides a built-in skeleton of the same name)
3. Built-in programmatic skeleton

Unknown target names are refused before anything is written, listing every available bundled and built-in target.

When `--vibestack-version` is omitted, directory targets and `npm:<pkg>` kits keep their own verified `vibestack` pin from root `package.json` (`dependencies.vibestack` or `devDependencies.vibestack`), or from `catalog.vibestack` in `pnpm-workspace.yaml` when root uses `"catalog:"` (preserving sibling catalog entries). Targets that pin authoring-repo-only specifiers (`file:`, `link:`, `workspace:`, or paths starting with `.` or `/`) or contain malformed JSON in `package.json` or `vibestack.json` are refused before any files are written. Default starter scaffolds and `--example <name>` always resolve to the matching GitHub Release tarball when `--vibestack-version` is omitted.

### Non-Node setups and release packaging

- On non-Node repositories (`--target rust`, `--target python`, `--target native-uniffi`), setup uses global `vibestack` when present and otherwise falls back cleanly to `pnpm dlx --package=<vibestack-version> vibestack` (or `npx --yes --package <vibestack-version> vibestack`).
- Cargo prefetching discovers root `Cargo.toml`, `apps/api/Cargo.toml`, `src-tauri/Cargo.toml`, `crates/*/Cargo.toml`, and `programs/*/Cargo.toml`, skipping crates already listed in root `[workspace]` `members`.
- Target scaffolds include canonical packaging artifacts out of the box: multi-stage `Dockerfile`s (`rust`, `python`, `everything-dev`), `pack:plugin` (`everything-dev`), `contracts/script/Deploy.s.sol` + `contracts:deploy:dry-run` (`evm`), `program:build:verifiable` (`solana`), `package:release` + `.github/workflows/release.yml` (`tauri`), `scripts/package-native.sh` + `.github/workflows/release.yml` (`native-uniffi`), and `package:mobile` (`--with capacitor`).
