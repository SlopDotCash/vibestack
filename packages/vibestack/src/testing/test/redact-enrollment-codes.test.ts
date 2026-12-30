import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts enrollment-codes", () => {
  it("treats enrollment-codes as secret", () => {
    const payload = {
      "enrollment_code": "hunter2secretvalue",
      "claim_code": "hunter2secretvalue",
      "registration_code": "hunter2secretvalue",
      "provisioning_code": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["enrollment_code"]).toBe("[REDACTED]");
    expect(scrubbed["claim_code"]).toBe("[REDACTED]");
    expect(scrubbed["registration_code"]).toBe("[REDACTED]");
    expect(scrubbed["provisioning_code"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?enrollment_code=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?enrollment_code=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-enrollment-code": "hunter2secretvalue" })["x-enrollment-code"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(4);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
