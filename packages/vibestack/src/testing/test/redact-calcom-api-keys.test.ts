import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "cal_live_"+"abcdefghij0123456789klmnopqrstuv",
  "cal_"+"abcdefghij0123456789klmnopqrstuv",
];

describe("redact.ts calcom-api-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("calcom-api-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
