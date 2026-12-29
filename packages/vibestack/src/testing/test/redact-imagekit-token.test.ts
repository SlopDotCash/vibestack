import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "private_" + "aB3dE5gH7jK9mN2pQ4sT6vW8xY0zA1bC2";

describe("redact.ts imagekit token", () => {
  it("redacts and detects ImageKit private API keys by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("imagekit-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
