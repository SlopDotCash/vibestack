import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts professional-license", () => {
  it("treats professional-license as secret", () => {
    const payload = {
      "professional_license_number": "hunter2secretvalue",
      "medical_license_number": "hunter2secretvalue",
      "law_license_number": "hunter2secretvalue",
      "bar_number": "hunter2secretvalue",
      "professionalLicenseNumber": "hunter2secretvalue",
      license_type: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["professional_license_number"]).toBe("[REDACTED]");
    expect(scrubbed["medical_license_number"]).toBe("[REDACTED]");
    expect(scrubbed["law_license_number"]).toBe("[REDACTED]");
    expect(scrubbed["bar_number"]).toBe("[REDACTED]");
    expect(scrubbed["professionalLicenseNumber"]).toBe("[REDACTED]");
    expect(scrubbed.license_type).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?professional_license_number=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?professional_license_number=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-professional-license-number": "hunter2secretvalue" })["x-professional-license-number"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
