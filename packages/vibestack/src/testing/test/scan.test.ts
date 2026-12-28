import { describe, expect, it } from "vitest";
import { scanSpec } from "../../scan.ts";
import { outlineOf } from "../../../../studio/src/markdown.ts";

describe("scanSpec headings", () => {
  it("reads story and rule headings indented up to three spaces, as Markdown does", () => {
    const text = "## A\n  ## B\n### R1\n   ### R2\n    ## code, not a heading\n##\tC";
    expect(scanSpec(text).map((line) => line.kind)).toEqual(["story", "story", "rule", "rule", "prose", "story"]);
    const outline = outlineOf("spec/index.md", text);
    expect(outline.stories.map((story) => story.title)).toEqual(["A", "B", "C"]);
    expect(outline.stories[1].rules.map((rule) => rule.title)).toEqual(["R1", "R2"]);
  });
});
