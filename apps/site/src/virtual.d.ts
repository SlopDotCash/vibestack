declare module "virtual:docs-data" {
  export type DocFile = "README.md" | "SPEC.md" | "examples/order/src/app.vibe" | "reference";

  export type Inline =
    | { readonly kind: "text"; readonly text: string }
    | { readonly kind: "code"; readonly text: string }
    | { readonly kind: "strong" | "em" | "del"; readonly children: readonly Inline[] }
    | { readonly kind: "link"; readonly href: string; readonly external: boolean; readonly children: readonly Inline[] }
    | { readonly kind: "image"; readonly src: string; readonly alt: string; readonly width?: number; readonly height?: number }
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
    | { readonly kind: "rule" }
    | { readonly kind: "explainer" };

  export interface DocSection {
    readonly slug: string;
    readonly label: string;
  }

  export interface DocNavPage {
    readonly path: string;
    readonly file: DocFile;
    readonly slug: string;
    readonly label: string;
    readonly sections: readonly DocSection[];
  }

  export interface DocNavGroup {
    readonly label: string;
    readonly pages: readonly DocNavPage[];
  }

  export interface DocPage extends DocNavPage {
    readonly title: readonly Inline[];
    readonly blocks: readonly Block[];
  }

  export interface DocGroup {
    readonly label: string;
    readonly pages: readonly DocPage[];
  }

  export interface PipelineExcerpt {
    readonly id: string;
    readonly label: string;
    readonly caption: string;
    readonly file: string;
    readonly text: string;
  }

  export interface StageRow {
    readonly stage: readonly Inline[];
    readonly checks: readonly Inline[];
    readonly skipped: readonly Inline[];
  }

  export interface ReliesChain {
    readonly nodes: readonly (readonly string[])[];
    readonly links: readonly string[];
  }

  export const DOC_PAGES: readonly DocPage[];
  export const DOC_GROUPS: readonly DocGroup[];
  export const PIPELINE: readonly PipelineExcerpt[];
  export const STAGES: readonly StageRow[];
  export const RELIES: ReliesChain;
}

declare module "virtual:docs-nav" {
  import type { DocNavGroup, DocNavPage, PipelineExcerpt, ReliesChain, StageRow } from "virtual:docs-data";

  export const DOC_NAV_GROUPS: readonly DocNavGroup[];
  export const HAS_REFERENCE: boolean;
  export const DOC_NAV_ORDER: readonly DocNavPage[];
  export const PIPELINE: readonly PipelineExcerpt[];
  export const STAGES: readonly StageRow[];
  export const RELIES: ReliesChain;
}

declare module "virtual:docs-file/README.md" {
  import type { DocPage } from "virtual:docs-data";

  export const DOC_FILE_PAGES: readonly DocPage[];
}

declare module "virtual:docs-file/examples/order/src/app.vibe" {
  import type { DocPage } from "virtual:docs-data";

  export const DOC_FILE_PAGES: readonly DocPage[];
}

declare module "virtual:docs-file/SPEC.md" {
  import type { DocPage } from "virtual:docs-data";

  export const DOC_FILE_PAGES: readonly DocPage[];
}

declare module "virtual:order-quint" {
  import type { ruleTokens } from "vibestack/formal";

  export interface ExtractedQuintRule {
    readonly kind: "transition" | "always" | "sometimes";
    readonly quint: string;
    readonly heading: string;
    readonly story: string;
    readonly name: string;
    readonly definitions: readonly string[];
    readonly tokens: ReturnType<typeof ruleTokens>;
  }

  export const ORDER_QUINT_RULES: Readonly<Record<string, ExtractedQuintRule>>;
}
