import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts wedding-registry", () => {
  it("treats wedding-registry as secret", () => {
    const payload = {
      "wedding_planning_record": "hunter2secretvalue",
      "wedding_guest_list": "hunter2secretvalue",
      "wedding_registry_record": "hunter2secretvalue",
      "marriage_license_record": "hunter2secretvalue",
      "weddingPlanningRecord": "hunter2secretvalue",
      venue_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["wedding_planning_record"]).toBe("[REDACTED]");
    expect(scrubbed["wedding_guest_list"]).toBe("[REDACTED]");
    expect(scrubbed["wedding_registry_record"]).toBe("[REDACTED]");
    expect(scrubbed["marriage_license_record"]).toBe("[REDACTED]");
    expect(scrubbed["weddingPlanningRecord"]).toBe("[REDACTED]");
    expect(scrubbed.venue_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?wedding_planning_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?wedding_planning_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-wedding-planning-record": "hunter2secretvalue" })["x-wedding-planning-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
