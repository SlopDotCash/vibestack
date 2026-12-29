import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "xapp-1-A0123ABCDEF-1234567890123-" + "a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2";

describe("redact.ts slack-xapp token", () => {
  it("redacts and detects a Slack app-level token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("slack-app-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
