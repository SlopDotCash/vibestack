import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts utility-account", () => {
  it("treats utility-account as secret", () => {
    const payload = {
      "utility_account_number": "hunter2secretvalue",
      "electricity_account_number": "hunter2secretvalue",
      "water_account_number": "hunter2secretvalue",
      "gas_account_number": "hunter2secretvalue",
      "utilityAccountNumber": "hunter2secretvalue",
      utility_provider: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["utility_account_number"]).toBe("[REDACTED]");
    expect(scrubbed["electricity_account_number"]).toBe("[REDACTED]");
    expect(scrubbed["water_account_number"]).toBe("[REDACTED]");
    expect(scrubbed["gas_account_number"]).toBe("[REDACTED]");
    expect(scrubbed["utilityAccountNumber"]).toBe("[REDACTED]");
    expect(scrubbed.utility_provider).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?utility_account_number=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?utility_account_number=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-utility-account-number": "hunter2secretvalue" })["x-utility-account-number"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
