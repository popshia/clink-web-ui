import * as React from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { cn } from "../lib/cn.js";
import { controlBox, controlHover } from "../lib/control.js";
import { useMessages } from "../lib/messages.js";

export interface TextareaProps extends Omit<React.ComponentProps<"textarea">, "value" | "defaultValue" | "maxLength"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /**
   * Shows a character count. People can type past the limit: the field then
   * shows its error state, so nothing they wrote is lost. Check the length
   * before saving.
   */
  limit?: number;
  /** Shows the error border. Inside a Field, set `error` on the Field instead. */
  invalid?: boolean;
}

/** Several lines of text. Put it in a Field for a label, help text and error message. */
export function Textarea({
  value,
  defaultValue = "",
  onValueChange,
  limit,
  invalid,
  readOnly,
  className,
  ...props
}: TextareaProps) {
  const messages = useMessages();
  const [inner, setInner] = React.useState(defaultValue);
  const length = (value ?? inner).length;
  const left = limit === undefined ? Infinity : limit - length;
  const wrong = invalid || left < 0;

  return (
    <div className="flex w-full flex-col gap-1.5">
      <BaseField.Control
        value={value ?? inner}
        onValueChange={(next) => {
          setInner(next);
          onValueChange?.(next);
        }}
        readOnly={readOnly}
        {...(readOnly && { "data-readonly": "" })}
        {...(wrong && { "data-invalid": "", "aria-invalid": true })}
        className={cn(
          controlBox,
          controlHover,
          "block h-24 min-h-15 resize-y py-2 placeholder:text-text-secondary placeholder:opacity-100 disabled:resize-none disabled:placeholder:text-text-disabled",
          "data-readonly:border-border-subtle data-readonly:bg-bg-subtle",
          className,
        )}
        render={<textarea />}
        {...(props as BaseField.Control.Props)}
      />
      {limit !== undefined && (
        <>
          <span
            aria-hidden
            className={cn("self-end type-caption", left < 0 ? "text-status-danger-text" : "text-text-secondary")}
          >
            {length} / {limit}
          </span>
          {/* Screen readers hear the count only near the limit, not after every letter. */}
          <span role="status" className="sr-only">
            {left < 0 ? messages.charactersOver(-left) : left <= limit * 0.1 ? messages.charactersLeft(left) : ""}
          </span>
        </>
      )}
    </div>
  );
}
