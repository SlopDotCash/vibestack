import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "ops_eyJ"+"abcdefghij0123456789klmnopqrstuvwxyzABCDEFGHIJ0123456789klmn",
];

describe("redact.ts onepassword-service-account-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("onepassword-service-account-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
