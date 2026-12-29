import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "HRKU-01234567-89ab-c" + "def-0123-456789abcdef";

describe("redact.ts heroku token", () => {
  it("redacts and detects a Heroku token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("heroku-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
