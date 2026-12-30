import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts prenuptial-agreement", () => {
  it("treats prenuptial-agreement as secret", () => {
    const payload = {
      "prenuptial_agreement_record": "hunter2secretvalue",
      "postnuptial_agreement_record": "hunter2secretvalue",
      "marital_agreement_record": "hunter2secretvalue",
      "cohabitation_agreement_record": "hunter2secretvalue",
      "prenuptialAgreementRecord": "hunter2secretvalue",
      law_firm_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["prenuptial_agreement_record"]).toBe("[REDACTED]");
    expect(scrubbed["postnuptial_agreement_record"]).toBe("[REDACTED]");
    expect(scrubbed["marital_agreement_record"]).toBe("[REDACTED]");
    expect(scrubbed["cohabitation_agreement_record"]).toBe("[REDACTED]");
    expect(scrubbed["prenuptialAgreementRecord"]).toBe("[REDACTED]");
    expect(scrubbed.law_firm_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?prenuptial_agreement_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?prenuptial_agreement_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-prenuptial-agreement-record": "hunter2secretvalue" })["x-prenuptial-agreement-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
