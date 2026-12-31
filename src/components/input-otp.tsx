import * as React from "react";
import { OTPField } from "@base-ui/react/otp-field";
import { Minus } from "lucide-react";
import { cn } from "../lib/cn.js";
import { useMessages } from "../lib/messages.js";

export interface InputOTPProps
  extends Omit<OTPField.Root.Props, "className" | "children" | "length" | "onValueChange" | "onValueComplete" | "render"> {
  /** How many characters the code has. */
  length?: number;
  /** Called after every change, with the characters typed so far. */
  onValueChange?: (value: string) => void;
  /** Called when every box is filled, also after pasting. Check the code here. */
  onValueComplete?: (value: string) => void;
  /** Shows the error border. Inside a Field, set `error` on the Field instead. */
  invalid?: boolean;
  /** Needed when it is not inside a Field. */
  "aria-label"?: string;
  className?: string;
}

/**
 * Boxes for a one-time code. Pasting the whole code and the phone's automatic
 * fill both work. After an error, keep the code and offer to send a new one.
 */
export function InputOTP({
  length = 6,
  onValueChange,
  onValueComplete,
  invalid,
  "aria-label": label,
  className,
  ...props
}: InputOTPProps) {
  const messages = useMessages();
  const firstId = React.useId();
  const half = length > 4 && length % 2 === 0 ? length / 2 : undefined;
  return (
    <OTPField.Root
      length={length}
      onValueChange={(value) => onValueChange?.(value)}
      onValueComplete={(value) => onValueComplete?.(value)}
      {...(label && { role: "group", "aria-label": label })}
      className={cn("flex w-fit max-w-full items-center gap-2", className)}
      {...props}
    >
      {/* Base UI leaves the label of the first box to a Field, so without one it needs an id. */}
      {label && (
        <span id={firstId} className="sr-only">
          {messages.character(1, length)}
        </span>
      )}
      {Array.from({ length }, (_, index) => (
        <React.Fragment key={index}>
          {index === half && <Minus aria-hidden className="size-icon-sm shrink-0 text-icon-secondary" />}
          <OTPField.Input
            // In a Field, the first box is read with the label of the Field.
            aria-label={index === 0 ? undefined : messages.character(index + 1, length)}
            {...(index === 0 && label && { "aria-labelledby": firstId })}
            {...(invalid && { "data-invalid": "", "aria-invalid": true })}
            className={cn(
              "h-11 w-10 min-w-0 shrink rounded-md border border-border-input bg-bg-surface text-center type-heading-h3 text-text-primary transition-colors duration-fast",
              "focus:outline-2 focus:-outline-offset-2 focus:outline-border-focus data-invalid:border-status-danger-default",
              "disabled:cursor-not-allowed disabled:border-border-default disabled:bg-bg-disabled disabled:text-text-disabled",
            )}
          />
        </React.Fragment>
      ))}
    </OTPField.Root>
  );
}
