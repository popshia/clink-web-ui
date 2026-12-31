import * as React from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { cn } from "../lib/cn.js";
import { focusInset } from "../lib/focus.js";
import { Tooltip } from "./tooltip.js";

export interface ButtonGroupProps extends React.ComponentProps<"div"> {
  /** Says what the actions are for, such as 對齊文字. */
  "aria-label": string;
  /** Side by side, or below each other. */
  direction?: "horizontal" | "vertical";
}

/** Two to five related actions in one control. To switch between views, use Toggle Group. */
export function ButtonGroup({ direction = "horizontal", className, ...props }: ButtonGroupProps) {
  return (
    <div
      role="group"
      className={cn(
        "inline-flex w-fit gap-px overflow-hidden rounded-md border border-border-strong bg-border-strong",
        direction === "vertical" && "flex-col",
        className,
      )}
      {...props}
    />
  );
}

export interface ButtonGroupItemProps extends Omit<BaseButton.Props, "className"> {
  /** Needed when the button has only an icon. Also shown as a tooltip. */
  label?: string;
  className?: string;
}

/** One action, with text or an icon. It also works in `render` of a Dropdown Menu trigger. */
export function ButtonGroupItem({ label, className, ...props }: ButtonGroupItemProps) {
  const button = (
    <BaseButton
      type={props.render ? undefined : "button"}
      aria-label={label}
      className={cn(
        "inline-flex h-control-md cursor-pointer items-center justify-center gap-2 bg-bg-surface type-body-default-strong whitespace-nowrap text-text-primary transition-colors duration-fast select-none [&>svg]:size-icon-sm",
        "not-data-disabled:not-data-popup-open:hover:bg-bg-hover not-data-disabled:not-data-popup-open:active:bg-bg-pressed data-popup-open:bg-bg-pressed data-disabled:cursor-not-allowed data-disabled:bg-bg-disabled data-disabled:text-text-disabled",
        label ? "w-9 not-data-disabled:[&>svg]:text-icon-primary" : "px-4",
        focusInset,
        className,
      )}
      {...props}
    />
  );
  return label ? <Tooltip content={label}>{button}</Tooltip> : button;
}
