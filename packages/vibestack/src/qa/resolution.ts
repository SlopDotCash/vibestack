import { createHash } from "node:crypto";
import type * as TS from "typescript";

export type Lookup = [kind: "file" | "directory", file: string] | [kind: "manifest" | "realpath", file: string, value: string];

export function observingHost(
  host: TS.ModuleResolutionHost, system: TS.System, installed: (file: string) => boolean, rel: (file: string) => string,
  ownedLiteral: (file: string) => string | undefined, recordLiteral: (op: Lookup) => void,
): TS.ModuleResolutionHost {
  return {
    ...host,
    fileExists(file) {
      const exists = host.fileExists(file);
      const input = !exists && ownedLiteral(file);
      if (input) recordLiteral(["file", rel(input)]);
      return exists;
    },
    directoryExists(dir) {
      const exists = system.directoryExists(dir);
      const input = !exists && ownedLiteral(dir);
      if (input) recordLiteral(["directory", rel(input)]);
      else if (!exists && /[\\/]node_modules(?:[\\/]@[^\\/]+)?(?:[\\/][^\\/]+)?$/.test(dir)) recordLiteral(["directory", rel(dir)]);
      return exists;
    },
    readFile(file) {
      const text = host.readFile(file);
      const input = text !== undefined && ownedLiteral(file);
      if (input && text !== undefined) recordLiteral(["manifest", rel(input), createHash("sha1").update(text).digest("hex")]);
      return text;
    },
    realpath(file) {
      const resolved = system.realpath!(file);
      if (resolved !== file && !installed(resolved)) recordLiteral(["realpath", rel(file), rel(resolved)]);
      return resolved;
    },
  };
}
