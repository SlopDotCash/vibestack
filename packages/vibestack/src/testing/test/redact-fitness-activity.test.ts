import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts fitness-activity", () => {
  it("treats fitness-activity as secret", () => {
    const payload = {
      "workout_history_record": "hunter2secretvalue",
      "exercise_log_record": "hunter2secretvalue",
      "active_minutes_record": "hunter2secretvalue",
      "fitness_activity_history": "hunter2secretvalue",
      "workoutHistoryRecord": "hunter2secretvalue",
      app_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["workout_history_record"]).toBe("[REDACTED]");
    expect(scrubbed["exercise_log_record"]).toBe("[REDACTED]");
    expect(scrubbed["active_minutes_record"]).toBe("[REDACTED]");
    expect(scrubbed["fitness_activity_history"]).toBe("[REDACTED]");
    expect(scrubbed["workoutHistoryRecord"]).toBe("[REDACTED]");
    expect(scrubbed.app_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?workout_history_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?workout_history_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-workout-history-record": "hunter2secretvalue" })["x-workout-history-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
