import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "glsa_" + "aB3dEf7hJk1mNp5qRs9tUv2wXy4zA6cD" + "_" + "0123abcd";

describe("redact.ts grafana-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("grafana-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
