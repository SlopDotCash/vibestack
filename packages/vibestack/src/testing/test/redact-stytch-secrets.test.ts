import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const id = "123e4567-e89b-42d3-a456-426614174000";
const tokens = ["secret-test-" + id, "secret-live-" + id];

describe("redact.ts stytch-secret shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("stytch-secret");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
