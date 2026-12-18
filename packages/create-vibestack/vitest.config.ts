import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  root: import.meta.dirname,
  test: {
    include: ["test/**/*.test.ts"],
    passWithNoTests: true,
    sequence: { shuffle: false, seed: 1 },
    retry: 0,
    testTimeout: 60_000,
    hookTimeout: 60_000,
    // --target everything-dev runs everything.dev's `bos init`, which needs the network; every test gets the stub that
    // writes a recorded shell instead (test/fixtures/bos-init-stub.mjs).
    env: { CREATE_VIBESTACK_BOS: path.join(import.meta.dirname, "test/fixtures/bos-init-stub.mjs") },
  },
});
