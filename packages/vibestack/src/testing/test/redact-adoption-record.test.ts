import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts adoption-record", () => {
  it("treats adoption-record as secret", () => {
    const payload = {
      "adoption_record": "hunter2secretvalue",
      "foster_care_record": "hunter2secretvalue",
      "birth_parent_record": "hunter2secretvalue",
      "adoptive_parent_record": "hunter2secretvalue",
      "adoptionRecord": "hunter2secretvalue",
      caseworker_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["adoption_record"]).toBe("[REDACTED]");
    expect(scrubbed["foster_care_record"]).toBe("[REDACTED]");
    expect(scrubbed["birth_parent_record"]).toBe("[REDACTED]");
    expect(scrubbed["adoptive_parent_record"]).toBe("[REDACTED]");
    expect(scrubbed["adoptionRecord"]).toBe("[REDACTED]");
    expect(scrubbed.caseworker_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?adoption_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?adoption_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-adoption-record": "hunter2secretvalue" })["x-adoption-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
