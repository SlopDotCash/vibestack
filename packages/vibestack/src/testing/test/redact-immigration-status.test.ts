import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts immigration-status", () => {
  it("treats immigration-status as secret", () => {
    const payload = {
      "immigration_status": "hunter2secretvalue",
      "alien_registration_number": "hunter2secretvalue",
      "asylum_case_number": "hunter2secretvalue",
      "refugee_status": "hunter2secretvalue",
      "immigrationStatus": "hunter2secretvalue",
      immigration_office: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["immigration_status"]).toBe("[REDACTED]");
    expect(scrubbed["alien_registration_number"]).toBe("[REDACTED]");
    expect(scrubbed["asylum_case_number"]).toBe("[REDACTED]");
    expect(scrubbed["refugee_status"]).toBe("[REDACTED]");
    expect(scrubbed["immigrationStatus"]).toBe("[REDACTED]");
    expect(scrubbed.immigration_office).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?immigration_status=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?immigration_status=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-immigration-status": "hunter2secretvalue" })["x-immigration-status"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
