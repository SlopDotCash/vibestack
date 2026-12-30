import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts iep-plan", () => {
  it("treats iep-plan as secret", () => {
    const payload = {
      "individualized_education_plan_record": "hunter2secretvalue",
      "iep_meeting_record": "hunter2secretvalue",
      "section_504_plan_record": "hunter2secretvalue",
      "special_education_record": "hunter2secretvalue",
      "individualizedEducationPlanRecord": "hunter2secretvalue",
      school_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["individualized_education_plan_record"]).toBe("[REDACTED]");
    expect(scrubbed["iep_meeting_record"]).toBe("[REDACTED]");
    expect(scrubbed["section_504_plan_record"]).toBe("[REDACTED]");
    expect(scrubbed["special_education_record"]).toBe("[REDACTED]");
    expect(scrubbed["individualizedEducationPlanRecord"]).toBe("[REDACTED]");
    expect(scrubbed.school_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?individualized_education_plan_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?individualized_education_plan_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-individualized-education-plan-record": "hunter2secretvalue" })["x-individualized-education-plan-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
