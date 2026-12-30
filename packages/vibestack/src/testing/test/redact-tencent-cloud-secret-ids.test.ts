import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "AKID"+"abcdefghijklmnopqrstuvwxyz012345",
];

describe("redact.ts tencent-secret-id shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("tencent-secret-id");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
