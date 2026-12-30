import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts kerberos-ticket", () => {
  it("treats kerberos-ticket as secret", () => {
    const payload = {
      "kerberos_ticket": "hunter2secretvalue",
      "keytab": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["kerberos_ticket"]).toBe("[REDACTED]");
    expect(scrubbed["keytab"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?kerberos_ticket=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?kerberos_ticket=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-kerberos-ticket": "hunter2secretvalue" })["x-kerberos-ticket"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(2);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
