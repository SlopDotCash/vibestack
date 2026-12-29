import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "sq0atp-" + "aB3dEf7hJk1mNp5qRs9tUv";

describe("redact.ts square-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("square-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
