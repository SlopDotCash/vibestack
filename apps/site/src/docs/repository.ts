import { GITHUB_URL } from "../studioData.ts";

const ROOT = "../../../../";

const TEXTS = import.meta.glob<string>(
  [
    "../../../../{README,SPEC,AGENTS}.md",
    "../../../../examples/order/spec/{index.md,lock.json}",
    "../../../../examples/order/src/app.vibe",
    "../../../../examples/order/test/app.test.vibe",
  ],
  { query: "?raw", import: "default", eager: true },
);

const ASSETS = import.meta.glob<string>("../../../../.github/assets/*", { query: "?url", import: "default", eager: true });

export function repositoryText(path: string): string {
  const text = TEXTS[`${ROOT}${path}`];
  if (text === undefined) throw new Error(`The site does not bundle ${path}`);
  return text;
}

export const repositoryFileUrl = (path: string): string => `${GITHUB_URL}/blob/HEAD/${path}`;

export const repositoryAssetUrl = (path: string): string =>
  ASSETS[`${ROOT}${path}`] ?? `https://raw.githubusercontent.com/lalalune/vibestack/HEAD/${path}`;
