import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts allergy-record", () => {
  it("treats allergy-record as secret", () => {
    const payload = {
      "allergy_record": "hunter2secretvalue",
      "food_allergy_list": "hunter2secretvalue",
      "drug_allergy_record": "hunter2secretvalue",
      "allergy_list": "hunter2secretvalue",
      "allergyRecord": "hunter2secretvalue",
      pharmacy_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["allergy_record"]).toBe("[REDACTED]");
    expect(scrubbed["food_allergy_list"]).toBe("[REDACTED]");
    expect(scrubbed["drug_allergy_record"]).toBe("[REDACTED]");
    expect(scrubbed["allergy_list"]).toBe("[REDACTED]");
    expect(scrubbed["allergyRecord"]).toBe("[REDACTED]");
    expect(scrubbed.pharmacy_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?allergy_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?allergy_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-allergy-record": "hunter2secretvalue" })["x-allergy-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
