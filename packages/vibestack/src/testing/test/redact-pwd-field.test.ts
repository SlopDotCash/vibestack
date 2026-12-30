import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts pwd field", () => {
  it("treats pwd as a password field, param and header", () => {
    const payload = { pwd: "hunter2-secret", user_pwd: "hunter3-secret", author: "ada" };
    const scrubbed = redactPayload(payload);
    expect(scrubbed.pwd).toBe("[REDACTED]");
    expect(scrubbed.user_pwd).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?pwd=hunter2-secret&ok=1")).not.toContain("hunter2-secret");
    expect(redactStringSecrets("see ?pwd=hunter2-secret end")).not.toContain("hunter2-secret");
    expect(redactHeaders({ "x-pwd": "hunter2-secret" })["x-pwd"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(2);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
