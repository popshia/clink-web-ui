import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import { mergeProps } from "@base-ui/react/merge-props";
import { ChevronRight, Ellipsis } from "lucide-react";
import { cn } from "../lib/cn.js";
import { useMessages } from "../lib/messages.js";
import { IconButton } from "./button.js";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLinkItem, DropdownMenuTrigger } from "./dropdown-menu.js";

/** One level in `items` of the Breadcrumb. */
export interface BreadcrumbItem {
  /** The name of the page. */
  label: string;
  /** Where the link goes. The current page needs none. */
  href?: string;
  /** Your router's link, such as `<Link to="/members" />`. */
  render?: React.ReactElement;
  /** An icon before the name. */
  icon?: React.ReactNode;
}

export interface BreadcrumbProps extends Omit<React.ComponentProps<"nav">, "children"> {
  /** From the top level down. The last one is the current page. More than four are collapsed. */
  items: readonly BreadcrumbItem[];
}

/** Shows where a page sits, with a link to each level above it. For pages three or more levels deep. */
export function Breadcrumb({ items, className, ...props }: BreadcrumbProps) {
  const messages = useMessages();
  const collapsed = items.length > 4;
  const hidden = collapsed ? items.slice(1, -2) : [];
  const shown = collapsed ? [items[0]!, null, ...items.slice(-2)] : items;
  return (
    <nav aria-label={messages.breadcrumb} className={className} {...props}>
      <ol className="flex flex-wrap items-center gap-2">
        {shown.map((item, index) => (
          <li key={item ? item.label : "hidden"} className="flex min-w-0 items-center gap-2">
            {index > 0 && <ChevronRight aria-hidden className="size-icon-sm shrink-0 text-icon-secondary rtl:rotate-180" />}
            {item === null ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <IconButton size="sm" label={messages.hiddenPages} className="not-data-disabled:text-icon-primary">
                      <Ellipsis />
                    </IconButton>
                  }
                />
                <DropdownMenuContent>
                  {hidden.map((page) => (
                    <DropdownMenuLinkItem key={page.label} href={page.href} render={page.render} icon={page.icon}>
                      {page.label}
                    </DropdownMenuLinkItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : index === shown.length - 1 ? (
              <span
                aria-current="page"
                className="flex h-6 min-w-0 items-center gap-1 type-body-small-strong text-text-primary [&>svg]:size-icon-sm [&>svg]:shrink-0"
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </span>
            ) : (
              <BreadcrumbLink {...item} />
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

function BreadcrumbLink({ label, href, render, icon }: BreadcrumbItem) {
  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      { href },
      {
        className: cn(
          "flex h-6 items-center gap-1 rounded-xs type-body-small whitespace-nowrap text-text-secondary hover:text-text-primary [&>svg]:size-icon-sm",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus",
        ),
        children: (
          <>
            {icon}
            {label}
          </>
        ),
      },
    ),
  });
}
