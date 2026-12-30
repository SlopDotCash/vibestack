import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "THQVJabcdefghijklmnopqrstu" + "vwxyzabcdefabcdefghijklmnop",
];

describe("redact.ts threads token", () => {
  it("redacts and detects Threads access tokens by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("threads-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
