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
| `--vibestack-version <ver\|path>` | Override a target's pin with a GitHub release, `latest`, a URL, a registry range, a local directory or a tarball |

### Open-set targets and version locking

Targets are an open set. Any subdirectory under `targets/<name>/` whose name matches `^[a-z0-9][a-z0-9-]*$` and contains a project manifest (`package.json`, `Cargo.toml`, `pyproject.toml`, or `vibestack.json`) is discovered automatically without CLI enum edits. Precedence for `--target <name>` is:

1. `npm:<pkg>` external target kit
2. Discovered directory in `targets/<name>/` (overrides a built-in skeleton of the same name)
3. Built-in programmatic skeleton

Unknown target names are refused before anything is written, listing every available bundled and built-in target.

Exact versions such as `0.4.4`, `v0.4.4` and `0.4.4-rc.1` select the matching GitHub Release tarball. Use an exact version for an official release. Ranges such as `^0.4.4` use your configured registry, where the public npm name `vibestack` belongs to a different package.

When `--vibestack-version` is omitted, directory targets and `npm:<pkg>` kits keep their own verified `vibestack` pin from root `package.json` (`dependencies.vibestack` or `devDependencies.vibestack`), or from `catalog.vibestack` in `pnpm-workspace.yaml` when root uses `"catalog:"` (preserving sibling catalog entries). Targets that pin authoring-repo-only specifiers (`file:`, `link:`, `workspace:`, or paths starting with `.` or `/`) or contain malformed JSON in `package.json` or `vibestack.json` are refused before any files are written. Default starter scaffolds and `--example <name>` always resolve to the matching GitHub Release tarball when `--vibestack-version` is omitted.

### `--target everything-dev`

The app shell comes from everything.dev's own scaffolder. create-vibestack runs `bos init` through `pnpm dlx`, pinning both `everything-dev@2.0.0-rc.48` and its startup dependency `better-near-auth@2.0.0-rc.10`. The fixture recorder uses the same launcher. The CLI passes `--no-interactive --no-install --overrides ui,api --level simple`, the placeholder account `dev.everything.near` and the project's name as its domain. It never runs an unpinned `bos` (npm's `latest` everything-dev has a broken `bos init`), nor npx (which installs 2.0.0-rc.48 without a dependency `bos` needs). `bos init` needs the network (the npm registry, FastKV, and api.github.com, whose unauthenticated limit is 60 requests an hour); `--target ts-api` scaffolds offline. It takes its template from the release the parent app last published, which no flag pins, so a newer 2.0.0-rc release is scaffolded with a warning and any other release line is refused. `CREATE_VIBESTACK_BOS` names a `bos` executable (or a `.js`/`.mjs` script) to run instead, and `CREATE_VIBESTACK_BOS_TIMEOUT_MS` how long it may take (300000 by default).

`bos init` and the vibestack overlay both run in a staging directory, and the project directory is written only once both succeeded. The overlay adds `spec/`, `vibestack.json`, the counter's contract, service, layer, journey test, conformance driver and page, `.github/workflows/check.yml`, `docs/vibestack.md`, and the `check`, `gen`, `accept`, `new`, `studio` and `vibestack:link` scripts; it runs `spec gen` before the shell's `dev`, `build` and `deploy`, keeps the shell's `typecheck` as `typecheck:bos`, and `pnpm typecheck` checks the api workspace. It edits the shell's `bos.app.ts`, `api/src/contract.ts`, `api/src/index.ts`, `api/tsconfig.json`, `api/vitest.config.ts` and `package.json` only by small anchored inserts, and refuses, writing nothing, a shell where one of them moved or that already ships a file the overlay writes. In `bos.app.ts` it adds `path: "api"` and `ui: { path: "ui" }`, which 2.0.0-rc.48's `bos init` leaves out, so bos serves and types the app's own api and ui rather than the parent app's. Setup runs `pnpm run types:gen` after `vibestack init`. The shell lints with its own Biome: vibestack's ESLint rules run on typescript-eslint, which does not support TypeScript 7, the compiler everything.dev uses.

`--example everything-dev` is a different design: the live-verified plugin example under `examples/everything-dev`, written against the `bosApp` plugin descriptor rather than a `bos init` shell.

### Non-Node setups and release packaging

- On non-Node repositories (`--target rust`, `--target python`, `--target native-uniffi`), setup uses global `vibestack` when present and otherwise falls back cleanly to `pnpm dlx --package=<vibestack-version> vibestack` (or `npx --yes --package <vibestack-version> vibestack`).
- Cargo prefetching discovers root `Cargo.toml`, `apps/api/Cargo.toml`, `src-tauri/Cargo.toml`, `crates/*/Cargo.toml`, and `programs/*/Cargo.toml`, skipping crates already listed in root `[workspace]` `members`.
- Target scaffolds include canonical packaging artifacts out of the box: multi-stage `Dockerfile`s (`rust`, `python`), `contracts/script/Deploy.s.sol` + `contracts:deploy:dry-run` (`evm`), `program:build:verifiable` (`solana`), `package:release` + `.github/workflows/release.yml` (`tauri`), `scripts/package-native.sh` + `.github/workflows/release.yml` (`native-uniffi`), and `package:mobile` (`--with capacitor`).
