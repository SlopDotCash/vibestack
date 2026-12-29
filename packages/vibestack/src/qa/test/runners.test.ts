import { describe, expect, it } from "vitest";
import { foundryPathPattern } from "../runners.ts";

describe("foundryPathPattern", () => {
  it("matches exactly the literal paths, regex characters included", () => {
    const pattern = new RegExp(foundryPathPattern(["test/Foo[1].t.sol", "test/a+b.t.sol"]));
    expect(pattern.test("test/Foo[1].t.sol")).toBe(true);
    expect(pattern.test("test/a+b.t.sol")).toBe(true);
    expect(pattern.test("test/Foo1.t.sol")).toBe(false);
    expect(pattern.test("xtest/Foo[1].t.sol")).toBe(false);
    expect(pattern.test("test/Foo[1].t.sol.bak")).toBe(false);
  });
});
