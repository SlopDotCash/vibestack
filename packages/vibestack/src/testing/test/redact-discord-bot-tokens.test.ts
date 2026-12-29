import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "aB3dEf7hJk1mNp5qRs9tUvWx" + "." + "aB3dEf" + "." + "7hJk1mNp5qRs9tUvWxYz2A4c6E8",
];

describe("redact.ts discord-bot-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("discord-bot-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
