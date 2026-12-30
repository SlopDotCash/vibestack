import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts visa-number", () => {
  it("treats visa-number as secret", () => {
    const payload = {
      "visa_number": "hunter2secretvalue",
      "visa_id": "hunter2secretvalue",
      "residence_permit_number": "hunter2secretvalue",
      "work_permit_number": "hunter2secretvalue",
      "visaNumber": "hunter2secretvalue",
      visa_type: "tourist",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["visa_number"]).toBe("[REDACTED]");
    expect(scrubbed["visa_id"]).toBe("[REDACTED]");
    expect(scrubbed["residence_permit_number"]).toBe("[REDACTED]");
    expect(scrubbed["work_permit_number"]).toBe("[REDACTED]");
    expect(scrubbed["visaNumber"]).toBe("[REDACTED]");
    expect(scrubbed.visa_type).toBe("tourist");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?visa_number=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?visa_number=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-visa-number": "hunter2secretvalue" })["x-visa-number"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
