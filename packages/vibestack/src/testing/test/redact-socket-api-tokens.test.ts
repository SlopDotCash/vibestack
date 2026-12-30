import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "sktsec_"+"abcdefghij0123456789klmnopqrstuv",
];

describe("redact.ts socket-api-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("socket-api-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
