import fs from "node:fs";
import path from "node:path";

/** Windows runs pnpm, npx and friends as .cmd shims, which only a shell starts. */
export const THROUGH_SHELL = process.platform === "win32";

function quoteWinArg(arg: string): string {
  if (arg.length > 0 && !/[\s"&|<>^%]/.test(arg)) return arg;
  return `"${arg.replace(/"/g, '""')}"`;
}

/** The file and arguments to spawn `bin args` with: one quoted command line through the shell on Windows. */
export function commandSpec(bin: string, args: readonly string[]): readonly [file: string, args: readonly string[]] {
  return THROUGH_SHELL ? [[bin, ...args].map(quoteWinArg).join(" "), []] : [bin, args];
}

/** Whether `bin` is an executable file in one of PATH's directories (with PATHEXT's extensions on Windows). */
export function commandExists(bin: string): boolean {
  const pathEnv = process.env.PATH ?? "";
  const dirs = pathEnv.split(path.delimiter).filter((dir) => dir.length > 0);
  const exts = process.platform === "win32"
    ? (process.env.PATHEXT ?? ".EXE;.CMD;.BAT").split(";").filter((ext) => ext.length > 0)
    : [""];
  for (const dir of dirs) {
    for (const ext of exts) {
      const candidate = path.join(dir, `${bin}${ext}`);
      try {
        const stat = fs.statSync(candidate);
        if (!stat.isFile()) continue;
        if (process.platform !== "win32") fs.accessSync(candidate, fs.constants.X_OK);
        return true;
      } catch {
        continue;
      }
    }
  }
  return false;
}
