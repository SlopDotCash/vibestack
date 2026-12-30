import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts patent-application", () => {
  it("treats patent-application as secret", () => {
    const payload = {
      "patent_application_record": "hunter2secretvalue",
      "trademark_application_record": "hunter2secretvalue",
      "copyright_registration_record": "hunter2secretvalue",
      "invention_disclosure_record": "hunter2secretvalue",
      "patentApplicationRecord": "hunter2secretvalue",
      office_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["patent_application_record"]).toBe("[REDACTED]");
    expect(scrubbed["trademark_application_record"]).toBe("[REDACTED]");
    expect(scrubbed["copyright_registration_record"]).toBe("[REDACTED]");
    expect(scrubbed["invention_disclosure_record"]).toBe("[REDACTED]");
    expect(scrubbed["patentApplicationRecord"]).toBe("[REDACTED]");
    expect(scrubbed.office_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?patent_application_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?patent_application_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-patent-application-record": "hunter2secretvalue" })["x-patent-application-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
