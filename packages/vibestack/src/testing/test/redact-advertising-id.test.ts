import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts advertising-id", () => {
  it("treats advertising-id as secret", () => {
    const payload = {
      "advertising_id": "hunter2secretvalue",
      "idfa": "hunter2secretvalue",
      "gaid": "hunter2secretvalue",
      "advertising_identifier": "hunter2secretvalue",
      "advertisingId": "hunter2secretvalue",
      ad_platform: "meta",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["advertising_id"]).toBe("[REDACTED]");
    expect(scrubbed["idfa"]).toBe("[REDACTED]");
    expect(scrubbed["gaid"]).toBe("[REDACTED]");
    expect(scrubbed["advertising_identifier"]).toBe("[REDACTED]");
    expect(scrubbed["advertisingId"]).toBe("[REDACTED]");
    expect(scrubbed.ad_platform).toBe("meta");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?advertising_id=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?advertising_id=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-advertising-id": "hunter2secretvalue" })["x-advertising-id"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
