# create-vibestack

Create a new [Vibestack](https://github.com/lalalune/vibestack) project from the starter template or an official example.

## Usage

```sh
pnpm dlx --package=https://github.com/lalalune/vibestack/releases/latest/download/create-vibestack.tgz create-vibestack my-app
```

It needs Node 26 or later, and refuses an older Node before it writes anything. It runs `git init` in the new
project unless the project is already inside a git repository, so the install's `vibestack link` gives it the hook
that registers each `git worktree add`, and commits the new project once setup is done, so what changes next shows
in `git diff`.

### Options

| Flag | Description |
| --- | --- |
| `--example <name>` | Scaffold an example instead of the starter template (`order`, `dashboard`, `fullstack`, `assistant`) |
| `--mode <mode>` | Write `vibestack.json` with `vibelang`, `typescript`, or `specs-only` |
| `--no-install` | Skip `pnpm install`, `vibestack init`, and `vibestack doctor --install` (which downloads Dafny 4.11 and its Z3, Quint's evaluator and Chromium once, where they are missing); the next steps it prints list them |
| `--dev` / `--no-dev` | Start `pnpm dev` (Studio and the app) when done, or do not; by default a person in a terminal is asked |
| `--vibestack-version <ver\|path>` | Pin `vibestack` to a specific release URL, `latest`, semver range, local directory, or tarball |
