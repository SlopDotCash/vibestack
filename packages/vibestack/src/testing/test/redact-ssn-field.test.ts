import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts ssn-field", () => {
  it("treats ssn-field as secret", () => {
    const payload = {
      "ssn": "hunter2secretvalue",
      "social_security_number": "hunter2secretvalue",
      "userSsn": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["ssn"]).toBe("[REDACTED]");
    expect(scrubbed["social_security_number"]).toBe("[REDACTED]");
    expect(scrubbed["userSsn"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?ssn=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?ssn=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-ssn": "hunter2secretvalue" })["x-ssn"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(3);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
