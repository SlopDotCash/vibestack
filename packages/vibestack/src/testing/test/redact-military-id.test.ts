import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts military-id", () => {
  it("treats military-id as secret", () => {
    const payload = {
      "military_service_number": "hunter2secretvalue",
      "veteran_id_number": "hunter2secretvalue",
      "service_member_id": "hunter2secretvalue",
      "discharge_status": "hunter2secretvalue",
      "militaryServiceNumber": "hunter2secretvalue",
      military_branch: "army",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["military_service_number"]).toBe("[REDACTED]");
    expect(scrubbed["veteran_id_number"]).toBe("[REDACTED]");
    expect(scrubbed["service_member_id"]).toBe("[REDACTED]");
    expect(scrubbed["discharge_status"]).toBe("[REDACTED]");
    expect(scrubbed["militaryServiceNumber"]).toBe("[REDACTED]");
    expect(scrubbed.military_branch).toBe("army");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?military_service_number=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?military_service_number=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-military-service-number": "hunter2secretvalue" })["x-military-service-number"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
