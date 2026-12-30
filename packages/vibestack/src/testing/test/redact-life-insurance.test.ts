import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts life-insurance", () => {
  it("treats life-insurance as secret", () => {
    const payload = {
      "life_insurance_policy_record": "hunter2secretvalue",
      "life_insurance_beneficiary_record": "hunter2secretvalue",
      "death_benefit_amount": "hunter2secretvalue",
      "annuity_policy_record": "hunter2secretvalue",
      "lifeInsurancePolicyRecord": "hunter2secretvalue",
      insurer_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["life_insurance_policy_record"]).toBe("[REDACTED]");
    expect(scrubbed["life_insurance_beneficiary_record"]).toBe("[REDACTED]");
    expect(scrubbed["death_benefit_amount"]).toBe("[REDACTED]");
    expect(scrubbed["annuity_policy_record"]).toBe("[REDACTED]");
    expect(scrubbed["lifeInsurancePolicyRecord"]).toBe("[REDACTED]");
    expect(scrubbed.insurer_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?life_insurance_policy_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?life_insurance_policy_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-life-insurance-policy-record": "hunter2secretvalue" })["x-life-insurance-policy-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
