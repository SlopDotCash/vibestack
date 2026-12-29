import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "figd_" + "aB3dEf7hJk1mNp5qRs9tUvWxYz0123456789abcd";

describe("redact.ts figma-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("figma-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
