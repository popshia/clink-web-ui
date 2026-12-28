import * as React from "react";
import { NavigationMenu as BaseNavigationMenu } from "@base-ui/react/navigation-menu";
import { ChevronDown } from "lucide-react";
import { cn } from "../lib/cn.js";
import { focusInset } from "../lib/focus.js";
import { popoverSurface } from "./popover.js";

const bar = cn(
  "group flex h-control-md cursor-pointer items-center gap-1 rounded-md px-3 type-body-default-strong whitespace-nowrap text-text-primary transition-colors duration-100 select-none hover:bg-bg-hover data-popup-open:bg-bg-pressed",
  focusInset,
);

export interface NavigationMenuProps {
  /** Says which navigation it is, such as 主要導覽. */
  "aria-label": string;
  className?: string;
  /** NavigationMenuItems. */
  children: React.ReactNode;
}

/** Links across the top of a site. For apps with many pages, use Sidebar. */
export function NavigationMenu({ className, children, ...props }: NavigationMenuProps) {
  return (
    <BaseNavigationMenu.Root className={cn("w-fit max-w-full", className)} {...props}>
      <BaseNavigationMenu.List className="flex flex-wrap gap-1">{children}</BaseNavigationMenu.List>
      <BaseNavigationMenu.Portal>
        <BaseNavigationMenu.Positioner align="start" sideOffset={8} className="z-50">
          <BaseNavigationMenu.Popup className={popoverSurface}>
            <BaseNavigationMenu.Viewport />
          </BaseNavigationMenu.Popup>
        </BaseNavigationMenu.Positioner>
      </BaseNavigationMenu.Portal>
    </BaseNavigationMenu.Root>
  );
}

export interface NavigationMenuItemProps {
  /** The name of the page or group. */
  label: string;
  /** Opens a page. Leave it out for an item with a panel. */
  href?: string;
  /** Your router's link. */
  render?: React.ReactElement<Record<string, unknown>>;
  /** Marks the page people are on. */
  current?: boolean;
  /** `NavigationMenuLink`s in the panel that opens below. */
  children?: React.ReactNode;
}

/** One entry in the bar: a link, or a button that opens a panel with links. */
export function NavigationMenuItem({ label, href, render, current, children }: NavigationMenuItemProps) {
  return (
    <BaseNavigationMenu.Item>
      {children ? (
        <>
          <BaseNavigationMenu.Trigger className={cn(bar, current && "bg-accent-subtle text-accent-text")}>
            {label}
            <ChevronDown
              aria-hidden
              className={cn(
                "size-icon-sm transition-transform duration-150 group-data-popup-open:rotate-180 motion-reduce:transition-none",
                !current && "text-icon-secondary",
              )}
            />
          </BaseNavigationMenu.Trigger>
          <BaseNavigationMenu.Content className="w-139.5 max-w-[calc(100vw-2rem)] p-2">
            <ul className="grid gap-y-1 sm:grid-cols-2">{children}</ul>
          </BaseNavigationMenu.Content>
        </>
      ) : (
        <BaseNavigationMenu.Link
          href={href}
          render={render}
          active={current}
          className={cn(bar, current && "bg-accent-subtle text-accent-text")}
        >
          {label}
        </BaseNavigationMenu.Link>
      )}
    </BaseNavigationMenu.Item>
  );
}

export interface NavigationMenuLinkProps {
  /** The name of the page. */
  title: string;
  /** One line about the page. */
  description?: string;
  /** An icon at the start. */
  icon?: React.ReactNode;
  /** Where the link goes. */
  href?: string;
  /** Your router's link. */
  render?: React.ReactElement<Record<string, unknown>>;
  /** Marks the page people are on. */
  current?: boolean;
}

/** One link in a panel, with a short description. */
export function NavigationMenuLink({ title, description, icon, href, render, current }: NavigationMenuLinkProps) {
  return (
    <li>
      <BaseNavigationMenu.Link
        href={href}
        render={render}
        active={current}
        closeOnClick
        className={cn("flex h-full gap-3 rounded-md p-3 transition-colors duration-100 hover:bg-bg-hover", focusInset)}
      >
        {icon && (
          <span
            aria-hidden
            className="flex size-9 shrink-0 items-center justify-center rounded-md bg-accent-subtle text-accent-text [&>svg]:size-icon-md"
          >
            {icon}
          </span>
        )}
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="type-body-default-strong text-text-primary">{title}</span>
          {description && <span className="type-body-small text-text-secondary">{description}</span>}
        </span>
      </BaseNavigationMenu.Link>
    </li>
  );
}
