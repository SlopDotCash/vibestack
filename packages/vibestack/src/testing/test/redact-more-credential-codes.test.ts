import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts more-credential-codes", () => {
  it("treats more-credential-codes as secret", () => {
    const payload = {
      "confirmation_code": "hunter2secretvalue",
      "login_code": "hunter2secretvalue",
      "invite_code": "hunter2secretvalue",
      "invitation_code": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["confirmation_code"]).toBe("[REDACTED]");
    expect(scrubbed["login_code"]).toBe("[REDACTED]");
    expect(scrubbed["invite_code"]).toBe("[REDACTED]");
    expect(scrubbed["invitation_code"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?login_code=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?login_code=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-login-code": "hunter2secretvalue" })["x-login-code"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(4);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
