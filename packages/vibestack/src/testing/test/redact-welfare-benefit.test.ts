import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts welfare-benefit", () => {
  it("treats welfare-benefit as secret", () => {
    const payload = {
      "welfare_benefit_amount": "hunter2secretvalue",
      "food_stamp_balance": "hunter2secretvalue",
      "unemployment_benefit_amount": "hunter2secretvalue",
      "public_assistance_record": "hunter2secretvalue",
      "welfareBenefitAmount": "hunter2secretvalue",
      agency_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["welfare_benefit_amount"]).toBe("[REDACTED]");
    expect(scrubbed["food_stamp_balance"]).toBe("[REDACTED]");
    expect(scrubbed["unemployment_benefit_amount"]).toBe("[REDACTED]");
    expect(scrubbed["public_assistance_record"]).toBe("[REDACTED]");
    expect(scrubbed["welfareBenefitAmount"]).toBe("[REDACTED]");
    expect(scrubbed.agency_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?welfare_benefit_amount=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?welfare_benefit_amount=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-welfare-benefit-amount": "hunter2secretvalue" })["x-welfare-benefit-amount"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
