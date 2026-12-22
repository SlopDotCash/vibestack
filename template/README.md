# my-vibestack-app

Built with [Vibestack](https://github.com/SlopDotCash/vibestack) ([docs](https://vibestack.fun/docs)): stories, rules and Quint state machines in `spec/`, verified TypeScript and Effect adapters out, and a React interface on `@repo/ui` and `@repo/design-system`.

## Getting started

Requires Node 26+ and pnpm 10+. `pnpm install` includes the TypeScript Quint evaluator. Run `pnpm exec vibestack doctor --install` to install any missing Dafny 4.11, Z3 and Chromium tools for `pnpm check`.

```sh
pnpm install
pnpm exec vibestack doctor --install
pnpm dev
```

Where this project is its repository's root, `.github/workflows/check.yml` runs the same `pnpm exec vibestack doctor --install`, then `pnpm check --frozen`, on each push and pull request (GitHub reads workflows only at a repository's root, so inside another repository, that repository's CI must run them here): it records nothing, and fails where a check would change `spec/lock.json`, so commit the `spec/lock.json` your own `pnpm check` writes.

`pnpm dev` serves Vibestack Studio on http://localhost:4321 and the app on http://localhost:5173 (or the next free ports), and opens Studio in the browser. Studio is where you read and edit the stories, rules and state machines in `spec/`; `pnpm check` verifies the spec, code and tests, and records or asks for your sign-off.

## Commands

| Command | Does |
| --- | --- |
| `pnpm dev` | Writes `gen/`, runs the app and Vibestack Studio, and opens Studio in the browser; a saved spec change, or a saved `packages/design-system/tokens.json`, reaches the running app without a rebuild |
| `pnpm start` | Runs the app alone; Studio's app preview runs it |
| `pnpm cli device` | Serves the app on the local network with hot reload and prints a QR code: open it on a phone on the same Wi-Fi. Anyone on that network can read the project's files through it while it runs. `--ios` opens it at `localhost` in the iOS Simulator, and `--android` sends an Android emulator (or a phone over USB) a VIEW intent for it through `adb reverse`, booting one when none runs; run it again with either flag while it serves to open that device on the same server, and add `--host 127.0.0.1` to keep it off the network, which starts a server of its own when the running one serves the network. In a simulator and an emulator, which is where this was checked, a saved `.tsx` edit or design token changes the page in place and keeps what was typed. A saved `.vibe` edit changes it without a reload and keeps what was typed and where focus was too, while the greeter's count is the new layer's, which `stored` keeps in the browser. An Android phone attached over USB reaches it at `localhost` through `adb reverse` without a flag, a saved spec regenerates `gen/` while it serves, and `--https` serves it with a self-signed certificate, for what a phone's browser allows only on a secure page: Android Chrome opens it from its warning, and Safari in the iOS Simulator only once it trusts the certificate (`xcrun simctl keychain booted add-root-cert .cache/device-tls/cert.pem`); `--ios` and `--android` refuse it, since `localhost` is already secure |
| `pnpm dev:cf` | Runs the app locally inside Cloudflare `workerd` via Alchemy (`alchemy dev`) |
| `pnpm run deploy` / `pnpm deploy:plan` | Deploys or previews Cloudflare infrastructure via `pnpm cli deploy`; it needs `run`, since `deploy` is also a command of pnpm's own |
| `pnpm test:deploy` | Verifies the built app inside offline local `workerd` |
| `pnpm studio` | Runs Vibestack Studio alone |
| `pnpm cli emulate twins [site] --providers --tasks --run journey-42 --json` | Lists matching browser URLs, practice tasks and native API methods together. Omit `--tasks` when only API examples are needed |
| `pnpm cli emulate twins [site] --tasks --run journey-42 --json` | Reads local practice instructions, confirmation requirements and completion without performing the tasks |
| `pnpm cli emulate twins [site] --run journey-42 --json` | Lists browser and API URLs for a local [website twin](node_modules/vibestack/README.md#local-website-and-api-twins). Start a twin server on `127.0.0.1:4319` or set `VIBESTACK_TWINS_URL` to its loopback origin |
| `pnpm cli emulate start twins --timeout 300000` | Starts the [registered sibling server](node_modules/vibestack/README.md#local-website-and-api-twins) and waits for readiness. Omit `--timeout` for the default of 180 seconds per website or 10 seconds per other emulator. Run `pnpm cli emulate stop twins` to shut it down |
| `pnpm cli emulate bindings <provider> --json` | Resolves local endpoint variables for one [API emulator](node_modules/vibestack/README.md#local-website-and-api-twins) from the running website catalog |
| `pnpm cli <command>` | Runs project CLI subcommands (`pnpm cli --help` lists commands; pass `--json` for structured output) |
| `pnpm check` | Runs the full verification pipeline: model, simulation, proofs, types, tests, traces, explore, review |
| `pnpm gen` | Generates TypeScript, Effect adapters, and React hooks from `spec/` |
| `pnpm accept` | With `"signOff": true` in `vibestack.json`, records reviewed rules in `spec/lock.json`; otherwise `pnpm check` records them |
| `pnpm new <name>` | Scaffolds a new spec area |
| `pnpm quick` | Fast local check: typecheck, unit tests, and lint |
| `pnpm verify` | Full build, typecheck, tests, browser tests, `check`, and lint |
| `pnpm exec vibestack upgrade <version>` | Follow the target CLI README's rollback instructions and run the extracted preflight checker before upgrading to that exact version. |
| `pnpm exec vibestack doctor` | Checks Node, pnpm, Dafny, Quint, Chromium, and skill links; `--install` installs what is missing |

## Layout

| Path | Role |
| --- | --- |
| `spec/` | Stories, rules, and Quint models (`spec/index.md` is the entry point) |
| `alchemy.run.ts` | Alchemy v2 Cloudflare deployment stack and post-deploy verification |
| `apps/app/` | Starter React + VibeLang application wired to `spec/app/` |
| `packages/cli/` | Project CLI (`pnpm cli <command>`) for verification, inspection, and operational subcommands |
| `packages/design-system/` | Design tokens (`tokens.json`) and generated CSS theme |
| `packages/ui/` | Shared Radix + Tailwind component library with Storybook metadata |
