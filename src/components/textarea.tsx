import * as React from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { GripHorizontal } from "lucide-react";
import { cn } from "../lib/cn.js";
import { controlBox, controlHover } from "../lib/control.js";
import { useMessages } from "../lib/messages.js";

export interface TextareaProps extends Omit<React.ComponentProps<"textarea">, "value" | "defaultValue" | "maxLength"> {
  /** The text. Set it to control the field yourself. */
  value?: string;
  /** The text at the start. */
  defaultValue?: string;
  /** Called after every change. */
  onValueChange?: (value: string) => void;
  /**
   * Shows a character count. People can type past the limit: the field then
   * shows its error state, so nothing they wrote is lost. Check the length
   * before saving.
   */
  limit?: number;
  /** A short note under the field, beside the count, such as 最多 200 個字. */
  hint?: React.ReactNode;
  /** Shows the error border. Inside a Field, set `error` on the Field instead. */
  invalid?: boolean;
}

/** Several lines of text. Put it in a Field for a label, help text and error message. */
export function Textarea({
  value,
  defaultValue = "",
  onValueChange,
  limit,
  hint,
  invalid,
  readOnly,
  disabled,
  className,
  ...props
}: TextareaProps) {
  const messages = useMessages();
  const [inner, setInner] = React.useState(defaultValue);
  const length = (value ?? inner).length;
  const left = limit === undefined ? Infinity : limit - length;
  const wrong = invalid || left < 0;
  const hintId = React.useId();

  return (
    <div className="group/textarea flex w-full flex-col gap-1.5">
      <div className="relative">
        <BaseField.Control
          disabled={disabled}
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
            "peer block h-24 min-h-15 resize-y py-2 placeholder:text-text-tertiary placeholder:opacity-100 disabled:resize-none disabled:placeholder:text-text-disabled",
            "data-readonly:border-border-default data-readonly:bg-bg-subtle",
            // Our own handle takes the place of the one the browser draws.
            "[&::-webkit-resizer]:hidden",
            className,
          )}
          render={<textarea />}
          {...(props as BaseField.Control.Props)}
          {...(hint && { "aria-describedby": [hintId, props["aria-describedby"]].filter(Boolean).join(" ") })}
        />
        <GripHorizontal
          aria-hidden
          className="pointer-events-none absolute inset-e-1 bottom-1 hidden size-3 text-icon-secondary peer-disabled:text-text-disabled supports-[selector(::-webkit-resizer)]:block"
        />
      </div>
      {(hint || limit !== undefined) && (
        <div className="flex items-start gap-3 type-caption">
          {hint && (
            <span id={hintId} className="text-text-secondary group-has-data-invalid/textarea:text-status-danger-text">
              {hint}
            </span>
          )}
          {limit !== undefined && (
            <>
              <span
                aria-hidden
                className={cn("ms-auto shrink-0", left < 0 ? "text-status-danger-text" : "text-text-tertiary")}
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
      )}
    </div>
  );
}
