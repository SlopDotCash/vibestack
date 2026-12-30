import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts breastfeeding-record", () => {
  it("treats breastfeeding-record as secret", () => {
    const payload = {
      "breastfeeding_record": "hunter2secretvalue",
      "lactation_record": "hunter2secretvalue",
      "postpartum_record": "hunter2secretvalue",
      "newborn_feeding_record": "hunter2secretvalue",
      "breastfeedingRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["breastfeeding_record"]).toBe("[REDACTED]");
    expect(scrubbed["lactation_record"]).toBe("[REDACTED]");
    expect(scrubbed["postpartum_record"]).toBe("[REDACTED]");
    expect(scrubbed["newborn_feeding_record"]).toBe("[REDACTED]");
    expect(scrubbed["breastfeedingRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?breastfeeding_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?breastfeeding_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-breastfeeding-record": "hunter2secretvalue" })["x-breastfeeding-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
