import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts assisted-living-home-health", () => {
  it("treats assisted-living-home-health as secret", () => {
    const payload = {
      "assisted_living_record": "hunter2secretvalue",
      "home_health_record": "hunter2secretvalue",
      "assisted_living_admission_record": "hunter2secretvalue",
      "home_health_aide_record": "hunter2secretvalue",
      "assistedLivingRecord": "hunter2secretvalue",
      facility_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["assisted_living_record"]).toBe("[REDACTED]");
    expect(scrubbed["home_health_record"]).toBe("[REDACTED]");
    expect(scrubbed["assisted_living_admission_record"]).toBe("[REDACTED]");
    expect(scrubbed["home_health_aide_record"]).toBe("[REDACTED]");
    expect(scrubbed["assistedLivingRecord"]).toBe("[REDACTED]");
    expect(scrubbed.facility_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?assisted_living_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?assisted_living_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-assisted-living-record": "hunter2secretvalue" })["x-assisted-living-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
