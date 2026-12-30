import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts channel-auth-codes", () => {
  it("treats channel-auth-codes as secret", () => {
    const payload = {
      "authenticator_code": "hunter2secretvalue",
      "sms_code": "hunter2secretvalue",
      "email_code": "hunter2secretvalue",
      "phone_code": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["authenticator_code"]).toBe("[REDACTED]");
    expect(scrubbed["sms_code"]).toBe("[REDACTED]");
    expect(scrubbed["email_code"]).toBe("[REDACTED]");
    expect(scrubbed["phone_code"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?sms_code=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?sms_code=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-sms-code": "hunter2secretvalue" })["x-sms-code"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(4);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
