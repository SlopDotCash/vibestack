import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "SB-Mid-server-"+"abcdefgh01234567",
  "Mid-server-"+"abcdefgh01234567",
];

describe("redact.ts midtrans-server-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("midtrans-server-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
