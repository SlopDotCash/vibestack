import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts prescription-medication", () => {
  it("treats prescription-medication as secret", () => {
    const payload = {
      "prescription_number": "hunter2secretvalue",
      "medication_list": "hunter2secretvalue",
      "current_medications": "hunter2secretvalue",
      "prescription_medication": "hunter2secretvalue",
      "prescriptionNumber": "hunter2secretvalue",
      pharmacy_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["prescription_number"]).toBe("[REDACTED]");
    expect(scrubbed["medication_list"]).toBe("[REDACTED]");
    expect(scrubbed["current_medications"]).toBe("[REDACTED]");
    expect(scrubbed["prescription_medication"]).toBe("[REDACTED]");
    expect(scrubbed["prescriptionNumber"]).toBe("[REDACTED]");
    expect(scrubbed.pharmacy_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?prescription_number=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?prescription_number=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-prescription-number": "hunter2secretvalue" })["x-prescription-number"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
