import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts housing-voucher-assistance", () => {
  it("treats housing-voucher-assistance as secret", () => {
    const payload = {
      "housing_voucher_record": "hunter2secretvalue",
      "rental_assistance_record": "hunter2secretvalue",
      "housing_assistance_record": "hunter2secretvalue",
      "voucher_case_record": "hunter2secretvalue",
      "housingVoucherRecord": "hunter2secretvalue",
      agency_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["housing_voucher_record"]).toBe("[REDACTED]");
    expect(scrubbed["rental_assistance_record"]).toBe("[REDACTED]");
    expect(scrubbed["housing_assistance_record"]).toBe("[REDACTED]");
    expect(scrubbed["voucher_case_record"]).toBe("[REDACTED]");
    expect(scrubbed["housingVoucherRecord"]).toBe("[REDACTED]");
    expect(scrubbed.agency_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?housing_voucher_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?housing_voucher_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-housing-voucher-record": "hunter2secretvalue" })["x-housing-voucher-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
