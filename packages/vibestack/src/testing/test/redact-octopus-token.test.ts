import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "API-XK9QM2ZP7RT" + "4VW8NY3BC6DF1GH";

describe("redact.ts octopus token", () => {
  it("redacts and detects Octopus Deploy API keys by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("octopus-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
