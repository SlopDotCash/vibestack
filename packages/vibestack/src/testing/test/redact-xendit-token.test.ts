import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "xnd_production_" + "HHn1XZXQeOzcaK8PE8RZsRqBRP5d5jze8DwJUhRYesSAWkM4IZ7eryvznhzIMsQo";

describe("redact.ts xendit token", () => {
  it("redacts and detects Xendit secret API keys by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("xendit-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
