import * as React from "react";
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { Check } from "lucide-react";
import { cn } from "../lib/cn.js";
import { focusOuter } from "../lib/focus.js";

/** The 16px box. Also used by menu items, where the item itself is the control. */
export const checkboxBox = cn(
  "flex size-4 shrink-0 items-center justify-center rounded-xs border border-border-input bg-bg-surface text-text-on-accent transition-colors duration-fast",
  "data-checked:border-transparent data-checked:bg-accent-default not-data-disabled:data-indeterminate:border-transparent not-data-disabled:data-indeterminate:bg-accent-default",
  "data-disabled:border-border-default data-disabled:bg-bg-disabled data-disabled:text-text-disabled",
  "not-data-disabled:data-invalid:border-status-danger-default not-data-disabled:data-checked:data-invalid:bg-status-danger-default not-data-disabled:data-indeterminate:data-invalid:bg-status-danger-default",
);

export interface CheckboxProps extends Omit<BaseCheckbox.Root.Props, "className" | "children"> {
  /** Write it as a positive statement. Without it, set `aria-label`. */
  label?: React.ReactNode;
  /** Shows the error color. Say below the checkbox how to fix it. Inside a Field, set `error` on the Field instead. */
  invalid?: boolean;
  className?: string;
}

/** Turns one option on or off, or picks several from a list. `indeterminate` means some, not all. */
export function Checkbox({ label, invalid, disabled, className, ...props }: CheckboxProps) {
  return (
    <label
      className={cn(
        "group/checkbox inline-flex min-h-6 w-fit min-w-6 items-center gap-2 type-body-default text-text-primary",
        label == null && "justify-center",
        disabled ? "cursor-not-allowed text-text-disabled" : "cursor-pointer",
        className,
      )}
    >
      <BaseCheckbox.Root
        disabled={disabled}
        {...(invalid && { "data-invalid": "", "aria-invalid": true })}
        className={cn(
          checkboxBox,
          focusOuter,
          "group-hover/checkbox:not-data-disabled:not-data-invalid:data-unchecked:not-data-indeterminate:border-accent-default group-hover/checkbox:not-data-disabled:not-data-invalid:data-unchecked:not-data-indeterminate:bg-accent-subtle",
          "group-hover/checkbox:not-data-disabled:not-data-invalid:data-checked:bg-accent-hover group-hover/checkbox:not-data-disabled:not-data-invalid:data-indeterminate:bg-accent-hover",
        )}
        {...props}
      >
        <CheckboxMark />
      </BaseCheckbox.Root>
      {label}
    </label>
  );
}

function CheckboxMark() {
  return (
    <BaseCheckbox.Indicator className="group/mark flex items-center justify-center">
      <Check aria-hidden className="size-3 group-data-indeterminate/mark:hidden" strokeWidth={2.5} />
      <span aria-hidden className="hidden h-0.5 w-2 rounded-[1px] bg-current group-data-indeterminate/mark:block" />
    </BaseCheckbox.Indicator>
  );
}

/** One checkbox in `options` of the CheckboxGroup. */
export interface CheckboxGroupOption {
  /** The value in `onValueChange`. */
  value: string;
  /** The text beside the checkbox. */
  label: string;
  /** Turns this checkbox off. */
  disabled?: boolean;
}

export interface CheckboxGroupProps
  extends Omit<BaseCheckboxGroup.Props, "className" | "children" | "allValues" | "onValueChange"> {
  /** The question above the checkboxes. */
  label: React.ReactNode;
  /** The checkboxes, in order. */
  options: readonly CheckboxGroupOption[];
  /** Called with all checked values. */
  onValueChange?: (value: string[]) => void;
  /** The label of a checkbox that picks all options. Leave it out for no select-all. */
  selectAll?: string;
  className?: string;
}

/** Several checkboxes under one label, with an optional select-all. */
export function CheckboxGroup({
  label,
  options,
  onValueChange,
  selectAll,
  className,
  ...props
}: CheckboxGroupProps) {
  const labelId = React.useId();
  return (
    <BaseCheckboxGroup
      aria-labelledby={labelId}
      allValues={options.map((option) => option.value)}
      onValueChange={(value) => onValueChange?.(value)}
      className={cn("flex flex-col items-start gap-2", className)}
      {...props}
    >
      <span id={labelId} className="type-body-small-strong text-text-primary">
        {label}
      </span>
      {selectAll && <Checkbox parent label={selectAll} />}
      <div className={cn("flex flex-col items-start gap-2", selectAll && "ps-6")}>
        {options.map((option) => (
          <Checkbox key={option.value} value={option.value} label={option.label} disabled={option.disabled} />
        ))}
      </div>
    </BaseCheckboxGroup>
  );
}
