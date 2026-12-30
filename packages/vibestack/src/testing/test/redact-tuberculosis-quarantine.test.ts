import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts tuberculosis-quarantine", () => {
  it("treats tuberculosis-quarantine as secret", () => {
    const payload = {
      "tuberculosis_record": "hunter2secretvalue",
      "quarantine_order_record": "hunter2secretvalue",
      "isolation_order_record": "hunter2secretvalue",
      "tb_treatment_record": "hunter2secretvalue",
      "tuberculosisRecord": "hunter2secretvalue",
      agency_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["tuberculosis_record"]).toBe("[REDACTED]");
    expect(scrubbed["quarantine_order_record"]).toBe("[REDACTED]");
    expect(scrubbed["isolation_order_record"]).toBe("[REDACTED]");
    expect(scrubbed["tb_treatment_record"]).toBe("[REDACTED]");
    expect(scrubbed["tuberculosisRecord"]).toBe("[REDACTED]");
    expect(scrubbed.agency_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?tuberculosis_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?tuberculosis_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-tuberculosis-record": "hunter2secretvalue" })["x-tuberculosis-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
