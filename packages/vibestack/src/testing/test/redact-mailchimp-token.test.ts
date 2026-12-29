import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "9f2c7a1e4b8d" + "3056c9a2f7e1b4d6083a-us14";

describe("redact.ts mailchimp token", () => {
  it("redacts and detects Mailchimp API keys by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("mailchimp-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
