import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { pendingNotes } from "../../prototype-notes.ts";

describe("pendingNotes", () => {
  it("does not cut a surrogate pair in half when truncating a long note", () => {
    const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-notes-")));
    try {
      fs.mkdirSync(path.join(root, "prototype"));
      const note = `${"a".repeat(78)}🌸${"b".repeat(10)}`;
      fs.writeFileSync(
        path.join(root, "prototype", ".notes.json"),
        JSON.stringify({ v: 1, notes: [{ file: "prototype/index.html", note }] }),
      );
      const pending = pendingNotes(root);
      expect(pending).toEqual({ notes: [`prototype/index.html: ${"a".repeat(78)}…`] });
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});
