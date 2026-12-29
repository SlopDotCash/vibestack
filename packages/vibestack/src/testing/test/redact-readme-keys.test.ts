import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "rdme_" + "0123456789abcdef0123456789abcdef";

describe("redact.ts readme-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("readme-key");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
