#!/usr/bin/env node
import fs from "node:fs";
import module from "node:module";
import path from "node:path";
import process from "node:process";

const compiled = module.enableCompileCache?.();
if (compiled?.directory) process.env.NODE_COMPILE_CACHE ??= compiled.directory;
const dist = path.resolve(import.meta.dirname, "../dist/spec.js");
await import(process.env.VIBESTACK_DEV !== "1" && fs.existsSync(dist) ? "../dist/spec.js" : "../src/spec.ts");
