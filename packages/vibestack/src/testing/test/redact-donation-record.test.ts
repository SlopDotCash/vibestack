import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts donation-record", () => {
  it("treats donation-record as secret", () => {
    const payload = {
      "donation_amount": "hunter2secretvalue",
      "donor_record": "hunter2secretvalue",
      "charitable_donation_amount": "hunter2secretvalue",
      "tithe_amount": "hunter2secretvalue",
      "donationAmount": "hunter2secretvalue",
      charity_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["donation_amount"]).toBe("[REDACTED]");
    expect(scrubbed["donor_record"]).toBe("[REDACTED]");
    expect(scrubbed["charitable_donation_amount"]).toBe("[REDACTED]");
    expect(scrubbed["tithe_amount"]).toBe("[REDACTED]");
    expect(scrubbed["donationAmount"]).toBe("[REDACTED]");
    expect(scrubbed.charity_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?donation_amount=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?donation_amount=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-donation-amount": "hunter2secretvalue" })["x-donation-amount"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
