import * as React from "react";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { cn } from "../lib/cn.js";
import { focusOuter } from "../lib/focus.js";

export interface SwitchProps extends Omit<BaseSwitch.Root.Props, "className" | "children"> {
  /** Names the setting. It does not change when the switch is turned. Without it, set `aria-label`. */
  label?: React.ReactNode;
  className?: string;
}

/**
 * Turns a setting on or off. On a settings row it applies at once: show a
 * Toast with Undo, and move the switch back if the change fails.
 */
export function Switch({ label, disabled, className, ...props }: SwitchProps) {
  return (
    <label
      className={cn(
        "group/switch inline-flex min-h-6 w-fit items-center gap-2 type-body-default text-text-primary",
        disabled ? "cursor-not-allowed text-text-disabled" : "cursor-pointer",
        className,
      )}
    >
      <BaseSwitch.Root
        disabled={disabled}
        className={cn(
          "flex h-5 w-9 shrink-0 items-center rounded-full bg-border-input p-0.5 transition-colors duration-fast",
          focusOuter,
          "group-hover/switch:bg-icon-secondary data-checked:bg-accent-default group-hover/switch:data-checked:bg-accent-hover",
          "data-disabled:bg-bg-pressed group-hover/switch:data-disabled:bg-bg-pressed",
        )}
        {...props}
      >
        <BaseSwitch.Thumb className="size-4 rounded-full bg-bg-surface shadow-raised transition-transform duration-fast data-checked:translate-x-4 rtl:data-checked:-translate-x-4" />
      </BaseSwitch.Root>
      {label}
    </label>
  );
}
