import type { Align, Block, Inline } from "virtual:docs-data";

export type { Align, Block, Inline };

export interface Target {
  readonly href: string;
  readonly external: boolean;
}

export interface Resolve {
  readonly link: (href: string) => Target;
  readonly image: (src: string) => { readonly src: string; readonly width?: number; readonly height?: number };
}

export function slugOf(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .trim()
    .replace(/\s/g, "-");
}

/** A slugger for one page: the first heading keeps its slug, later headings that slug alike get `-1`, `-2`, ... as on GitHub. */
export function slugger(): (base: string) => string {
  const used = new Set<string>();
  return (base) => {
    let slug = base;
    for (let n = 1; used.has(slug); n++) slug = `${base}-${n}`;
    used.add(slug);
    return slug;
  };
}

export function plainText(inlines: readonly Inline[]): string {
  return inlines
    .map((inline) => {
      switch (inline.kind) {
        case "text":
        case "code":
          return inline.text;
        case "image":
          return inline.alt;
        case "break":
          return " ";
        case "del":
        case "em":
        case "link":
        case "strong":
          return plainText(inline.children);
      }
    })
    .join("");
}
