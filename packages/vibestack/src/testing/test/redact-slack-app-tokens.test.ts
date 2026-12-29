import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "xapp-1-A0123456789-1234567890123-" + "abcdef0123456789".repeat(4);

describe("redact.ts slack-app-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("slack-app-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
