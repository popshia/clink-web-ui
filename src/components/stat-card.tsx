import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import { mergeProps } from "@base-ui/react/merge-props";
import { cn } from "../lib/cn.js";
import { useMessages } from "../lib/messages.js";
import { Status } from "./badge.js";
import { Progress } from "./progress.js";

const card = "rounded-lg border border-border-default bg-bg-surface";

const tones = {
  neutral: ["text-text-primary", "bg-accent-subtle text-accent-default"],
  danger: ["text-status-danger-text", "bg-status-danger-subtle text-status-danger-default"],
  warning: ["text-status-warning-text", "bg-status-warning-subtle text-status-warning-default"],
  success: ["text-status-success-text", "bg-status-success-subtle text-status-success-default"],
} as const;

export interface StatCardProps extends Omit<useRender.ComponentProps<"div">, "children"> {
  /** The name of the number. */
  label: React.ReactNode;
  /** The number, with its unit. */
  value: React.ReactNode;
  /** A short comparison, such as 較上月增加 12%. */
  meta?: React.ReactNode;
  /** An icon at the top right. */
  icon?: React.ReactNode;
  /** The color of the number and the icon. Use it only when the number needs attention. */
  tone?: keyof typeof tones;
  /** Opens a page: the whole card becomes one link. */
  href?: string;
}

/** One important number with its name. For your router's link, pass it in `render`. */
export function StatCard({
  label,
  value,
  meta,
  icon,
  tone = "neutral",
  href,
  render,
  className,
  ...props
}: StatCardProps) {
  const isLink = Boolean(href || render);
  return useRender({
    defaultTagName: "div",
    render: render ?? (href ? <a href={href} /> : undefined),
    props: mergeProps<"div">(
      {
        className: cn(
          card,
          "flex min-w-0 flex-col gap-3 px-5 py-4",
          isLink &&
            "transition-colors duration-fast hover:border-border-strong focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-border-focus",
          className,
        ),
        children: (
          <>
            <div className="flex min-h-8 items-center justify-between gap-2">
              <span className="type-body-small text-text-secondary">{label}</span>
              {icon && (
                <span
                  aria-hidden
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-md [&>svg]:size-icon-sm",
                    tones[tone][1],
                  )}
                >
                  {icon}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-end gap-x-2">
              <span className={cn("type-numeric-kpi", tones[tone][0])}>{value}</span>
              {meta && <span className="pb-1 type-caption text-text-secondary">{meta}</span>}
            </div>
          </>
        ),
      },
      props,
    ),
  });
}

export interface UsageCardProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** What is measured, such as CPU. */
  label: string;
  /** 0 to 100, or `null` when it cannot be read. */
  value: number | null;
  /** More detail, such as 6 核・58°C. */
  meta?: React.ReactNode;
  /** An icon before the label. */
  icon?: React.ReactNode;
  /** Turns the bar to the warning color and says 偏高. You decide from which value. */
  high?: boolean;
}

/** How much of a limit is used, in percent, with a bar. */
export function UsageCard({ label, value, meta, icon, high, className, ...props }: UsageCardProps) {
  const messages = useMessages();
  return (
    <div className={cn(card, "flex min-w-0 flex-col gap-3 p-5", className)} {...props}>
      <div className="flex items-center gap-2">
        {icon && (
          <span aria-hidden className="shrink-0 text-icon-secondary [&>svg]:size-icon-sm">
            {icon}
          </span>
        )}
        <span className="min-w-0 flex-1 truncate type-body-small-strong text-text-secondary">{label}</span>
        {high && value !== null && <Status type="warning">{messages.high}</Status>}
      </div>
      <div className="flex items-end gap-1">
        {value === null ? (
          <span aria-hidden className="type-numeric-kpi text-text-tertiary">
            —
          </span>
        ) : (
          <>
            <span className="type-numeric-kpi text-text-primary">{value}</span>
            <span className="pb-0.75 type-body-small text-text-secondary">%</span>
          </>
        )}
      </div>
      {value === null ? (
        <span aria-hidden className="h-1.5 w-full rounded-full bg-bg-subtle" />
      ) : (
        <Progress label={label} value={value} tone={high ? "warning" : "default"} />
      )}
      <span className="type-caption text-text-secondary">{value === null ? messages.noData : meta}</span>
    </div>
  );
}

export interface StatProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The name of the number. */
  label: React.ReactNode;
  /** The number, with its unit. */
  value: React.ReactNode;
}

/** A small number and its name without a card. Use several in a row. */
export function Stat({ label, value, className, ...props }: StatProps) {
  return (
    <div className={cn("flex flex-col gap-0.5", className)} {...props}>
      <span className="type-caption text-text-secondary">{label}</span>
      <span className="type-numeric-data text-text-primary">{value}</span>
    </div>
  );
}
