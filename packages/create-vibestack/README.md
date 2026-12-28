# create-vibestack

Create a new [Vibestack](https://github.com/SlopDotCash/vibestack) project from the starter template or an official example.

## Usage

```sh
pnpm dlx --package=https://github.com/SlopDotCash/vibestack/releases/latest/download/create-vibestack.tgz create-vibestack my-app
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
| `--example <name>` | Scaffold an example instead of the starter template (`order`, `dashboard`, `fullstack`, `assistant`, `everything-dev`). Examples include the template's `.github/workflows/check.yml` and `.nvmrc` |
| `--mode <mode>` | Set `mode` (`vibelang`, `typescript`, or `specs-only`) in `vibestack.json`, merging into an existing `vibestack.json` (preserving `spec.owners`, `defaults`, and `stages`) when present |
| `--open-source` | Add an MIT `LICENSE` (current year and the name from `git config user.name`; without a name it stops and says how to set one), a `CONTRIBUTING.md` naming the commands the project really has, a `SECURITY.md` for private reporting through GitHub, and a short "Get help with this project" section in the README linking to Slop Cash (listing is free and optional). Works with every built-in target and `--example`, never overwrites a file the target already provides, and creates no GitHub repository and publishes nothing. Without the flag the output does not change |
| `--no-install` | Skip `pnpm install`, `vibestack init`, and `vibestack doctor --install` (which sets up Dafny 4.11, Z3 and Chromium where needed). The next steps it prints list them, with a second `pnpm install` for what `vibestack init` adds to `package.json`, and, where it made the repository, a `git add --all && git commit` of the lockfile and agent files they write, which the project's `.github/workflows/check.yml` installs from |
| `--dev` / `--no-dev` | Start the project's `dev` script if present or skip it. The default in a terminal is to ask. In the standard scaffold it starts Studio and the app |
| `--vibestack-version <ver\|path>` | Override a target's pin with a GitHub release, `latest`, a URL, a registry range, a local directory or a tarball |

### Open-set targets and version locking

For built-in targets, examples, modules and retired checks, see the
[compatibility table](https://github.com/SlopDotCash/vibestack#check-an-older-project-before-upgrading)
in the matching Vibestack release. Use its creator and CLI together.
`--vibestack-version` changes the dependency pin. The creator still supplies
its own templates. Keep working pins until the target CLI's extracted
preflight checker and a separate review of lost checks both pass.

Retired first-party names are reserved for migration guidance. Any other subdirectory under `targets/<name>/` whose name matches `^[a-z0-9][a-z0-9-]*$` and contains a project manifest (`package.json` or `vibestack.json`) is discovered automatically without CLI enum edits. Precedence for `--target <name>` is:

1. `npm:<pkg>` external target kit
2. Discovered directory in `targets/<name>/` (overrides a built-in skeleton of the same name)
3. Built-in programmatic skeleton

Unknown target names are refused before anything is written, listing every available bundled and built-in target.

Exact versions such as `0.4.4`, `v0.4.4` and `0.4.4-rc.1` select the matching GitHub Release tarball. Use an exact version for an official release. Ranges such as `^0.4.4` use your configured registry, where the public npm name `vibestack` belongs to a different package.

When `--vibestack-version` is omitted, directory targets and `npm:<pkg>` kits keep their declared `vibestack` pin from root `package.json` (`dependencies.vibestack` or `devDependencies.vibestack`), or from `catalog.vibestack` in `pnpm-workspace.yaml` when root uses `"catalog:"` (preserving sibling catalog entries). Review the kit and verify its package source and version before installation. The creator does not authenticate that pin. Targets that pin authoring-repo-only specifiers (`file:`, `link:`, `workspace:`, or paths starting with `.` or `/`) or contain malformed JSON in `package.json` or `vibestack.json` are refused before any files are written. Default starter scaffolds and `--example <name>` always resolve to the matching GitHub Release tarball when `--vibestack-version` is omitted.

### `--target everything-dev`

The app shell comes from everything.dev's own scaffolder. create-vibestack runs `bos init` through `pnpm dlx`, pinning both `everything-dev@2.0.0-rc.52` and its startup dependency `better-near-auth@2.0.0-rc.12`. The fixture recorder uses the same launcher. The CLI uses that release's default API and UI workspaces and passes `--no-interactive --no-install --level simple`, the placeholder account `dev.everything.near` and the project's name as its domain. It never runs an unpinned `bos` (npm's `latest` everything-dev has a broken `bos init`), nor npx (which installs 2.0.0-rc.48 without a dependency `bos` needs). `bos init` needs the network (the npm registry, FastKV, and api.github.com, whose unauthenticated limit is 60 requests an hour); `--target ts-api` scaffolds offline. It takes its template from the release the parent app last published, which no flag pins, so a newer 2.0.0-rc release is scaffolded with a warning and any other release line is refused. `CREATE_VIBESTACK_BOS` names a `bos` executable (or a `.js`/`.mjs` script) to run instead, and `CREATE_VIBESTACK_BOS_TIMEOUT_MS` how long it may take (300000 by default).

`bos init` and the vibestack overlay both run in a staging directory, and the project directory is written only once both succeeded. The overlay adds `spec/`, `vibestack.json`, the counter's contract, service, layer, journey test, conformance driver and page, `.github/workflows/check.yml`, `docs/vibestack.md`, and the `check`, `gen`, `accept`, `new`, `studio` and `vibestack:link` scripts; it runs `spec gen` before the shell's `dev`, `build` and `deploy`, keeps the shell's `typecheck` as `typecheck:bos`, and `pnpm typecheck` checks the api workspace. It edits the shell's `bos.app.ts`, `api/src/contract.ts`, `api/src/index.ts`, `api/tsconfig.json`, `api/vitest.config.ts` and `package.json` only by small anchored inserts, and refuses, writing nothing, a shell where one of them moved or that already ships a file the overlay writes. In `bos.app.ts` it adds any missing local API and UI paths. The 2.0.0-rc.52 shell already mounts both workspaces. On earlier starters the overlay adds missing paths so bos serves the local app and generates its API types. Setup runs `pnpm run types:gen` after `vibestack init`. The shell lints with its own Biome: vibestack's ESLint rules run on typescript-eslint, which does not support TypeScript 7, the compiler everything.dev uses.

`--example everything-dev` copies the local plugin demo in `examples/everything-dev`. Its role buttons simulate permissions without authentication. The counter lives in memory until the server stops.

### Non-Node setups and release packaging

- For a non-Node directory kit, setup uses global `vibestack` when present and otherwise falls back cleanly to `pnpm dlx --package=<vibestack-version> vibestack` (or `npx --yes --package <vibestack-version> vibestack`).
- The EVM scaffold includes a Foundry deployment script and an offline dry run. Capacitor adds a mobile packaging command.
