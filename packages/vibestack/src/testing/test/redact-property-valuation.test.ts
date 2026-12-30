import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts property-valuation", () => {
  it("treats property-valuation as secret", () => {
    const payload = {
      "property_valuation_amount": "hunter2secretvalue",
      "home_appraisal_value": "hunter2secretvalue",
      "property_tax_amount": "hunter2secretvalue",
      "land_ownership_record": "hunter2secretvalue",
      "propertyValuationAmount": "hunter2secretvalue",
      property_type: "house",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["property_valuation_amount"]).toBe("[REDACTED]");
    expect(scrubbed["home_appraisal_value"]).toBe("[REDACTED]");
    expect(scrubbed["property_tax_amount"]).toBe("[REDACTED]");
    expect(scrubbed["land_ownership_record"]).toBe("[REDACTED]");
    expect(scrubbed["propertyValuationAmount"]).toBe("[REDACTED]");
    expect(scrubbed.property_type).toBe("house");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?property_valuation_amount=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?property_valuation_amount=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-property-valuation-amount": "hunter2secretvalue" })["x-property-valuation-amount"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
