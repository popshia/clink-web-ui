import * as React from "react";
import { Input as BaseInput } from "@base-ui/react/input";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "../lib/cn.js";
import { controlBox, controlHover } from "../lib/control.js";
import { useMessages } from "../lib/messages.js";
import { IconButton } from "./button.js";
import { FieldDisabledContext } from "./field.js";

export interface InputProps extends Omit<BaseInput.Props, "className" | "size"> {
  /** An icon at the start, such as `<Search />`. */
  icon?: React.ReactNode;
  /** Something at the end of the field, such as a small Icon Button. */
  trailing?: React.ReactNode;
  /** Shows the error border. Inside a Field, set `error` on the Field instead. */
  invalid?: boolean;
  /** Goes on the outer box, for width and spacing. */
  className?: string;
  /** Goes on the input element inside the box. */
  inputClassName?: string;
  ref?: React.Ref<HTMLInputElement>;
}

/** A single line of text. Put it in a Field for a label, help text and error message. */
export function Input({
  icon,
  trailing,
  invalid,
  readOnly,
  className,
  inputClassName,
  ...props
}: InputProps) {
  return (
    <div className={cn("relative w-full", className)}>
      {icon && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 inset-s-3 flex items-center text-icon-secondary [&>svg]:size-icon-sm"
        >
          {icon}
        </span>
      )}
      <BaseInput
        readOnly={readOnly}
        {...(readOnly && { "data-readonly": "" })}
        {...(invalid && { "data-invalid": "", "aria-invalid": true })}
        className={cn(
          controlBox,
          controlHover,
          "placeholder:text-text-secondary placeholder:opacity-100 disabled:placeholder:text-text-disabled",
          "data-readonly:border-border-subtle data-readonly:bg-bg-subtle",
          icon && "ps-9",
          trailing && "pe-9",
          inputClassName,
        )}
        {...props}
      />
      {trailing && <span className="absolute inset-y-0 inset-e-1 flex items-center">{trailing}</span>}
    </div>
  );
}

export type PasswordInputProps = Omit<InputProps, "type" | "trailing">;

/** Hides what is typed, with a button to show it. */
export function PasswordInput({ disabled: disabledProp, ...props }: PasswordInputProps) {
  const fieldDisabled = React.useContext(FieldDisabledContext);
  const disabled = disabledProp || fieldDisabled;
  const messages = useMessages();
  const [visible, setVisible] = React.useState(false);
  return (
    <Input
      type={visible ? "text" : "password"}
      autoComplete="current-password"
      spellCheck={false}
      autoCapitalize="none"
      disabled={disabled}
      trailing={
        <IconButton
          size="sm"
          label={visible ? messages.hidePassword : messages.showPassword}
          disabled={disabled}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff /> : <Eye />}
        </IconButton>
      }
      {...props}
    />
  );
}
