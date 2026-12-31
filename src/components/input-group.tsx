import * as React from "react";
import { Input as BaseInput } from "@base-ui/react/input";
import { cn } from "../lib/cn.js";
import { Kbd } from "./kbd.js";

export interface InputGroupProps extends Omit<BaseInput.Props, "className" | "size" | "prefix"> {
  /** A fixed part before the value, such as https://. */
  prefix?: React.ReactNode;
  /** A fixed part after the value, such as GB. */
  suffix?: React.ReactNode;
  /** An icon at the start, such as `<Search />`. */
  icon?: React.ReactNode;
  /** Shows keys at the end, such as `Ctrl+K`. Listening to them is up to you. */
  shortcut?: string;
  /** A small Icon Button that works on the value, such as copy. */
  action?: React.ReactNode;
  /** Shows the error border. Inside a Field, set `error` on the Field instead. */
  invalid?: boolean;
  className?: string;
  ref?: React.Ref<HTMLInputElement>;
}

/** An Input joined with a fixed text, an icon, a shortcut or a button. */
export function InputGroup({
  prefix,
  suffix,
  icon,
  shortcut,
  action,
  invalid,
  readOnly,
  className,
  ...props
}: InputGroupProps) {
  const prefixId = React.useId();
  const suffixId = React.useId();
  const addon = "flex h-full shrink-0 items-center px-3 bg-bg-subtle type-body-default whitespace-nowrap text-text-secondary group-has-[input:disabled]/box:bg-bg-disabled";
  return (
    <div
      className={cn(
        "group/box flex h-control-md w-full items-center overflow-hidden rounded-md border border-border-input bg-bg-surface transition-colors duration-fast",
        "not-has-[input:disabled]:not-has-[[data-invalid]]:not-has-[input:read-only]:hover:border-text-secondary has-[[data-invalid]]:border-status-danger-default",
        "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:-outline-offset-2 has-[input:focus-visible]:outline-border-focus",
        "has-[input:disabled]:border-border-default has-[input:disabled]:bg-bg-disabled",
        readOnly && "border-border-subtle bg-bg-subtle",
        className,
      )}
    >
      {/* As descriptions of the input, both parts are read together with its label. */}
      {prefix !== undefined && (
        <span id={prefixId} className={cn(addon, "border-e border-border-default")}>
          {prefix}
        </span>
      )}
      <div
        className={cn("flex h-full min-w-0 flex-1 items-center gap-2 ps-3", action ? "pe-1" : shortcut ? "pe-1.5" : "pe-3")}
      >
        {icon && (
          <span aria-hidden className="shrink-0 text-icon-secondary group-has-[input:disabled]/box:text-text-disabled [&>svg]:size-icon-sm">
            {icon}
          </span>
        )}
        <BaseInput
          readOnly={readOnly}
          aria-describedby={cn(prefix !== undefined && prefixId, suffix !== undefined && suffixId) || undefined}
          {...(invalid && { "data-invalid": "", "aria-invalid": true })}
          className="h-full min-w-0 flex-1 bg-transparent type-body-default text-text-primary outline-hidden placeholder:text-text-tertiary placeholder:opacity-100 disabled:cursor-not-allowed disabled:text-text-disabled disabled:placeholder:text-text-disabled"
          {...props}
        />
        {shortcut && <Kbd aria-hidden keys={shortcut} size="sm" />}
        {action}
      </div>
      {suffix !== undefined && (
        <span id={suffixId} className={cn(addon, "border-s border-border-default")}>
          {suffix}
        </span>
      )}
    </div>
  );
}
