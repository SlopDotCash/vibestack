import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts asbestos-lead-exposure", () => {
  it("treats asbestos-lead-exposure as secret", () => {
    const payload = {
      "asbestos_exposure_record": "hunter2secretvalue",
      "lead_poisoning_record": "hunter2secretvalue",
      "asbestos_claim_record": "hunter2secretvalue",
      "lead_exposure_record": "hunter2secretvalue",
      "asbestosExposureRecord": "hunter2secretvalue",
      agency_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["asbestos_exposure_record"]).toBe("[REDACTED]");
    expect(scrubbed["lead_poisoning_record"]).toBe("[REDACTED]");
    expect(scrubbed["asbestos_claim_record"]).toBe("[REDACTED]");
    expect(scrubbed["lead_exposure_record"]).toBe("[REDACTED]");
    expect(scrubbed["asbestosExposureRecord"]).toBe("[REDACTED]");
    expect(scrubbed.agency_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?asbestos_exposure_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?asbestos_exposure_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-asbestos-exposure-record": "hunter2secretvalue" })["x-asbestos-exposure-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
