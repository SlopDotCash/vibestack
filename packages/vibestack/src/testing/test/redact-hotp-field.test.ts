import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts hotp-field", () => {
  it("treats hotp-field as secret", () => {
    const payload = {
      "hotp": "hunter2secretvalue",
      "hotp_code": "hunter2secretvalue",
      "userHotp": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["hotp"]).toBe("[REDACTED]");
    expect(scrubbed["hotp_code"]).toBe("[REDACTED]");
    expect(scrubbed["userHotp"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?hotp=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?hotp=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-hotp": "hunter2secretvalue" })["x-hotp"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(3);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
