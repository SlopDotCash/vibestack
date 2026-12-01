import { Lexer, type MarkedToken, type Tokens } from "marked";

export type { MarkedToken };

export type Inline =
  | { readonly kind: "text"; readonly text: string }
  | { readonly kind: "code"; readonly text: string }
  | { readonly kind: "strong" | "em" | "del"; readonly children: readonly Inline[] }
  | { readonly kind: "link"; readonly href: string; readonly external: boolean; readonly children: readonly Inline[] }
  | { readonly kind: "image"; readonly src: string; readonly alt: string }
  | { readonly kind: "break" };

export type Align = "left" | "center" | "right" | null;

export type Block =
  | { readonly kind: "heading"; readonly depth: number; readonly slug: string; readonly children: readonly Inline[] }
  | { readonly kind: "paragraph"; readonly children: readonly Inline[] }
  | { readonly kind: "code"; readonly lang: string; readonly text: string }
  | { readonly kind: "quote"; readonly blocks: readonly Block[] }
  | { readonly kind: "list"; readonly ordered: boolean; readonly start: number; readonly items: readonly (readonly Block[])[] }
  | {
      readonly kind: "table";
      readonly align: readonly Align[];
      readonly header: readonly (readonly Inline[])[];
      readonly rows: readonly (readonly (readonly Inline[])[])[];
    }
  | { readonly kind: "rule" };

export interface Target {
  readonly href: string;
  readonly external: boolean;
}

export interface Resolve {
  readonly link: (href: string) => Target;
  readonly image: (src: string) => string;
}

const NAMED_ENTITIES: Readonly<Record<string, string>> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00a0",
  copy: "©",
  mdash: "—",
  ndash: "–",
  hellip: "…",
  larr: "←",
  rarr: "→",
  times: "×",
  middot: "·",
};

function decoded(text: string): string {
  return text.replace(/&(?:#(\d{1,7})|#[xX]([\da-fA-F]{1,6})|([A-Za-z][A-Za-z\d]{1,31}));/g, (entity, decimal?: string, hex?: string, name?: string) => {
    if (name === undefined) {
      const point = decimal === undefined ? Number.parseInt(hex ?? "", 16) : Number(decimal);
      return point > 0 && point <= 0x10ffff && (point < 0xd800 || point > 0xdfff) ? String.fromCodePoint(point) : "\ufffd";
    }
    const character = NAMED_ENTITIES[name];
    if (character === undefined) throw new Error(`The docs site does not decode ${entity}: write the character itself`);
    return character;
  });
}

export function slugOf(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .trim()
    .replace(/\s/g, "-");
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
        default:
          return plainText(inline.children);
      }
    })
    .join("");
}

const tokensOf = (tokens: readonly unknown[] | undefined): readonly MarkedToken[] =>
  (tokens ?? []) as readonly MarkedToken[];

function inlines(tokens: readonly MarkedToken[], resolve: Resolve): Inline[] {
  return tokens.flatMap((token): Inline[] => {
    switch (token.type) {
      case "text":
        return token.tokens ? inlines(tokensOf(token.tokens), resolve) : [{ kind: "text", text: decoded(token.text) }];
      case "escape":
        return [{ kind: "text", text: token.text }];
      case "codespan":
        return [{ kind: "code", text: token.text }];
      case "strong":
      case "em":
      case "del":
        return [{ kind: token.type, children: inlines(tokensOf(token.tokens), resolve) }];
      case "link":
        return [{ kind: "link", ...resolve.link(decoded(token.href)), children: inlines(tokensOf(token.tokens), resolve) }];
      case "image":
        return [{ kind: "image", src: resolve.image(decoded(token.href)), alt: decoded(token.text) }];
      case "br":
        return [{ kind: "break" }];
      case "html":
        return /^<br\s*\/?>$/i.test(token.text.trim()) ? [{ kind: "break" }] : [];
      default:
        return [];
    }
  });
}

const UNRESOLVED: Resolve = { link: (href) => ({ href, external: true }), image: (src) => src };

export const headingSlug = (heading: Tokens.Heading): string => slugOf(plainText(inlines(tokensOf(heading.tokens), UNRESOLVED)));

export function toBlocks(tokens: readonly MarkedToken[], resolve: Resolve): Block[] {
  return tokens.flatMap((token): Block[] => {
    switch (token.type) {
      case "heading":
        return [{ kind: "heading", depth: token.depth, slug: headingSlug(token), children: inlines(tokensOf(token.tokens), resolve) }];
      case "paragraph":
        return [{ kind: "paragraph", children: inlines(tokensOf(token.tokens), resolve) }];
      case "text":
        return [{ kind: "paragraph", children: inlines([token], resolve) }];
      case "code":
        return [{ kind: "code", lang: token.lang ?? "", text: token.text }];
      case "blockquote":
        return [{ kind: "quote", blocks: toBlocks(tokensOf(token.tokens), resolve) }];
      case "list":
        return [{
          kind: "list",
          ordered: token.ordered,
          start: token.start === "" ? 1 : token.start,
          items: token.items.map((item) => toBlocks(tokensOf(item.tokens), resolve)),
        }];
      case "table":
        return [{
          kind: "table",
          align: token.align,
          header: token.header.map((cell) => inlines(tokensOf(cell.tokens), resolve)),
          rows: token.rows.map((row) => row.map((cell) => inlines(tokensOf(cell.tokens), resolve))),
        }];
      case "hr":
        return [{ kind: "rule" }];
      default:
        return [];
    }
  });
}

export function lex(markdown: string): readonly MarkedToken[] {
  return tokensOf(Lexer.lex(markdown));
}
