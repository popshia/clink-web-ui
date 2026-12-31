import * as React from "react";
import { cn } from "../lib/cn.js";
import { aboveCover, CoverLink, type LinkTargetProps } from "../lib/cover-link.js";

export interface CardProps extends Omit<React.ComponentProps<"div">, "title">, LinkTargetProps {
  /** The heading of the card. */
  title?: React.ReactNode;
  /** One line about the content. */
  description?: React.ReactNode;
  /** A small Icon Button at the top right, usually an action menu. */
  menu?: React.ReactNode;
  /** Small buttons at the bottom. */
  footer?: React.ReactNode;
  /** `raised` floats over a busy background. `muted` has no border. */
  variant?: "outline" | "raised" | "muted";
  /** Shows a thicker border. Say it in the content or with a control too. */
  selected?: boolean;
  /** The level of the title in the page. */
  headingLevel?: 2 | 3 | 4;
}

/** Groups one topic with its title, content and actions. */
export function Card({
  title,
  description,
  menu,
  footer,
  variant = "outline",
  selected,
  headingLevel = 3,
  href,
  render,
  className,
  children,
  ...props
}: CardProps) {
  const Heading = `h${headingLevel}` as const;
  const opens = Boolean(href || render);
  return (
    <div
      className={cn(
        "relative flex w-full flex-col rounded-lg",
        variant === "outline" && "border border-border-default bg-bg-surface",
        variant === "raised" && "bg-bg-surface shadow-card",
        variant === "muted" && "bg-bg-subtle",
        selected &&
          (variant === "outline"
            ? "border-accent-default inset-ring-1 inset-ring-accent-default"
            : "inset-ring-2 inset-ring-accent-default"),
        opens && [
          "transition-[border-color,box-shadow] duration-fast",
          !selected && "hover:border-border-strong hover:shadow-card",
          "has-[[data-cover]:focus-visible]:outline-2 has-[[data-cover]:focus-visible]:-outline-offset-2 has-[[data-cover]:focus-visible]:outline-border-focus",
          aboveCover,
        ],
        className,
      )}
      {...props}
    >
      {(title || menu) && (
        <div className="flex items-start gap-3 px-5 pt-5 pb-3">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            {title && (
              <Heading className="type-heading-h3 text-text-primary">
                {opens ? (
                  <CoverLink href={href} render={render}>
                    {title}
                  </CoverLink>
                ) : (
                  title
                )}
              </Heading>
            )}
            {description && <p className="type-body-small text-text-secondary">{description}</p>}
          </div>
          {menu && <div className="shrink-0 [&_[data-slot=icon-button]:not([data-disabled],[aria-pressed=true])]:text-icon-primary">{menu}</div>}
        </div>
      )}
      {children !== undefined && (
        <div className={cn("flex flex-col gap-3 px-5 pb-5", title || menu ? "pt-1" : "pt-5")}>{children}</div>
      )}
      {footer && <div className="flex justify-end gap-2 border-t border-border-default px-5 py-3">{footer}</div>}
    </div>
  );
}
