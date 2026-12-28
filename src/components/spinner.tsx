import * as React from "react";
import { cn } from "../lib/cn.js";

const sizes = { sm: "size-4", md: "size-6", lg: "size-10" };

export interface SpinnerProps extends React.ComponentProps<"svg"> {
  /** 16, 24 or 40px. */
  size?: keyof typeof sizes;
  /** Read by screen readers. Leave it out when text beside it already says it. */
  label?: string;
}

/** Says that something is working, when the wait is short. */
export function Spinner({ size = "sm", label, className, ...props }: SpinnerProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      strokeWidth="2"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("animate-spin text-accent-default", sizes[size], className)}
      {...props}
    >
      <circle cx="8" cy="8" r="7" className="stroke-[var(--spinner-track,var(--border-default))]" />
      <path d="M8 1a7 7 0 0 1 7 7" stroke="currentColor" strokeLinecap="round" />
    </svg>
  );
}
