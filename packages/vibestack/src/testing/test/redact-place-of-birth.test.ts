import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts place-of-birth", () => {
  it("treats place-of-birth as secret", () => {
    const payload = {
      "place_of_birth": "hunter2secretvalue",
      "birthplace": "hunter2secretvalue",
      "birth_place": "hunter2secretvalue",
      "placeOfBirth": "hunter2secretvalue",
      birth_weight: "3kg",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["place_of_birth"]).toBe("[REDACTED]");
    expect(scrubbed["birthplace"]).toBe("[REDACTED]");
    expect(scrubbed["birth_place"]).toBe("[REDACTED]");
    expect(scrubbed["placeOfBirth"]).toBe("[REDACTED]");
    expect(scrubbed.birth_weight).toBe("3kg");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?place_of_birth=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?place_of_birth=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-place-of-birth": "hunter2secretvalue" })["x-place-of-birth"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(4);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
