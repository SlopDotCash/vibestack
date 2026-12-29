import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "ATTA" + "0123456789abcdef".repeat(4);

describe("redact.ts trello token", () => {
  it("redacts and detects Trello API tokens by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("trello-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
