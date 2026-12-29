import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "xaat-01234567-89ab-c" + "def-0123-456789abcdef";

describe("redact.ts axiom token", () => {
  it("redacts and detects Axiom API tokens by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("axiom-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
