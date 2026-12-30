import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts hiv-std-status", () => {
  it("treats hiv-std-status as secret", () => {
    const payload = {
      "hiv_status": "hunter2secretvalue",
      "std_test_result": "hunter2secretvalue",
      "hepatitis_status": "hunter2secretvalue",
      "infectious_disease_record": "hunter2secretvalue",
      "hivStatus": "hunter2secretvalue",
      testing_site_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["hiv_status"]).toBe("[REDACTED]");
    expect(scrubbed["std_test_result"]).toBe("[REDACTED]");
    expect(scrubbed["hepatitis_status"]).toBe("[REDACTED]");
    expect(scrubbed["infectious_disease_record"]).toBe("[REDACTED]");
    expect(scrubbed["hivStatus"]).toBe("[REDACTED]");
    expect(scrubbed.testing_site_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?hiv_status=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?hiv_status=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-hiv-status": "hunter2secretvalue" })["x-hiv-status"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
