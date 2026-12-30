import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts snap-food-benefits", () => {
  it("treats snap-food-benefits as secret", () => {
    const payload = {
      "snap_benefits_record": "hunter2secretvalue",
      "food_stamp_record": "hunter2secretvalue",
      "food_assistance_record": "hunter2secretvalue",
      "nutrition_assistance_record": "hunter2secretvalue",
      "snapBenefitsRecord": "hunter2secretvalue",
      agency_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["snap_benefits_record"]).toBe("[REDACTED]");
    expect(scrubbed["food_stamp_record"]).toBe("[REDACTED]");
    expect(scrubbed["food_assistance_record"]).toBe("[REDACTED]");
    expect(scrubbed["nutrition_assistance_record"]).toBe("[REDACTED]");
    expect(scrubbed["snapBenefitsRecord"]).toBe("[REDACTED]");
    expect(scrubbed.agency_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?snap_benefits_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?snap_benefits_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-snap-benefits-record": "hunter2secretvalue" })["x-snap-benefits-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
