import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "xaat-" + "01234567-89ab-cdef-0123-456789abcdef";

describe("redact.ts axiom-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("axiom-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
