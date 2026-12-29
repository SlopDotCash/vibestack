import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "AGE-SECRET-KEY-1QPZRY9X8" + "GF2TVDW0S3JN54KHCE6MUA7LQPZRY9X8GF2TVDW0S3JN54KHCE";

describe("redact.ts age token", () => {
  it("redacts and detects age secret keys by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("age-secret-key");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
