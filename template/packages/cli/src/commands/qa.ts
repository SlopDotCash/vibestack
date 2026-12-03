import type { CliContext, CommandResult } from "../runner.ts";

interface QaFlags {
  readonly changed: boolean;
  readonly base: string | undefined;
  readonly story: string | undefined;
  readonly all: boolean;
  readonly "no-cache": boolean;
  readonly summary: boolean;
  readonly status: string | undefined;
  readonly evidence: string | undefined;
  readonly note: string | undefined;
  readonly branch: string | undefined;
}

function buildQaArgs(flags: QaFlags, positionals: readonly string[], json: boolean): string[] {
  const args = [...positionals];
  const stringFlags: readonly [string, string | undefined][] = [
    ["--base", flags.base],
    ["--story", flags.story],
    ["--status", flags.status],
    ["--evidence", flags.evidence],
    ["--note", flags.note],
    ["--branch", flags.branch],
  ];
  for (const [flag, value] of stringFlags) {
    if (value !== undefined) args.push(flag, value);
  }
  if (flags.changed) args.push("--changed");
  if (flags.all) args.push("--all");
  if (flags["no-cache"]) args.push("--no-cache");
  if (flags.summary) args.push("--summary");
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

export async function runQa(
  { flags, positionals }: { readonly flags: QaFlags; readonly positionals: readonly string[] },
  ctx: CliContext,
): Promise<CommandResult> {
  const { runQaCommand } = await import("vibestack/qa");
  const outChunks: string[] = [];
  const errChunks: string[] = [];
  const args = buildQaArgs(flags, positionals, ctx.json);
  const exitCode = await runQaCommand(args, ctx.rootDir, {
    stdout: (chunk) => {
      outChunks.push(chunk);
    },
    stderr: (chunk) => {
      errChunks.push(chunk);
    },
  });
  const outText = outChunks.join("");
  const errText = errChunks.join("").trim();
  const parsed = ctx.json ? parseJsonOrUndefined(outText) : undefined;
  const trimmedOut = outText.replace(/\n$/, "");
  if (exitCode !== 0) {
    if (!ctx.json && trimmedOut.length > 0) ctx.io.writeOut(`${trimmedOut}\n`);
    const parsedError =
      typeof parsed === "object" && parsed !== null && "error" in parsed && typeof parsed.error === "string"
        ? parsed.error
        : undefined;
    const message = parsedError ?? (errText || `qa ${positionals[0] ?? ""} exited with code ${String(exitCode)}`.trim());
    return { ok: false, message, exitCode, ...(parsed !== undefined ? { data: parsed } : {}) };
  }
  return {
    ok: true,
    data: parsed ?? { exitCode, output: trimmedOut },
    lines: trimmedOut.length > 0 ? trimmedOut.split("\n") : [],
  };
}
