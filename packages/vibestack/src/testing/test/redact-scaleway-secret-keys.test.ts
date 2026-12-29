import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = ["SCWSECRET-123e4567-e89b-12d3-a456-426614174000"];

describe("redact.ts scaleway-secret-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("scaleway-secret-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
