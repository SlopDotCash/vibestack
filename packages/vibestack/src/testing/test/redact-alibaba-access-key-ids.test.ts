import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = ["LTAI5t" + "aB3dE6gH9jK2mN5pQ8"];

describe("redact.ts alibaba-access-key-id shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("alibaba-access-key-id");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
