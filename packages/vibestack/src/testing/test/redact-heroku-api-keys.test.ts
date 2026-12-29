import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = ["HRKU-" + "123e4567-e89b-42d3-a456-426614174000"];

describe("redact.ts heroku-api-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("heroku-api-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
