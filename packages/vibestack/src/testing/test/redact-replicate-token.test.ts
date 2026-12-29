import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "r8_Ab3dEf6hIjKlMnOpQ" + "rStUvWxYz0123456789ab";

describe("redact.ts replicate token", () => {
  it("redacts and detects a Replicate token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("replicate-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
