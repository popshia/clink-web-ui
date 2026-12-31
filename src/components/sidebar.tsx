import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import { mergeProps } from "@base-ui/react/merge-props";
import { ChevronsUpDown, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { cn } from "../lib/cn.js";
import { useMessages } from "../lib/messages.js";
import { Avatar } from "./avatar.js";
import { DropdownMenu, DropdownMenuContent, DropdownMenuSeparator, DropdownMenuTrigger } from "./dropdown-menu.js";
import { Tooltip } from "./tooltip.js";

const CollapsedContext = React.createContext(false);

const navFocus = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-nav-text-active";

export interface SidebarProps extends Omit<React.ComponentProps<"aside">, "children"> {
  /** The product icon, such as `<ScanFace />`. */
  logo: React.ReactNode;
  /** The name of the product. */
  product: React.ReactNode;
  /** A dim note after the product name, such as v1.0.0. */
  version?: React.ReactNode;
  /** Shows only the icons. Set it to control it yourself, together with `onCollapsedChange`. */
  collapsed?: boolean;
  /** Shows only the icons at the start. */
  defaultCollapsed?: boolean;
  /** Called when people press the button that collapses it. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** The account at the bottom, usually a SidebarAccount. */
  account?: React.ReactNode;
  /** SidebarSections with SidebarItems. */
  children: React.ReactNode;
}

/** The main navigation of an app. It can collapse to icons. */
export function Sidebar({
  logo,
  product,
  version,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  account,
  className,
  children,
  ...props
}: SidebarProps) {
  const messages = useMessages();
  const [inner, setInner] = React.useState(defaultCollapsed);
  const collapsed = collapsedProp ?? inner;
  const setCollapsed = (next: boolean) => {
    setInner(next);
    onCollapsedChange?.(next);
  };
  const logoTile = "flex size-8 shrink-0 items-center justify-center rounded-md [&>svg]:size-icon-md";

  return (
    <CollapsedContext.Provider value={collapsed}>
      <aside
        data-collapsed={collapsed || undefined}
        className={cn(
          "flex h-full shrink-0 flex-col border-e border-nav-border bg-nav-bg text-nav-text",
          collapsed ? "w-sidebar-collapsed" : "w-sidebar",
          className,
        )}
        {...props}
      >
        <div className={cn("flex h-topbar shrink-0 items-center", collapsed ? "justify-center" : "gap-3 pe-2 ps-4")}>
          {collapsed ? (
            // The logo turns into the expand button under the pointer or focus.
            <Tooltip content={messages.expandSidebar} side="inline-end">
              <button
                type="button"
                aria-label={messages.expandSidebar}
                aria-expanded={false}
                onClick={() => setCollapsed(false)}
                className={cn(logoTile, navFocus, "group cursor-pointer bg-nav-item-active text-nav-text-active")}
              >
                <span aria-hidden className="group-hover:hidden group-focus-visible:hidden [&>svg]:size-icon-md">
                  {logo}
                </span>
                <PanelLeftOpen aria-hidden className="hidden group-hover:block group-focus-visible:block" />
              </button>
            </Tooltip>
          ) : (
            <>
              <span aria-hidden className={cn(logoTile, "bg-nav-item-active text-nav-text-active")}>
                {logo}
              </span>
              <span className="flex min-w-0 flex-1 items-baseline gap-1.5">
                <span className="truncate type-body-default-strong text-nav-text-active">{product}</span>
                {version && <span className="shrink-0 type-caption text-nav-section-label">{version}</span>}
              </span>
              <Tooltip content={messages.collapseSidebar} side="inline-end">
                <button
                  type="button"
                  aria-label={messages.collapseSidebar}
                  aria-expanded
                  onClick={() => setCollapsed(true)}
                  className={cn(
                    "flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md hover:bg-nav-item-hover hover:text-nav-text-active",
                    navFocus,
                  )}
                >
                  <PanelLeftClose aria-hidden className="size-icon-md" />
                </button>
              </Tooltip>
            </>
          )}
        </div>
        <nav
          aria-label={messages.mainNavigation}
          className={cn(
            "flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto",
            collapsed ? "items-center px-3 py-2" : "p-3",
          )}
        >
          {children}
        </nav>
        {account && <div className="shrink-0 border-t border-nav-border">{account}</div>}
      </aside>
    </CollapsedContext.Provider>
  );
}

export interface SidebarSectionProps {
  /** The name of this group of pages. Leave it out for a group without a name. */
  label?: string;
  /** SidebarItems. */
  children: React.ReactNode;
}

/** A group of pages in the Sidebar, with an optional name. */
export function SidebarSection({ label, children }: SidebarSectionProps) {
  const collapsed = React.useContext(CollapsedContext);
  const labelId = React.useId();
  return (
    <div
      role="group"
      aria-label={collapsed ? label : undefined}
      aria-labelledby={!collapsed && label ? labelId : undefined}
      className={cn("flex flex-col gap-1", collapsed && "pt-4")}
    >
      {label && !collapsed && (
        <span id={labelId} className="px-3 pt-4 pb-1 type-label-overline text-nav-section-label">
          {label}
        </span>
      )}
      {children}
    </div>
  );
}

export interface SidebarItemProps extends Omit<useRender.ComponentProps<"a">, "children"> {
  /** The icon of the page. When the Sidebar is collapsed, only this shows. */
  icon: React.ReactNode;
  /** The name of the page. It matches the title in the Page Header. */
  label: string;
  /** Marks the current page. */
  active?: boolean;
  /** How many items need attention. Above 99 it shows 99+. */
  count?: number;
}

/** One page. Use `href`, or `render={<Link to="…" />}` for your router. */
export function SidebarItem({ icon, label, active, count, render, className, ...props }: SidebarItemProps) {
  const collapsed = React.useContext(CollapsedContext);
  const countText = count === undefined || count <= 0 ? null : count > 99 ? "99+" : count;
  const element = useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        "aria-current": active ? "page" : undefined,
        "aria-label": collapsed ? (countText ? `${label} (${countText})` : label) : undefined,
        className: cn(
          "relative flex h-10 shrink-0 items-center rounded-md transition-colors duration-fast",
          navFocus,
          collapsed ? "w-10 justify-center" : "gap-3 px-3",
          active
            ? "bg-nav-item-active type-body-default-strong text-nav-text-active"
            : "type-body-default text-nav-text hover:bg-nav-item-hover hover:[&>span:first-child]:text-nav-text-active focus-visible:[&>span:first-child]:text-nav-text-active",
          className,
        ),
        children: (
          <>
            <span aria-hidden className="shrink-0 [&>svg]:size-icon-md">
              {icon}
            </span>
            {!collapsed && <span className="min-w-0 flex-1 truncate">{label}</span>}
            {countText &&
              (collapsed ? (
                <span
                  aria-hidden
                  className="absolute top-1.5 inset-e-1.5 size-2 rounded-full bg-status-danger-default"
                />
              ) : (
                <span className="shrink-0 rounded-full bg-status-danger-default px-1.5 type-caption-strong text-text-on-danger">
                  {countText}
                </span>
              ))}
          </>
        ),
      },
      props,
    ),
  });
  // Always the same tree, so the link keeps its focus when the Sidebar collapses.
  return (
    <Tooltip content={label} side="inline-end" disabled={!collapsed}>
      {element}
    </Tooltip>
  );
}

export interface SidebarAccountProps {
  /** The person's name. */
  name: string;
  /** A line below the name, such as 管理員. */
  role?: string;
  /** A second line in the menu, such as the last sign-in time. */
  meta?: React.ReactNode;
  /** DropdownMenuItems, such as change password and sign out. */
  children: React.ReactNode;
}

/** The signed-in person. Opens the account menu upward. */
export function SidebarAccount({ name, role, meta, children }: SidebarAccountProps) {
  const messages = useMessages();
  const collapsed = React.useContext(CollapsedContext);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "flex w-full cursor-pointer items-center text-start hover:bg-nav-item-hover",
          navFocus,
          collapsed ? "justify-center py-3" : "gap-3 p-3",
        )}
      >
        <Avatar name={name} size="md" />
        {collapsed ? (
          <span className="sr-only">{name}</span>
        ) : (
          <>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate type-body-small-strong text-nav-text-active">{name}</span>
              {role && <span className="truncate type-caption text-nav-text">{role}</span>}
            </span>
            <ChevronsUpDown aria-hidden className="size-icon-sm shrink-0" />
          </>
        )}
        <span className="sr-only">{messages.accountMenu}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side={collapsed ? "inline-end" : "top"}
        align={collapsed ? "end" : "start"}
        alignOffset={collapsed ? 8 : 12}
        sideOffset={8}
        className="w-62 gap-0"
      >
        <div className="flex items-center gap-3 p-3">
          <Avatar name={name} className="size-9 bg-accent-subtle type-body-default-strong" />
          <div className="min-w-0">
            <div className="truncate type-body-default-strong text-text-primary">{name}</div>
            {role && <div className="type-caption text-text-secondary">{role}</div>}
            {meta && <div className="type-caption text-text-secondary">{meta}</div>}
          </div>
        </div>
        <DropdownMenuSeparator />
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export interface SkipLinkProps extends React.ComponentProps<"a"> {
  /** The id of the main content, with a #. */
  href: string;
}

/** Put it before the Sidebar. It shows only when it gets keyboard focus. */
export function SkipLink({ className, children, ...props }: SkipLinkProps) {
  const messages = useMessages();
  return (
    <a
      className={cn(
        "sr-only focus:not-sr-only focus:fixed focus:top-2 focus:inset-s-2 focus:z-50 focus:rounded-md focus:bg-bg-surface focus:px-4 focus:py-2 focus:type-body-default-strong focus:text-text-link focus:shadow-popover",
        "focus:outline-2 focus:outline-border-focus",
        className,
      )}
      {...props}
    >
      {children ?? messages.skipToContent}
    </a>
  );
}
