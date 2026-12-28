import * as React from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { CircleAlert } from "lucide-react";
import { cn } from "../lib/cn.js";
import { useMessages } from "../lib/messages.js";

/** Tells parts that Base UI does not know, such as the eye button, that the field is off. */
export const FieldDisabledContext = React.createContext(false);

export interface FieldProps extends Omit<BaseField.Root.Props, "className" | "invalid" | "children"> {
  /** The name of the control. Clicking it moves the focus there. */
  label: React.ReactNode;
  /** One sentence of help. Leave it out when the label says enough. */
  description?: React.ReactNode;
  /** Say how to fix the problem. When this is set, the control shows its error state. */
  error?: React.ReactNode;
  /** Shows a star after the label. Also set `required` on the control itself. */
  required?: boolean;
  /** Shows "(optional)" after the label. */
  optional?: boolean;
  /** `horizontal` is for settings pages: label on the left, control on the right. */
  layout?: "vertical" | "horizontal";
  className?: string;
  /** One control: Input, PasswordInput, Select or another form control. */
  children: React.ReactNode;
}

/**
 * Wraps one form control with its label, help text and error message, and
 * connects all three to the control for screen readers.
 */
export function Field({
  label,
  description,
  error,
  required,
  optional,
  layout = "vertical",
  className,
  children,
  ...props
}: FieldProps) {
  const messages = useMessages();
  const hasError = Boolean(error);

  // A click on the label of a Select moves focus to it without opening the list.
  const focusSelect = (event: React.MouseEvent<HTMLLabelElement>) => {
    const control = event.currentTarget.control;
    if (control?.getAttribute("role") === "combobox") {
      event.preventDefault();
      control.focus();
    }
  };

  return (
    <BaseField.Root
      invalid={hasError || undefined}
      className={cn(
        "group flex w-full",
        layout === "vertical" ? "flex-col gap-1.5" : "items-start gap-6",
        className,
      )}
      {...props}
    >
      <div className={cn("flex flex-col gap-0.5", layout === "horizontal" && "w-50 shrink-0")}>
        <div className="flex items-center gap-1">
          <BaseField.Label
            onClick={focusSelect}
            className="type-body-small-strong text-text-primary data-disabled:text-text-disabled data-invalid:text-status-danger-text"
          >
            {label}
          </BaseField.Label>
          {required && (
            <span aria-hidden className="type-body-small-strong text-status-danger-text">
              *
            </span>
          )}
          {optional && <span className="type-body-small text-text-tertiary">{messages.optional}</span>}
        </div>
        {description && (
          <BaseField.Description className="type-caption text-text-secondary data-disabled:text-text-disabled">
            {description}
          </BaseField.Description>
        )}
      </div>
      <div className={cn("flex w-full min-w-0 flex-col gap-1.5", layout === "horizontal" && "flex-1")}>
        <FieldDisabledContext.Provider value={props.disabled ?? false}>{children}</FieldDisabledContext.Provider>
        {hasError && (
          <BaseField.Error match className="flex items-center gap-1 type-caption text-status-danger-text">
            <CircleAlert aria-hidden className="size-3 shrink-0" />
            {error}
          </BaseField.Error>
        )}
      </div>
    </BaseField.Root>
  );
}
