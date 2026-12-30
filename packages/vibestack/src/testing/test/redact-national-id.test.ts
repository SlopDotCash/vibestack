import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts national-id", () => {
  it("treats national-id as secret", () => {
    const payload = {
      "national_id": "hunter2secretvalue",
      "national_identity_number": "hunter2secretvalue",
      "identity_card_number": "hunter2secretvalue",
      "nationalId": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["national_id"]).toBe("[REDACTED]");
    expect(scrubbed["national_identity_number"]).toBe("[REDACTED]");
    expect(scrubbed["identity_card_number"]).toBe("[REDACTED]");
    expect(scrubbed["nationalId"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?national_id=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?national_id=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-national-id": "hunter2secretvalue" })["x-national-id"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(4);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
