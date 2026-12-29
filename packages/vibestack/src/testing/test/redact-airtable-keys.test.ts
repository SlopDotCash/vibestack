import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "pat" + "0123456789abcd" + "." + "0123456789abcdef".repeat(4);

describe("redact.ts airtable-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("airtable-key");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
