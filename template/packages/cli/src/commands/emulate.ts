import type { CliContext, CommandResult } from "../runner.ts";
import { buildDelegatedArgs, runDelegatedTool } from "./delegate.ts";

interface EmulateFlags {
  readonly manifest: readonly string[];
  readonly "strict-verified": boolean;
  readonly service: readonly string[];
  readonly timeout: readonly string[];
  readonly url: readonly string[];
  readonly run: readonly string[];
  readonly tasks: boolean;
  readonly providers: boolean;
  readonly method: string | undefined;
  readonly header: readonly string[];
  readonly body: string | undefined;
  readonly out: string | undefined;
  readonly capture: string | undefined;
  readonly "emulator-url": string | undefined;
  readonly path: string | undefined;
  readonly "allow-extra-keys": boolean;
  readonly "ignore-key": readonly string[];
}

export async function runEmulate(
  { flags, positionals }: { readonly flags: EmulateFlags; readonly positionals: readonly string[] },
  ctx: CliContext,
): Promise<CommandResult> {
  const { runEmulateCommand } = await import("vibestack/emulate");
  const args = buildDelegatedArgs({
    positionals,
    strings: [
      ["--method", flags.method],
      ["--body", flags.body],
      ["--out", flags.out],
      ["--capture", flags.capture],
      ["--emulator-url", flags["emulator-url"]],
      ["--path", flags.path],
    ],
    multiStrings: [
      ["--manifest", flags.manifest],
      ["--service", flags.service],
      ["--timeout", flags.timeout],
      ["--url", flags.url],
      ["--run", flags.run],
      ["--header", flags.header],
      ["--ignore-key", flags["ignore-key"]],
    ],
    booleans: [
      ["--tasks", flags.tasks],
      ["--providers", flags.providers],
      ["--strict-verified", flags["strict-verified"]],
      ["--allow-extra-keys", flags["allow-extra-keys"]],
    ],
    json: ctx.json,
  });
  return runDelegatedTool("emulate", positionals, args, ctx, runEmulateCommand);
}
