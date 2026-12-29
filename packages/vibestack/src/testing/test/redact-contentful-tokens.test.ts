import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = ["CFPAT-" + "aB3dE6gH9jK2mN5pQ8sT1vW4xY7zA0cFaB3dE6gH9jK"];

describe("redact.ts contentful-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("contentful-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
