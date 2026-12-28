import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import { mergeProps } from "@base-ui/react/merge-props";
import { ChevronRight } from "lucide-react";
import { cn } from "../lib/cn.js";
import { aboveCover, CoverLink, type LinkTargetProps } from "../lib/cover-link.js";
import { focusInset } from "../lib/focus.js";
import { tagDot, type TagColor } from "./badge.js";

const coverFocus =
  "has-[[data-cover]:focus-visible]:outline-2 has-[[data-cover]:focus-visible]:-outline-offset-2 has-[[data-cover]:focus-visible]:outline-border-focus";

export interface ItemProps extends Omit<React.ComponentProps<"div">, "title" | "children">, LinkTargetProps {
  /** The name of the thing. */
  title: React.ReactNode;
  /** One line below the title. */
  description?: React.ReactNode;
  /** An icon in a square at the start. */
  icon?: React.ReactNode;
  /** A picture or an Avatar, in place of the icon. */
  media?: React.ReactNode;
  /** At most two. Put the rest in an action menu. */
  actions?: React.ReactNode;
  /** No frame, a border, or a gray background. */
  variant?: "plain" | "outline" | "muted";
  /** The space around the content. */
  size?: "sm" | "md";
}

/** One line in a list: picture or icon, title, description and actions. For rows with the same columns, use Table. */
export function Item({
  title,
  description,
  icon,
  media,
  actions,
  variant = "plain",
  size = "md",
  href,
  render,
  className,
  ...props
}: ItemProps) {
  const opens = Boolean(href || render);
  return (
    <div
      className={cn(
        "relative flex w-full items-center",
        size === "md" ? "gap-4 p-4" : "gap-3 px-3 py-2",
        variant === "plain" && "rounded-md",
        variant === "outline" && "rounded-lg border border-border-default bg-bg-surface",
        variant === "muted" && "rounded-lg bg-bg-subtle",
        opens && ["transition-colors duration-100 hover:bg-bg-hover", coverFocus, aboveCover],
        className,
      )}
      {...props}
    >
      {media ??
        (icon && (
          <span
            aria-hidden
            className={cn(
              "flex shrink-0 items-center justify-center rounded-md text-icon-primary",
              variant === "muted" ? "bg-bg-surface" : "bg-bg-subtle",
              size === "md" ? "size-10 [&>svg]:size-icon-md" : "size-7 [&>svg]:size-icon-sm",
            )}
          >
            {icon}
          </span>
        ))}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span
          className={cn("text-text-primary", size === "md" ? "type-body-default-strong" : "type-body-small-strong")}
        >
          {opens ? (
            <CoverLink href={href} render={render}>
              {title}
            </CoverLink>
          ) : (
            title
          )}
        </span>
        {description && <span className="type-body-small text-text-secondary">{description}</span>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}

/** Puts Items in one box with a line between them. */
export function ItemGroup({ className, children, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      className={cn(
        "w-full divide-y divide-border-subtle overflow-hidden rounded-lg border border-border-default bg-bg-surface",
        className,
      )}
      {...props}
    >
      {React.Children.map(children, (child) => child && <li>{child}</li>)}
    </ul>
  );
}

export interface ListRowProps extends Omit<useRender.ComponentProps<"button">, "children"> {
  /** The name of the row. */
  label: string;
  /** A second line below the name. */
  description?: React.ReactNode;
  /** The color of a list or tag. */
  dot?: TagColor;
  /** An icon near the end, such as a bell for lists that notify. */
  icon?: React.ReactNode;
  /** A number at the end, such as how many are inside. */
  count?: React.ReactNode;
  /** The one whose content is shown beside it. */
  selected?: boolean;
  /** Set it, also to false, for a row that opens the rows below it. */
  expanded?: boolean;
  /** Moves the row to the right, for a group inside a list. */
  nested?: boolean;
}

/** Chooses a list or folder in a side panel. For a link, pass it in `render`. */
export function ListRow({
  label,
  description,
  dot,
  icon,
  count,
  selected,
  expanded,
  nested,
  render,
  className,
  ...props
}: ListRowProps) {
  return useRender({
    defaultTagName: "button",
    render,
    props: mergeProps<"button">(
      {
        type: render ? undefined : "button",
        "aria-current": selected || undefined,
        "aria-expanded": expanded,
        className: cn(
          "relative flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-start transition-colors duration-100",
          nested && "ps-16",
          selected
            ? "bg-accent-subtle before:absolute before:top-1/2 before:inset-s-0 before:h-5.5 before:w-0.75 before:-translate-y-1/2 before:rounded-full before:bg-border-focus"
            : "hover:bg-bg-hover",
          focusInset,
          className,
        ),
        children: (
          <>
            {expanded !== undefined && (
              <ChevronRight
                aria-hidden
                className={cn(
                  "size-icon-sm shrink-0 text-icon-secondary transition-transform duration-150 motion-reduce:transition-none",
                  expanded ? "rotate-90" : "rtl:rotate-180",
                )}
              />
            )}
            {dot && <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", tagDot[dot])} />}
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span
                className={cn(
                  "truncate",
                  selected ? "type-body-default-strong text-accent-text" : "type-body-default text-text-primary",
                )}
              >
                {label}
              </span>
              {description && <span className="type-caption text-text-secondary">{description}</span>}
            </span>
            {icon && <span className="shrink-0 text-icon-secondary [&>svg]:size-icon-sm">{icon}</span>}
            {count !== undefined && <span className="shrink-0 type-numeric-data text-text-secondary">{count}</span>}
          </>
        ),
      },
      props,
    ),
  });
}

export interface ListCardProps extends Omit<React.ComponentProps<"div">, "title" | "children">, LinkTargetProps {
  /** The name of the thing. */
  title: React.ReactNode;
  /** One line below the title. */
  description?: React.ReactNode;
  /** An icon in a square at the start. */
  icon?: React.ReactNode;
  /** A Switch that turns this one on or off. */
  control?: React.ReactNode;
  /** The last result, usually a Status. */
  status?: React.ReactNode;
  /** The one whose settings are shown beside it. */
  selected?: boolean;
}

/** Chooses one of a few larger things in a side panel, such as where notifications go. */
export function ListCard({
  title,
  description,
  icon,
  control,
  status,
  selected,
  href,
  render,
  className,
  ...props
}: ListCardProps) {
  const opens = Boolean(href || render);
  return (
    <div
      aria-current={selected || undefined}
      className={cn(
        "relative flex w-full flex-col gap-2 rounded-lg border p-4",
        selected ? "border-accent-border bg-accent-subtle" : "border-border-default bg-bg-surface",
        opens && ["transition-colors duration-100", !selected && "hover:bg-bg-hover", coverFocus, aboveCover],
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-3">
        {icon && (
          <span
            aria-hidden
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-md text-icon-secondary [&>svg]:size-icon-sm",
              selected ? "bg-bg-surface" : "bg-bg-subtle",
            )}
          >
            {icon}
          </span>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="type-body-default-strong text-text-primary">
            {opens ? (
              <CoverLink href={href} render={render}>
                {title}
              </CoverLink>
            ) : (
              title
            )}
          </span>
          {description && <span className="type-caption text-text-secondary">{description}</span>}
        </div>
        {control}
      </div>
      {status}
    </div>
  );
}
