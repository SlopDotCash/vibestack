import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts legal-name-change", () => {
  it("treats legal-name-change as secret", () => {
    const payload = {
      "legal_name_change_record": "hunter2secretvalue",
      "gender_marker_change_record": "hunter2secretvalue",
      "birth_certificate_amendment_record": "hunter2secretvalue",
      "name_change_petition_record": "hunter2secretvalue",
      "legalNameChangeRecord": "hunter2secretvalue",
      court_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["legal_name_change_record"]).toBe("[REDACTED]");
    expect(scrubbed["gender_marker_change_record"]).toBe("[REDACTED]");
    expect(scrubbed["birth_certificate_amendment_record"]).toBe("[REDACTED]");
    expect(scrubbed["name_change_petition_record"]).toBe("[REDACTED]");
    expect(scrubbed["legalNameChangeRecord"]).toBe("[REDACTED]");
    expect(scrubbed.court_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?legal_name_change_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?legal_name_change_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-legal-name-change-record": "hunter2secretvalue" })["x-legal-name-change-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
