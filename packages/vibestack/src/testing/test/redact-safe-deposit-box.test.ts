import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts safe-deposit-box", () => {
  it("treats safe-deposit-box as secret", () => {
    const payload = {
      "safe_deposit_box_record": "hunter2secretvalue",
      "safe_deposit_inventory_record": "hunter2secretvalue",
      "vault_access_record": "hunter2secretvalue",
      "lockbox_access_record": "hunter2secretvalue",
      "safeDepositBoxRecord": "hunter2secretvalue",
      bank_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["safe_deposit_box_record"]).toBe("[REDACTED]");
    expect(scrubbed["safe_deposit_inventory_record"]).toBe("[REDACTED]");
    expect(scrubbed["vault_access_record"]).toBe("[REDACTED]");
    expect(scrubbed["lockbox_access_record"]).toBe("[REDACTED]");
    expect(scrubbed["safeDepositBoxRecord"]).toBe("[REDACTED]");
    expect(scrubbed.bank_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?safe_deposit_box_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?safe_deposit_box_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-safe-deposit-box-record": "hunter2secretvalue" })["x-safe-deposit-box-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
