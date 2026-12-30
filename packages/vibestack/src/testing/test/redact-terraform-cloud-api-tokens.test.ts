import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "abcdefghij0123"+".atlasv1."+"abcdefghijklmnopqrstuvwxyz0123456789abcdefghijklmnopqrstuv",
];

describe("redact.ts terraform-cloud-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("terraform-cloud-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
