import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts sensitive-attributes", () => {
  it("treats sensitive-attributes as secret", () => {
    const payload = {
      "religious_belief": "hunter2secretvalue",
      "political_affiliation": "hunter2secretvalue",
      "sexual_orientation": "hunter2secretvalue",
      "ethnic_origin": "hunter2secretvalue",
      "religiousBelief": "hunter2secretvalue",
      preferred_language: "en",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["religious_belief"]).toBe("[REDACTED]");
    expect(scrubbed["political_affiliation"]).toBe("[REDACTED]");
    expect(scrubbed["sexual_orientation"]).toBe("[REDACTED]");
    expect(scrubbed["ethnic_origin"]).toBe("[REDACTED]");
    expect(scrubbed["religiousBelief"]).toBe("[REDACTED]");
    expect(scrubbed.preferred_language).toBe("en");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?religious_belief=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?religious_belief=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-religious-belief": "hunter2secretvalue" })["x-religious-belief"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
