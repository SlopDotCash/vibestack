import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "live_0123456789abcdef0" + "123456789abcdef01234567";

describe("redact.ts lob token", () => {
  it("redacts and detects Lob API keys by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("lob-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
