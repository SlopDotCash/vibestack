import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "ops_eyJ" + "aB3dE5gH7jK9mN2pQ4sT6vW8xY0zA1bC2dE4fG6hJ8kM0nP2qR4sT6vW8xY0zA1";

describe("redact.ts onepassword token", () => {
  it("redacts and detects 1Password service account tokens by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("onepassword-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
