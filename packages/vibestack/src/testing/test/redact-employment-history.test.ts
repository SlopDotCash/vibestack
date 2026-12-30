import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts employment-history", () => {
  it("treats employment-history as secret", () => {
    const payload = {
      "employment_history": "hunter2secretvalue",
      "performance_review_notes": "hunter2secretvalue",
      "disciplinary_record": "hunter2secretvalue",
      "termination_reason": "hunter2secretvalue",
      "employmentHistory": "hunter2secretvalue",
      employer_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["employment_history"]).toBe("[REDACTED]");
    expect(scrubbed["performance_review_notes"]).toBe("[REDACTED]");
    expect(scrubbed["disciplinary_record"]).toBe("[REDACTED]");
    expect(scrubbed["termination_reason"]).toBe("[REDACTED]");
    expect(scrubbed["employmentHistory"]).toBe("[REDACTED]");
    expect(scrubbed.employer_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?employment_history=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?employment_history=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-employment-history": "hunter2secretvalue" })["x-employment-history"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
