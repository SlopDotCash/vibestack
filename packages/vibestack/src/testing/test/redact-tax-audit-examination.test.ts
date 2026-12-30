import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts tax-audit-examination", () => {
  it("treats tax-audit-examination as secret", () => {
    const payload = {
      "tax_audit_record": "hunter2secretvalue",
      "irs_examination_record": "hunter2secretvalue",
      "tax_examination_record": "hunter2secretvalue",
      "audit_notice_record": "hunter2secretvalue",
      "taxAuditRecord": "hunter2secretvalue",
      agency_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["tax_audit_record"]).toBe("[REDACTED]");
    expect(scrubbed["irs_examination_record"]).toBe("[REDACTED]");
    expect(scrubbed["tax_examination_record"]).toBe("[REDACTED]");
    expect(scrubbed["audit_notice_record"]).toBe("[REDACTED]");
    expect(scrubbed["taxAuditRecord"]).toBe("[REDACTED]");
    expect(scrubbed.agency_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?tax_audit_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?tax_audit_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-tax-audit-record": "hunter2secretvalue" })["x-tax-audit-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
