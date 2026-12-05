// The tools' own tests: src/{testing,stories,design,remote,emulate,qa}/test.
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
    "src/targets/test/*.test.ts",
  ],
});
