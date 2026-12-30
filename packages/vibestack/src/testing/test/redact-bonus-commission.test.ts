import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts bonus-commission", () => {
  it("treats bonus-commission as secret", () => {
    const payload = {
      "bonus_amount_record": "hunter2secretvalue",
      "commission_amount_record": "hunter2secretvalue",
      "equity_grant_record": "hunter2secretvalue",
      "stock_option_grant_record": "hunter2secretvalue",
      "bonusAmountRecord": "hunter2secretvalue",
      employer_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["bonus_amount_record"]).toBe("[REDACTED]");
    expect(scrubbed["commission_amount_record"]).toBe("[REDACTED]");
    expect(scrubbed["equity_grant_record"]).toBe("[REDACTED]");
    expect(scrubbed["stock_option_grant_record"]).toBe("[REDACTED]");
    expect(scrubbed["bonusAmountRecord"]).toBe("[REDACTED]");
    expect(scrubbed.employer_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?bonus_amount_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?bonus_amount_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-bonus-amount-record": "hunter2secretvalue" })["x-bonus-amount-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
