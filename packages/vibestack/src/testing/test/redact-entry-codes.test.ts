import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts entry-codes", () => {
  it("treats entry-codes as secret", () => {
    const payload = {
      "unlock_code": "hunter2secretvalue",
      "door_code": "hunter2secretvalue",
      "alarm_code": "hunter2secretvalue",
      "gate_code": "hunter2secretvalue",
      "entry_code": "hunter2secretvalue",
      "keypad_code": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["unlock_code"]).toBe("[REDACTED]");
    expect(scrubbed["door_code"]).toBe("[REDACTED]");
    expect(scrubbed["alarm_code"]).toBe("[REDACTED]");
    expect(scrubbed["gate_code"]).toBe("[REDACTED]");
    expect(scrubbed["entry_code"]).toBe("[REDACTED]");
    expect(scrubbed["keypad_code"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?door_code=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?door_code=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-door-code": "hunter2secretvalue" })["x-door-code"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(6);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
