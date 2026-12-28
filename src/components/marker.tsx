import * as React from "react";
import { Info } from "lucide-react";
import { cn } from "../lib/cn.js";
import { Separator } from "./separator.js";
import { Spinner } from "./spinner.js";

export interface MarkerProps extends React.ComponentProps<"div"> {
  /** `working`: a short task that is still going on. `separator`: a new day or topic. */
  type?: "status" | "working" | "separator" | "bordered";
  /** Replaces the icon of `status` and `bordered`. */
  icon?: React.ReactNode;
  /** One short line. */
  children: React.ReactNode;
}

/** A line in a chat that is not a message, such as a date or what the system did. */
export function Marker({ type = "status", icon = <Info />, className, children, ...props }: MarkerProps) {
  if (type === "separator") return <Separator label={children} className={className} {...props} />;
  return (
    <div
      role={type === "working" ? "status" : undefined}
      className={cn(
        "flex w-full items-center gap-2 type-body-small text-text-secondary",
        type === "bordered" && "border-b border-border-default pb-2",
        className,
      )}
      {...props}
    >
      {type === "working" ? (
        <Spinner className="shrink-0" />
      ) : (
        <span aria-hidden className="shrink-0 text-icon-secondary [&>svg]:size-icon-sm">
          {icon}
        </span>
      )}
      <span className="min-w-0">{children}</span>
    </div>
  );
}
