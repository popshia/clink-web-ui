import * as React from "react";
import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import { cn } from "../lib/cn.js";

export interface ScrollAreaProps extends Omit<React.ComponentProps<"div">, "ref"> {
  /** Says what scrolls. Needed, because keyboards can move the focus to it. */
  "aria-label": string;
  /** The direction in which the content scrolls. */
  scrollbar?: "vertical" | "horizontal";
  /** The box around it. Leave it out inside something that already has one. */
  frame?: boolean;
  /** Goes on the content, for padding and layout. */
  contentClassName?: string;
}

/** An area with a fixed size whose content scrolls. Set the size with `className`, such as `h-50`. */
export function ScrollArea({
  scrollbar = "vertical",
  frame = true,
  contentClassName,
  className,
  children,
  "aria-label": label,
  ...props
}: ScrollAreaProps) {
  return (
    <BaseScrollArea.Root
      className={cn(
        "relative min-h-0 min-w-0 overflow-hidden",
        frame && "rounded-lg border border-border-default bg-bg-surface",
        className,
      )}
      {...props}
    >
      <BaseScrollArea.Viewport
        role="region"
        aria-label={label}
        className="size-full rounded-[inherit] outline-hidden focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-border-focus"
      >
        <BaseScrollArea.Content className={contentClassName}>{children}</BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      <BaseScrollArea.Scrollbar
        orientation={scrollbar}
        className={cn("flex", scrollbar === "vertical" ? "my-1.75 me-0.75 w-1.5" : "mx-1.75 mb-0.75 h-1.5 flex-col")}
      >
        <BaseScrollArea.Thumb
          className={cn("rounded-full bg-border-strong", scrollbar === "vertical" ? "w-full" : "h-full")}
        />
      </BaseScrollArea.Scrollbar>
    </BaseScrollArea.Root>
  );
}
