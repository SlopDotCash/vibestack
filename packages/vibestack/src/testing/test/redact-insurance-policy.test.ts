import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts insurance-policy", () => {
  it("treats insurance-policy as secret", () => {
    const payload = {
      "insurance_policy_number": "hunter2secretvalue",
      "auto_insurance_policy": "hunter2secretvalue",
      "home_insurance_policy": "hunter2secretvalue",
      "life_insurance_policy": "hunter2secretvalue",
      "insurancePolicyNumber": "hunter2secretvalue",
      insurance_provider: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["insurance_policy_number"]).toBe("[REDACTED]");
    expect(scrubbed["auto_insurance_policy"]).toBe("[REDACTED]");
    expect(scrubbed["home_insurance_policy"]).toBe("[REDACTED]");
    expect(scrubbed["life_insurance_policy"]).toBe("[REDACTED]");
    expect(scrubbed["insurancePolicyNumber"]).toBe("[REDACTED]");
    expect(scrubbed.insurance_provider).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?insurance_policy_number=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?insurance_policy_number=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-insurance-policy-number": "hunter2secretvalue" })["x-insurance-policy-number"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
