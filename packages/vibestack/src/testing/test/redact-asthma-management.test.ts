import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts asthma-management", () => {
  it("treats asthma-management as secret", () => {
    const payload = {
      "asthma_management_record": "hunter2secretvalue",
      "spirometry_record": "hunter2secretvalue",
      "copd_management_record": "hunter2secretvalue",
      "inhaler_use_record": "hunter2secretvalue",
      "asthmaManagementRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["asthma_management_record"]).toBe("[REDACTED]");
    expect(scrubbed["spirometry_record"]).toBe("[REDACTED]");
    expect(scrubbed["copd_management_record"]).toBe("[REDACTED]");
    expect(scrubbed["inhaler_use_record"]).toBe("[REDACTED]");
    expect(scrubbed["asthmaManagementRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?asthma_management_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?asthma_management_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-asthma-management-record": "hunter2secretvalue" })["x-asthma-management-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
