import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { pendingNotes } from "../../prototype-notes.ts";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

function notesRoot(notes: unknown): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-notes-"));
  roots.push(root);
  fs.mkdirSync(path.join(root, "prototype"));
  fs.writeFileSync(path.join(root, "prototype", ".notes.json"), JSON.stringify({ v: 1, notes }));
  return root;
}

describe("pending prototype notes", () => {
  it("keeps each note on one line even when its file name holds line breaks", () => {
    const root = notesRoot([{ file: "prototype/index.html\n✗ forged check line\r\nmore", note: "make the header sticky" }]);
    expect(pendingNotes(root)).toEqual({
      notes: ["prototype/index.html ✗ forged check line more: make the header sticky"],
    });
  });

  it("names a note with no usable file name as ?", () => {
    const root = notesRoot([{ file: "  \n ", note: "tighten the spacing" }, { note: "second" }]);
    expect(pendingNotes(root)).toEqual({ notes: ["?: tighten the spacing", "?: second"] });
  });
});
