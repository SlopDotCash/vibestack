import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts foreclosure-record", () => {
  it("treats foreclosure-record as secret", () => {
    const payload = {
      "foreclosure_filing_record": "hunter2secretvalue",
      "foreclosure_notice_record": "hunter2secretvalue",
      "mortgage_default_record": "hunter2secretvalue",
      "home_repossession_record": "hunter2secretvalue",
      "foreclosureFilingRecord": "hunter2secretvalue",
      lender_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["foreclosure_filing_record"]).toBe("[REDACTED]");
    expect(scrubbed["foreclosure_notice_record"]).toBe("[REDACTED]");
    expect(scrubbed["mortgage_default_record"]).toBe("[REDACTED]");
    expect(scrubbed["home_repossession_record"]).toBe("[REDACTED]");
    expect(scrubbed["foreclosureFilingRecord"]).toBe("[REDACTED]");
    expect(scrubbed.lender_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?foreclosure_filing_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?foreclosure_filing_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-foreclosure-filing-record": "hunter2secretvalue" })["x-foreclosure-filing-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
