import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts elder-care", () => {
  it("treats elder-care as secret", () => {
    const payload = {
      "elder_care_record": "hunter2secretvalue",
      "nursing_home_record": "hunter2secretvalue",
      "home_health_aide_record": "hunter2secretvalue",
      "assisted_living_record": "hunter2secretvalue",
      "elderCareRecord": "hunter2secretvalue",
      care_facility_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["elder_care_record"]).toBe("[REDACTED]");
    expect(scrubbed["nursing_home_record"]).toBe("[REDACTED]");
    expect(scrubbed["home_health_aide_record"]).toBe("[REDACTED]");
    expect(scrubbed["assisted_living_record"]).toBe("[REDACTED]");
    expect(scrubbed["elderCareRecord"]).toBe("[REDACTED]");
    expect(scrubbed.care_facility_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?elder_care_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?elder_care_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-elder-care-record": "hunter2secretvalue" })["x-elder-care-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
