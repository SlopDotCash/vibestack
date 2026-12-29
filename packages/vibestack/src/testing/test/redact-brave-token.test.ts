import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "BSA" + "DNnqSzff23oNSxcPw5okvhzgwhH";

describe("redact.ts brave token", () => {
  it("redacts and detects Brave Search API keys by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("brave-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
