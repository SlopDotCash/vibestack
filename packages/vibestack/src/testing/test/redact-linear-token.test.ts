import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "lin_api_" + "0123456789abcdefABCDEF0123456789abcdef";

describe("redact.ts linear token", () => {
  it("redacts and detects a Linear API token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("linear-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
