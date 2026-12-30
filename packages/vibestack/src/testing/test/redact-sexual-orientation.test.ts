import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts sexual-orientation", () => {
  it("treats sexual-orientation as secret", () => {
    const payload = {
      "sexual_orientation_record": "hunter2secretvalue",
      "gender_identity_record": "hunter2secretvalue",
      "lgbtq_identity_record": "hunter2secretvalue",
      "coming_out_record": "hunter2secretvalue",
      "sexualOrientationRecord": "hunter2secretvalue",
      organization_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["sexual_orientation_record"]).toBe("[REDACTED]");
    expect(scrubbed["gender_identity_record"]).toBe("[REDACTED]");
    expect(scrubbed["lgbtq_identity_record"]).toBe("[REDACTED]");
    expect(scrubbed["coming_out_record"]).toBe("[REDACTED]");
    expect(scrubbed["sexualOrientationRecord"]).toBe("[REDACTED]");
    expect(scrubbed.organization_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?sexual_orientation_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?sexual_orientation_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-sexual-orientation-record": "hunter2secretvalue" })["x-sexual-orientation-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
