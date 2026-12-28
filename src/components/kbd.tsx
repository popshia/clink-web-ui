import * as React from "react";
import { cn } from "../lib/cn.js";

export interface KbdProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** One key, such as `Esc`, or keys joined with a plus, such as `Ctrl+K`. */
  keys: string;
  /** 20 or 24px high. */
  size?: "sm" | "md";
}

/** A key or a keyboard shortcut. Every command also needs a button or a menu item. */
export function Kbd({ keys, size = "md", className, ...props }: KbdProps) {
  return (
    <span className={cn("inline-flex w-fit shrink-0 items-center gap-1", className)} {...props}>
      {keys.split("+").map((key) => (
        <kbd
          key={key}
          className={cn(
            "inline-flex items-center justify-center rounded-xs border border-border-default bg-bg-subtle whitespace-nowrap text-text-secondary",
            size === "sm" ? "h-5 min-w-5 px-1 type-label-overline" : "h-6 min-w-6 px-1.5 type-caption-strong",
          )}
        >
          {key}
        </kbd>
      ))}
    </span>
  );
}
