import * as React from "react";
import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import { cn } from "../lib/cn.js";
import { firstField } from "./dialog.js";

/** A panel that slides up from the bottom, for phones and tablets. On a desktop, use Dialog or Sheet. */
export function Drawer(props: Omit<BaseDrawer.Root.Props, "swipeDirection">) {
  return <BaseDrawer.Root swipeDirection="down" {...props} />;
}

/** Pass your button in `render`, such as `render={<Button>篩選</Button>}`. */
export const DrawerTrigger = BaseDrawer.Trigger;

/** Closes the drawer, such as `<DrawerClose render={<Button variant="ghost" size="lg">取消</Button>} />`. */
export const DrawerClose = BaseDrawer.Close;

export interface DrawerContentProps {
  /** Says the task, such as 篩選. */
  title: React.ReactNode;
  /** One line below the title. */
  description?: React.ReactNode;
  /** `tall` is for a form or a list. */
  size?: "compact" | "tall";
  /**
   * Large Buttons below each other, the main one first. Always include one that
   * closes it, because not everyone can drag.
   */
  footer: React.ReactNode;
  className?: string;
  /** The body. It scrolls when it is too high. */
  children?: React.ReactNode;
}

/** The panel at the bottom, with a title, a body and a footer. */
export function DrawerContent({
  title,
  description,
  size = "compact",
  footer,
  className,
  children,
}: DrawerContentProps) {
  const bodyRef = React.useRef<HTMLDivElement>(null);
  return (
    <BaseDrawer.Portal>
      <BaseDrawer.Backdrop className="fixed inset-0 z-50 bg-bg-scrim/40 opacity-[calc(1-var(--drawer-swipe-progress))] transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:duration-0" />
      <BaseDrawer.Viewport className="fixed inset-0 z-50 flex items-end justify-center">
        <BaseDrawer.Popup
          initialFocus={() => bodyRef.current?.querySelector<HTMLElement>(firstField) ?? true}
          className={cn(
            "relative flex max-h-[calc(100dvh-3rem)] w-full max-w-160 flex-col rounded-t-xl bg-bg-surface-raised pt-2 shadow-modal outline-hidden",
            // Fills the gap when people pull it further up.
            "after:absolute after:inset-x-0 after:top-full after:h-24 after:bg-inherit",
            "translate-y-(--drawer-swipe-movement-y) transition-transform duration-300 ease-out data-ending-style:translate-y-full data-starting-style:translate-y-full data-swiping:duration-0 data-swiping:select-none motion-reduce:transition-none",
            size === "tall" && "h-140",
            className,
          )}
        >
          <div aria-hidden className="flex shrink-0 cursor-grab justify-center pt-1 pb-2">
            <span className="h-1 w-10 rounded-full bg-border-strong" />
          </div>
          <div className="flex shrink-0 flex-col gap-1 px-5 pt-2 pb-4">
            <BaseDrawer.Title className="type-heading-h3 text-text-primary">{title}</BaseDrawer.Title>
            {description && (
              <BaseDrawer.Description className="type-body-small text-text-secondary">{description}</BaseDrawer.Description>
            )}
          </div>
          <BaseDrawer.Content
            ref={bodyRef}
            className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-5 pb-5"
          >
            {children}
          </BaseDrawer.Content>
          <div className="flex shrink-0 flex-col gap-2 border-t border-border-default px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            {footer}
          </div>
        </BaseDrawer.Popup>
      </BaseDrawer.Viewport>
    </BaseDrawer.Portal>
  );
}
