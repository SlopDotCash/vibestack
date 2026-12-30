import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts sexual-assault-examination", () => {
  it("treats sexual-assault-examination as secret", () => {
    const payload = {
      "sexual_assault_record": "hunter2secretvalue",
      "rape_kit_record": "hunter2secretvalue",
      "sexual_assault_examination_record": "hunter2secretvalue",
      "assault_victim_record": "hunter2secretvalue",
      "sexualAssaultRecord": "hunter2secretvalue",
      hospital_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["sexual_assault_record"]).toBe("[REDACTED]");
    expect(scrubbed["rape_kit_record"]).toBe("[REDACTED]");
    expect(scrubbed["sexual_assault_examination_record"]).toBe("[REDACTED]");
    expect(scrubbed["assault_victim_record"]).toBe("[REDACTED]");
    expect(scrubbed["sexualAssaultRecord"]).toBe("[REDACTED]");
    expect(scrubbed.hospital_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?sexual_assault_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?sexual_assault_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-sexual-assault-record": "hunter2secretvalue" })["x-sexual-assault-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
