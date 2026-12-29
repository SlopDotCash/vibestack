import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = ["key-", "pubkey-", "privkey-"].map((prefix) => prefix + "0123456789abcdef".repeat(2));

describe("redact.ts mailgun key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("mailgun-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
