import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts mental-health", () => {
  it("treats mental-health as secret", () => {
    const payload = {
      "mental_health_record": "hunter2secretvalue",
      "therapy_notes": "hunter2secretvalue",
      "psychiatric_history": "hunter2secretvalue",
      "counseling_notes": "hunter2secretvalue",
      "mentalHealthRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["mental_health_record"]).toBe("[REDACTED]");
    expect(scrubbed["therapy_notes"]).toBe("[REDACTED]");
    expect(scrubbed["psychiatric_history"]).toBe("[REDACTED]");
    expect(scrubbed["counseling_notes"]).toBe("[REDACTED]");
    expect(scrubbed["mentalHealthRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?mental_health_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?mental_health_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-mental-health-record": "hunter2secretvalue" })["x-mental-health-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
