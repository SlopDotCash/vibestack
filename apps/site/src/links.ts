export const GITHUB_URL = "https://github.com/SlopDotCash/vibestack";
export const SKILL_URL = "https://vibestack.fun/SKILL.md";
export const SHAW_URL = "https://x.com/shawmakesmagic";
export const SLOP_LINKS = [
  { name: "Slop Tech", href: "https://slop.cash/go/vibestack/slop-tech" },
  { name: "Slop Cash", href: "https://slop.cash/go/vibestack" },
  { name: "Sloperator", href: "https://slop.cash/go/vibestack/sloperator" },
] as const;
export const EXPLAINER_ID = "explainer";
export const EXPLAINER_URL = `https://vibestack.fun/#${EXPLAINER_ID}`;

export type ThemeChoice = "light" | "dark";

export const repositoryFileUrl = (path: string): string => `${GITHUB_URL}/blob/HEAD/${path}`;
