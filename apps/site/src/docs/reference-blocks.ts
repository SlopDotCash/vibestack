import type { Block, Inline } from "virtual:docs-data";

export const text = (value: string): Inline => ({ kind: "text", text: value });
export const code = (value: string): Inline => ({ kind: "code", text: value });
export const link = (label: string, href: string): Inline => ({
  kind: "link", children: [text(label)], href, external: href.startsWith("https://"),
});
export const paragraph = (...children: Inline[]): Block => ({ kind: "paragraph", children });
export const lines = (value: string, lang: string): Block => ({ kind: "code", lang, text: value });
export const table = (header: string[], rows: Inline[][][]): Block => ({
  kind: "table", align: header.map(() => "left"), header: header.map((cell) => [text(cell)]), rows,
});
