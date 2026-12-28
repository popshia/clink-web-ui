import * as React from "react";
import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import { cn } from "../lib/cn.js";

const icons = { info: Info, success: CircleCheck, warning: TriangleAlert, danger: CircleAlert, neutral: Info };

const alertTone = {
  info: ["border-status-info-border bg-status-info-subtle", "text-status-info-default", "text-status-info-text"],
  success: [
    "border-status-success-border bg-status-success-subtle",
    "text-status-success-default",
    "text-status-success-text",
  ],
  warning: [
    "border-status-warning-border bg-status-warning-subtle",
    "text-status-warning-default",
    "text-status-warning-text",
  ],
  danger: ["border-status-danger-border bg-status-danger-subtle", "text-status-danger-default", "text-status-danger-text"],
} as const;

export interface AlertProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** The color and the icon. `warning` and `danger` are read out at once by screen readers. */
  tone?: keyof typeof alertTone;
  /** What happened, in one short sentence. */
  title: React.ReactNode;
  /** One TextLink or Button that solves it. */
  action?: React.ReactNode;
  /** More detail under the title. */
  children?: React.ReactNode;
}

/** A message on the page about something that needs attention. Remove it when the problem is solved. */
export function Alert({ tone = "info", title, action, className, children, ...props }: AlertProps) {
  const [box, icon, text] = alertTone[tone];
  const Icon = icons[tone];
  return (
    <div
      role={tone === "danger" || tone === "warning" ? "alert" : "status"}
      className={cn("flex items-center gap-3 rounded-lg border px-4 py-3", box, className)}
      {...props}
    >
      <Icon aria-hidden className={cn("size-icon-md shrink-0", icon)} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className={cn("type-body-default-strong", text)}>{title}</div>
        {children && <div className="type-body-small text-text-secondary">{children}</div>}
      </div>
      {action && <div className="flex shrink-0 [&>[data-slot=text-link]]:type-body-small-strong">{action}</div>}
    </div>
  );
}

const noteTone = {
  neutral: ["bg-bg-subtle text-text-secondary", "text-icon-secondary"],
  info: ["bg-status-info-subtle text-status-info-text", ""],
  success: ["bg-status-success-subtle text-status-success-text", ""],
  warning: ["bg-status-warning-subtle text-status-warning-text", ""],
  danger: ["bg-status-danger-subtle text-status-danger-text", ""],
} as const;

export interface InlineNoteProps extends React.ComponentProps<"p"> {
  /** The color and the icon. */
  tone?: keyof typeof noteTone;
}

/** One line of context next to a field or setting. It has no action. */
export function InlineNote({ tone = "neutral", className, children, ...props }: InlineNoteProps) {
  const [box, icon] = noteTone[tone];
  const Icon = icons[tone];
  return (
    <p className={cn("flex items-start gap-2 rounded-md px-3 py-2 type-body-small", box, className)} {...props}>
      <Icon aria-hidden className={cn("mt-0.5 size-icon-sm shrink-0", icon)} />
      <span className="min-w-0 flex-1">{children}</span>
    </p>
  );
}
