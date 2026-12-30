import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts property-deed", () => {
  it("treats property-deed as secret", () => {
    const payload = {
      "property_deed_record": "hunter2secretvalue",
      "land_title_record": "hunter2secretvalue",
      "deed_transfer_record": "hunter2secretvalue",
      "title_insurance_record": "hunter2secretvalue",
      "propertyDeedRecord": "hunter2secretvalue",
      county_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["property_deed_record"]).toBe("[REDACTED]");
    expect(scrubbed["land_title_record"]).toBe("[REDACTED]");
    expect(scrubbed["deed_transfer_record"]).toBe("[REDACTED]");
    expect(scrubbed["title_insurance_record"]).toBe("[REDACTED]");
    expect(scrubbed["propertyDeedRecord"]).toBe("[REDACTED]");
    expect(scrubbed.county_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?property_deed_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?property_deed_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-property-deed-record": "hunter2secretvalue" })["x-property-deed-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
