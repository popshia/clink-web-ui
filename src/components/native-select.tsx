import * as React from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { ChevronsUpDown } from "lucide-react";
import { cn } from "../lib/cn.js";
import { controlBox, controlHover } from "../lib/control.js";

export interface NativeSelectProps<Value extends string = string>
  extends Omit<React.ComponentProps<"select">, "className" | "children" | "value" | "defaultValue" | "multiple" | "size"> {
  options: readonly { value: Value; label: string; disabled?: boolean }[];
  value?: Value | "";
  defaultValue?: Value | "";
  onValueChange?: (value: Value) => void;
  /** Shown while nothing is picked. */
  placeholder?: string;
  /** Shows the error border. Inside a Field, set `error` on the Field instead. */
  invalid?: boolean;
  className?: string;
}

/** Looks like Select, but opens the phone's or browser's own list. For forms used mostly on phones. */
export function NativeSelect<Value extends string = string>({
  options,
  value,
  defaultValue,
  onValueChange,
  onChange,
  placeholder,
  invalid,
  className,
  ...props
}: NativeSelectProps<Value>) {
  return (
    <div className={cn("relative w-full", className)}>
      <BaseField.Control
        value={value}
        defaultValue={value === undefined ? (defaultValue ?? (placeholder ? "" : undefined)) : undefined}
        render={
          <select
            {...props}
            onChange={(event) => {
              onChange?.(event);
              onValueChange?.(event.currentTarget.value as Value);
            }}
          >
            {placeholder && (
              <option value="" disabled hidden>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option key={option.value} value={option.value} disabled={option.disabled}>
                {option.label}
              </option>
            ))}
          </select>
        }
        disabled={props.disabled}
        {...(invalid && { "data-invalid": "", "aria-invalid": true })}
        className={cn(controlBox, controlHover, "peer cursor-pointer appearance-none rounded-xs truncate pe-8 opacity-100")}
      />
      <ChevronsUpDown
        aria-hidden
        className="pointer-events-none absolute inset-y-0 inset-e-2 my-auto size-icon-sm text-icon-primary peer-disabled:text-text-disabled"
      />
    </div>
  );
}
