import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { located, comparisonReferences } from "./parse.ts";

export interface ComparisonInput {
  readonly ref: string;
  readonly revision?: string;
  readonly files: readonly { path: string; digest: string }[];
  readonly digest: string;
}

interface Tree {
  readonly revision?: string;
  readonly entry: string;
  read(file: string): string | undefined;
}

function splitRoot(file: string) {
  const parts = file.split("/");
  const at = parts.lastIndexOf("spec", parts.length - 2);
  const split = at < 0 ? parts.length - 1 : at + 1;
  return { base: parts.slice(0, split).join("/"), entry: parts.slice(split).join("/") };
}

function sourceTree(cwd: string, ref: string): Tree {
  const local = path.resolve(cwd, ref);
  if (fs.statSync(local, { throwIfNoEntry: false })?.isFile()) {
    const { base, entry } = splitRoot(local.split(path.sep).join("/"));
    const dir = fs.realpathSync(base || path.parse(local).root);
    return {
      entry,
      read(file) {
        const candidate = path.join(dir, file);
        if (!fs.statSync(candidate, { throwIfNoEntry: false })?.isFile()) return undefined;
        const real = fs.realpathSync(candidate);
        if (real !== candidate) throw new Error(`${ref}: a comparison dependency must not be a symlink: ${file}`);
        return fs.readFileSync(real, "utf8");
      },
    };
  }
  const colon = ref.indexOf(":");
  if (colon <= 0 || path.isAbsolute(ref)) throw new Error(`spec not found: ${ref}`);
  const git = (...args: string[]) => execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 32 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });
  const revision = git("rev-parse", "--verify", "--end-of-options", ref.slice(0, colon) + "^{commit}").trim();
  const name = ref.slice(colon + 1);
  const posix = path.posix;
  const file = posix.normalize(/^\.{1,2}\//.test(name) ? posix.join(git("rev-parse", "--show-prefix").trim(), name) : name);
  if (posix.isAbsolute(file) || file.startsWith("../")) throw new Error(`invalid Git spec path: ${ref}`);
  const { base, entry } = splitRoot(file);
  const objects = new Map<string, string>();
  for (const row of git("ls-tree", "--full-tree", "-rz", revision, "--", ...(base ? [`:(literal)${base}`] : [])).split("\0")) {
    const match = /^100(?:644|755) blob ([0-9a-f]+)\t(.+)$/s.exec(row);
    if (match) objects.set(posix.relative(base, match[2]), match[1]);
  }
  return { revision, entry, read(file) {
    const id = objects.get(file);
    return id && git("cat-file", "blob", id);
  } };
}

const hash = (text: string) => createHash("sha256").update(text).digest("hex");

export function stageComparison(cwd: string, ref: string, specDir: string, side: "v1" | "v2"): ComparisonInput {
  const tree = sourceTree(cwd, ref);
  const snapshots = new Map<string, string | undefined>();
  const read = (file: string) => {
    if (!snapshots.has(file)) snapshots.set(file, tree.read(file));
    return snapshots.get(file);
  };
  const files = new Map<string, string>();
  const staged = new Map<string, string>();
  const visit = (file: string): string => {
    const known = staged.get(file);
    if (known) return known;
    const body = read(file);
    if (body === undefined) throw new Error(`${ref}: missing spec ${file}`);
    files.set(file, hash(body));
    const dest = file === tree.entry ? `${side}.md` : `${file.startsWith("kinds/") ? "kinds/" : ""}${side}/d${staged.size}.md`;
    staged.set(file, dest);
    const dir = path.posix.dirname(dest);
    const lines = body.split("\n");
    const { imports, identities } = comparisonReferences(body);
    for (const line of identities) lines[line - 1] = lines[line - 1].replace(/^(\s*Rule )/, "$1" + side + ".");
    for (const use of [...imports].reverse()) {
      if (!use.target || !use.pathLine || use.pathColumn === undefined || !use.pathLength) throw new Error(`${ref}: unresolved import ${use.module}`);
      const link = decodeURIComponent(use.target.split(/[?#]/, 1)[0]);
      const rel = path.posix.join(path.posix.dirname(file), link);
      if (!link || /[\\\0]/.test(link) || path.posix.isAbsolute(link) || rel === ".." || rel.startsWith("../")) throw new Error(`${ref}: import outside the spec tree: ${use.target}`);
      const choices = (path.posix.extname(rel) ? [rel] : [rel + ".md", rel + "/index.md"]).filter((k) => read(k) !== undefined);
      if (choices.length > 1) throw new Error(`${ref}: ambiguous import ${use.target}`);
      if (!choices.length) {
        const name = /^(?:\.\/)?([a-z][A-Za-z0-9]*)(?:\.md)?$/.exec(link)?.[1] ?? rel.replace(/\.md$/, "");
        const bundled = `std/${name}.md`;
        const library = located(cwd, bundled);
        if (!fs.statSync(library, { throwIfNoEntry: false })?.isFile()) throw new Error(`${ref}: unresolved import ${use.target} in ${file}`);
        files.set(bundled, hash(fs.readFileSync(library, "utf8")));
        continue;
      }
      const target = path.posix.relative(dir, visit(choices[0]));
      const line = lines[use.pathLine - 1];
      lines[use.pathLine - 1] = line.slice(0, use.pathColumn) + JSON.stringify("./" + target) + line.slice(use.pathColumn + use.pathLength);
    }
    const location = path.join(specDir, dest);
    fs.mkdirSync(path.dirname(location), { recursive: true });
    fs.writeFileSync(location, lines.join("\n"), { flag: "wx" });
    return dest;
  };
  visit(tree.entry);
  const manifest = [...files].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([path, digest]) => ({ path, digest }));
  return { ref, revision: tree.revision, files: manifest, digest: hash(JSON.stringify([tree.entry, manifest])) };
}
