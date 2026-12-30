import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts school-discipline", () => {
  it("treats school-discipline as secret", () => {
    const payload = {
      "student_disciplinary_record": "hunter2secretvalue",
      "school_suspension_record": "hunter2secretvalue",
      "expulsion_record": "hunter2secretvalue",
      "truancy_record": "hunter2secretvalue",
      "studentDisciplinaryRecord": "hunter2secretvalue",
      school_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["student_disciplinary_record"]).toBe("[REDACTED]");
    expect(scrubbed["school_suspension_record"]).toBe("[REDACTED]");
    expect(scrubbed["expulsion_record"]).toBe("[REDACTED]");
    expect(scrubbed["truancy_record"]).toBe("[REDACTED]");
    expect(scrubbed["studentDisciplinaryRecord"]).toBe("[REDACTED]");
    expect(scrubbed.school_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?student_disciplinary_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?student_disciplinary_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-student-disciplinary-record": "hunter2secretvalue" })["x-student-disciplinary-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
