import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts paternity-test", () => {
  it("treats paternity-test as secret", () => {
    const payload = {
      "paternity_test_record": "hunter2secretvalue",
      "maternity_test_record": "hunter2secretvalue",
      "kinship_test_record": "hunter2secretvalue",
      "parentage_test_record": "hunter2secretvalue",
      "paternityTestRecord": "hunter2secretvalue",
      lab_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["paternity_test_record"]).toBe("[REDACTED]");
    expect(scrubbed["maternity_test_record"]).toBe("[REDACTED]");
    expect(scrubbed["kinship_test_record"]).toBe("[REDACTED]");
    expect(scrubbed["parentage_test_record"]).toBe("[REDACTED]");
    expect(scrubbed["paternityTestRecord"]).toBe("[REDACTED]");
    expect(scrubbed.lab_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?paternity_test_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?paternity_test_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-paternity-test-record": "hunter2secretvalue" })["x-paternity-test-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
