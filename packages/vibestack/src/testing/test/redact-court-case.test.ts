import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts court-case", () => {
  it("treats court-case as secret", () => {
    const payload = {
      "court_case_number": "hunter2secretvalue",
      "case_docket_number": "hunter2secretvalue",
      "docket_number": "hunter2secretvalue",
      "legal_case_number": "hunter2secretvalue",
      "courtCaseNumber": "hunter2secretvalue",
      court_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["court_case_number"]).toBe("[REDACTED]");
    expect(scrubbed["case_docket_number"]).toBe("[REDACTED]");
    expect(scrubbed["docket_number"]).toBe("[REDACTED]");
    expect(scrubbed["legal_case_number"]).toBe("[REDACTED]");
    expect(scrubbed["courtCaseNumber"]).toBe("[REDACTED]");
    expect(scrubbed.court_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?court_case_number=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?court_case_number=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-court-case-number": "hunter2secretvalue" })["x-court-case-number"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
