import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "pplx-" + "aB3dEf7hJk1mNp5qRs9tUvWxYz0123456789abcdEFGH";

describe("redact.ts perplexity-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("perplexity-key");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
