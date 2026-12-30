import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts workers-compensation", () => {
  it("treats workers-compensation as secret", () => {
    const payload = {
      "workers_compensation_claim_record": "hunter2secretvalue",
      "workplace_injury_report_record": "hunter2secretvalue",
      "occupational_illness_record": "hunter2secretvalue",
      "return_to_work_record": "hunter2secretvalue",
      "workersCompensationClaimRecord": "hunter2secretvalue",
      employer_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["workers_compensation_claim_record"]).toBe("[REDACTED]");
    expect(scrubbed["workplace_injury_report_record"]).toBe("[REDACTED]");
    expect(scrubbed["occupational_illness_record"]).toBe("[REDACTED]");
    expect(scrubbed["return_to_work_record"]).toBe("[REDACTED]");
    expect(scrubbed["workersCompensationClaimRecord"]).toBe("[REDACTED]");
    expect(scrubbed.employer_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?workers_compensation_claim_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?workers_compensation_claim_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-workers-compensation-claim-record": "hunter2secretvalue" })["x-workers-compensation-claim-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
