import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts marriage-counseling", () => {
  it("treats marriage-counseling as secret", () => {
    const payload = {
      "marriage_counseling_record": "hunter2secretvalue",
      "couples_therapy_record": "hunter2secretvalue",
      "premarital_counseling_record": "hunter2secretvalue",
      "grief_counseling_record": "hunter2secretvalue",
      "marriageCounselingRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["marriage_counseling_record"]).toBe("[REDACTED]");
    expect(scrubbed["couples_therapy_record"]).toBe("[REDACTED]");
    expect(scrubbed["premarital_counseling_record"]).toBe("[REDACTED]");
    expect(scrubbed["grief_counseling_record"]).toBe("[REDACTED]");
    expect(scrubbed["marriageCounselingRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?marriage_counseling_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?marriage_counseling_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-marriage-counseling-record": "hunter2secretvalue" })["x-marriage-counseling-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
