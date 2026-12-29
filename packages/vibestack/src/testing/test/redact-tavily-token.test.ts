import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "tvly-" + "a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5P6";

describe("redact.ts tavily token", () => {
  it("redacts and detects a Tavily token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("tavily-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
