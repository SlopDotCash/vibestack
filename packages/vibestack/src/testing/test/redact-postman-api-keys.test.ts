import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = ["PMAK-" + "0123456789abcdef01234567" + "-" + "0123456789abcdef0123456789abcdef01"];

describe("redact.ts postman-api-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("postman-api-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
