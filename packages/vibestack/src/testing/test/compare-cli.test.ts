import { describe, expect, it } from "vitest";
import { runCompareCommand } from "../../compare.ts";

describe("compare CLI arguments", () => {
  it("treats arguments after -- as spec paths", async () => {
    await expect(runCompareCommand(["--", "-a.md", "-b.md"], "/tmp")).rejects.toThrow("spec not found: -a.md");
  });

  it("does not let --equiv swallow the next flag", async () => {
    await expect(runCompareCommand(["a.md", "b.md", "--equiv", "--json"], "/tmp")).rejects.toThrow("--equiv requires a value");
    await expect(runCompareCommand(["a.md", "b.md", "--samples", "--json"], "/tmp")).rejects.toThrow("--samples requires a value");
  });
});
