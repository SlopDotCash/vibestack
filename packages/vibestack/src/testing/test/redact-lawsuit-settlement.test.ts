import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts lawsuit-settlement", () => {
  it("treats lawsuit-settlement as secret", () => {
    const payload = {
      "lawsuit_filing_record": "hunter2secretvalue",
      "settlement_agreement_record": "hunter2secretvalue",
      "civil_case_record": "hunter2secretvalue",
      "small_claims_record": "hunter2secretvalue",
      "lawsuitFilingRecord": "hunter2secretvalue",
      court_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["lawsuit_filing_record"]).toBe("[REDACTED]");
    expect(scrubbed["settlement_agreement_record"]).toBe("[REDACTED]");
    expect(scrubbed["civil_case_record"]).toBe("[REDACTED]");
    expect(scrubbed["small_claims_record"]).toBe("[REDACTED]");
    expect(scrubbed["lawsuitFilingRecord"]).toBe("[REDACTED]");
    expect(scrubbed.court_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?lawsuit_filing_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?lawsuit_filing_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-lawsuit-filing-record": "hunter2secretvalue" })["x-lawsuit-filing-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
