import type { Block, DocPage } from "virtual:docs-data";
import { text, link, paragraph, lines, table } from "./reference-blocks.ts";
import type { Origin, ReferenceManifest } from "./reference.ts";
import { GITHUB_URL } from "../links.ts";

export function referencePage(data: ReferenceManifest, route: string, revision = data.revision): DocPage | undefined {
  const citation = ({ file, line, end, url }: Origin) => {
    const base = GITHUB_URL + "/blob/" + data.revision + "/";
    if (!url.startsWith(base)) throw new Error("Unpinned reference " + file);
    return link(file + " · " + line + (end === line ? "" : "–" + end), GITHUB_URL + "/blob/" + revision + "/" + url.slice(base.length));
  };
  const canonical = route.replace(/\/+$/, "");
  const id = Object.hasOwn(data.routes, canonical) && data.routes[canonical];
  if (!id) return;
  const item = data.declarations[id];
  if (!item || item.route !== canonical || item.id !== id || item.evidence !== "unknown") throw new Error("Invalid reference page " + canonical);
  const file = data.files[item.source.file];
  const blocks: Block[] = [];
  const sections: { label: string; slug: string }[] = [];
  const heading = (slug: string, label: string) => {
    sections.push({ label, slug });
    blocks.push({ kind: "heading", depth: 3, slug, children: [text(label)] });
  };
  const source = item.source.file;
  const language = /\.vibex?$/.test(source) ? "VibeLang · " : source.endsWith(".tsx") ? "TSX · " : "";
  blocks.push(paragraph(text(language + item.kind + " · "), citation(item.source)));
  if (item.rule) blocks.push(paragraph(text(item.rule.story + " · " + item.rule.heading)));
  if (item.summary) blocks.push(paragraph(text(item.summary)));
  blocks.push(lines(item.signature, item.kind === "Quint" ? "quint" : "ts"));
  if (item.contracts.length) {
    heading("contracts", "Contracts");
    blocks.push(lines(item.contracts.join("\n"), "ts"));
  }
  const related = (slug: string, label: string, ids?: string[]) => {
    if (!ids?.length) return;
    heading(slug, label);
    blocks.push(table(["Declaration", "Source"], ids.map((target) => {
      const dep = data.declarations[target];
      if (!dep || data.routes[dep.route] !== dep.id) throw new Error("Unresolved reference " + target);
      return [[link(dep.name, dep.route)], [citation(dep.source)]];
    })));
  };
  related("references", "References", item.dependencies);
  related("consumers", "Referenced by", item.consumers);
  const problems = file.diagnostics.map((index) => data.diagnostics[index]).filter((d) => d.severity === "error");
  if (item.unknown.length || problems.length) {
    heading("unresolved", "Unresolved inputs");
    if (item.unknown.length) blocks.push(lines(item.unknown.join("\n"), "text"));
    if (problems.length) {
      blocks.push(paragraph(text("The compiler reported " + problems.length + " errors in this file.")));
      for (const diagnostic of problems.filter((d) => !d.line || d.line >= item.source.line && d.line <= item.source.end)) {
        blocks.push(paragraph(text(diagnostic.code + " · " + diagnostic.text)));
      }
    }
  }
  heading("evidence", "Verification");
  if (item.rule?.assumptions.length) blocks.push(lines(item.rule.assumptions.join("\n"), "text"));
  if (item.proof) blocks.push(paragraph(text("Proof file for this module · "), citation(item.proof)));
  if (item.tests.length) blocks.push(table(["Referenced in test source"], item.tests.map((test) => [[citation(test)]])));
  blocks.push(paragraph(text("No proof or test result has been attached to this declaration.")));
  heading("origin", "Source revision");
  blocks.push(lines([revision, "Source SHA-256  " + file.hash, "Declaration SHA-256  " + item.hash].join("\n"), "text"));
  return { file: "reference", path: canonical, label: item.name, slug: canonical.slice(canonical.lastIndexOf("/") + 1),
    title: [text(item.name)], sections, blocks };
}
