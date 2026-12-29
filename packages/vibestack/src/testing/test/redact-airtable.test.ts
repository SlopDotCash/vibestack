import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "pat" + "AbCdEfGhIjKlMn" + "." + "0123456789abcdef".repeat(4);

describe("redact.ts airtable token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("airtable-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
