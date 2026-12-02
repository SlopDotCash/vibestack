#!/usr/bin/env node
import fs from "node:fs";
import module from "node:module";
import path from "node:path";
import process from "node:process";

const compiled = module.enableCompileCache?.();
if (compiled?.directory) process.env.NODE_COMPILE_CACHE ??= compiled.directory;
const built = (name) => fs.existsSync(path.resolve(import.meta.dirname, `../dist/${name}.js`)) ? `../dist/${name}.js` : `../src/${name}.ts`;
if (process.argv[2] === "remote") process.exitCode = await (await import(built("remote/cli"))).main(process.argv.slice(3), process.cwd());
else if (process.argv[2] === "worktrees" && process.argv[3] === "hook") {
  try {
    process.exitCode = await (await import(built("worktrees"))).hookCommand(process.cwd(), process.argv.slice(4));
  } catch (e) {
    process.stderr.write(`${e.message}\n`);
    process.exitCode = 1;
  }
} else await (await import(built("pipeline"))).main();
