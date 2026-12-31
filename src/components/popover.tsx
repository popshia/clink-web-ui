import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { cn } from "../lib/cn.js";

export const popoverSurface =
  "rounded-lg border border-border-default bg-bg-surface-raised shadow-popover outline-hidden transition-opacity duration-base data-ending-style:opacity-0 data-starting-style:opacity-0";

/** A small panel next to the button that opened it. Holds the trigger and the content. */
export const Popover = BasePopover.Root;

/** Pass your button in `render`, such as `render={<Button variant="secondary">編輯</Button>}`. */
export const PopoverTrigger = BasePopover.Trigger;

/** Closes the popover, such as `<PopoverClose render={<Button size="sm">套用</Button>} />`. */
export const PopoverClose = BasePopover.Close;

export interface PopoverContentProps extends Omit<BasePopover.Popup.Props, "className" | "title"> {
  /** The heading of the panel. */
  title?: React.ReactNode;
  /** One or two lines below the title. */
  description?: React.ReactNode;
  /** One or two small buttons at the bottom, on the right. */
  actions?: React.ReactNode;
  /** 280px or 360px wide. */
  size?: "sm" | "md";
  /** The side of the button where the panel opens. It moves when there is no room. */
  side?: BasePopover.Positioner.Props["side"];
  /** Which edge of the button the panel lines up with. */
  align?: BasePopover.Positioner.Props["align"];
  /** The space between the button and the panel, in px. */
  sideOffset?: number;
  className?: string;
}

/** The panel that opens, with a title, a body and actions. */
export function PopoverContent({
  title,
  description,
  actions,
  size = "sm",
  side = "bottom",
  align = "start",
  sideOffset = 4,
  className,
  children,
  ...props
}: PopoverContentProps) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner side={side} align={align} sideOffset={sideOffset} className="z-50">
        <BasePopover.Popup
          className={cn(
            popoverSurface,
            "flex max-w-(--available-width) flex-col gap-3 p-4",
            size === "sm" ? "w-70" : "w-90",
            className,
          )}
          {...props}
        >
          {(title || description) && (
            <div className="flex flex-col gap-1">
              {title && (
                <BasePopover.Title className="type-body-default-strong text-text-primary">{title}</BasePopover.Title>
              )}
              {description && (
                <BasePopover.Description className="type-body-small text-text-secondary">
                  {description}
                </BasePopover.Description>
              )}
            </div>
          )}
          {children}
          {actions && <div className="flex justify-end gap-2">{actions}</div>}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}
