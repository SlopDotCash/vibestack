import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts genetic-data", () => {
  it("treats genetic-data as secret", () => {
    const payload = {
      "genetic_test_result": "hunter2secretvalue",
      "dna_sequence": "hunter2secretvalue",
      "genetic_marker": "hunter2secretvalue",
      "genome_data": "hunter2secretvalue",
      "geneticTestResult": "hunter2secretvalue",
      genetic_counselor: "ada",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["genetic_test_result"]).toBe("[REDACTED]");
    expect(scrubbed["dna_sequence"]).toBe("[REDACTED]");
    expect(scrubbed["genetic_marker"]).toBe("[REDACTED]");
    expect(scrubbed["genome_data"]).toBe("[REDACTED]");
    expect(scrubbed["geneticTestResult"]).toBe("[REDACTED]");
    expect(scrubbed.genetic_counselor).toBe("ada");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?genetic_test_result=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?genetic_test_result=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-genetic-test-result": "hunter2secretvalue" })["x-genetic-test-result"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
