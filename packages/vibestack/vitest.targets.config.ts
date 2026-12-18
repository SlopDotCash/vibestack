// Polyglot target and cross-target tests run by selftest:targets:* and selftest:diff-fuzz.
import { defineConfig } from "vitest/config";
import { project } from "./src/testing/vitest.ts";

const base = project({
  root: import.meta.dirname,
  tests: [
    "src/targets/test/*.test.ts",
    "src/qa/test/polyglot.test.ts",
    "src/emulate/test/polyglot.test.ts",
    "src/remote/test/presets.test.ts",
  ],
});

export default defineConfig(async (env) => {
  const config = typeof base === "function" ? await base(env) : await base;
  return {
    ...config,
    test: {
      ...config.test,
      passWithNoTests: false,
    },
  };
});
