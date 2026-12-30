import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts attorney-notes", () => {
  it("treats attorney-notes as secret", () => {
    const payload = {
      "attorney_client_notes": "hunter2secretvalue",
      "legal_advice_notes": "hunter2secretvalue",
      "litigation_record": "hunter2secretvalue",
      "settlement_amount": "hunter2secretvalue",
      "attorneyClientNotes": "hunter2secretvalue",
      law_firm_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["attorney_client_notes"]).toBe("[REDACTED]");
    expect(scrubbed["legal_advice_notes"]).toBe("[REDACTED]");
    expect(scrubbed["litigation_record"]).toBe("[REDACTED]");
    expect(scrubbed["settlement_amount"]).toBe("[REDACTED]");
    expect(scrubbed["attorneyClientNotes"]).toBe("[REDACTED]");
    expect(scrubbed.law_firm_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?attorney_client_notes=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?attorney_client_notes=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-attorney-client-notes": "hunter2secretvalue" })["x-attorney-client-notes"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
