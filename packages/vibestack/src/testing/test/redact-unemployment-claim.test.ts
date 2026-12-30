import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts unemployment-claim", () => {
  it("treats unemployment-claim as secret", () => {
    const payload = {
      "unemployment_claim_record": "hunter2secretvalue",
      "unemployment_benefit_record": "hunter2secretvalue",
      "job_search_log_record": "hunter2secretvalue",
      "reemployment_assistance_record": "hunter2secretvalue",
      "unemploymentClaimRecord": "hunter2secretvalue",
      agency_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["unemployment_claim_record"]).toBe("[REDACTED]");
    expect(scrubbed["unemployment_benefit_record"]).toBe("[REDACTED]");
    expect(scrubbed["job_search_log_record"]).toBe("[REDACTED]");
    expect(scrubbed["reemployment_assistance_record"]).toBe("[REDACTED]");
    expect(scrubbed["unemploymentClaimRecord"]).toBe("[REDACTED]");
    expect(scrubbed.agency_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?unemployment_claim_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?unemployment_claim_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-unemployment-claim-record": "hunter2secretvalue" })["x-unemployment-claim-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
