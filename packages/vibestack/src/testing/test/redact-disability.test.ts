import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts disability", () => {
  it("treats disability as secret", () => {
    const payload = {
      "disability_status": "hunter2secretvalue",
      "disability_record": "hunter2secretvalue",
      "disability_claim_number": "hunter2secretvalue",
      "disability_benefit_amount": "hunter2secretvalue",
      "disabilityStatus": "hunter2secretvalue",
      program_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["disability_status"]).toBe("[REDACTED]");
    expect(scrubbed["disability_record"]).toBe("[REDACTED]");
    expect(scrubbed["disability_claim_number"]).toBe("[REDACTED]");
    expect(scrubbed["disability_benefit_amount"]).toBe("[REDACTED]");
    expect(scrubbed["disabilityStatus"]).toBe("[REDACTED]");
    expect(scrubbed.program_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?disability_status=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?disability_status=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-disability-status": "hunter2secretvalue" })["x-disability-status"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
