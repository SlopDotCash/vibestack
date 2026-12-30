import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts debt", () => {
  it("treats debt as secret", () => {
    const payload = {
      "total_debt": "hunter2secretvalue",
      "outstanding_debt": "hunter2secretvalue",
      "debt_amount": "hunter2secretvalue",
      "credit_card_debt": "hunter2secretvalue",
      "totalDebt": "hunter2secretvalue",
      debt_currency: "USD",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["total_debt"]).toBe("[REDACTED]");
    expect(scrubbed["outstanding_debt"]).toBe("[REDACTED]");
    expect(scrubbed["debt_amount"]).toBe("[REDACTED]");
    expect(scrubbed["credit_card_debt"]).toBe("[REDACTED]");
    expect(scrubbed["totalDebt"]).toBe("[REDACTED]");
    expect(scrubbed.debt_currency).toBe("USD");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?total_debt=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?total_debt=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-total-debt": "hunter2secretvalue" })["x-total-debt"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
