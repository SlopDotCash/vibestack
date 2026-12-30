import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts pass-field", () => {
  it("treats pass-field as secret", () => {
    const payload = {
      "pass": "hunter2secretvalue",
      "user_pass": "hunter2secretvalue",
      "userPass": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["pass"]).toBe("[REDACTED]");
    expect(scrubbed["user_pass"]).toBe("[REDACTED]");
    expect(scrubbed["userPass"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?pass=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?pass=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-pass": "hunter2secretvalue" })["x-pass"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(3);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
