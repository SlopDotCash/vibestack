import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts chemotherapy-record", () => {
  it("treats chemotherapy-record as secret", () => {
    const payload = {
      "chemotherapy_session_record": "hunter2secretvalue",
      "chemo_treatment_record": "hunter2secretvalue",
      "radiation_therapy_record": "hunter2secretvalue",
      "oncology_treatment_record": "hunter2secretvalue",
      "chemotherapySessionRecord": "hunter2secretvalue",
      hospital_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["chemotherapy_session_record"]).toBe("[REDACTED]");
    expect(scrubbed["chemo_treatment_record"]).toBe("[REDACTED]");
    expect(scrubbed["radiation_therapy_record"]).toBe("[REDACTED]");
    expect(scrubbed["oncology_treatment_record"]).toBe("[REDACTED]");
    expect(scrubbed["chemotherapySessionRecord"]).toBe("[REDACTED]");
    expect(scrubbed.hospital_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?chemotherapy_session_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?chemotherapy_session_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-chemotherapy-session-record": "hunter2secretvalue" })["x-chemotherapy-session-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
