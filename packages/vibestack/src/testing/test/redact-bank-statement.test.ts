import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts bank-statement", () => {
  it("treats bank-statement as secret", () => {
    const payload = {
      "bank_statement_record": "hunter2secretvalue",
      "bank_transaction_history": "hunter2secretvalue",
      "deposit_history_record": "hunter2secretvalue",
      "withdrawal_history_record": "hunter2secretvalue",
      "bankStatementRecord": "hunter2secretvalue",
      bank_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["bank_statement_record"]).toBe("[REDACTED]");
    expect(scrubbed["bank_transaction_history"]).toBe("[REDACTED]");
    expect(scrubbed["deposit_history_record"]).toBe("[REDACTED]");
    expect(scrubbed["withdrawal_history_record"]).toBe("[REDACTED]");
    expect(scrubbed["bankStatementRecord"]).toBe("[REDACTED]");
    expect(scrubbed.bank_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?bank_statement_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?bank_statement_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-bank-statement-record": "hunter2secretvalue" })["x-bank-statement-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
