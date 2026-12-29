import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "pplx-Ab3dEf6hIjKlMnOpQ" + "rStUvWxYz0123456789abcd";

describe("redact.ts perplexity token", () => {
  it("redacts and detects a Perplexity token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("perplexity-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
