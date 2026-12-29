import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "vcp_" + "aB3dE5gH7jK9mN2pQ4sT6vW8xY0zA1bC2";

describe("redact.ts vercel token", () => {
  it("redacts and detects Vercel access tokens by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("vercel-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
