import { describe, expect, it } from "vitest";
import { fileCitations, findCodeBraceBlockEnd } from "../../util.ts";

describe("nested block comments", () => {
  it("keeps a Swift/Kotlin/Dafny block open past a nested comment's close", () => {
    const lines = [
      "func testFoo() {",
      "  /* outer /* inner */ } still outer comment */",
      "  XCTAssertTrue(true)",
      "}",
    ];
    for (const ext of [".swift", ".kt", ".dfy"]) {
      expect(findCodeBraceBlockEnd(lines, 0, ext), ext).toBe(4);
    }
    expect(findCodeBraceBlockEnd(lines, 0, ".java")).toBe(2);
  });

  it("finds a citation inside a nested Kotlin comment", () => {
    const text = '/* outer /* inner */ spec/foo.md, "Heading" still comment */\nfun x() {}';
    expect(fileCitations("src/test/FooTest.kt", text)).toHaveLength(1);
  });
});
