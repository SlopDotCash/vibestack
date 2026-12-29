import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "o." + "0123456789abcdef".repeat(2);

describe("redact.ts pushbullet-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("pushbullet-key");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
