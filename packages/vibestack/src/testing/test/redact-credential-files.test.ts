import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts credential-files", () => {
  it("treats credential-files as secret", () => {
    const payload = {
      "kubeconfig": "hunter2secretvalue",
      "netrc": "hunter2secretvalue",
      "npmrc": "hunter2secretvalue",
      "dockercfg": "hunter2secretvalue",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["kubeconfig"]).toBe("[REDACTED]");
    expect(scrubbed["netrc"]).toBe("[REDACTED]");
    expect(scrubbed["npmrc"]).toBe("[REDACTED]");
    expect(scrubbed["dockercfg"]).toBe("[REDACTED]");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?kubeconfig=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?kubeconfig=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-kubeconfig": "hunter2secretvalue" })["x-kubeconfig"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(4);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
