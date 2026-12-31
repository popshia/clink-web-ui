import { Progress as BaseProgress } from "@base-ui/react/progress";
import { cn } from "../lib/cn.js";

const tones = {
  default: "bg-accent-default",
  success: "bg-status-success-default",
  warning: "bg-status-warning-default",
  danger: "bg-status-danger-default",
};

export interface ProgressProps {
  /** 0 to 100, or `null` when nobody knows how long it takes. */
  value: number | null;
  /** The color of the bar. */
  tone?: keyof typeof tones;
  /** Read by screen readers, such as "匯出進度". */
  label: string;
  className?: string;
}

/** How far a task has come. */
export function Progress({ value, tone = "default", label, className }: ProgressProps) {
  return (
    <BaseProgress.Root value={value} aria-label={label} className={cn("w-full", className)}>
      <BaseProgress.Track className="relative h-1.5 overflow-hidden rounded-full bg-bg-subtle">
        <BaseProgress.Indicator
          className={cn(
            "h-full rounded-full transition-[width] duration-base",
            tones[tone],
            value === null && "absolute left-[30%] w-2/5 animate-indeterminate motion-reduce:animate-none",
          )}
        />
      </BaseProgress.Track>
    </BaseProgress.Root>
  );
}
