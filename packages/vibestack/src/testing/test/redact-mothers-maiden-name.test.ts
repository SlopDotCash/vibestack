import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts mothers-maiden-name", () => {
  it("treats mothers-maiden-name as secret", () => {
    const payload = {
      "mother_maiden_name": "hunter2secretvalue",
      "mothers_maiden_name": "hunter2secretvalue",
      "maiden_name": "hunter2secretvalue",
      "motherMaidenName": "hunter2secretvalue",
      mother_first_name: "ada",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["mother_maiden_name"]).toBe("[REDACTED]");
    expect(scrubbed["mothers_maiden_name"]).toBe("[REDACTED]");
    expect(scrubbed["maiden_name"]).toBe("[REDACTED]");
    expect(scrubbed["motherMaidenName"]).toBe("[REDACTED]");
    expect(scrubbed.mother_first_name).toBe("ada");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?mother_maiden_name=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?mother_maiden_name=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-mother-maiden-name": "hunter2secretvalue" })["x-mother-maiden-name"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(4);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
