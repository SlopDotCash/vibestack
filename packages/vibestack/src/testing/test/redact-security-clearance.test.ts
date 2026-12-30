import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts security-clearance", () => {
  it("treats security-clearance as secret", () => {
    const payload = {
      "security_clearance": "hunter2secretvalue",
      "clearance_level": "hunter2secretvalue",
      "security_clearance_level": "hunter2secretvalue",
      "securityClearance": "hunter2secretvalue",
      clearance_status: "active",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["security_clearance"]).toBe("[REDACTED]");
    expect(scrubbed["clearance_level"]).toBe("[REDACTED]");
    expect(scrubbed["security_clearance_level"]).toBe("[REDACTED]");
    expect(scrubbed["securityClearance"]).toBe("[REDACTED]");
    expect(scrubbed.clearance_status).toBe("active");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?security_clearance=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?security_clearance=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-security-clearance": "hunter2secretvalue" })["x-security-clearance"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(4);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
