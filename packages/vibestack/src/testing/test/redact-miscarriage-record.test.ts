import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts miscarriage-record", () => {
  it("treats miscarriage-record as secret", () => {
    const payload = {
      "miscarriage_record": "hunter2secretvalue",
      "stillbirth_record": "hunter2secretvalue",
      "pregnancy_loss_record": "hunter2secretvalue",
      "ectopic_pregnancy_record": "hunter2secretvalue",
      "miscarriageRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["miscarriage_record"]).toBe("[REDACTED]");
    expect(scrubbed["stillbirth_record"]).toBe("[REDACTED]");
    expect(scrubbed["pregnancy_loss_record"]).toBe("[REDACTED]");
    expect(scrubbed["ectopic_pregnancy_record"]).toBe("[REDACTED]");
    expect(scrubbed["miscarriageRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?miscarriage_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?miscarriage_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-miscarriage-record": "hunter2secretvalue" })["x-miscarriage-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
