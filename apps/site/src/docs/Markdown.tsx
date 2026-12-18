/* eslint-disable @eslint-react/no-array-index-key -- Markdown is parsed once and never reorders, so a node's position is its identity. */
import { cn, focusRing } from "@repo/ui";
import { ExplainerVideo } from "../ExplainerVideo.tsx";
import type { Align, Block, Inline } from "./markdown.ts";

const linkClass = cn(focusRing, "rounded-sm text-primary underline underline-offset-4 decoration-primary/40 hover:decoration-primary");

export function Inlines({ inlines }: { readonly inlines: readonly Inline[] }) {
  return inlines.map((inline, index) => {
    switch (inline.kind) {
      case "text":
        return inline.text;
      case "code":
        return (
          <code key={index} className="rounded-sm bg-muted px-1 py-0.5 font-mono text-[0.875em]">
            {inline.text}
          </code>
        );
      case "strong":
        return (
          <strong key={index} className="font-semibold">
            <Inlines inlines={inline.children} />
          </strong>
        );
      case "em":
        return (
          <em key={index}>
            <Inlines inlines={inline.children} />
          </em>
        );
      case "del":
        return (
          <del key={index}>
            <Inlines inlines={inline.children} />
          </del>
        );
      case "link":
        return (
          <a
            key={index}
            href={inline.href}
            className={linkClass}
            {...(inline.external ? { target: "_blank", rel: "noreferrer" } : {})}
          >
            <Inlines inlines={inline.children} />
          </a>
        );
      case "image":
        return (
          <img
            key={index}
            src={inline.src}
            alt={inline.alt}
            width={inline.width}
            height={inline.height}
            loading="lazy"
            decoding="async"
            className="inline-block h-auto max-w-full align-middle"
          />
        );
      case "break":
        return <br key={index} />;
      default: {
        const _exhaustive: never = inline;
        return _exhaustive;
      }
    }
  });
}

const alignClass = (align: Align) =>
  align === "center" ? "text-center" : align === "right" ? "text-right" : "text-left";

export function CodeBlock({ text }: { readonly text: string }) {
  return (
    <pre
      className="overflow-x-auto rounded-lg border border-border bg-muted px-4 py-3 font-mono text-[0.8125rem] leading-6 text-foreground"
    >
      <code>{text}</code>
    </pre>
  );
}

export function MarkdownBlock({ block }: { readonly block: Block }) {
  switch (block.kind) {
    case "heading": {
      const Tag = block.depth <= 3 ? "h2" : "h3";
      return (
        <Tag
          id={block.slug}
          className={cn(
            "group scroll-mt-6 font-semibold tracking-tight text-foreground",
            block.depth <= 3 ? "mt-8 text-xl" : "mt-4 text-base",
          )}
        >
          <a href={`#${block.slug}`} className={cn(focusRing, "rounded-sm")}>
            <Inlines inlines={block.children} />
          </a>
        </Tag>
      );
    }
    case "paragraph":
      return (
        <p className="leading-7 text-foreground">
          <Inlines inlines={block.children} />
        </p>
      );
    case "code":
      return <CodeBlock text={block.text} />;
    case "quote":
      return (
        <blockquote className="flex flex-col gap-4 border-l-2 border-primary pl-4 text-muted-foreground">
          {block.blocks.map((child, index) => (
            <MarkdownBlock key={index} block={child} />
          ))}
        </blockquote>
      );
    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag
          start={block.ordered ? block.start : undefined}
          className={cn("flex flex-col gap-2 pl-6 marker:text-muted-foreground", block.ordered ? "list-decimal" : "list-disc")}
        >
          {block.items.map((item, index) => (
            <li key={index} className="pl-1 leading-7 [&>*+*]:mt-2">
              {item.map((child, childIndex) => (
                <MarkdownBlock key={childIndex} block={child} />
              ))}
            </li>
          ))}
        </Tag>
      );
    }
    case "table":
      return (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full border-collapse text-sm">
            <thead className="bg-muted">
              <tr>
                {block.header.map((cell, index) => (
                  <th key={index} scope="col" className={cn("px-3 py-2 font-medium text-foreground", alignClass(block.align[index] ?? null))}>
                    <Inlines inlines={cell} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="border-t border-border">
                  {row.map((cell, index) => (
                    <td key={index} className={cn("px-3 py-2 align-top leading-6", alignClass(block.align[index] ?? null))}>
                      <Inlines inlines={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "rule":
      return <hr className="border-border" />;
    case "explainer":
      return <ExplainerVideo />;
    default: {
      const _exhaustive: never = block;
      return _exhaustive;
    }
  }
}
