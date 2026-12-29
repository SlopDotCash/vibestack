import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const id = "123e4567-e89b-42d3-a456-426614174000";
const tokens = ["access-sandbox-" + id, "access-production-" + id];

describe("redact.ts plaid-access-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("plaid-access-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
