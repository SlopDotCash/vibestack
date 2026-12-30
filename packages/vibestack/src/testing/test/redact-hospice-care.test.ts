import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts hospice-care", () => {
  it("treats hospice-care as secret", () => {
    const payload = {
      "hospice_care_record": "hunter2secretvalue",
      "palliative_care_record": "hunter2secretvalue",
      "end_of_life_care_record": "hunter2secretvalue",
      "advance_directive_record": "hunter2secretvalue",
      "hospiceCareRecord": "hunter2secretvalue",
      facility_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["hospice_care_record"]).toBe("[REDACTED]");
    expect(scrubbed["palliative_care_record"]).toBe("[REDACTED]");
    expect(scrubbed["end_of_life_care_record"]).toBe("[REDACTED]");
    expect(scrubbed["advance_directive_record"]).toBe("[REDACTED]");
    expect(scrubbed["hospiceCareRecord"]).toBe("[REDACTED]");
    expect(scrubbed.facility_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?hospice_care_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?hospice_care_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-hospice-care-record": "hunter2secretvalue" })["x-hospice-care-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
