import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts vaccination-record", () => {
  it("treats vaccination-record as secret", () => {
    const payload = {
      "vaccination_record": "hunter2secretvalue",
      "immunization_record": "hunter2secretvalue",
      "vaccine_record": "hunter2secretvalue",
      "vaccination_status": "hunter2secretvalue",
      "vaccinationRecord": "hunter2secretvalue",
      vaccine_manufacturer: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["vaccination_record"]).toBe("[REDACTED]");
    expect(scrubbed["immunization_record"]).toBe("[REDACTED]");
    expect(scrubbed["vaccine_record"]).toBe("[REDACTED]");
    expect(scrubbed["vaccination_status"]).toBe("[REDACTED]");
    expect(scrubbed["vaccinationRecord"]).toBe("[REDACTED]");
    expect(scrubbed.vaccine_manufacturer).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?vaccination_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?vaccination_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-vaccination-record": "hunter2secretvalue" })["x-vaccination-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
