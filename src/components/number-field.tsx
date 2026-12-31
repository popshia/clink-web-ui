import * as React from "react";
import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { Minus, Plus } from "lucide-react";
import { cn } from "../lib/cn.js";
import { useMessages } from "../lib/messages.js";
import { IconButton } from "./button.js";

export interface NumberFieldProps
  extends Omit<BaseNumberField.Root.Props, "className" | "children" | "render" | "style" | "onValueChange"> {
  /** Written after the number, such as 天. */
  unit?: React.ReactNode;
  /** Called when the number changes. `null` when the field is empty. */
  onValueChange?: (value: number | null) => void;
  /** Shows the error border. Inside a Field, set `error` on the Field instead. */
  invalid?: boolean;
  /** Needed when the Number Field is not inside a Field. */
  "aria-label"?: string;
  className?: string;
}

/**
 * A small exact amount, with buttons to step it up or down. Say the range in
 * the Field's description, such as 1 到 365.
 */
export function NumberField({
  unit,
  onValueChange,
  invalid,
  "aria-label": ariaLabel,
  className,
  ...props
}: NumberFieldProps) {
  const messages = useMessages();
  return (
    <BaseNumberField.Root
      onValueChange={(value) => onValueChange?.(value)}
      className={cn("w-full", className)}
      {...props}
    >
      <BaseNumberField.Group
        {...(invalid && { "data-invalid": "" })}
        className={cn(
          "flex h-control-md w-full items-center gap-1 rounded-md border border-border-input bg-bg-surface pe-1 ps-3 text-text-primary transition-colors duration-fast",
          "not-data-invalid:not-data-disabled:not-data-readonly:hover:border-text-secondary data-invalid:border-status-danger-default",
          "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:-outline-offset-2 has-[input:focus-visible]:outline-border-focus",
          "data-disabled:border-border-default data-disabled:bg-bg-disabled data-disabled:text-text-disabled",
          "data-readonly:border-border-subtle data-readonly:bg-bg-subtle",
        )}
      >
        {/* The input is as wide as its number, so the unit follows it. A click on the empty space still lands in it. */}
        <label className="flex h-full min-w-0 flex-1 cursor-text items-center gap-1 in-data-disabled:cursor-not-allowed">
          <BaseNumberField.Input
            aria-label={ariaLabel}
            {...(invalid && { "aria-invalid": true })}
            className="-me-0.5 field-sizing-content max-w-full min-w-2 bg-transparent type-numeric-data outline-hidden"
          />
          {unit && (
            <span aria-hidden className="truncate type-body-small text-text-secondary in-data-disabled:text-text-disabled">
              {unit}
            </span>
          )}
        </label>
        <BaseNumberField.Decrement
          aria-label={messages.decrease}
          render={
            <IconButton size="sm" label={messages.decrease} tooltip={false}>
              <Minus />
            </IconButton>
          }
        />
        <BaseNumberField.Increment
          aria-label={messages.increase}
          render={
            <IconButton size="sm" label={messages.increase} tooltip={false}>
              <Plus />
            </IconButton>
          }
        />
      </BaseNumberField.Group>
    </BaseNumberField.Root>
  );
}
