import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts health-insurance-member", () => {
  it("treats health-insurance-member as secret", () => {
    const payload = {
      "health_insurance_member_id": "hunter2secretvalue",
      "insurance_member_id": "hunter2secretvalue",
      "insurance_policy_number": "hunter2secretvalue",
      "subscriber_id": "hunter2secretvalue",
      "healthInsuranceMemberId": "hunter2secretvalue",
      insurance_provider: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["health_insurance_member_id"]).toBe("[REDACTED]");
    expect(scrubbed["insurance_member_id"]).toBe("[REDACTED]");
    expect(scrubbed["insurance_policy_number"]).toBe("[REDACTED]");
    expect(scrubbed["subscriber_id"]).toBe("[REDACTED]");
    expect(scrubbed["healthInsuranceMemberId"]).toBe("[REDACTED]");
    expect(scrubbed.insurance_provider).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?insurance_member_id=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?insurance_member_id=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-insurance-member-id": "hunter2secretvalue" })["x-insurance-member-id"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
