import * as React from "react";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { cn } from "../lib/cn.js";
import { focusBordered, focusInset } from "../lib/focus.js";
import { Tooltip } from "./tooltip.js";

export interface ToggleProps extends Omit<BaseToggle.Props, "className" | "children" | "aria-label" | "onPressedChange"> {
  /** Stays the same when it is pressed, such as 粗體. */
  label: string;
  /** An icon, such as `<Bold />`. */
  icon?: React.ReactNode;
  /** Shows the label beside the icon. Without it, the label is a tooltip. */
  showLabel?: boolean;
  /** `outline` has a border. */
  variant?: "ghost" | "outline";
  /** 28 or 36px high. */
  size?: "sm" | "md";
  /** Called with `true` when it is pressed in, and `false` when it is released. */
  onPressedChange?: (pressed: boolean) => void;
  className?: string;
}

/** A button that stays pressed, such as bold or show grid. For a saved setting, use Switch. */
export function Toggle({
  label,
  icon,
  showLabel = !icon,
  variant = "ghost",
  size = "md",
  onPressedChange,
  className,
  ...props
}: ToggleProps) {
  const toggle = (
    <BaseToggle
      aria-label={showLabel ? undefined : label}
      onPressedChange={(pressed) => onPressedChange?.(pressed)}
      className={cn(
        "inline-flex w-fit cursor-pointer items-center justify-center gap-1.5 rounded-md text-text-primary transition-colors duration-fast select-none [&>svg]:size-icon-sm",
        size === "sm" ? "h-control-sm min-w-7 px-1.5 type-body-small-strong" : "h-control-md min-w-9 px-2 type-body-default-strong",
        "not-data-disabled:hover:bg-bg-hover data-disabled:cursor-not-allowed data-disabled:text-text-disabled",
        "data-pressed:bg-accent-subtle not-data-disabled:data-pressed:text-accent-text not-data-disabled:data-pressed:hover:bg-accent-subtle-hover",
        variant === "ghost"
          ? focusInset
          : [
              focusBordered,
              "border border-border-strong bg-bg-surface not-data-pressed:data-disabled:border-border-default data-pressed:border-accent-border",
            ],
        className,
      )}
      {...props}
    >
      {icon}
      {showLabel && label}
    </BaseToggle>
  );
  return showLabel ? toggle : <Tooltip content={label}>{toggle}</Tooltip>;
}
