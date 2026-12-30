import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts transaction-history", () => {
  it("treats transaction-history as secret", () => {
    const payload = {
      "transaction_history": "hunter2secretvalue",
      "purchase_history": "hunter2secretvalue",
      "payment_history": "hunter2secretvalue",
      "order_history": "hunter2secretvalue",
      "transactionHistory": "hunter2secretvalue",
      transaction_count: "3",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["transaction_history"]).toBe("[REDACTED]");
    expect(scrubbed["purchase_history"]).toBe("[REDACTED]");
    expect(scrubbed["payment_history"]).toBe("[REDACTED]");
    expect(scrubbed["order_history"]).toBe("[REDACTED]");
    expect(scrubbed["transactionHistory"]).toBe("[REDACTED]");
    expect(scrubbed.transaction_count).toBe("3");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?transaction_history=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?transaction_history=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-transaction-history": "hunter2secretvalue" })["x-transaction-history"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
