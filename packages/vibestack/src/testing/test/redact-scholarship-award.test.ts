import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts scholarship-award", () => {
  it("treats scholarship-award as secret", () => {
    const payload = {
      "scholarship_award_amount": "hunter2secretvalue",
      "financial_aid_award_record": "hunter2secretvalue",
      "grant_award_record": "hunter2secretvalue",
      "bursary_award_record": "hunter2secretvalue",
      "scholarshipAwardAmount": "hunter2secretvalue",
      school_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["scholarship_award_amount"]).toBe("[REDACTED]");
    expect(scrubbed["financial_aid_award_record"]).toBe("[REDACTED]");
    expect(scrubbed["grant_award_record"]).toBe("[REDACTED]");
    expect(scrubbed["bursary_award_record"]).toBe("[REDACTED]");
    expect(scrubbed["scholarshipAwardAmount"]).toBe("[REDACTED]");
    expect(scrubbed.school_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?scholarship_award_amount=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?scholarship_award_amount=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-scholarship-award-amount": "hunter2secretvalue" })["x-scholarship-award-amount"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
