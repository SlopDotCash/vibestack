// spec/index.md, "Story: Preview the app"
import fs from "node:fs";
import path from "node:path";
import { EXPOSURE, accepts, appDirAt, lanAddresses } from "../../vibestack/src/device.ts";
import { packageScripts } from "../../vibestack/src/util.ts";

type NonEmpty<T> = readonly [T, ...T[]];

/** A device the app can be opened on, and the project's command that opens it there. */
export interface DeviceCommand { readonly device: "phone" | "ios" | "android"; readonly command: string }

/** Where a phone, simulator or emulator opens the project's app, as Studio found it answering. */
export interface DeviceView {
  /** The app on this computer, when one of the project's apps answers here. */
  readonly local?: string;
  /** The app on this computer's networks, when it answers there: a phone on the same Wi-Fi opens the first. */
  readonly network?: { readonly urls: NonEmpty<string>; readonly warning: string };
  /** What serves the app to each device, when the project has `pnpm cli`: a phone's only while it is not on the network, and a simulator's on the server already there while it is. */
  readonly commands: readonly DeviceCommand[];
}

interface Served { readonly dir: string; readonly local: string; readonly network: readonly string[] }

const VITE_PORT = 5173;
const PORTS_TRIED = 20;
const DEFAULT_APP = "apps/app";

const realDir = (dir: string) => { try { return fs.realpathSync(dir); } catch { return undefined; } };
const inside = (root: string, dir: string) => { const relative = path.relative(root, dir); return !path.isAbsolute(relative) && relative.split(path.sep)[0] !== ".."; };

async function servedAt(root: string, port: number): Promise<Served | undefined> {
  if (!(await accepts("localhost", port))) return undefined;
  for (const protocol of ["http", "https"]) {
    const at = (host: string) => `${protocol}://${host}:${String(port)}/`;
    const answered = await appDirAt(at("localhost"));
    const dir = answered === undefined ? undefined : realDir(answered);
    if (dir === undefined || !inside(root, dir)) continue;
    const network = await Promise.all(lanAddresses().map(async (address) => ((await appDirAt(at(address))) === answered ? [at(address)] : [])));
    return { dir, local: at("localhost"), network: network.flat() };
  }
  return undefined;
}

/** Where an app of `project` answers, on Vite's ports or at `started`, the address of the app Studio runs. */
export async function deviceView(project: string, started?: string): Promise<DeviceView> {
  const root = realDir(project) ?? project;
  const tried = Array.from({ length: PORTS_TRIED }, (_, offset) => VITE_PORT + offset);
  const ports = [...new Set([...(started === undefined ? [] : [Number(new URL(started).port)]), ...tried])];
  const found = (await Promise.all(ports.map((port) => servedAt(root, port)))).filter((served) => served !== undefined);
  const shared = found.find((served) => served.network.length > 0);
  const app = found.find((served) => served.network.length === 0) ?? shared;
  const served = shared ?? app;
  const named = served === undefined ? DEFAULT_APP : path.relative(root, served.dir) || ".";
  const chosen = named === DEFAULT_APP ? "" : ` --app ${named}`;
  const simulated = shared === undefined ? ` --host 127.0.0.1${chosen}` : `${chosen} --port ${new URL(shared.local).port}`;
  const commands: DeviceCommand[] = packageScripts(root).cli === undefined ? [] : [
    ...(shared === undefined ? [{ device: "phone" as const, command: `pnpm cli device${chosen}` }] : []),
    ...(process.platform === "darwin" ? [{ device: "ios" as const, command: `pnpm cli device --ios${simulated}` }] : []),
    { device: "android", command: `pnpm cli device --android${simulated}` },
  ];
  const [first, ...more] = shared?.network ?? [];
  return {
    ...(app === undefined ? {} : { local: app.local }),
    ...(first === undefined ? {} : { network: { urls: [first, ...more], warning: EXPOSURE } }),
    commands,
  };
}
