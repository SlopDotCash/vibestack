import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts gambling-history", () => {
  it("treats gambling-history as secret", () => {
    const payload = {
      "gambling_history_record": "hunter2secretvalue",
      "betting_account_balance": "hunter2secretvalue",
      "casino_winnings_amount": "hunter2secretvalue",
      "lottery_winnings_amount": "hunter2secretvalue",
      "gamblingHistoryRecord": "hunter2secretvalue",
      casino_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["gambling_history_record"]).toBe("[REDACTED]");
    expect(scrubbed["betting_account_balance"]).toBe("[REDACTED]");
    expect(scrubbed["casino_winnings_amount"]).toBe("[REDACTED]");
    expect(scrubbed["lottery_winnings_amount"]).toBe("[REDACTED]");
    expect(scrubbed["gamblingHistoryRecord"]).toBe("[REDACTED]");
    expect(scrubbed.casino_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?gambling_history_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?gambling_history_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-gambling-history-record": "hunter2secretvalue" })["x-gambling-history-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
