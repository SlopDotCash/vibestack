import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts access-badge-id", () => {
  it("treats access-badge-id as secret", () => {
    const payload = {
      "badge_id": "hunter2secretvalue",
      "badge_number": "hunter2secretvalue",
      "access_card_number": "hunter2secretvalue",
      "key_fob_id": "hunter2secretvalue",
      "rfid_uid": "hunter2secretvalue",
      "badgeId": "hunter2secretvalue",
      badge_color: "blue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["badge_id"]).toBe("[REDACTED]");
    expect(scrubbed["badge_number"]).toBe("[REDACTED]");
    expect(scrubbed["access_card_number"]).toBe("[REDACTED]");
    expect(scrubbed["key_fob_id"]).toBe("[REDACTED]");
    expect(scrubbed["rfid_uid"]).toBe("[REDACTED]");
    expect(scrubbed["badgeId"]).toBe("[REDACTED]");
    expect(scrubbed.badge_color).toBe("blue");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?badge_id=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?badge_id=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-badge-id": "hunter2secretvalue" })["x-badge-id"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(6);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
