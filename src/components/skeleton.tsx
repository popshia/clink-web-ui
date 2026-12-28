import * as React from "react";
import { cn } from "../lib/cn.js";
import { useMessages } from "../lib/messages.js";

export interface SkeletonGroupProps extends React.ComponentProps<"div"> {
  /** Read by screen readers once, instead of the shapes. */
  label?: string;
}

/** Holds the shapes of everything that loads together, and says "Loading" once. */
export function SkeletonGroup({ label, children, ...props }: SkeletonGroupProps) {
  const messages = useMessages();
  return (
    <div role="status" {...props}>
      <span className="sr-only">{label ?? messages.loading}</span>
      <div aria-hidden className="contents">
        {children}
      </div>
    </div>
  );
}

const bar = "block bg-bg-pressed animate-pulse motion-reduce:animate-none";

export interface SkeletonProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The shape of the content that loads. */
  type?: "text" | "avatar" | "image" | "table-row" | "card";
}

/**
 * Gray shapes in the place of content that loads. Give them the size of the
 * real content with `className`, so nothing jumps, and put them in a
 * SkeletonGroup.
 */
export function Skeleton({ type = "text", className, ...props }: SkeletonProps) {
  if (type === "avatar") {
    return <div className={cn(bar, "size-8 shrink-0 rounded-full", className)} {...props} />;
  }
  if (type === "image") {
    return <div className={cn(bar, "h-28 w-full rounded-md", className)} {...props} />;
  }
  if (type === "table-row") {
    return (
      <div
        className={cn("flex w-full items-center gap-4 border-b border-border-subtle px-4 py-3", className)}
        {...props}
      >
        <span className={cn(bar, "size-8 shrink-0 rounded-full")} />
        <span className={cn(bar, "h-3 w-30 rounded-sm")} />
        <span className={cn(bar, "h-3 w-20 rounded-sm")} />
        <span className={cn(bar, "h-3 w-40 rounded-sm")} />
        <span className={cn(bar, "h-3 w-15 rounded-sm")} />
      </div>
    );
  }
  if (type === "card") {
    return (
      <div
        className={cn("flex w-full flex-col gap-3 rounded-lg border border-border-subtle bg-bg-surface p-4", className)}
        {...props}
      >
        <span className={cn(bar, "h-3 w-24 rounded-sm")} />
        <span className={cn(bar, "h-7 w-35 max-w-full rounded-sm")} />
        <span className={cn(bar, "h-3 w-45 max-w-full rounded-sm")} />
      </div>
    );
  }
  return (
    <div className={cn("flex w-50 max-w-full flex-col gap-2", className)} {...props}>
      <span className={cn(bar, "h-3 w-full rounded-sm")} />
      <span className={cn(bar, "h-3 w-7/10 rounded-sm")} />
    </div>
  );
}
