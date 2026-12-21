import type { ModuleDeclarations } from "../gen/declarations.ts";
import { heading, readSpecs, type Spec } from "../parse.ts";
import { dependencies, ruleMeaning } from "../review.ts";
import { digest, owner } from "../util.ts";

export function immutable<T>(item: T): T {
  if (item && typeof item === "object" && !Object.isFrozen(item)) {
    for (const value of Object.values(item)) immutable(value);
    Object.freeze(item);
  }
  return item;
}

function project(spec: Spec, specs: readonly Spec[], dir: string) {
  return {
    file: spec.file, name: spec.name, owner: dir,
    imports: spec.imports, uses: spec.uses, links: spec.links,
    stories: spec.stories.map(({ title, line }) => ({ title, line })),
    rules: spec.rules.map((rule) => ({
      ...ruleMeaning(spec, rule, specs),
      story: rule.story, key: rule.key, heading: heading(rule), line: rule.line, definitions: rule.defs,
      quint: rule.code.trim(), narrative: digest(rule.prose),
      dependencies: dependencies(spec, rule, specs).map((dep) => ({
        file: dep.spec.file, key: dep.rule.key, names: [...dep.names],
      })),
    })),
  };
}

type Requirement = ReturnType<typeof project>;
const recent: Map<string, Requirement>[] = [];

export function requirementsOf(root: string, specs: readonly Spec[] = readSpecs(root)) {
  const owners = specs.map((spec) => owner(root, spec.file) || ".");
  const keys = new Map<string, string>();
  for (const [i, spec] of specs.entries()) {
    const imports = [...spec.uses, ...spec.kinds].map((item) => keys.get(item.module));
    if (keys.has(spec.name) || imports.includes(undefined)) {
      const fresh = structuredClone(specs);
      return immutable(fresh.map((s, j) => project(s, fresh, owners[j])));
    }
    keys.set(spec.name, digest(JSON.stringify([root, owners[i], spec, imports])));
  }

  const next = new Map<string, Requirement>();
  let fresh: readonly Spec[] | undefined;
  const rows = specs.map((spec, i) => {
    const key = keys.get(spec.name)!;
    let row = recent[0]?.get(key) ?? recent[1]?.get(key);
    if (!row) {
      fresh ??= structuredClone(specs);
      row = immutable(project(fresh[i], fresh, owners[i]));
    }
    next.set(key, row);
    return row;
  });
  recent.unshift(next);
  if (recent.length > 2) recent.pop();
  return immutable(rows);
}

export function describeModules(models: ReadonlyMap<string, { declarations: ModuleDeclarations }>) {
  return Object.fromEntries(Array.from(models, ([name, { declarations }]) => [
    name, { ...declarations, foreignTypes: [...declarations.foreignTypes] },
  ]));
}

export type Requirements = ReturnType<typeof requirementsOf>;
export type Descriptors = ReturnType<typeof describeModules>;
