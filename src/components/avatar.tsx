import * as React from "react";
import { cn } from "../lib/cn.js";

const sizes = {
  sm: "size-6 type-caption-strong",
  md: "size-8 type-body-small-strong",
  lg: "size-10 type-body-default-strong",
};

export interface AvatarProps extends Omit<React.ComponentProps<"span">, "children"> {
  name: string;
  size?: keyof typeof sizes;
}

/** Stands for a person with the first character of their name. Always put the name beside it. */
export function Avatar({ name, size = "sm", className, ...props }: AvatarProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-accent-subtle-hover text-accent-text select-none",
        sizes[size],
        className,
      )}
      {...props}
    >
      {Array.from(name.trim())[0]?.toUpperCase()}
    </span>
  );
}
