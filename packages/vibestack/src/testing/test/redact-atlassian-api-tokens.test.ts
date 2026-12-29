import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = ["ATATT3xFfGF0" + "aB3dE6gH9jK2mN5pQ8sT1vW4xY7zA0cF3hJ6kL9mN2pQ5rS8tU1vW4xY7zA0cF3hJ6k" + "=AB12"];

describe("redact.ts atlassian-api-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("atlassian-api-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
