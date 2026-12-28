import * as React from "react";
import { cn } from "../lib/cn.js";
import { useMessages } from "../lib/messages.js";

/** One name and value in `items` of the DescriptionList. */
export interface DescriptionListItem {
  /** The name of the value. */
  label: string;
  /** An empty value shows a dash. */
  value?: React.ReactNode;
  /** A small button at the end of the row, such as 重設密碼. */
  action?: React.ReactNode;
}

export interface DescriptionListProps extends Omit<React.ComponentProps<"dl">, "children"> {
  /** The names and values, in order. */
  items: readonly DescriptionListItem[];
  /** `columns` is for pages with room and more than six values. */
  layout?: "rows" | "columns";
}

/** The names and values of one thing. To compare several things, use Table. */
export function DescriptionList({ items, layout = "rows", className, ...props }: DescriptionListProps) {
  const messages = useMessages();
  const show = (value: React.ReactNode) =>
    value === undefined || value === null || value === "" || value === false ? (
      <>
        <span aria-hidden>—</span>
        <span className="sr-only">{messages.empty}</span>
      </>
    ) : (
      value
    );
  return (
    <dl
      className={cn(
        layout === "rows" ? "flex w-full flex-col gap-3" : "grid w-full gap-x-6 gap-y-4 sm:grid-cols-2",
        className,
      )}
      {...props}
    >
      {items.map(({ label, value, action }) => (
        <div
          key={label}
          className={cn("flex", layout === "rows" ? "min-h-8 items-center" : "flex-col items-start gap-0.5")}
        >
          <dt
            className={cn(
              "text-text-secondary",
              layout === "rows" ? "w-20 shrink-0 type-body-small" : "type-caption",
            )}
          >
            {label}
          </dt>
          <dd className="flex min-w-0 flex-1 items-center gap-2 type-body-default text-text-primary">
            <span className="min-w-0 flex-1 wrap-anywhere">{show(value)}</span>
            {action}
          </dd>
        </div>
      ))}
    </dl>
  );
}
