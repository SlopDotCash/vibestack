import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts service-animal", () => {
  it("treats service-animal as secret", () => {
    const payload = {
      "service_animal_record": "hunter2secretvalue",
      "emotional_support_animal_record": "hunter2secretvalue",
      "guide_dog_record": "hunter2secretvalue",
      "therapy_animal_record": "hunter2secretvalue",
      "serviceAnimalRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["service_animal_record"]).toBe("[REDACTED]");
    expect(scrubbed["emotional_support_animal_record"]).toBe("[REDACTED]");
    expect(scrubbed["guide_dog_record"]).toBe("[REDACTED]");
    expect(scrubbed["therapy_animal_record"]).toBe("[REDACTED]");
    expect(scrubbed["serviceAnimalRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?service_animal_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?service_animal_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-service-animal-record": "hunter2secretvalue" })["x-service-animal-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
