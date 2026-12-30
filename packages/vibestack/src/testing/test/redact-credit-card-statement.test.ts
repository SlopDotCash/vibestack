import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts credit-card-statement", () => {
  it("treats credit-card-statement as secret", () => {
    const payload = {
      "credit_card_statement_record": "hunter2secretvalue",
      "credit_card_payment_record": "hunter2secretvalue",
      "card_statement_amount": "hunter2secretvalue",
      "minimum_payment_amount": "hunter2secretvalue",
      "creditCardStatementRecord": "hunter2secretvalue",
      card_network: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["credit_card_statement_record"]).toBe("[REDACTED]");
    expect(scrubbed["credit_card_payment_record"]).toBe("[REDACTED]");
    expect(scrubbed["card_statement_amount"]).toBe("[REDACTED]");
    expect(scrubbed["minimum_payment_amount"]).toBe("[REDACTED]");
    expect(scrubbed["creditCardStatementRecord"]).toBe("[REDACTED]");
    expect(scrubbed.card_network).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?credit_card_statement_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?credit_card_statement_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-credit-card-statement-record": "hunter2secretvalue" })["x-credit-card-statement-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
