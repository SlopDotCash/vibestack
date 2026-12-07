import fs from "node:fs";
import path from "node:path";

interface EverythingDevShellFixture {
  readonly args: readonly string[];
  readonly files: Readonly<Record<string, string>>;
}

export function loadEverythingDevShellFixture(): EverythingDevShellFixture {
  return JSON.parse(
    fs.readFileSync(path.join(import.meta.dirname, "fixtures/everything-dev-shell.json"), "utf8"),
  ) as EverythingDevShellFixture;
}
