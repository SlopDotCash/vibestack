import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "jina_0123456789abcdef0123456789a" + "bcdef0123456789abcdef0123456789ab";

describe("redact.ts jina-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("jina-key");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
