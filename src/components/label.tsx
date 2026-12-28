import * as React from "react";
import { cn } from "../lib/cn.js";
import { useMessages } from "../lib/messages.js";

export interface LabelProps extends React.ComponentProps<"label"> {
  /** Shows a star. Also set `required` on the control itself. */
  required?: boolean;
  /** Shows "(optional)". Mark whichever is rarer in the form, not both. */
  optional?: boolean;
  /** Shows the color of a control that is off. */
  disabled?: boolean;
  /** Shows the error color. */
  invalid?: boolean;
}

/** The name of a control outside a Field, connected with `htmlFor`. Inside a Field, use its `label`. */
export function Label({ required, optional, disabled, invalid, className, children, ...props }: LabelProps) {
  const messages = useMessages();
  return (
    <span className="inline-flex w-fit items-center gap-1">
      <label
        className={cn(
          "type-body-small-strong text-text-primary",
          invalid && "text-status-danger-text",
          disabled && "text-text-disabled",
          className,
        )}
        {...props}
      >
        {children}
      </label>
      {required && (
        <span aria-hidden className="type-body-small-strong text-status-danger-text">
          *
        </span>
      )}
      {optional && <span className="type-body-small text-text-tertiary">{messages.optional}</span>}
    </span>
  );
}
