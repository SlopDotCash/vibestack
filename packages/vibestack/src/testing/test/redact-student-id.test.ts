import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts student-id", () => {
  it("treats student-id as secret", () => {
    const payload = {
      "student_id": "hunter2secretvalue",
      "student_number": "hunter2secretvalue",
      "pupil_id": "hunter2secretvalue",
      "studentId": "hunter2secretvalue",
      student_grade: "5",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["student_id"]).toBe("[REDACTED]");
    expect(scrubbed["student_number"]).toBe("[REDACTED]");
    expect(scrubbed["pupil_id"]).toBe("[REDACTED]");
    expect(scrubbed["studentId"]).toBe("[REDACTED]");
    expect(scrubbed.student_grade).toBe("5");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?student_id=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?student_id=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-student-id": "hunter2secretvalue" })["x-student-id"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(4);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
