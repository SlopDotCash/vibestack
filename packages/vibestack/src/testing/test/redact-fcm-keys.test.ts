import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "AAAA" + "0123456" + ":APA91b" + "0123456789abcdef".repeat(8);

describe("redact.ts fcm-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("fcm-key");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
