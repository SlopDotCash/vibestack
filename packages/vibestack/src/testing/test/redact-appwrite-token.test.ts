import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "standard_" + "0123456789abcdef".repeat(4),
];

describe("redact.ts appwrite token", () => {
  it("redacts and detects Appwrite API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("appwrite-api-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
