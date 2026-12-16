import { catalogOrigin, loadLocalCatalog, loopbackOrigin } from "./response.ts";

export interface EmulatorLaunchService {
  readonly service: string;
  readonly kind: string;
  readonly port: number;
  readonly healthPath: string;
  readonly baseUrlEnv: string;
}

export interface EmulatorLaunchCatalog {
  readonly version: 1;
  readonly services: readonly EmulatorLaunchService[];
  readonly baseUrlAliases?: Readonly<Record<string, readonly string[]>>;
  readonly baseUrlPaths?: Readonly<Record<string, Readonly<Record<string, string>>>>;
}

export interface EmulatorBindings {
  readonly service: string;
  readonly origin: string;
  readonly healthUrl: string;
  readonly environment: Readonly<Record<string, string>>;
}

export interface EmulatorBindingOptions {
  readonly service: string;
  readonly baseUrl?: string;
  readonly emulatorUrl?: string;
  readonly fetchImpl?: typeof fetch;
}

function record(value: unknown, field: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Expected an object at " + field);
  return value as Record<string, unknown>;
}

function identifier(value: unknown, field: string): string {
  if (typeof value !== "string" || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/.test(value)) throw new Error("Invalid " + field);
  return value;
}

function variable(value: unknown, names: Set<string>): string {
  if (typeof value !== "string" || !/^[A-Z][A-Z0-9_]{0,119}_(?:ENDPOINT|(?:URL|ORIGIN|BASE)(?:_[A-Z0-9]+)?)$/.test(value)) {
    throw new Error("Expected an endpoint environment variable");
  }
  if (names.has(value)) throw new Error("Ambiguous endpoint variable " + value + " within one service");
  names.add(value);
  return value;
}

function suffix(value: unknown, template = false): string {
  if (template && value === "") return "";
  const path = typeof value !== "string" ? "" : template
    ? value.replace(/\{[A-Za-z][A-Za-z0-9_]*\}|(?<=[\w-])@(?=[\w-])/g, "field")
    : value;
  if (typeof value !== "string" || !/^\/(?!\/)[A-Za-z0-9._~/-]*$/.test(path) || path.split("/").some((p) => p === "." || p === "..")) {
    throw new Error("Expected an origin-relative endpoint path");
  }
  return value;
}

export function parseEmulatorLaunchCatalog(value: unknown): EmulatorLaunchCatalog {
  const catalog = record(value, "emulator catalog");
  if (catalog.version !== 1 || !Array.isArray(catalog.services)) throw new Error("Expected a version 1 emulator catalog");
  const names = new Map<string, Set<string>>();
  const services = catalog.services.map((item: unknown) => {
    const row = record(item, "services");
    const service = identifier(row.service, "service name");
    if (names.has(service)) throw new Error("Ambiguous emulator service " + service);
    const vars = new Set<string>();
    names.set(service, vars);
    const port = row.port;
    if (typeof port !== "number" || !Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid emulator port");
    return {
      service, port, kind: identifier(row.kind, "service kind"), healthPath: suffix(row.healthPath),
      baseUrlEnv: variable(row.baseUrlEnv, vars),
    };
  });
  function scoped<T>(field: string, parse: (input: unknown, vars: Set<string>) => T): Record<string, T> {
    const values = catalog[field] === undefined ? {} : record(catalog[field], field);
    return Object.fromEntries(Object.entries(values).map(([service, input]) => {
      const vars = names.get(service);
      if (!vars) throw new Error("Unknown service in " + field);
      return [service, parse(input, vars)];
    }));
  }
  const baseUrlAliases = scoped("baseUrlAliases", (aliases, vars) => {
    if (!Array.isArray(aliases)) throw new Error("Expected a list of endpoint aliases");
    return aliases.map((name: unknown) => variable(name, vars));
  });
  const baseUrlPaths = scoped("baseUrlPaths", (paths, vars) => Object.fromEntries(
    Object.entries(record(paths, "baseUrlPaths")).map(([name, path]) => [variable(name, vars), suffix(path, true)]),
  ));
  return { version: 1, services, baseUrlAliases, baseUrlPaths };
}

export function resolveEmulatorBindings(catalog: unknown, service: string, emulatorUrl?: string): EmulatorBindings {
  identifier(service, "service name");
  const { services, baseUrlAliases = {}, baseUrlPaths = {} } = parseEmulatorLaunchCatalog(catalog);
  const entry = services.find((s) => s.service === service);
  if (!entry) throw new Error("Unknown emulator service " + service);
  const origin = loopbackOrigin(emulatorUrl ?? "http://127.0.0.1:" + entry.port);
  const aliases = Object.hasOwn(baseUrlAliases, service) ? baseUrlAliases[service]! : [];
  const paths = Object.hasOwn(baseUrlPaths, service) ? baseUrlPaths[service]! : {};
  const environment = Object.fromEntries([
    ...[entry.baseUrlEnv, ...aliases].map((key) => [key, origin]),
    ...Object.entries(paths).map(([key, path]) => [key, origin + path]),
  ]);
  return { service, origin, healthUrl: origin + entry.healthPath, environment };
}

export async function discoverEmulatorBindings(options: EmulatorBindingOptions): Promise<EmulatorBindings> {
  identifier(options.service, "service name");
  if (options.emulatorUrl !== undefined) loopbackOrigin(options.emulatorUrl);
  const catalog = await loadLocalCatalog(catalogOrigin(options.baseUrl), "/api/emulators", options.fetchImpl);
  return resolveEmulatorBindings(catalog, options.service, options.emulatorUrl);
}
