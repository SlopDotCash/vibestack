import type { CliContext, CommandResult } from "../runner.ts";

interface EmulateFlags {
  readonly manifest: string | undefined;
  readonly "strict-verified": boolean;
  readonly service: string | undefined;
  readonly url: string | undefined;
  readonly method: string | undefined;
  readonly header: string | undefined;
  readonly body: string | undefined;
  readonly out: string | undefined;
  readonly capture: string | undefined;
  readonly "emulator-url": string | undefined;
  readonly path: string | undefined;
  readonly "allow-extra-keys": boolean;
  readonly "ignore-key": string | undefined;
}

function buildEmulateArgs(flags: EmulateFlags, positionals: readonly string[], json: boolean): string[] {
  const args = [...positionals];
  const stringFlags: readonly [string, string | undefined][] = [
    ["--manifest", flags.manifest],
    ["--service", flags.service],
    ["--url", flags.url],
    ["--method", flags.method],
    ["--header", flags.header],
    ["--body", flags.body],
    ["--out", flags.out],
    ["--capture", flags.capture],
    ["--emulator-url", flags["emulator-url"]],
    ["--path", flags.path],
    ["--ignore-key", flags["ignore-key"]],
  ];
  for (const [flag, value] of stringFlags) {
    if (value !== undefined) args.push(flag, value);
  }
  if (flags["strict-verified"]) args.push("--strict-verified");
  if (flags["allow-extra-keys"]) args.push("--allow-extra-keys");
  if (json) args.push("--json");
  return args;
}

function parseJsonOrUndefined(text: string): unknown {
  const trimmed = text.trim();
  if (!trimmed) return undefined;
  try {
    return JSON.parse(trimmed) as unknown;
  } catch {
    return undefined;
  }
}

export async function runEmulate(
  { flags, positionals }: { readonly flags: EmulateFlags; readonly positionals: readonly string[] },
  ctx: CliContext,
): Promise<CommandResult> {
  const { runEmulateCommand } = await import("vibestack/emulate");
  const outLines: string[] = [];
  const errLines: string[] = [];
  const args = buildEmulateArgs(flags, positionals, ctx.json);
  const exitCode = await runEmulateCommand(args, ctx.rootDir, {
    stdout: (line) => {
      outLines.push(line);
    },
    stderr: (line) => {
      errLines.push(line);
    },
  });
  const outText = outLines.join("\n");
  const errText = errLines.join("\n").trim();
  const parsed = ctx.json ? parseJsonOrUndefined(outText) : undefined;
  if (exitCode !== 0) {
    if (!ctx.json && outText.length > 0) ctx.io.writeOut(`${outText}\n`);
    const parsedError =
      typeof parsed === "object" && parsed !== null && "error" in parsed && typeof parsed.error === "string"
        ? parsed.error
        : undefined;
    const message = parsedError ?? (errText || `emulate ${positionals[0] ?? ""} exited with code ${String(exitCode)}`.trim());
    return { ok: false, message, exitCode, ...(parsed !== undefined ? { data: parsed } : {}) };
  }
  return {
    ok: true,
    data: parsed ?? { exitCode, output: outText },
    lines: outLines,
  };
}
