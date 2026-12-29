import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "rubygems0123456789abcdef0123" + "456789abcdef0123456789abcdef";

describe("redact.ts rubygems token", () => {
  it("redacts and detects RubyGems API keys by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("rubygems-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
