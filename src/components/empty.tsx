import * as React from "react";
import { cn } from "../lib/cn.js";

export interface EmptyProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** Says what is missing. For a search, repeat what was typed. */
  title: React.ReactNode;
  /** Says what to do. */
  description?: React.ReactNode;
  /** An icon in the circle above the title. */
  icon?: React.ReactNode;
  /** At most one main action, usually a small secondary Button. */
  action?: React.ReactNode;
}

/** Takes the place of a list or page that has nothing to show. */
export function Empty({ title, description, icon, action, className, ...props }: EmptyProps) {
  return (
    <div className={cn("flex w-full flex-col items-center gap-3 px-6 py-10 text-center", className)} {...props}>
      {icon && (
        <span
          aria-hidden
          className="flex size-14 items-center justify-center rounded-full bg-bg-subtle text-icon-secondary [&>svg]:size-icon-lg"
        >
          {icon}
        </span>
      )}
      <p className="type-heading-h3 text-text-primary">{title}</p>
      {description && <p className="type-body-small text-text-secondary">{description}</p>}
      {action}
    </div>
  );
}
