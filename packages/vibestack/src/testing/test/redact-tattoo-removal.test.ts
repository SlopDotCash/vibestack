import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts tattoo-removal", () => {
  it("treats tattoo-removal as secret", () => {
    const payload = {
      "tattoo_removal_record": "hunter2secretvalue",
      "laser_tattoo_removal_record": "hunter2secretvalue",
      "tattoo_history_record": "hunter2secretvalue",
      "body_art_removal_record": "hunter2secretvalue",
      "tattooRemovalRecord": "hunter2secretvalue",
      clinic_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["tattoo_removal_record"]).toBe("[REDACTED]");
    expect(scrubbed["laser_tattoo_removal_record"]).toBe("[REDACTED]");
    expect(scrubbed["tattoo_history_record"]).toBe("[REDACTED]");
    expect(scrubbed["body_art_removal_record"]).toBe("[REDACTED]");
    expect(scrubbed["tattooRemovalRecord"]).toBe("[REDACTED]");
    expect(scrubbed.clinic_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?tattoo_removal_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?tattoo_removal_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-tattoo-removal-record": "hunter2secretvalue" })["x-tattoo-removal-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
