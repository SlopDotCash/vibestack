import type { DocPage } from "virtual:docs-data";
import type { PreviewManifest } from "./preview-page.ts";

export interface ReferenceDoc extends DocPage {
  readonly letters?: readonly string[];
  readonly previews?: PreviewManifest;
}

export const home = "/docs/reference";
export const directory = home + "/index-";
export const components = home + "/components";
export const checkout = home + "/checkout";
export const declarationRoute = /^\/docs\/reference\/[a-z0-9-]{1,118}--[a-f0-9]{16}$/;
export const bucket = (name: string) => /^[a-z0-9]/i.test(name) ? name[0].toLowerCase() : "other";

export function searchBucket(name: string, letters: readonly string[]) {
  const letter = bucket(name);
  return letters.includes(letter) ? letter : undefined;
}

export interface SearchEntry {
  readonly label: string;
  readonly path: string;
  readonly from: string;
  readonly kind: string;
}

export function searchEntries(value: unknown, letter: string): SearchEntry[] {
  if (!Array.isArray(value) || !value.every((item: unknown) => {
    if (!item || typeof item !== "object") return false;
    const row = item as Partial<SearchEntry>;
    return typeof row.path === "string" && declarationRoute.test(row.path)
      && typeof row.label === "string" && bucket(row.label) === letter
      && typeof row.from === "string" && typeof row.kind === "string";
  })) throw new Error("Invalid search results");
  return value as SearchEntry[];
}

export function referencePayload(path: string, raw: string | undefined): readonly ReferenceDoc[] {
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== "object") throw new Error("Invalid reference page");
  const page = parsed as Partial<ReferenceDoc>;
  if (page.file !== "reference" || page.path !== path.replace(/\/+$/, "") || !Array.isArray(page.blocks)
    || !Array.isArray(page.title) || !Array.isArray(page.sections) || typeof page.label !== "string"
    || typeof page.slug !== "string") throw new Error("Wrong reference page");
  if (page.path === home && (!Array.isArray(page.letters) ||
    !page.letters.every((letter: unknown) => typeof letter === "string" && /^(?:[a-z0-9]|other)$/.test(letter)))) {
    throw new Error("Invalid search directory");
  }
  if ((page.path === components) !== Boolean(page.previews) || (page.previews && (!Array.isArray(page.previews.stories) ||
    !page.previews.stories.every((entry) => /^ui-[a-z0-9-]+--[a-z0-9-]+$/.test(entry.id)
      && /^[a-f0-9]{64}$/.test(entry.hash) && entry.asset === "/component-previews/" + entry.id + "-" + entry.hash + ".html")))) {
    throw new Error("Invalid component preview");
  }
  return [page as ReferenceDoc];
}
