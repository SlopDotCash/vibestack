import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "tvly-dev-abcdefghij0" + "123456789klmnopqrstuv";

describe("redact.ts tavily-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("tavily-key");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
