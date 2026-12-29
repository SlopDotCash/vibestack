import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "NRAK-XK9QM" + "2ZP7RT4VW8NY3BC6DF1GH5";

describe("redact.ts newrelic token", () => {
  it("redacts and detects New Relic user keys by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("newrelic-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
