import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts colonoscopy-prostate-screening", () => {
  it("treats colonoscopy-prostate-screening as secret", () => {
    const payload = {
      "colonoscopy_record": "hunter2secretvalue",
      "prostate_screening_record": "hunter2secretvalue",
      "colorectal_screening_record": "hunter2secretvalue",
      "psa_screening_record": "hunter2secretvalue",
      "colonoscopyRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["colonoscopy_record"]).toBe("[REDACTED]");
    expect(scrubbed["prostate_screening_record"]).toBe("[REDACTED]");
    expect(scrubbed["colorectal_screening_record"]).toBe("[REDACTED]");
    expect(scrubbed["psa_screening_record"]).toBe("[REDACTED]");
    expect(scrubbed["colonoscopyRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?colonoscopy_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?colonoscopy_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-colonoscopy-record": "hunter2secretvalue" })["x-colonoscopy-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
