import { expect, it } from "vitest";
import type { Found } from "../analyze.ts";
import { plan } from "../variants.ts";

const meter = (bounds: Record<string, unknown>): Found => ({
  name: "Meter", file: "src/Meter.tsx", line: 1, description: "", package: "@fixture/kit",
  props: [{ name: "value", kind: "number", required: true }],
  meta: { file: "src/Meter.meta.ts", args: {}, examples: {}, states: {}, bounds, open: false, decorator: false, play: [], extra: [] },
  design: [], inherited: [],
});

it("reports bounds that are not a finite least-to-greatest pair instead of naming stories after them", () => {
  for (const bounds of [{ value: [10, 0] }, { value: [0, Infinity] }, { value: [NaN, 1] }]) {
    const planned = plan(meter(bounds), 10);
    expect(planned.diagnostics).toEqual([
      'Meter: `bounds` of "value" must be written out as two finite numbers, `[least, greatest]` in that order, in Meter.meta.ts',
    ]);
    expect(planned.stories.map((story) => story.export)).toEqual(["Default"]);
    expect(planned.catalog.map((story) => story.args)).toEqual([{ value: 0 }]);
  }
  const planned = plan(meter({ value: [0, 10] }), 10);
  expect(planned.diagnostics).toEqual([]);
  expect(planned.stories.map((story) => story.export)).toEqual(["Default", "ValueMin", "ValueMax"]);
});
