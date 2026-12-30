import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts landlord-tenant-dispute", () => {
  it("treats landlord-tenant-dispute as secret", () => {
    const payload = {
      "landlord_tenant_dispute_record": "hunter2secretvalue",
      "security_deposit_dispute_record": "hunter2secretvalue",
      "rental_dispute_record": "hunter2secretvalue",
      "tenant_complaint_record": "hunter2secretvalue",
      "landlordTenantDisputeRecord": "hunter2secretvalue",
      agency_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["landlord_tenant_dispute_record"]).toBe("[REDACTED]");
    expect(scrubbed["security_deposit_dispute_record"]).toBe("[REDACTED]");
    expect(scrubbed["rental_dispute_record"]).toBe("[REDACTED]");
    expect(scrubbed["tenant_complaint_record"]).toBe("[REDACTED]");
    expect(scrubbed["landlordTenantDisputeRecord"]).toBe("[REDACTED]");
    expect(scrubbed.agency_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?landlord_tenant_dispute_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?landlord_tenant_dispute_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-landlord-tenant-dispute-record": "hunter2secretvalue" })["x-landlord-tenant-dispute-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
