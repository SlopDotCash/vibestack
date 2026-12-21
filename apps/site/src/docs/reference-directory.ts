import { text, link, paragraph, table } from "./reference-blocks.ts";
import { isVibe } from "./reference-inputs.ts";
import { bucket, checkout, components, directory, home, type ReferenceDoc, type SearchEntry } from "./reference-shared.ts";
import type { ReferenceManifest } from "./reference.ts";

const pageSize = 48;
const compare = (a: string, b: string) => a < b ? -1 : a > b ? 1 : 0;
const section = (letter: string, offset: number) => directory + letter + (offset ? "-" + (1 + offset / pageSize) : "");

export function referenceDirectory(data: ReferenceManifest) {
  const buckets = new Map<string, SearchEntry[]>();
  const pages: ReferenceDoc[] = [];
  const groups = [];
  let count = 0;
  const languages = [
    { name: "TSX", pattern: /\.tsx$/ },
    { name: "VibeLang", pattern: isVibe },
  ].map(({ name, pattern }) => ({
    name, files: Object.keys(data.files).filter((file) => pattern.test(file)).length,
    declarations: Object.values(data.declarations).filter((item) => pattern.test(item.source.file)).length,
  }));
  for (const item of Object.values(data.declarations)) {
    const letter = bucket(item.name);
    const rows = buckets.get(letter) ?? [];
    rows.push({ path: item.route, label: item.name, kind: item.kind, from: item.source.file + " · " + item.source.line });
    buckets.set(letter, rows);
    count++;
  }
  const letters = [...buckets.keys()].sort();
  for (const letter of letters) {
    const items = buckets.get(letter);
    if (!items) throw new Error("Missing reference section " + letter);
    items.sort((a, b) => compare(a.label.toLowerCase(), b.label.toLowerCase()) || compare(a.from, b.from) || compare(a.path, b.path));
    const name = letter === "other" ? "Symbols and other names" : letter.toUpperCase();
    groups.push([[link(name, section(letter, 0))], [text(String(items.length))]]);
    for (let offset = 0; offset < items.length; offset += pageSize) {
      const path = section(letter, offset);
      const label = name + " · " + (offset + 1) + "–" + Math.min(offset + pageSize, items.length) + " of " + items.length;
      const steps = [link("All declarations", home)];
      if (offset) steps.push(text(" · "), link("Previous", section(letter, offset - pageSize)));
      if (offset + pageSize < items.length) steps.push(text(" · "), link("Next", section(letter, offset + pageSize)));
      const rows = items.slice(offset, offset + pageSize).map((item) => [
        [link(item.label, item.path)], [text(item.kind)], [text(item.from)],
      ]);
      pages.push({ path, file: "reference", slug: path.slice(home.length + 1), label, title: [text(label)],
        sections: [], blocks: [paragraph(...steps), table(["Declaration", "Kind", "Source"], rows), paragraph(...steps)] });
    }
  }
  const errors = data.diagnostics.filter((issue) => issue.severity === "error").length;
  const warnings = data.diagnostics.length - errors;
  pages.unshift({
    path: home, letters, file: "reference", slug: "reference", label: "Source reference", title: [text("Source reference")], sections: [],
    blocks: [
      paragraph(text("Browse " + count + " declarations from " + Object.keys(data.files).length +
        " files. Follow each declaration to its source, contracts and dependencies.")),
      table(["Source", "Indexed files", "Declaration pages"], languages.map(({ name, files, declarations }) =>
        [[text(name)], [text(String(files))], [text(String(declarations))]])),
      paragraph(link("Explore component states", components), text(" · "), link("Trace a checkout", checkout)),
      paragraph(text("The compiler reported " + errors + (errors === 1 ? " error" : " errors") + " and " +
        warnings + (warnings === 1 ? " warning." : " warnings.") + " Source citations identify code. Verification results require separate evidence.")),
      table(["Name", "Declarations"], groups),
    ],
  });
  return { buckets, pages, languages };
}
