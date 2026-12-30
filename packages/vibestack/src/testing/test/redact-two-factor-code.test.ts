import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts two-factor-code", () => {
  it("treats two-factor-code as secret", () => {
    const payload = {
      "two_factor_code": "hunter2secretvalue",
      "2fa_code": "hunter2secretvalue",
      "twoFactorCode": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["two_factor_code"]).toBe("[REDACTED]");
    expect(scrubbed["2fa_code"]).toBe("[REDACTED]");
    expect(scrubbed["twoFactorCode"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?two_factor_code=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?two_factor_code=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-two-factor-code": "hunter2secretvalue" })["x-two-factor-code"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(3);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
