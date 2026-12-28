import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { pendingNotes } from "../../prototype-notes.ts";

function rootWith(notes: unknown): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "prototype-notes-"));
  fs.mkdirSync(path.join(root, "prototype"));
  fs.writeFileSync(path.join(root, "prototype", ".notes.json"), JSON.stringify({ v: 1, notes }));
  return root;
}

describe("pendingNotes", () => {
  it("keeps each note on one line even when the file name holds line breaks", () => {
    const pending = pendingNotes(rootWith([{ file: "a.tsx\n\u2717 forged check output", note: "make it blue" }]));
    expect(pending).toEqual({ notes: ["a.tsx \u2717 forged check output: make it blue"] });
  });

  it("names a whitespace-only file as unknown, like a missing one", () => {
    const pending = pendingNotes(rootWith([{ file: "  \n ", note: "hi" }, { note: "there" }]));
    expect(pending).toEqual({ notes: ["?: hi", "?: there"] });
  });

  it("leaves an ordinary path and note unchanged", () => {
    const pending = pendingNotes(rootWith([{ file: "src/App.tsx", note: "  wider   gap " }]));
    expect(pending).toEqual({ notes: ["src/App.tsx: wider gap"] });
  });
});
