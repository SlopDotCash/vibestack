import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts surrogacy-agreement", () => {
  it("treats surrogacy-agreement as secret", () => {
    const payload = {
      "surrogacy_agreement_record": "hunter2secretvalue",
      "gestational_carrier_record": "hunter2secretvalue",
      "intended_parent_record": "hunter2secretvalue",
      "embryo_transfer_record": "hunter2secretvalue",
      "surrogacyAgreementRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["surrogacy_agreement_record"]).toBe("[REDACTED]");
    expect(scrubbed["gestational_carrier_record"]).toBe("[REDACTED]");
    expect(scrubbed["intended_parent_record"]).toBe("[REDACTED]");
    expect(scrubbed["embryo_transfer_record"]).toBe("[REDACTED]");
    expect(scrubbed["surrogacyAgreementRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?surrogacy_agreement_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?surrogacy_agreement_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-surrogacy-agreement-record": "hunter2secretvalue" })["x-surrogacy-agreement-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
