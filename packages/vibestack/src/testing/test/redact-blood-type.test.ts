import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts blood-type", () => {
  it("treats blood-type as secret", () => {
    const payload = {
      "blood_type": "hunter2secretvalue",
      "blood_group": "hunter2secretvalue",
      "abo_blood_group": "hunter2secretvalue",
      "rh_factor": "hunter2secretvalue",
      "bloodType": "hunter2secretvalue",
      blood_bank_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["blood_type"]).toBe("[REDACTED]");
    expect(scrubbed["blood_group"]).toBe("[REDACTED]");
    expect(scrubbed["abo_blood_group"]).toBe("[REDACTED]");
    expect(scrubbed["rh_factor"]).toBe("[REDACTED]");
    expect(scrubbed["bloodType"]).toBe("[REDACTED]");
    expect(scrubbed.blood_bank_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?blood_type=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?blood_type=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-blood-type": "hunter2secretvalue" })["x-blood-type"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
