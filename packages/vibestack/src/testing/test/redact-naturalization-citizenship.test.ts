import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts naturalization-citizenship", () => {
  it("treats naturalization-citizenship as secret", () => {
    const payload = {
      "naturalization_record": "hunter2secretvalue",
      "citizenship_application_record": "hunter2secretvalue",
      "naturalization_ceremony_record": "hunter2secretvalue",
      "oath_of_allegiance_record": "hunter2secretvalue",
      "naturalizationRecord": "hunter2secretvalue",
      agency_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["naturalization_record"]).toBe("[REDACTED]");
    expect(scrubbed["citizenship_application_record"]).toBe("[REDACTED]");
    expect(scrubbed["naturalization_ceremony_record"]).toBe("[REDACTED]");
    expect(scrubbed["oath_of_allegiance_record"]).toBe("[REDACTED]");
    expect(scrubbed["naturalizationRecord"]).toBe("[REDACTED]");
    expect(scrubbed.agency_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?naturalization_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?naturalization_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-naturalization-record": "hunter2secretvalue" })["x-naturalization-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
