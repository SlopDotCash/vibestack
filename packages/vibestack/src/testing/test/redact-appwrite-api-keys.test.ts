import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = ["standard_" + "0123456789abcdef".repeat(4)];

describe("redact.ts appwrite-api-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("appwrite-api-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
