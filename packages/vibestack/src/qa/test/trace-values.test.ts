import { describe, expect, it } from "vitest";
import { decodeCachedValue, encodeCachedValue, traceDigest } from "../../trace-values.ts";

const roundTrip = (value: unknown) => decodeCachedValue(JSON.parse(JSON.stringify(encodeCachedValue(value))));

describe("cached trace values", () => {
  it("keeps non-finite numbers and -0 through JSON instead of collapsing them to null and 0", () => {
    expect(roundTrip([Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, -0, null, 0]))
      .toEqual([Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, -0, null, 0]);
    expect(Object.is((roundTrip([-0]) as number[])[0], -0)).toBe(true);
  });

  it("digests non-finite numbers and -0 distinctly from null and 0", () => {
    const digests = [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, -0, null, 0].map(traceDigest);
    expect(new Set(digests).size).toBe(digests.length);
  });

  it("does not mistake a plain object holding the number tag for an encoded number", () => {
    expect(roundTrip({ $vsNum: "NaN" })).toEqual({ $vsNum: "NaN" });
  });
});
