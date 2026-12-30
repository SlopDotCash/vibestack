import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts self-harm-risk", () => {
  it("treats self-harm-risk as secret", () => {
    const payload = {
      "self_harm_risk_record": "hunter2secretvalue",
      "suicide_risk_assessment_record": "hunter2secretvalue",
      "crisis_intervention_record": "hunter2secretvalue",
      "crisis_safety_plan_record": "hunter2secretvalue",
      "selfHarmRiskRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["self_harm_risk_record"]).toBe("[REDACTED]");
    expect(scrubbed["suicide_risk_assessment_record"]).toBe("[REDACTED]");
    expect(scrubbed["crisis_intervention_record"]).toBe("[REDACTED]");
    expect(scrubbed["crisis_safety_plan_record"]).toBe("[REDACTED]");
    expect(scrubbed["selfHarmRiskRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?self_harm_risk_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?self_harm_risk_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-self-harm-risk-record": "hunter2secretvalue" })["x-self-harm-risk-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
