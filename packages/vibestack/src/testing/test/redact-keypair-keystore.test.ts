import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts keypair-keystore", () => {
  it("treats keypair-keystore as secret", () => {
    const payload = {
      "keypair": "hunter2secretvalue",
      "keystore": "hunter2secretvalue",
      "wallet_keypair": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["keypair"]).toBe("[REDACTED]");
    expect(scrubbed["keystore"]).toBe("[REDACTED]");
    expect(scrubbed["wallet_keypair"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?keypair=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?keypair=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-keypair": "hunter2secretvalue" })["x-keypair"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(3);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
