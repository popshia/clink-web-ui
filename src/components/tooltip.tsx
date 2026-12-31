import * as React from "react";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { cn } from "../lib/cn.js";

export interface TooltipProps {
  /** The text in the tooltip. */
  content: React.ReactNode;
  /** A bold line above the text. */
  title?: React.ReactNode;
  /** The side of the element where the tooltip opens. It moves when there is no room. */
  side?: "top" | "right" | "bottom" | "left" | "inline-start" | "inline-end";
  /** Which edge of the element the tooltip lines up with. */
  align?: "start" | "center" | "end";
  /** Keeps the tooltip closed. */
  disabled?: boolean;
  className?: string;
  /** One element, such as a button. It must accept a ref. */
  children: React.ReactElement;
}

/** A few words that explain a button or a word. Never the only place for something people must know. */
export function Tooltip({
  content,
  title,
  side = "top",
  align = "center",
  disabled,
  className,
  children,
}: TooltipProps) {
  return (
    <BaseTooltip.Root disabled={disabled}>
      <BaseTooltip.Trigger render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side={side} align={align} sideOffset={6} className="z-50">
          <BaseTooltip.Popup
            className={cn(
              "flex max-w-70 flex-col gap-0.5 rounded-sm bg-bg-inverse px-3 py-2 type-caption text-text-inverse",
              "transition-opacity duration-fast data-ending-style:opacity-0 data-starting-style:opacity-0",
              className,
            )}
          >
            {title && <span className="type-caption-strong">{title}</span>}
            <span>{content}</span>
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}
