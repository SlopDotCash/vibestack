import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = ["ddp_" + "aB3dE6gH9jK2mN5pQ8sT1vW4xY7zA0cF3hJ6"];

describe("redact.ts deno-access-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("deno-access-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
