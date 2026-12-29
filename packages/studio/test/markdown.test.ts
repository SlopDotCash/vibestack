import { describe, expect, test } from "vitest";
import { ruleItems } from "../src/markdown.ts";

describe("ruleItems", () => {
  test("gives every item a distinct key, even when prose ends in a count suffix", () => {
    const body = ["x", "", "```quint", "a", "```", "", "x", "", "```quint", "b", "```", "", "x#1"].join("\n");
    const keys = ruleItems(body).map((item) => item.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
