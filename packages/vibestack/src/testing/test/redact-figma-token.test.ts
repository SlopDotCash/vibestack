import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "figd_Ab3dEf6hIjKlMnOpQ" + "rStUvWxYz0123456789abcd";

describe("redact.ts figma token", () => {
  it("redacts and detects a Figma token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("figma-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
