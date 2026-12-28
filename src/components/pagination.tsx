import * as React from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Ellipsis } from "lucide-react";
import { cn } from "../lib/cn.js";
import { focusInset } from "../lib/focus.js";
import { useMessages } from "../lib/messages.js";
import { Button, IconButton } from "./button.js";

/** The first and last page, and three pages around the current one. `null` is a gap. */
export function pageItems(page: number, pageCount: number): (number | null)[] {
  if (pageCount <= 5) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const start = Math.min(Math.max(page - 1, 1), pageCount - 2);
  const shown = [...new Set([1, start, start + 1, start + 2, pageCount])].sort((a, b) => a - b);
  return shown.flatMap((n, i) => {
    const previous = shown[i - 1];
    if (previous === undefined || n - previous === 1) return [n];
    // A gap of one page shows that page: "..." would take the same space.
    return n - previous === 2 ? [n - 1, n] : [null, n];
  });
}

export interface PaginationProps extends Omit<React.ComponentProps<"nav">, "children" | "onChange"> {
  /** The current page, starting at 1. */
  page: number;
  /** How many rows a page shows. */
  pageSize: number;
  /** The number of rows on all pages. */
  total: number;
  /** Also move the view back to the top of the list here. */
  onPageChange: (page: number) => void;
  /** `numbers` for tables, `simple` for two buttons, `compact` for tight spaces. */
  type?: "numbers" | "simple" | "compact";
  /** Turns every button off, such as while the next page is loading. */
  disabled?: boolean;
}

/** Moves through a long list one page at a time. */
export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  type = "numbers",
  disabled = false,
  className,
  ...props
}: PaginationProps) {
  const messages = useMessages();
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const atStart = disabled || page <= 1;
  const atEnd = disabled || page >= pageCount;

  if (type === "simple") {
    return (
      <nav aria-label={messages.pagination} className={cn("flex gap-2", className)} {...props}>
        <Button variant="secondary" icon={<ArrowLeft className="rtl:rotate-180" />} disabled={atStart} onClick={() => onPageChange(page - 1)}>
          {messages.previousPage}
        </Button>
        <Button variant="secondary" disabled={atEnd} onClick={() => onPageChange(page + 1)}>
          {messages.nextPage}
        </Button>
      </nav>
    );
  }

  const previous = (
    <IconButton
      size="sm"
      label={messages.previousPage}
      tooltip={false}
      disabled={atStart}
      onClick={() => onPageChange(page - 1)}
    >
      <ChevronLeft className="rtl:rotate-180" />
    </IconButton>
  );
  const next = (
    <IconButton
      size="sm"
      label={messages.nextPage}
      tooltip={false}
      disabled={atEnd}
      onClick={() => onPageChange(page + 1)}
    >
      <ChevronRight className="rtl:rotate-180" />
    </IconButton>
  );

  if (type === "compact") {
    return (
      <nav aria-label={messages.pagination} className={cn("flex items-center gap-1", className)} {...props}>
        {previous}
        <span className="type-numeric-data whitespace-nowrap text-text-primary">
          {page} / {pageCount}
        </span>
        {next}
      </nav>
    );
  }

  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  return (
    <nav
      aria-label={messages.pagination}
      className={cn("flex flex-wrap items-center justify-between gap-x-4 gap-y-2", className)}
      {...props}
    >
      <span className="type-body-small text-text-secondary">{messages.range(from, to, total)}</span>
      <div className="flex items-center gap-1">
        {previous}
        {pageItems(page, pageCount).map((item, index) =>
          item === null ? (
            <span key={`gap-${index}`} aria-hidden className="grid size-8 place-items-center text-icon-secondary">
              <Ellipsis className="size-icon-sm" />
            </span>
          ) : (
            <button
              key={item}
              type="button"
              aria-label={messages.page(item)}
              aria-current={item === page ? "page" : undefined}
              disabled={disabled}
              onClick={() => onPageChange(item)}
              className={cn(
                "h-8 min-w-8 cursor-pointer rounded-md px-1.5 type-numeric-data disabled:cursor-not-allowed disabled:text-text-disabled",
                focusInset,
                item === page
                  ? "border border-accent-border bg-accent-subtle text-accent-text"
                  : "text-text-secondary enabled:hover:bg-bg-hover",
              )}
            >
              {item}
            </button>
          ),
        )}
        {next}
      </div>
    </nav>
  );
}
