import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts browsing-history", () => {
  it("treats browsing-history as secret", () => {
    const payload = {
      "browsing_history": "hunter2secretvalue",
      "search_history": "hunter2secretvalue",
      "location_history": "hunter2secretvalue",
      "watch_history": "hunter2secretvalue",
      "browsingHistory": "hunter2secretvalue",
      history_count: "3",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["browsing_history"]).toBe("[REDACTED]");
    expect(scrubbed["search_history"]).toBe("[REDACTED]");
    expect(scrubbed["location_history"]).toBe("[REDACTED]");
    expect(scrubbed["watch_history"]).toBe("[REDACTED]");
    expect(scrubbed["browsingHistory"]).toBe("[REDACTED]");
    expect(scrubbed.history_count).toBe("3");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?browsing_history=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?browsing_history=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-browsing-history": "hunter2secretvalue" })["x-browsing-history"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
