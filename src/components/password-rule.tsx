import * as React from "react";
import { CircleAlert, CircleCheck } from "lucide-react";
import { cn } from "../lib/cn.js";
import { useMessages } from "../lib/messages.js";

export interface PasswordRuleProps extends React.ComponentProps<"li"> {
  /** `default` until people type, then `met`. Use `not-met` only after they leave the field. */
  state?: "default" | "met" | "not-met";
}

/** One rule for a new password, such as 至少 8 個字元. Put the rules in a `<ul>` under the PasswordInput. */
export function PasswordRule({ state = "default", className, children, ...props }: PasswordRuleProps) {
  const messages = useMessages();
  return (
    <li
      className={cn(
        "flex items-center gap-2 type-body-small",
        state === "default" && "text-text-secondary",
        state === "met" && "text-text-primary",
        state === "not-met" && "text-status-danger-text",
        className,
      )}
      {...props}
    >
      {state === "default" && (
        <span aria-hidden className="size-icon-sm shrink-0 rounded-full border-[1.5px] border-border-input" />
      )}
      {state === "met" && <CircleCheck aria-hidden className="size-icon-sm shrink-0 text-status-success-text" />}
      {state === "not-met" && <CircleAlert aria-hidden className="size-icon-sm shrink-0" />}
      <span>
        {state !== "default" && (
          <span className="sr-only">{state === "met" ? messages.ruleMet : messages.ruleNotMet}</span>
        )}
        {children}
      </span>
    </li>
  );
}
