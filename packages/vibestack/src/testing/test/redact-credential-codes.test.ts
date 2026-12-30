import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts credential-codes", () => {
  it("treats credential-codes as secret", () => {
    const payload = {
      "security_code": "hunter2secretvalue",
      "verification_code": "hunter2secretvalue",
      "recovery_code": "hunter2secretvalue",
      "backup_codes": "hunter2secretvalue",
      "mfa_code": "hunter2secretvalue",
      "access_code": "hunter2secretvalue",
      "reset_code": "hunter2secretvalue",
      "activation_code": "hunter2secretvalue",
      "device_code": "hunter2secretvalue",
      "pairing_code": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["security_code"]).toBe("[REDACTED]");
    expect(scrubbed["verification_code"]).toBe("[REDACTED]");
    expect(scrubbed["recovery_code"]).toBe("[REDACTED]");
    expect(scrubbed["backup_codes"]).toBe("[REDACTED]");
    expect(scrubbed["mfa_code"]).toBe("[REDACTED]");
    expect(scrubbed["access_code"]).toBe("[REDACTED]");
    expect(scrubbed["reset_code"]).toBe("[REDACTED]");
    expect(scrubbed["activation_code"]).toBe("[REDACTED]");
    expect(scrubbed["device_code"]).toBe("[REDACTED]");
    expect(scrubbed["pairing_code"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?verification_code=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?verification_code=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-security-code": "hunter2secretvalue" })["x-security-code"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(10);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
