import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "gldt-abcdefghi" + "jklmnopqrstuvwx",
    "glrt-abcdefghi" + "jklmnopqrstuvwx",
    "glptt-abcdefghi" + "jklmnopqrstuvwx",
    "glsoat-abcdefgh" + "ijklmnopqrstuvwx",
];

describe("redact.ts gitlab-other token", () => {
  it("redacts and detects GitLab deploy, runner and trigger tokens by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("gitlab-other-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
