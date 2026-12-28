import * as React from "react";
import { PreviewCard } from "@base-ui/react/preview-card";
import { cn } from "../lib/cn.js";
import { Avatar } from "./avatar.js";
import { popoverSurface } from "./popover.js";

export interface HoverCardProps {
  /** A link to the page with the same information, such as `<TextLink href="/members/1">陳怡君</TextLink>`. */
  trigger: React.ReactElement<Record<string, unknown>>;
  /** The name of the person or page. */
  title: string;
  /** One or two lines about it. */
  description?: React.ReactNode;
  /** A small note at the bottom, such as 2024 年 3 月加入. */
  meta?: React.ReactNode;
  /** A picture in place of the first character of the title. Set to `null` for none. */
  media?: React.ReactNode;
  /** The side of the link where the card opens. It moves when there is no room. */
  side?: PreviewCard.Positioner.Props["side"];
  className?: string;
  /** More content below the text. Nothing people need, because touch screens do not open it. */
  children?: React.ReactNode;
}

/** A preview of a person or link, shown when the pointer rests on it. */
export function HoverCard({
  trigger,
  title,
  description,
  meta,
  media,
  side = "bottom",
  className,
  children,
}: HoverCardProps) {
  return (
    <PreviewCard.Root>
      <PreviewCard.Trigger delay={500} render={trigger} />
      <PreviewCard.Portal>
        <PreviewCard.Positioner side={side} align="start" sideOffset={8} className="z-50">
          <PreviewCard.Popup className={cn(popoverSurface, "flex w-80 max-w-(--available-width) gap-3 p-4", className)}>
            {media === undefined ? <Avatar name={title} size="lg" /> : media}
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="type-body-default-strong text-text-primary">{title}</span>
              {description && <span className="type-body-small text-text-secondary">{description}</span>}
              {meta && <span className="type-caption text-text-tertiary">{meta}</span>}
              {children}
            </div>
          </PreviewCard.Popup>
        </PreviewCard.Positioner>
      </PreviewCard.Portal>
    </PreviewCard.Root>
  );
}
