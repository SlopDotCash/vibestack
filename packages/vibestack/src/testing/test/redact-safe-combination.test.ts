import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts safe-combination", () => {
  it("treats safe-combination as secret", () => {
    const payload = {
      "safe_combination": "hunter2secretvalue",
      "locker_combination": "hunter2secretvalue",
      "vault_combination": "hunter2secretvalue",
      "safeCombination": "hunter2secretvalue",
      safe_model: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["safe_combination"]).toBe("[REDACTED]");
    expect(scrubbed["locker_combination"]).toBe("[REDACTED]");
    expect(scrubbed["vault_combination"]).toBe("[REDACTED]");
    expect(scrubbed["safeCombination"]).toBe("[REDACTED]");
    expect(scrubbed.safe_model).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?safe_combination=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?safe_combination=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-safe-combination": "hunter2secretvalue" })["x-safe-combination"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(4);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
