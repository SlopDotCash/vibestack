import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts wallet-balance", () => {
  it("treats wallet-balance as secret", () => {
    const payload = {
      "crypto_wallet_balance": "hunter2secretvalue",
      "bitcoin_balance": "hunter2secretvalue",
      "ethereum_balance": "hunter2secretvalue",
      "wallet_balance": "hunter2secretvalue",
      "cryptoWalletBalance": "hunter2secretvalue",
      wallet_currency: "BTC",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["crypto_wallet_balance"]).toBe("[REDACTED]");
    expect(scrubbed["bitcoin_balance"]).toBe("[REDACTED]");
    expect(scrubbed["ethereum_balance"]).toBe("[REDACTED]");
    expect(scrubbed["wallet_balance"]).toBe("[REDACTED]");
    expect(scrubbed["cryptoWalletBalance"]).toBe("[REDACTED]");
    expect(scrubbed.wallet_currency).toBe("BTC");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?wallet_balance=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?wallet_balance=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-wallet-balance": "hunter2secretvalue" })["x-wallet-balance"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
