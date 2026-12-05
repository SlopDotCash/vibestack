import fs from "node:fs";
import path from "node:path";
import { loadConfig } from "../config.ts";
import { heading, isKind, isStd, readSpecs, specFiles, type Rule, type Spec } from "../parse.ts";
import { citations, codeDirs, isTestFile, owner, workspacePackages, type Citation } from "../util.ts";

export type StoryCoverage = "covered" | "uncovered";

/** Canonical QA story record derived directly from `spec/**\/*.md` `## Story:` headings. */
export interface QaStory {
  /** Exact Vibestack citation identifier: `<spec-path>, "Story: Title"`. */
  id: string;
  /** Filesystem-safe deterministic slug unique within the project. */
  slug: string;
  /** Spec file path relative to project root (POSIX). */
  spec: string;
  /** Parsed spec module name. */
  specName: string;
  /** Monorepo owner directory (e.g. `apps/app`), when the spec belongs to an owner package. */
  owner?: string;
  /** Exact `##` heading title (e.g. `"Story: Say hello"`). */
  title: string;
  /** 1-based line number of the `## Story:` heading in `spec`. */
  line: number;
  /** Story prose text between the heading and its first `###` rule. */
  prose: string;
  /** All `###` rules defined under this story. */
  rules: Rule[];
  /** Spec files transitively imported by this story's spec (POSIX paths, including `std/`). */
  importedSpecs: string[];
  /** Citing implementation source files (POSIX paths relative to root). */
  srcFiles: string[];
  /** Citing test files runnable by Vitest (POSIX paths relative to root). */
  testFiles: string[];
  /** Citing QA/E2E/flow files (POSIX paths relative to root). */
  qaFiles: string[];
  /** Whether the story has at least one citing test or QA flow. */
  coverage: StoryCoverage;
}

const STORY_HEADING = /^Story:\s*/i;
const QA_FILE_PATTERN = /(?:^|\/)(?:qa|e2e|capture)\/|(?:\.qa(?:\.test)?|\.flow)\.[^/.]+$/;
const TEST_FILE_PATTERN = /\.(?:test|spec)\.[^/.]+$/;

/** Turn a spec path and story title into a filesystem-safe slug. */
export function slugifyStory(specFile: string, title: string): string {
  const specStem = specFile
    .replaceAll("\\", "/")
    .replace(/^[^/]+\//, "")
    .replace(/\.md$/i, "");
  const cleanTitle = title.replace(STORY_HEADING, "");
  const cleanPart = (value: string) => value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const left = cleanPart(specStem);
  const right = cleanPart(cleanTitle);
  return [left, right].filter(Boolean).join("--") || "story";
}

function stripLeadingCodeDir(file: string, knownDirs?: readonly string[]): string {
  if (knownDirs?.length) {
    for (const dir of knownDirs) {
      if (dir && file.startsWith(dir)) return file.slice(dir.length);
    }
  }
  return file.replace(/^(?:(?:apps|packages)\/[^/]+\/)/, "");
}

function isQaPath(file: string): boolean {
  return QA_FILE_PATTERN.test(file);
}

function isRunnableTestPath(file: string, knownDirs?: readonly string[]): boolean {
  if (/(?:^|\/)test\/drivers\//.test(file)) return false;
  const local = stripLeadingCodeDir(file, knownDirs);
  if (isTestFile(local)) return true;
  return TEST_FILE_PATTERN.test(local);
}

export function readPnpmWorkspaceDirs(root: string): string[] | undefined {
  const wsFile = path.join(root, "pnpm-workspace.yaml");
  if (!fs.existsSync(wsFile)) return undefined;
  let content: string;
  try {
    content = fs.readFileSync(wsFile, "utf8");
  } catch {
    return undefined;
  }
  const includes: string[] = [];
  const excludes: string[] = [];
  let inPackages = false;
  for (const rawLine of content.split(/\r?\n/)) {
    const noComment = rawLine.replace(/#.*$/, "");
    if (!noComment.trim()) continue;
    if (/^\s*packages\s*:\s*$/.test(noComment)) {
      inPackages = true;
      continue;
    }
    if (inPackages) {
      if (!/^\s/.test(noComment)) {
        inPackages = false;
        continue;
      }
      const itemMatch = /^\s*-\s*(.+?)\s*$/.exec(noComment);
      if (!itemMatch) continue;
      let val = itemMatch[1]!.trim();
      if ((val.startsWith("'") && val.endsWith("'")) || (val.startsWith('"') && val.endsWith('"'))) {
        val = val.slice(1, -1);
      }
      val = val.trim().replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/+$/, "");
      if (!val) continue;
      if (val.startsWith("!")) {
        const neg = val.slice(1).trim().replace(/^\.\//, "").replace(/\/+$/, "");
        if (neg) excludes.push(neg);
      } else {
        includes.push(val);
      }
    }
  }
  if (!includes.length) return undefined;

  const expand = (pattern: string): string[] => {
    try {
      const out: string[] = [];
      for (const found of fs.globSync(pattern, { cwd: root })) {
        const norm = found.split(path.sep).join("/").replace(/\/+$/, "");
        if (!norm || norm.split("/").some((seg) => seg === "node_modules" || seg === ".git")) continue;
        if (fs.statSync(path.join(root, norm), { throwIfNoEntry: false })?.isDirectory()) {
          out.push(norm);
        }
      }
      return out;
    } catch {
      return [];
    }
  };

  const excluded = new Set<string>();
  for (const pat of excludes) {
    for (const hit of expand(pat)) excluded.add(hit);
  }
  const isExcluded = (rel: string): boolean => {
    if (excluded.has(rel)) return true;
    for (const ex of excluded) {
      if (rel.startsWith(`${ex}/`)) return true;
    }
    return false;
  };

  const dirs = new Set<string>();
  for (const pat of includes) {
    for (const hit of expand(pat)) {
      if (isExcluded(hit)) continue;
      dirs.add(hit);
    }
  }
  return [...dirs].sort();
}

/** Collect root + spec-owner directories + workspace packages inside `root` without their own spec tree. */
export function discoverCodeDirs(root: string): string[] {
  const resolvedRoot = fs.realpathSync(path.resolve(root));
  const specDir = loadConfig(resolvedRoot).spec.dir;
  const dirs = new Set<string>(codeDirs(resolvedRoot));

  const tryAddDir = (directory: string) => {
    let real: string;
    try {
      real = fs.realpathSync(directory);
    } catch {
      return;
    }
    const rel = path.relative(resolvedRoot, real).split(path.sep).join("/");
    if (!rel || rel === "." || rel === ".." || rel.startsWith("../") || path.isAbsolute(rel)) return;
    if (fs.existsSync(path.join(real, specDir))) return;
    dirs.add(`${rel}/`);
  };

  try {
    for (const { directory } of workspacePackages(resolvedRoot)) {
      tryAddDir(directory);
    }
  } catch {
    // Missing or unreadable workspace package manifests fall back to standard codeDirs.
  }

  for (const rel of readPnpmWorkspaceDirs(resolvedRoot) ?? []) {
    const abs = path.join(resolvedRoot, rel);
    if (fs.existsSync(path.join(abs, "package.json"))) {
      tryAddDir(abs);
    }
  }

  return [...dirs].sort();
}

function transitiveImportedSpecs(spec: Spec, byName: Map<string, Spec>): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const visit = (current: Spec) => {
    for (const depName of [...current.imports, ...current.kinds.map((k) => k.module)]) {
      const dep = byName.get(depName);
      if (!dep || seen.has(dep.file)) continue;
      seen.add(dep.file);
      out.push(dep.file);
      visit(dep);
    }
  };
  visit(spec);
  return out.sort();
}

function indexCitations(rows: readonly Citation[]): Map<string, Set<string>> {
  const byTarget = new Map<string, Set<string>>();
  for (const row of rows) {
    const colon = row.at.lastIndexOf(":");
    const file = (colon > 0 ? row.at.slice(0, colon) : row.at).replaceAll("\\", "/");
    const key = `${row.spec}\0${row.heading}`;
    let files = byTarget.get(key);
    if (!files) {
      files = new Set();
      byTarget.set(key, files);
    }
    files.add(file);
  }
  return byTarget;
}

export interface DiscoverStoriesOptions {
  /** Optional pre-parsed specs to avoid reparsing `spec/**\/*.md` twice. */
  specs?: readonly Spec[];
  /** Optional pre-scanned citations to avoid re-reading code files twice. */
  citations?: readonly Citation[];
}

/** Spec-only story metadata (before joining with citing `src/`, `test/`, and `qa/` files). */
export type QaStorySpecBase = Omit<QaStory, "srcFiles" | "testFiles" | "qaFiles" | "coverage">;

/** Extract deterministic spec-only story records from parsed specs (sorted by `spec.file` before slug disambiguation). */
export function extractStoriesFromSpecs(root: string, specs: readonly Spec[]): QaStorySpecBase[] {
  const resolvedRoot = fs.realpathSync(path.resolve(root));
  if (!specs.length) return [];
  const orderedSpecs = [...specs].sort((a, b) => a.file.localeCompare(b.file));
  const byName = new Map(orderedSpecs.map((spec) => [spec.name, spec]));
  const emittedSlugs = new Set<string>();
  const stories: QaStorySpecBase[] = [];

  for (const spec of orderedSpecs) {
    if (isStd(spec.file) || isKind(spec)) continue;
    const specOwner = owner(resolvedRoot, spec.file);
    const importedSpecs = transitiveImportedSpecs(spec, byName);

    for (const story of spec.stories) {
      if (!STORY_HEADING.test(story.title)) continue;
      const storyRules = spec.rules.filter((rule) => rule.story === story.title);

      const baseSlug = slugifyStory(spec.file, story.title);
      let slug = baseSlug;
      if (emittedSlugs.has(slug)) {
        let suffix = 2;
        while (emittedSlugs.has(`${baseSlug}-${suffix}`)) suffix += 1;
        slug = `${baseSlug}-${suffix}`;
      }
      emittedSlugs.add(slug);

      stories.push({
        id: `${spec.file}, "${story.title}"`,
        slug,
        spec: spec.file,
        specName: spec.name,
        ...(specOwner ? { owner: specOwner } : {}),
        title: story.title,
        line: story.line,
        prose: story.prose,
        rules: storyRules,
        importedSpecs,
      });
    }
  }

  return stories.sort((a, b) => a.spec.localeCompare(b.spec) || a.line - b.line);
}

/** Join spec-only story metadata with scanned citations into full `QaStory` records. */
export function attachCitationsToStories(
  baseStories: readonly QaStorySpecBase[],
  rows: readonly Citation[],
  knownCodeDirs?: readonly string[],
): QaStory[] {
  const citedByTarget = indexCitations(rows);
  const sortedDirs = knownCodeDirs?.length
    ? [...knownCodeDirs].filter(Boolean).sort((a, b) => b.length - a.length)
    : undefined;
  return baseStories.map((story) => {
    const citingFiles = new Set<string>();
    const collect = (targetHeading: string) => {
      const files = citedByTarget.get(`${story.spec}\0${targetHeading}`);
      if (files) for (const file of files) citingFiles.add(file);
    };
    collect(story.title);
    for (const rule of story.rules) collect(heading(rule));

    const srcFiles: string[] = [];
    const testFiles: string[] = [];
    const qaFiles: string[] = [];

    for (const file of [...citingFiles].sort()) {
      const qa = isQaPath(file);
      const test = isRunnableTestPath(file, sortedDirs);
      if (qa) qaFiles.push(file);
      if (test) testFiles.push(file);
      if (!qa && !test) srcFiles.push(file);
    }

    return {
      ...story,
      srcFiles,
      testFiles,
      qaFiles,
      coverage: testFiles.length > 0 || qaFiles.length > 0 ? "covered" : "uncovered",
    };
  });
}

/**
 * Discover every `## Story:` heading across `spec/**\/*.md` and join it with all
 * citing source, test, and QA files across the root and monorepo workspace packages.
 */
export function discoverStories(root: string, options: DiscoverStoriesOptions = {}): QaStory[] {
  const resolvedRoot = fs.realpathSync(path.resolve(root));
  const specs = options.specs ?? (specFiles(resolvedRoot).length ? readSpecs(resolvedRoot) : []);
  if (!specs.length) return [];
  const baseStories = extractStoriesFromSpecs(resolvedRoot, specs);
  const dirs = discoverCodeDirs(resolvedRoot);
  const rows = options.citations ?? citations(resolvedRoot, dirs);
  return attachCitationsToStories(baseStories, rows, dirs);
}

/** Match stories by exact `id`, `slug`, `title`, or case-insensitive substring query. */
export function findStories(stories: readonly QaStory[], query: string): QaStory[] {
  const needle = query.trim();
  if (!needle) return [...stories];

  const exactId = stories.filter((story) => story.id === needle);
  if (exactId.length) return exactId;

  const exactSlug = stories.filter((story) => story.slug === needle);
  if (exactSlug.length) return exactSlug;

  const exactTitle = stories.filter((story) => story.title.toLowerCase() === needle.toLowerCase());
  if (exactTitle.length) return exactTitle;

  const lower = needle.toLowerCase();
  return stories.filter((story) =>
    story.id.toLowerCase().includes(lower)
    || story.slug.toLowerCase().includes(lower)
    || story.title.toLowerCase().includes(lower)
    || story.spec.toLowerCase().includes(lower));
}
