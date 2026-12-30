import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts childcare-record", () => {
  it("treats childcare-record as secret", () => {
    const payload = {
      "childcare_record": "hunter2secretvalue",
      "daycare_attendance_record": "hunter2secretvalue",
      "babysitter_schedule_record": "hunter2secretvalue",
      "nanny_schedule_record": "hunter2secretvalue",
      "childcareRecord": "hunter2secretvalue",
      provider_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["childcare_record"]).toBe("[REDACTED]");
    expect(scrubbed["daycare_attendance_record"]).toBe("[REDACTED]");
    expect(scrubbed["babysitter_schedule_record"]).toBe("[REDACTED]");
    expect(scrubbed["nanny_schedule_record"]).toBe("[REDACTED]");
    expect(scrubbed["childcareRecord"]).toBe("[REDACTED]");
    expect(scrubbed.provider_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?childcare_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?childcare_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-childcare-record": "hunter2secretvalue" })["x-childcare-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
