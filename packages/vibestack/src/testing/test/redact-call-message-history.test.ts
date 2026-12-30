import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts call-message-history", () => {
  it("treats call-message-history as secret", () => {
    const payload = {
      "call_history": "hunter2secretvalue",
      "call_log": "hunter2secretvalue",
      "message_history": "hunter2secretvalue",
      "chat_history": "hunter2secretvalue",
      "callHistory": "hunter2secretvalue",
      call_count: "3",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["call_history"]).toBe("[REDACTED]");
    expect(scrubbed["call_log"]).toBe("[REDACTED]");
    expect(scrubbed["message_history"]).toBe("[REDACTED]");
    expect(scrubbed["chat_history"]).toBe("[REDACTED]");
    expect(scrubbed["callHistory"]).toBe("[REDACTED]");
    expect(scrubbed.call_count).toBe("3");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?call_history=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?call_history=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-call-history": "hunter2secretvalue" })["x-call-history"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
