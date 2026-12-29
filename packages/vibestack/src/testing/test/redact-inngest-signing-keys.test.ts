import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = ["signkey-prod-" + "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef", "signkey-test-" + "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"];

describe("redact.ts inngest-signing-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("inngest-signing-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
