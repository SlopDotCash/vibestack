import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts lab-result", () => {
  it("treats lab-result as secret", () => {
    const payload = {
      "lab_result": "hunter2secretvalue",
      "laboratory_result": "hunter2secretvalue",
      "blood_test_result": "hunter2secretvalue",
      "pathology_result": "hunter2secretvalue",
      "labResult": "hunter2secretvalue",
      lab_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["lab_result"]).toBe("[REDACTED]");
    expect(scrubbed["laboratory_result"]).toBe("[REDACTED]");
    expect(scrubbed["blood_test_result"]).toBe("[REDACTED]");
    expect(scrubbed["pathology_result"]).toBe("[REDACTED]");
    expect(scrubbed["labResult"]).toBe("[REDACTED]");
    expect(scrubbed.lab_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?lab_result=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?lab_result=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-lab-result": "hunter2secretvalue" })["x-lab-result"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
