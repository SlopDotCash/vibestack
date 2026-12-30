import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts signed-url", () => {
  it("treats signed-url as secret", () => {
    const payload = {
      "signed_url": "hunter2secretvalue",
      "presigned_url": "hunter2secretvalue",
      "pre_signed_url": "hunter2secretvalue",
      "signed_uri": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["signed_url"]).toBe("[REDACTED]");
    expect(scrubbed["presigned_url"]).toBe("[REDACTED]");
    expect(scrubbed["pre_signed_url"]).toBe("[REDACTED]");
    expect(scrubbed["signed_uri"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?signed_url=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?signed_url=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-signed-url": "hunter2secretvalue" })["x-signed-url"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(4);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
