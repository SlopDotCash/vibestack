// The tools' own tests: src/{testing,stories,design,remote,emulate,qa}/test.
// Target-specific polyglot tests live in vitest.targets.config.ts (run by selftest:targets:* and selftest:diff-fuzz).
import { project } from "./src/testing/vitest.ts";

export default project({
  root: import.meta.dirname,
  tests: [
    "src/testing/test/*.test.ts",
    "src/stories/test/*.test.ts",
    "src/design/test/*.test.ts",
    "src/remote/test/*.test.ts",
    "src/emulate/test/*.test.ts",
    "src/qa/test/*.test.ts",
  ],
});
