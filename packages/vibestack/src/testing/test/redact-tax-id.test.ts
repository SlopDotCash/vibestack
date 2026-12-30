import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts tax-id", () => {
  it("treats tax-id as secret", () => {
    const payload = {
      "tax_id": "hunter2secretvalue",
      "tax_identifier": "hunter2secretvalue",
      "taxpayer_id": "hunter2secretvalue",
      "ein": "hunter2secretvalue",
      "employer_identification_number": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["tax_id"]).toBe("[REDACTED]");
    expect(scrubbed["tax_identifier"]).toBe("[REDACTED]");
    expect(scrubbed["taxpayer_id"]).toBe("[REDACTED]");
    expect(scrubbed["ein"]).toBe("[REDACTED]");
    expect(scrubbed["employer_identification_number"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?tax_id=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?tax_id=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-tax-id": "hunter2secretvalue" })["x-tax-id"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
