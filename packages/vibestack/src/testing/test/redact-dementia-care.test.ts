import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts dementia-care", () => {
  it("treats dementia-care as secret", () => {
    const payload = {
      "dementia_care_record": "hunter2secretvalue",
      "alzheimer_care_record": "hunter2secretvalue",
      "memory_care_record": "hunter2secretvalue",
      "cognitive_decline_record": "hunter2secretvalue",
      "dementiaCareRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["dementia_care_record"]).toBe("[REDACTED]");
    expect(scrubbed["alzheimer_care_record"]).toBe("[REDACTED]");
    expect(scrubbed["memory_care_record"]).toBe("[REDACTED]");
    expect(scrubbed["cognitive_decline_record"]).toBe("[REDACTED]");
    expect(scrubbed["dementiaCareRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?dementia_care_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?dementia_care_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-dementia-care-record": "hunter2secretvalue" })["x-dementia-care-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
