import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts organ-transplant", () => {
  it("treats organ-transplant as secret", () => {
    const payload = {
      "organ_transplant_record": "hunter2secretvalue",
      "transplant_waitlist_record": "hunter2secretvalue",
      "organ_donor_record": "hunter2secretvalue",
      "bone_marrow_donor_record": "hunter2secretvalue",
      "organTransplantRecord": "hunter2secretvalue",
      hospital_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["organ_transplant_record"]).toBe("[REDACTED]");
    expect(scrubbed["transplant_waitlist_record"]).toBe("[REDACTED]");
    expect(scrubbed["organ_donor_record"]).toBe("[REDACTED]");
    expect(scrubbed["bone_marrow_donor_record"]).toBe("[REDACTED]");
    expect(scrubbed["organTransplantRecord"]).toBe("[REDACTED]");
    expect(scrubbed.hospital_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?organ_transplant_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?organ_transplant_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-organ-transplant-record": "hunter2secretvalue" })["x-organ-transplant-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
