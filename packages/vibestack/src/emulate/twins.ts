import { catalogOrigin, loadLocalCatalog } from "./response.ts";

export interface WebsiteTwin {
  readonly id: string;
  readonly title: string;
  readonly path: string;
  readonly apiPath: string;
  readonly actions: readonly string[];
  readonly readOnly?: boolean;
  readonly search?: { readonly label: string; readonly field: string };
}

export interface WebsiteTwinCatalog {
  readonly version: 1;
  readonly sites: readonly WebsiteTwin[];
}

export interface WebsiteTwinTarget extends WebsiteTwin {
  readonly url: string;
  readonly stateUrl: string;
  readonly actionsUrl: string;
  readonly resetUrl: string;
}

export interface WebsiteTwinDiscovery extends WebsiteTwinCatalog {
  readonly origin: string;
  readonly run: string;
  readonly sites: readonly WebsiteTwinTarget[];
}

export interface WebsiteTwinOptions {
  readonly baseUrl?: string;
  readonly run?: string;
  readonly site?: string;
  readonly fetchImpl?: typeof fetch;
}

export interface WebsiteTaskStatus {
  readonly instruction: string;
  readonly requiresConfirmation: boolean;
  readonly completed: boolean;
}

export interface WebsiteTask extends WebsiteTaskStatus {
  readonly id: string;
  readonly title: string;
  readonly url: string;
  readonly readOnly: boolean;
}

export interface WebsiteTaskDiscovery extends WebsiteTwinDiscovery {
  readonly tasks: readonly WebsiteTask[];
}

export const isWebsiteTwinName = (name: unknown): name is string =>
  typeof name === "string" && /^[a-zA-Z0-9_-]{1,64}$/.test(name);

function localPath(value: unknown, field: string): string {
  if (
    typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")
    || /[\\?#%\s\p{Cc}]/u.test(value)
    || new URL(value, "http://127.0.0.1").pathname !== value
  ) {
    throw new Error(`Twin catalog ${field} must be an origin-relative path without a query or fragment`);
  }
  return value;
}

export function parseWebsiteTaskStatus(value: unknown): WebsiteTaskStatus {
  if (
    !value || typeof value !== "object" || !("instruction" in value) || typeof value.instruction !== "string"
    || !value.instruction.trim() || /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(value.instruction)
    || !("requiresConfirmation" in value) || typeof value.requiresConfirmation !== "boolean"
    || !("completed" in value) || typeof value.completed !== "boolean"
  ) throw new Error("Expected a website task instruction, confirmation requirement and completion status");
  return { instruction: value.instruction, requiresConfirmation: value.requiresConfirmation, completed: value.completed };
}

export async function discoverWebsiteTasks(options: WebsiteTwinOptions = {}): Promise<WebsiteTaskDiscovery> {
  const { site, ...shared } = options;
  if (site !== undefined && !isWebsiteTwinName(site)) throw new Error("Invalid twin site name");
  const catalog = await discoverWebsiteTwins({ ...shared, run: shared.run ?? "default" });
  const sites = catalog.sites.filter((s) => site === undefined || s.id === site);
  if (!sites.length) throw new Error("Unknown twin site " + site);
  const { origin, run } = catalog;
  const raw = await loadLocalCatalog(origin, "/api/tasks", shared.fetchImpl, run);
  if (
    !raw || typeof raw !== "object" || !("version" in raw) || raw.version !== 1
    || !("run" in raw) || raw.run !== run || !("tasks" in raw) || !Array.isArray(raw.tasks)
    || raw.tasks.length !== catalog.sites.length
  ) throw new Error("Expected one version 1 task per website for the requested run");
  const byId = new Map<string, unknown>();
  const rows: readonly unknown[] = raw.tasks;
  for (const item of rows) {
    if (!item || typeof item !== "object" || !("id" in item) || !isWebsiteTwinName(item.id) || byId.has(item.id)) {
      throw new Error("Expected unique website task names");
    }
    byId.set(item.id, item);
  }
  const tasks = catalog.sites.map(({ id, title, url, readOnly = false }): WebsiteTask => {
    const item = byId.get(id);
    if (
      !item || typeof item !== "object" || !("title" in item) || item.title !== title
      || !("startPath" in item) || typeof item.startPath !== "string" || origin + item.startPath !== url
      || ("readOnly" in item && item.readOnly !== readOnly)
    ) throw new Error("Website task does not match catalog for " + id);
    const status = parseWebsiteTaskStatus(item);
    if (readOnly && status.requiresConfirmation) throw new Error("Read-only website task cannot require confirmation");
    return { id, title, url, readOnly, ...status };
  });
  return { ...catalog, sites, tasks: tasks.filter((t) => site === undefined || t.id === site) };
}

function searchControl(value: unknown, field: string): WebsiteTwin["search"] {
  if (value === undefined) return;
  if (
    !value || typeof value !== "object" || !("field" in value) || !isWebsiteTwinName(value.field)
    || !("label" in value) || typeof value.label !== "string" || !value.label.trim() || /[\p{Cc}\p{Cf}]/u.test(value.label)
  ) {
    throw new Error(`Twin catalog ${field}.search requires a field name and an accessible label`);
  }
  return { label: value.label, field: value.field };
}

export function parseWebsiteTwinCatalog(raw: unknown): WebsiteTwinCatalog {
  if (
    !raw || typeof raw !== "object" || !("version" in raw) || raw.version !== 1
    || !("sites" in raw) || !Array.isArray(raw.sites) || raw.sites.length === 0
  ) {
    throw new Error("Expected a version 1 twin catalog with a non-empty sites array");
  }
  const ids = new Set<string>();
  const sites = raw.sites.map((item: unknown, index: number): WebsiteTwin => {
    const field = `sites[${index}]`;
    if (!item || typeof item !== "object" || !("id" in item) || !isWebsiteTwinName(item.id) || ids.has(item.id)) {
      throw new Error(`Twin catalog ${field}.id must be a unique site name`);
    }
    ids.add(item.id);
    if (!("title" in item) || typeof item.title !== "string" || !item.title.trim() || /[\p{Cc}\p{Cf}]/u.test(item.title)) {
      throw new Error(`Twin catalog ${field}.title must be a non-empty label`);
    }
    if (
      !("actions" in item) || !Array.isArray(item.actions) || !item.actions.every(isWebsiteTwinName)
      || new Set(item.actions).size !== item.actions.length
    ) {
      throw new Error(`Twin catalog ${field}.actions must be a list of unique action names`);
    }
    const search = searchControl("search" in item ? item.search : undefined, field);
    const readOnly = "readOnly" in item ? item.readOnly : undefined;
    if (readOnly !== undefined && typeof readOnly !== "boolean") {
      throw new Error(`Twin catalog ${field}.readOnly must be a boolean`);
    }
    return {
      id: item.id,
      title: item.title,
      path: localPath("path" in item && item.path, `${field}.path`),
      apiPath: localPath("apiPath" in item && item.apiPath, `${field}.apiPath`),
      actions: item.actions,
      ...(readOnly === undefined ? {} : { readOnly }),
      ...(search && { search }),
    };
  });
  return { version: 1, sites };
}

export async function discoverWebsiteTwins(options: WebsiteTwinOptions = {}): Promise<WebsiteTwinDiscovery> {
  const origin = catalogOrigin(options.baseUrl);
  const run = options.run ?? "default";
  if (!isWebsiteTwinName(run)) throw new Error("Twin run must contain 1–64 letters, digits, underscores or hyphens");
  if (options.site !== undefined && !isWebsiteTwinName(options.site)) throw new Error("Invalid twin site name");

  const raw = await loadLocalCatalog(origin, "/api/catalog", options.fetchImpl, options.run);
  const catalog = parseWebsiteTwinCatalog(raw);
  const sites = catalog.sites.filter((site) => options.site === undefined || site.id === options.site);
  if (sites.length === 0) throw new Error(`Unknown twin site "${options.site}"`);
  return {
    version: 1,
    origin,
    run,
    sites: sites.map((site) => {
      const api = origin + site.apiPath.replace(/\/$/, "");
      return {
        ...site,
        url: `${origin}${site.path}?run=${run}`,
        stateUrl: `${api}/state?run=${run}`,
        actionsUrl: `${api}/actions?run=${run}`,
        resetUrl: `${api}/reset?run=${run}`,
      };
    }),
  };
}
