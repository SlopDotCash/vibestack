import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "PMAK-9f2c7a1e4b8d3056" + "c9a2f7e1-b4d6083a5c9f2e7b1d40683a9c5f2e7b1d";

describe("redact.ts postman token", () => {
  it("redacts and detects Postman API keys by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("postman-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
