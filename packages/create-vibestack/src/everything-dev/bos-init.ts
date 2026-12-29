// `--target everything-dev` takes its app shell from everything.dev's own scaffolder, `bos init`, and lays only the
// vibestack overlay (../skeletons/everything-dev.ts) over it (issue #417, outcome 1). This module runs `bos init` from a
// pinned everything-dev release into a staging directory and checks what it wrote; nothing reaches the project's
// directory until the shell and the overlay are both complete.
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { commandExists, commandSpec, THROUGH_SHELL } from "../process.ts";

/**
 * The everything-dev release whose `bos init` scaffolds the shell, and the one the overlay is verified against. npm's
 * `latest` tag (1.53.x) has a broken `bos init`, so the CLI is never run unpinned. `bos init` itself takes the template
 * from the release the parent app last published, which no flag pins (ADR 0034); stageEverythingDevShell warns when the
 * two differ.
 */
export const EVERYTHING_DEV_CLI_PIN = "2.0.0-rc.52";
/** A path to a `bos` executable (or a .js/.mjs script, run with this Node) to run instead of the pinned release: a local build, or a test's stub. */
export const BOS_ENV = "CREATE_VIBESTACK_BOS";
/** How long `bos init` may take, in milliseconds; a cold `pnpm dlx` fetch plus the template download takes about a minute. */
export const BOS_TIMEOUT_ENV = "CREATE_VIBESTACK_BOS_TIMEOUT_MS";
const DEFAULT_TIMEOUT_MS = 300_000;
const KEPT_OUTPUT_BYTES = 64 * 1024;

/** The account the shell is scaffolded under: a placeholder the user replaces in bos.app.ts before publishing. */
export const PLACEHOLDER_ACCOUNT = "dev.everything.near";

/** The files of the shell the overlay builds on; `bos init` exiting 0 without one of them is a failed scaffold. */
export const SHELL_FILES = [
  "bos.app.ts",
  "package.json",
  "pnpm-workspace.yaml",
  "api/package.json",
  "api/tsconfig.json",
  "api/vitest.config.ts",
  "api/src/index.ts",
  "api/src/contract.ts",
  "ui/package.json",
  "ui/src/app.ts",
  "ui/src/components/expose.ts",
] as const;

const SHELL_DIR = "shell";

export class EverythingDevError extends Error {
  override readonly name = "EverythingDevError";
}

/**
 * How create-vibestack starts `bos`: the override, else the pinned release through `pnpm --package=… dlx bos`. Not npx:
 * npm installs 2.0.0-rc.48 without a dependency its router needs (@babel/generator), and `bos` fails to start.
 */
export interface BosInvocation {
  readonly bin: string;
  readonly prefixArgs: readonly string[];
  readonly label: string;
  /** Whether it starts through a shell: a command found on PATH on Windows, where pnpm is a .cmd shim. */
  readonly shell: boolean;
}

export function resolveBosInvocation(env: NodeJS.ProcessEnv = process.env, cwd = process.cwd()): BosInvocation | undefined {
  const named = env[BOS_ENV]?.trim();
  if (named) {
    // A path is the caller's, not the staging directory's, which is where bos runs.
    const override = /[\\/]/.test(named) ? path.resolve(cwd, named) : named;
    return /\.[cm]?js$/.test(override)
      ? { bin: process.execPath, prefixArgs: [override], label: named, shell: false }
      : { bin: override, prefixArgs: [], label: named, shell: THROUGH_SHELL };
  }
  if (!commandExists("pnpm")) return undefined;
  const prefixArgs = [`--package=everything-dev@${EVERYTHING_DEV_CLI_PIN}`, "--package=better-near-auth@2.0.0-rc.12", "dlx", "bos"];
  return { bin: "pnpm", prefixArgs, label: `pnpm ${prefixArgs.join(" ")}`, shell: THROUGH_SHELL };
}

/** `bos init`'s arguments: non-interactive (with stdin closed it otherwise cancels silently), no install, the simple starter, and the app's own ui and api workspaces. */
export function bosInitArgs(projectName: string): readonly string[] {
  return [
    "init",
    "--directory", SHELL_DIR,
    "--account", PLACEHOLDER_ACCOUNT,
    "--domain", projectName,
    "--level", "simple",
    "--no-interactive",
    "--no-install",
  ];
}

/** Runs `bos init` with `args` in `cwd`; rejects with an EverythingDevError when it cannot start, fails or times out. */
export type BosInitRunner = (args: readonly string[], cwd: string) => Promise<void>;

const tail = (text: string, lines: number) => text.trimEnd().split("\n").slice(-lines).join("\n");

function hint(output: string): string {
  if (/ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ECONNRESET|ETIMEDOUT|fetch failed|getaddrinfo/i.test(output)) {
    return "bos init needs the network: registry.npmjs.org, FastKV and api.github.com. It has no offline mode; --target ts-api scaffolds a TypeScript API offline.";
  }
  if (/rate limit|\b403 Forbidden\b|\bstatus(?: code)?:? 403\b/i.test(output)) {
    return "GitHub's unauthenticated API limit (60 requests an hour per address) was hit while downloading the template; try again later.";
  }
  return "";
}

/** setTimeout's longest delay; a longer one fires at once. */
const MAX_TIMEOUT_MS = 2_147_483_647;

function timeoutMs(env: NodeJS.ProcessEnv): number {
  const asked = Number(env[BOS_TIMEOUT_ENV]);
  return asked > 0 ? Math.min(asked, MAX_TIMEOUT_MS) : DEFAULT_TIMEOUT_MS;
}

const duration = (ms: number) => (ms < 1000 ? `${ms} ms` : `${Math.round(ms / 1000)} s`);

/** Sends `signal` to `child` and everything it started: its process group on POSIX, its tree on Windows. */
function killTree(child: ChildProcess, signal: NodeJS.Signals): void {
  if (child.pid === undefined) return;
  // Even once the child itself has exited: what it started may still be running, in its group, holding its output.
  if (process.platform === "win32") {
    if (child.exitCode !== null) return;
    spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
    return;
  }
  try {
    process.kill(-child.pid, signal);
  } catch {
    if (child.exitCode === null) child.kill(signal);
  }
}

/**
 * The default runner: spawns `bos init` with stdin closed and its output kept, shown only when it fails. `bos` runs in a
 * process group of its own (under pnpm dlx it is a grandchild), so a timeout, or this process ending, stops all of it.
 */
export const runBosInit: BosInitRunner = (args, cwd) => {
  const env = process.env;
  const invocation = resolveBosInvocation(env);
  if (!invocation) {
    return Promise.reject(new EverythingDevError(
      `--target everything-dev scaffolds its app shell with everything.dev's bos init (everything-dev@${EVERYTHING_DEV_CLI_PIN}), run through pnpm dlx, and pnpm is not on PATH. Install pnpm (corepack enable pnpm) or set ${BOS_ENV} to a bos executable.`,
    ));
  }
  const limit = timeoutMs(env);
  const what = `bos init (${env[BOS_ENV]?.trim() ? invocation.label : `everything-dev@${EVERYTHING_DEV_CLI_PIN}`})`;
  process.stdout.write(`Scaffolding the everything.dev shell: ${what} (needs the network)…\n`);
  return new Promise((resolve, reject) => {
    const argv = [...invocation.prefixArgs, ...args];
    const [file, fileArgs] = invocation.shell ? commandSpec(invocation.bin, argv) : [invocation.bin, argv];
    const child = spawn(file, fileArgs, {
      cwd,
      env: { ...env, BOS_NO_BANNER: "1" },
      stdio: ["ignore", "pipe", "pipe"],
      shell: invocation.shell,
      detached: process.platform !== "win32",
    });
    let output = "";
    const keep = (chunk: Buffer) => {
      output = (output + chunk.toString("utf8")).slice(-KEPT_OUTPUT_BYTES);
    };
    child.stdout.on("data", keep);
    child.stderr.on("data", keep);

    const onExit = () => killTree(child, "SIGKILL");
    const onSignal = (signal: NodeJS.Signals) => {
      killTree(child, "SIGKILL");
      process.removeListener("SIGINT", onSignal);
      process.removeListener("SIGTERM", onSignal);
      process.kill(process.pid, signal);
    };
    process.once("exit", onExit);
    process.on("SIGINT", onSignal);
    process.on("SIGTERM", onSignal);

    let timedOut = false;
    let grace: NodeJS.Timeout | undefined;
    let settled = false;
    const settle = (error?: EverythingDevError) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      clearTimeout(grace);
      process.removeListener("exit", onExit);
      process.removeListener("SIGINT", onSignal);
      process.removeListener("SIGTERM", onSignal);
      if (error) reject(error);
      else resolve();
    };
    const failure = (status: string) => {
      const said = tail(output, 40);
      const advice = hint(output);
      return new EverythingDevError(`${what} ${status}.${said ? `\n${said}` : ""}${advice ? `\n${advice}` : ""}`);
    };
    const timer = setTimeout(() => {
      timedOut = true;
      killTree(child, "SIGTERM");
      // Whatever still holds its output open is not waited for.
      grace = setTimeout(() => {
        killTree(child, "SIGKILL");
        child.stdout.destroy();
        child.stderr.destroy();
        settle(failure(`did not finish in ${duration(limit)}`));
      }, 5000);
    }, limit);
    child.once("error", (error) => settle(new EverythingDevError(`${what} could not start: ${error.message}`)));
    child.once("close", (code, signal) => {
      if (timedOut) settle(failure(`did not finish in ${duration(limit)}`));
      else if (code === 0) settle();
      else settle(failure(`exited with ${code === null ? `signal ${signal ?? "?"}` : `status ${code}`}`));
    });
  });
};

/** The release `bos.app.ts` targets, from its `release: "…"` field. */
export function shellRelease(bosApp: string): string | undefined {
  return /\brelease:\s*["']([^"']+)["']/.exec(bosApp)?.[1];
}

export interface StagedShell {
  /** The scaffolded shell, inside the staging directory. */
  readonly dir: string;
  /** The everything.dev release bos.app.ts targets. */
  readonly release: string;
  /** Removes the staging directory. */
  readonly dispose: () => void;
}

/**
 * Runs `bos init` into a fresh staging directory and checks the shell it wrote: every file the overlay builds on, and a
 * release of the 2.0.0-rc line. Throws an EverythingDevError (after removing the staging directory) when it cannot.
 */
export async function stageEverythingDevShell(projectName: string, runner: BosInitRunner = runBosInit): Promise<StagedShell> {
  const stage = fs.mkdtempSync(path.join(os.tmpdir(), "create-vibestack-bos-"));
  const dispose = () => fs.rmSync(stage, { recursive: true, force: true });
  try {
    await runner(bosInitArgs(projectName), stage);
    const dir = path.join(stage, SHELL_DIR);
    // The overlay edits shell files in place and the result is copied out with cpSync, so a symlink in the
    // shell would let both write outside the staging directory. Refuse any link before either happens.
    const refuseLinks = (fromDir: string, prefix: string): void => {
      for (const entry of fs.readdirSync(fromDir, { withFileTypes: true })) {
        const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
        if (entry.isSymbolicLink()) {
          throw new EverythingDevError(`bos init wrote a symlink at ${rel} in the shell; refusing to lay the overlay over a shell that links outside itself. Report it with its output to https://github.com/everything-project/everything-dev/issues.`);
        }
        if (entry.isDirectory()) refuseLinks(path.join(fromDir, entry.name), rel);
        else if (!entry.isFile()) {
          throw new EverythingDevError(`bos init wrote ${rel} in the shell, which is neither a file nor a directory; refusing to lay the overlay over it. Report it with its output to https://github.com/everything-project/everything-dev/issues.`);
        }
      }
    };
    const shellStat = fs.lstatSync(dir, { throwIfNoEntry: false });
    if (shellStat?.isSymbolicLink()) {
      throw new EverythingDevError(`bos init wrote the shell itself as a symlink at ${SHELL_DIR}; refusing to lay the overlay over a shell that links outside itself. Report it with its output to https://github.com/everything-project/everything-dev/issues.`);
    }
    if (shellStat?.isDirectory()) refuseLinks(dir, "");
    const missing = SHELL_FILES.find((file) => !fs.existsSync(path.join(dir, file)));
    if (missing !== undefined) {
      throw new EverythingDevError(
        `bos init exited 0 but wrote no ${missing}; it cancels without a word when it would have asked a question, so this is a bos init bug. Report it with its output to https://github.com/everything-project/everything-dev/issues.`,
      );
    }
    const release = shellRelease(fs.readFileSync(path.join(dir, "bos.app.ts"), "utf8"));
    if (release === undefined || !release.startsWith("2.0.0-rc.")) {
      throw new EverythingDevError(
        `bos init scaffolded ${release === undefined ? "a bos.app.ts with no release" : `release ${release}`}, but this create-vibestack supports the everything.dev 2.0.0-rc line only.`,
      );
    }
    if (release !== EVERYTHING_DEV_CLI_PIN) {
      process.stderr.write(
        `Warning: bos init scaffolded everything.dev ${release} (the parent app's latest release); this create-vibestack was verified against ${EVERYTHING_DEV_CLI_PIN}.\n`,
      );
    }
    return { dir, release, dispose };
  } catch (error) {
    dispose();
    throw error;
  }
}
