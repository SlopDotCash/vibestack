import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts witness-protection", () => {
  it("treats witness-protection as secret", () => {
    const payload = {
      "witness_protection_record": "hunter2secretvalue",
      "protected_witness_record": "hunter2secretvalue",
      "confidential_informant_record": "hunter2secretvalue",
      "informant_identity_record": "hunter2secretvalue",
      "witnessProtectionRecord": "hunter2secretvalue",
      agency_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["witness_protection_record"]).toBe("[REDACTED]");
    expect(scrubbed["protected_witness_record"]).toBe("[REDACTED]");
    expect(scrubbed["confidential_informant_record"]).toBe("[REDACTED]");
    expect(scrubbed["informant_identity_record"]).toBe("[REDACTED]");
    expect(scrubbed["witnessProtectionRecord"]).toBe("[REDACTED]");
    expect(scrubbed.agency_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?witness_protection_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?witness_protection_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-witness-protection-record": "hunter2secretvalue" })["x-witness-protection-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
