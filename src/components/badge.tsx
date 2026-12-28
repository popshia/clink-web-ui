import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "../lib/cn.js";

const badge = cva("inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 type-caption-strong whitespace-nowrap", {
  variants: {
    color: {
      red: "bg-tag-red-bg text-tag-red-fg",
      green: "bg-tag-green-bg text-tag-green-fg",
      amber: "bg-tag-amber-bg text-tag-amber-fg",
      violet: "bg-tag-violet-bg text-tag-violet-fg",
      blue: "bg-tag-blue-bg text-tag-blue-fg",
      teal: "bg-tag-teal-bg text-tag-teal-fg",
      gray: "bg-tag-gray-bg text-tag-gray-fg",
    },
  },
});

export const tagDot = {
  red: "bg-tag-red-solid",
  green: "bg-tag-green-solid",
  amber: "bg-tag-amber-solid",
  violet: "bg-tag-violet-solid",
  blue: "bg-tag-blue-solid",
  teal: "bg-tag-teal-solid",
  gray: "bg-tag-gray-solid",
};

export type TagColor = keyof typeof tagDot;

export interface BadgeProps extends Omit<React.ComponentProps<"span">, "color"> {
  /** Give each category one color and keep it everywhere. */
  color?: TagColor;
  /** The colored dot before the text. */
  dot?: boolean;
}

/** A short label with a color. The text carries the meaning, the color helps to scan. */
export function Badge({ color = "gray", dot = true, className, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badge({ color }), className)} {...props}>
      {dot && <span aria-hidden className={cn("size-1.5 rounded-full", tagDot[color])} />}
      {children}
    </span>
  );
}

const statusDot = {
  online: "bg-status-success-default",
  offline: "bg-status-danger-default",
  warning: "bg-status-warning-default",
  disabled: "bg-text-disabled",
};

export interface StatusProps extends React.ComponentProps<"span"> {
  /** The color of the dot. Say the same in the text. */
  type: keyof typeof statusDot;
}

/** Shows whether a system, device or person is reachable. */
export function Status({ type, className, children, ...props }: StatusProps) {
  return (
    <span
      className={cn("inline-flex w-fit items-center gap-1.5 type-body-small whitespace-nowrap text-text-secondary", className)}
      {...props}
    >
      <span aria-hidden className={cn("size-2 shrink-0 rounded-full", statusDot[type])} />
      {/* The text sets the baseline, not the dot, so it lines up in a sentence or a cell. */}
      <span className="self-baseline">{children}</span>
    </span>
  );
}

export interface CountBadgeProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** Leave it out to show only a dot. Above 99 it shows 99+. */
  count?: number;
  /** Read by screen readers instead of the bare number, such as "3 則未讀通知". */
  label: string;
}

/** Shows how many items need attention. */
export function CountBadge({ count, label, className, ...props }: CountBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center justify-center rounded-full bg-status-danger-default text-text-on-danger",
        count === undefined ? "size-2" : "h-5 min-w-5 px-1.5 type-caption-strong",
        className,
      )}
      {...props}
    >
      {count !== undefined && <span aria-hidden>{count > 99 ? "99+" : count}</span>}
      <span className="sr-only">{label}</span>
    </span>
  );
}
