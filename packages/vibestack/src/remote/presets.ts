import fs from "node:fs";
import path from "node:path";
import type { CommandOverride, RemoteProject } from "./project.ts";

export interface PresetOwner { dir: string; targets: string[] }

export type TargetPresetId = "node" | "foundry" | "swift" | "kotlin";

export const TARGET_PRESETS: Readonly<Record<TargetPresetId, RemoteProject>> = {
  node: {
    setup: ["pnpm install --frozen-lockfile --prefer-offline"],
    setupInputs: ["pnpm-lock.yaml", "pnpm-workspace.yaml", "package.json", ".npmrc", "patches/**"],
    lazyOutputs: ["gen/traces/**", "**/gen/traces/**"],
    memoryGb: 6,
    cpus: 4,
  },
  foundry: {
    setup: ["forge install --no-commit"],
    setupInputs: ["foundry.toml", "remappings.txt", ".gitmodules"],
    lazyOutputs: ["out/**", "cache/**", "**/out/**", "**/cache/**", "gen/traces/**", "**/gen/traces/**"],
    provision: ["command -v forge >/dev/null || { echo 'Install prebuilt Foundry in ~/.local/bin or on PATH before running Forge' >&2; exit 1; }"],
    memoryGb: 8,
  },
  swift: {
    setup: [],
    setupInputs: ["Package.swift", "Package.resolved", "**/Package.swift"],
    lazyOutputs: [".build/**", "**/.build/**", "gen/traces/**", "**/gen/traces/**"],
    memoryGb: 6,
  },
  kotlin: {
    setup: [],
    setupInputs: ["build.gradle.kts", "build.gradle", "settings.gradle.kts", "settings.gradle", "gradle/libs.versions.toml"],
    lazyOutputs: [".gradle/**", "build/**", "**/build/**", "gen/traces/**", "**/gen/traces/**"],
    memoryGb: 6,
  },
};

function dedupConcat(lists: readonly (readonly string[] | undefined)[]): string[] | undefined {
  let sawAny = false;
  const seen = new Set<string>();
  const out: string[] = [];
  for (const list of lists) {
    if (list === undefined) continue;
    sawAny = true;
    for (const item of list) {
      if (!seen.has(item)) {
        seen.add(item);
        out.push(item);
      }
    }
  }
  return sawAny ? out : undefined;
}

function maxPositive(values: readonly (number | undefined)[]): number | undefined {
  let best: number | undefined;
  for (const value of values) {
    if (value !== undefined) best = best === undefined ? value : Math.max(best, value);
  }
  return best;
}

/** Union-merge target preset layers: deduplicates string arrays and takes `Math.max` for memory/cpus. */
export function mergePresetLayers(layers: readonly RemoteProject[]): RemoteProject {
  if (layers.length === 0) return {};
  const merged: RemoteProject = {};
  const memoryGb = maxPositive(layers.map((layer) => layer.memoryGb));
  if (memoryGb !== undefined) merged.memoryGb = memoryGb;
  const cpus = maxPositive(layers.map((layer) => layer.cpus));
  if (cpus !== undefined) merged.cpus = cpus;

  const listKeys = ["include", "outputs", "lazyOutputs", "env", "setup", "setupInputs", "provision", "provisionInputs", "start"] as const;
  for (const key of listKeys) {
    const combined = dedupConcat(layers.map((layer) => layer[key]));
    if (combined !== undefined) merged[key] = combined;
  }

  const commands: Record<string, CommandOverride> = {};
  for (const layer of layers) {
    for (const [name, override] of Object.entries(layer.commands ?? {})) {
      commands[name] = { ...commands[name], ...override };
    }
  }
  if (Object.keys(commands).length > 0) merged.commands = commands;
  return merged;
}

const languagePreset = new Map<string, TargetPresetId>([
  ["vibelang", "node"], ["ts", "node"], ["solidity", "foundry"], ["swift", "swift"], ["kotlin", "kotlin"],
]);

function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : undefined;
}

function readVibestackJson(root: string): Record<string, unknown> | undefined {
  try {
    return record(JSON.parse(fs.readFileSync(path.join(root, "vibestack.json"), "utf8")));
  } catch {
    return undefined;
  }
}

export function detectTargetPresets(root: string, resolved?: PresetOwner[]): RemoteProject {
  const resolvedRoot = path.resolve(root);
  const detected = new Set<TargetPresetId>();
  const inspectDir = (dir: string) => {
    if (fs.existsSync(path.join(dir, "package.json")) || fs.existsSync(path.join(dir, "pnpm-lock.yaml"))) detected.add("node");
    if (fs.existsSync(path.join(dir, "foundry.toml"))) detected.add("foundry");
    if (fs.existsSync(path.join(dir, "Package.swift"))) detected.add("swift");
    if (["build.gradle.kts", "build.gradle", "settings.gradle.kts", "settings.gradle"].some((f) => fs.existsSync(path.join(dir, f)))) {
      detected.add("kotlin");
    }
  };

  inspectDir(resolvedRoot);
  for (const owner of resolved ?? []) {
    if (owner.dir) inspectDir(path.join(resolvedRoot, owner.dir));
    for (const lang of owner.targets) {
      const preset = languagePreset.get(lang);
      if (preset) detected.add(preset);
    }
  }
  const config = readVibestackJson(resolvedRoot);
  const defaultLang = record(config?.defaults)?.lang;
  if (typeof defaultLang === "string") {
    const preset = languagePreset.get(defaultLang);
    if (preset) detected.add(preset);
  }
  const owners = record(record(config?.spec)?.owners) ?? {};
  for (const entry of Object.values(owners)) {
    const owner = record(entry);
    const dir = typeof entry === "string" ? entry : owner?.dir;
    if (typeof dir !== "string" || path.isAbsolute(dir)) continue;
    const ownerDir = path.resolve(resolvedRoot, dir);
    if (ownerDir !== resolvedRoot && !ownerDir.startsWith(`${resolvedRoot}${path.sep}`)) continue;
    inspectDir(ownerDir);
    const langs: unknown[] = [owner?.lang, ...(Array.isArray(owner?.targets) ? owner.targets : [])];
    for (const lang of langs) {
      const preset = typeof lang === "string" ? languagePreset.get(lang) : undefined;
      if (preset) detected.add(preset);
    }
  }

  const order: readonly TargetPresetId[] = ["node", "foundry", "swift", "kotlin"];
  return mergePresetLayers(order.filter((id) => detected.has(id)).map((id) => TARGET_PRESETS[id]));
}

/** Build the detected defaults, saved fallback and checked-out project's overrides in ascending precedence. */
export function resolveProjectLayers(
  root: string,
  fallback?: RemoteProject | null,
  committed?: RemoteProject | null,
  defaultProvision?: (root: string) => readonly string[],
  owners?: PresetOwner[],
): RemoteProject[] {
  const preset = detectTargetPresets(root, owners);
  if (defaultProvision && fallback?.provision === undefined && committed?.provision === undefined) {
    preset.provision = dedupConcat([preset.provision, defaultProvision(root)]);
  }
  return [
    ...(Object.keys(preset).length > 0 ? [preset] : []),
    ...(fallback ? [fallback] : []),
    ...(committed ? [committed] : []),
  ];
}
