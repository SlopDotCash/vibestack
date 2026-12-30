import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts blood-transfusion-bone-marrow", () => {
  it("treats blood-transfusion-bone-marrow as secret", () => {
    const payload = {
      "blood_transfusion_record": "hunter2secretvalue",
      "bone_marrow_record": "hunter2secretvalue",
      "stem_cell_transplant_record": "hunter2secretvalue",
      "marrow_donor_record": "hunter2secretvalue",
      "bloodTransfusionRecord": "hunter2secretvalue",
      hospital_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["blood_transfusion_record"]).toBe("[REDACTED]");
    expect(scrubbed["bone_marrow_record"]).toBe("[REDACTED]");
    expect(scrubbed["stem_cell_transplant_record"]).toBe("[REDACTED]");
    expect(scrubbed["marrow_donor_record"]).toBe("[REDACTED]");
    expect(scrubbed["bloodTransfusionRecord"]).toBe("[REDACTED]");
    expect(scrubbed.hospital_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?blood_transfusion_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?blood_transfusion_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-blood-transfusion-record": "hunter2secretvalue" })["x-blood-transfusion-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
