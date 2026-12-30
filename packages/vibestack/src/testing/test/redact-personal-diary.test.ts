import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts personal-diary", () => {
  it("treats personal-diary as secret", () => {
    const payload = {
      "personal_diary_entry": "hunter2secretvalue",
      "journal_entry_content": "hunter2secretvalue",
      "private_journal_record": "hunter2secretvalue",
      "diary_entry_content": "hunter2secretvalue",
      "personalDiaryEntry": "hunter2secretvalue",
      notebook_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["personal_diary_entry"]).toBe("[REDACTED]");
    expect(scrubbed["journal_entry_content"]).toBe("[REDACTED]");
    expect(scrubbed["private_journal_record"]).toBe("[REDACTED]");
    expect(scrubbed["diary_entry_content"]).toBe("[REDACTED]");
    expect(scrubbed["personalDiaryEntry"]).toBe("[REDACTED]");
    expect(scrubbed.notebook_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?personal_diary_entry=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?personal_diary_entry=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-personal-diary-entry": "hunter2secretvalue" })["x-personal-diary-entry"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
