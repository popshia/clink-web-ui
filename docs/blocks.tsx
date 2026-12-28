/* The parts that the documentation pages are made of. */
import * as React from "react";
import { Source } from "@storybook/addon-docs/blocks";
import { NAVIGATE_URL } from "storybook/internal/core-events";
import { addons } from "storybook/preview-api";
import { useToolbar } from "../.storybook/globals.js";
import { cn } from "../src/lib/cn.js";
import { slug } from "./guidance.js";

// Storybook gives plain elements its own look. This class keeps it away.
const plain = "sb-unstyled";

const link =
  "rounded-xs text-text-link underline decoration-border-strong underline-offset-3 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus";

/** A link to another page of this site (`?path=…`) or to another site. */
export function Link({ href = "", className, ...props }: React.ComponentProps<"a">) {
  const onThisSite = href.startsWith("?path=");
  return (
    <a
      href={onThisSite ? `./${href}` : href}
      {...(onThisSite
        ? {
            target: "_top",
            // Storybook changes the page without loading everything again.
            onClick: (event) => {
              if (event.ctrlKey || event.metaKey || event.shiftKey) return;
              event.preventDefault();
              addons.getChannel().emit(NAVIGATE_URL, href);
            },
          }
        : { target: "_blank", rel: "noreferrer" })}
      className={cn(plain, link, className)}
      {...props}
    />
  );
}

export function Title({ className, ...props }: React.ComponentProps<"h1">) {
  return <h1 className={cn(plain, "mb-3 type-display text-text-primary", className)} {...props} />;
}

function text(node: React.ReactNode): string {
  if (Array.isArray(node)) return node.map(text).join("");
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return text(node.props.children);
  return node === null || node === undefined || typeof node === "boolean" ? "" : String(node);
}

/** The address of a heading. Chinese has no letters that `slug` keeps, so its own text is used. */
const anchor = (heading: string) => (/^[\x20-\x7e]*$/.test(heading) ? slug(heading) : heading.replace(/\s+/g, "-"));

export function Heading({ className, children, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2 id={anchor(text(children))} className={cn(plain, "mt-12 mb-4 type-heading-h2 text-text-primary", className)} {...props}>
      {children}
    </h2>
  );
}

export function Subheading({ className, ...props }: React.ComponentProps<"h3">) {
  return <h3 className={cn(plain, "mt-8 mb-3 type-heading-h3 text-text-primary", className)} {...props} />;
}

export function Paragraph({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn(plain, "my-3 max-w-180 type-body-large text-text-secondary", className)} {...props} />;
}

export function InlineCode({ className, ...props }: React.ComponentProps<"code">) {
  return (
    <code
      className={cn(
        plain,
        "rounded-xs border border-border-subtle bg-bg-subtle px-1 py-0.5 font-mono text-[0.875em] wrap-break-word text-text-primary",
        className,
      )}
      {...props}
    />
  );
}

/** Text with `code` in it, as in the comments of the source. */
export function Rich({ children }: { children: string }) {
  return children
    .split(/`([^`]+)`/)
    .map((part, index) => (index % 2 ? <InlineCode key={index}>{part}</InlineCode> : part));
}

export function Code({ code, language = "tsx", className }: { code: string; language?: string; className?: string }) {
  const { theme } = useToolbar();
  return (
    <div
      className={cn(
        "sb-unstyled docs-code my-4 overflow-hidden rounded-lg border border-border-default",
        className,
      )}
    >
      <Source code={code.trim()} language={language as "tsx"} dark={theme === "dark"} />
    </div>
  );
}

function CodeFence({ children }: React.ComponentProps<"pre">) {
  if (!React.isValidElement<{ className?: string; children?: React.ReactNode }>(children)) return null;
  return <Code code={text(children.props.children)} language={children.props.className?.replace("language-", "")} />;
}

export function DocsTable({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div className="sb-unstyled my-4 overflow-x-auto rounded-lg border border-border-default bg-bg-surface">
      <table
        className={cn(plain, "w-full border-collapse text-left type-body-small text-text-primary", className)}
        {...props}
      />
    </div>
  );
}

export function Th({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      className={cn(plain, "bg-bg-subtle px-4 py-2.5 type-caption-strong whitespace-nowrap text-text-secondary", className)}
      {...props}
    />
  );
}

export function Td({ className, ...props }: React.ComponentProps<"td">) {
  return <td className={cn(plain, "border-t border-border-subtle px-4 py-3 align-top", className)} {...props} />;
}

/** A table of texts. It can have `code` in it. Tables in Markdown need a package that this site doesn't have. */
export function TextTable({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <DocsTable>
      <thead>
        <tr>
          {head.map((cell) => (
            <Th key={cell}>{cell}</Th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row[0]}>
            {row.map((cell, index) => (
              <Td key={head[index]}>
                <Rich>{cell}</Rich>
              </Td>
            ))}
          </tr>
        ))}
      </tbody>
    </DocsTable>
  );
}

const list = "my-3 grid max-w-180 gap-2 pl-6 type-body-large text-text-secondary";

/** Gives Markdown on these pages the look of the library. */
export const mdxComponents = {
  h1: Title,
  h2: Heading,
  h3: Subheading,
  p: Paragraph,
  a: Link,
  code: InlineCode,
  pre: CodeFence,
  table: DocsTable,
  th: Th,
  td: Td,
  ul: (props: React.ComponentProps<"ul">) => <ul className={cn(plain, list, "list-disc")} {...props} />,
  ol: (props: React.ComponentProps<"ol">) => <ol className={cn(plain, list, "list-decimal")} {...props} />,
  li: (props: React.ComponentProps<"li">) => <li className={plain} {...props} />,
  strong: (props: React.ComponentProps<"strong">) => (
    <strong className={cn(plain, "font-medium text-text-primary")} {...props} />
  ),
};

/** The same look for a Markdown file from the repository. */
export const markdownOptions = { overrides: mdxComponents };
