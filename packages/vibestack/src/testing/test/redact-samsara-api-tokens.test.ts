import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "samsara_api_"+"abcdefghijklmnopqrstuvwxyz012345",
];

describe("redact.ts samsara-api-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("samsara-api-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
