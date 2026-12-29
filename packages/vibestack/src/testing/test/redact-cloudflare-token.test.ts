import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "cfut_" + "aB3dE5gH7jK9mN2pQ4sT6vW8xY0zA1bC2dE4fG6hJ8" + "0123abcd";

describe("redact.ts cloudflare token", () => {
  it("redacts and detects Cloudflare API tokens by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("cloudflare-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
