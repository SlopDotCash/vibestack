import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "KEY"+"ABCDEFGHIJ0123456789KLMNOPQRSTUVWXYZ0123456789AB",
  "KEY_"+"ABCDEFGHIJ0123456789KLMNOPQRSTUVWXYZ0123456789AB",
];

describe("redact.ts telnyx-api-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("telnyx-api-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
