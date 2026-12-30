import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts emergency-contact", () => {
  it("treats emergency-contact as secret", () => {
    const payload = {
      "emergency_contact_number": "hunter2secretvalue",
      "emergency_contact_phone": "hunter2secretvalue",
      "next_of_kin_number": "hunter2secretvalue",
      "next_of_kin_name": "hunter2secretvalue",
      "emergencyContactNumber": "hunter2secretvalue",
      emergency_contact_relation: "spouse",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["emergency_contact_number"]).toBe("[REDACTED]");
    expect(scrubbed["emergency_contact_phone"]).toBe("[REDACTED]");
    expect(scrubbed["next_of_kin_number"]).toBe("[REDACTED]");
    expect(scrubbed["next_of_kin_name"]).toBe("[REDACTED]");
    expect(scrubbed["emergencyContactNumber"]).toBe("[REDACTED]");
    expect(scrubbed.emergency_contact_relation).toBe("spouse");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?emergency_contact_number=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?emergency_contact_number=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-emergency-contact-number": "hunter2secretvalue" })["x-emergency-contact-number"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
