import * as React from "react";
import { cn } from "../lib/cn.js";

export interface SeparatorProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** A line across, or a line from top to bottom. */
  direction?: "horizontal" | "vertical";
  /** A word in the middle of a horizontal line, such as 或. */
  label?: React.ReactNode;
}

/** A thin line between groups. Use space first. */
export function Separator({ direction = "horizontal", label, className, ...props }: SeparatorProps) {
  if (label !== undefined && direction === "horizontal") {
    return (
      <div className={cn("flex w-full items-center gap-3", className)} {...props}>
        <span aria-hidden className="h-px flex-1 bg-border-default" />
        <span className="type-caption text-text-secondary">{label}</span>
        <span aria-hidden className="h-px flex-1 bg-border-default" />
      </div>
    );
  }
  return (
    <div
      aria-hidden
      className={cn(
        "shrink-0 bg-border-default",
        direction === "horizontal" ? "h-px w-full" : "w-px self-stretch",
        className,
      )}
      {...props}
    />
  );
}
