import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts prosthetic-limb", () => {
  it("treats prosthetic-limb as secret", () => {
    const payload = {
      "prosthetic_limb_record": "hunter2secretvalue",
      "prosthesis_fitting_record": "hunter2secretvalue",
      "artificial_limb_record": "hunter2secretvalue",
      "limb_prosthesis_record": "hunter2secretvalue",
      "prostheticLimbRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["prosthetic_limb_record"]).toBe("[REDACTED]");
    expect(scrubbed["prosthesis_fitting_record"]).toBe("[REDACTED]");
    expect(scrubbed["artificial_limb_record"]).toBe("[REDACTED]");
    expect(scrubbed["limb_prosthesis_record"]).toBe("[REDACTED]");
    expect(scrubbed["prostheticLimbRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?prosthetic_limb_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?prosthetic_limb_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-prosthetic-limb-record": "hunter2secretvalue" })["x-prosthetic-limb-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
