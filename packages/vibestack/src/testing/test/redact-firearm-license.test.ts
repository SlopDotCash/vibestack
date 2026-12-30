import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts firearm-license", () => {
  it("treats firearm-license as secret", () => {
    const payload = {
      "firearm_license_number": "hunter2secretvalue",
      "gun_license_number": "hunter2secretvalue",
      "firearm_serial_number": "hunter2secretvalue",
      "concealed_carry_permit_number": "hunter2secretvalue",
      "firearmLicenseNumber": "hunter2secretvalue",
      firearm_type: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["firearm_license_number"]).toBe("[REDACTED]");
    expect(scrubbed["gun_license_number"]).toBe("[REDACTED]");
    expect(scrubbed["firearm_serial_number"]).toBe("[REDACTED]");
    expect(scrubbed["concealed_carry_permit_number"]).toBe("[REDACTED]");
    expect(scrubbed["firearmLicenseNumber"]).toBe("[REDACTED]");
    expect(scrubbed.firearm_type).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?firearm_license_number=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?firearm_license_number=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-firearm-license-number": "hunter2secretvalue" })["x-firearm-license-number"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
