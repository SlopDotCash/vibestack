import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts bank-routing-identifiers", () => {
  it("treats bank-routing-identifiers as secret", () => {
    const payload = {
      "iban": "hunter2secretvalue",
      "routing_number": "hunter2secretvalue",
      "sort_code": "hunter2secretvalue",
      "swift_code": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["iban"]).toBe("[REDACTED]");
    expect(scrubbed["routing_number"]).toBe("[REDACTED]");
    expect(scrubbed["sort_code"]).toBe("[REDACTED]");
    expect(scrubbed["swift_code"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?iban=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?iban=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-iban": "hunter2secretvalue" })["x-iban"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(4);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
