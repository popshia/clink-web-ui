import { Slider as BaseSlider } from "@base-ui/react/slider";
import { cn } from "../lib/cn.js";

export interface SliderProps {
  /** The value. Set it to control the slider yourself. */
  value?: number;
  /** The value at the start. */
  defaultValue?: number;
  /** Called while the handle moves. */
  onValueChange?: (value: number) => void;
  /** Called once, when the handle is let go. Save here. */
  onValueCommitted?: (value: number) => void;
  /** The lowest value. */
  min?: number;
  /** The highest value. */
  max?: number;
  /** How much one step changes the value. */
  step?: number;
  /** How the value is written, such as `{ minimumFractionDigits: 2 }`. */
  format?: Intl.NumberFormatOptions;
  /** The name above the slider. Screen readers read it too. */
  label: string;
  /** Hides the label and value above the slider. Then show the value as text elsewhere. */
  hideHeader?: boolean;
  /** Turns the slider off. */
  disabled?: boolean;
  /** The name used when a form is submitted. */
  name?: string;
  className?: string;
}

/** Sets a rough value by dragging along a scale. For an exact number, use NumberField. */
export function Slider({
  onValueChange,
  onValueCommitted,
  step = 1,
  label,
  hideHeader,
  disabled,
  className,
  ...props
}: SliderProps) {
  return (
    <BaseSlider.Root
      step={step}
      disabled={disabled}
      aria-disabled={disabled || undefined}
      largeStep={step * 10}
      onValueChange={(value) => onValueChange?.(value as number)}
      onValueCommitted={(value) => onValueCommitted?.(value as number)}
      className={cn("group/slider flex w-full flex-col gap-1.5", className)}
      {...props}
    >
      {!hideHeader && (
        <div className="flex items-center justify-between gap-3">
          <span aria-hidden className="type-body-small-strong text-text-primary group-data-disabled/slider:text-text-disabled">
            {label}
          </span>
          <BaseSlider.Value className="type-numeric-data text-text-primary group-data-disabled/slider:text-text-disabled" />
        </div>
      )}
      <BaseSlider.Control className="flex h-7 w-full cursor-pointer touch-none items-center select-none data-disabled:cursor-not-allowed">
        <BaseSlider.Track className="h-1 w-full rounded-full bg-bg-pressed">
          <BaseSlider.Indicator className="rounded-full bg-accent-default data-disabled:bg-border-strong" />
          <BaseSlider.Thumb
            getAriaLabel={() => label}
            className={cn(
              "group/thumb size-4.5 rounded-full border-2 border-accent-default bg-bg-surface transition-colors duration-fast",
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-border-focus",
              "data-dragging:bg-accent-default data-disabled:border-border-strong",
              // The halo around the handle.
              "group-hover/slider:not-data-disabled:ring-5 data-dragging:ring-5 ring-accent-subtle-hover",
            )}
          >
            <BaseSlider.Value
              aria-hidden
              className="pointer-events-none absolute bottom-full left-1/2 mb-2.25 hidden -translate-x-1/2 rounded-sm bg-bg-inverse px-2 py-0.5 type-numeric-data whitespace-nowrap text-text-inverse group-data-dragging/thumb:block"
            />
          </BaseSlider.Thumb>
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}
