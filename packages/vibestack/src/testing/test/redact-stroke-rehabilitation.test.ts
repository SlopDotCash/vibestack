import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts stroke-rehabilitation", () => {
  it("treats stroke-rehabilitation as secret", () => {
    const payload = {
      "stroke_rehabilitation_record": "hunter2secretvalue",
      "stroke_recovery_record": "hunter2secretvalue",
      "aphasia_therapy_record": "hunter2secretvalue",
      "hemiparesis_record": "hunter2secretvalue",
      "strokeRehabilitationRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["stroke_rehabilitation_record"]).toBe("[REDACTED]");
    expect(scrubbed["stroke_recovery_record"]).toBe("[REDACTED]");
    expect(scrubbed["aphasia_therapy_record"]).toBe("[REDACTED]");
    expect(scrubbed["hemiparesis_record"]).toBe("[REDACTED]");
    expect(scrubbed["strokeRehabilitationRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?stroke_rehabilitation_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?stroke_rehabilitation_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-stroke-rehabilitation-record": "hunter2secretvalue" })["x-stroke-rehabilitation-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
