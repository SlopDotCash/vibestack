import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts sex-offender-registry", () => {
  it("treats sex-offender-registry as secret", () => {
    const payload = {
      "sex_offender_registry_record": "hunter2secretvalue",
      "sex_offender_registration_record": "hunter2secretvalue",
      "offender_registry_record": "hunter2secretvalue",
      "community_notification_record": "hunter2secretvalue",
      "sexOffenderRegistryRecord": "hunter2secretvalue",
      agency_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["sex_offender_registry_record"]).toBe("[REDACTED]");
    expect(scrubbed["sex_offender_registration_record"]).toBe("[REDACTED]");
    expect(scrubbed["offender_registry_record"]).toBe("[REDACTED]");
    expect(scrubbed["community_notification_record"]).toBe("[REDACTED]");
    expect(scrubbed["sexOffenderRegistryRecord"]).toBe("[REDACTED]");
    expect(scrubbed.agency_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?sex_offender_registry_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?sex_offender_registry_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-sex-offender-registry-record": "hunter2secretvalue" })["x-sex-offender-registry-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
