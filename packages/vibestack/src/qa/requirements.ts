import type { ModuleDeclarations } from "../gen/declarations.ts";
import { heading, readSpecs, type Spec } from "../parse.ts";
import { dependencies, ruleMeaning } from "../review.ts";
import { digest, owner } from "../util.ts";

export function requirementsOf(root: string, specs: readonly Spec[] = readSpecs(root)) {
  return specs.map((spec) => ({
    file: spec.file, name: spec.name, owner: owner(root, spec.file) || ".",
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
  }));
}

export function describeModules(models: ReadonlyMap<string, { declarations: ModuleDeclarations }>) {
  return Object.fromEntries(Array.from(models, ([name, { declarations }]) => [
    name, { ...declarations, foreignTypes: [...declarations.foreignTypes] },
  ]));
}

export type Requirements = ReturnType<typeof requirementsOf>;
export type Descriptors = ReturnType<typeof describeModules>;
