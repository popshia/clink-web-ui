import * as React from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { cn } from "../lib/cn.js";
import { focusInset } from "../lib/focus.js";
import { useMessages } from "../lib/messages.js";

const styles = {
  primary: "bg-accent-default px-3 text-text-on-accent",
  tinted: "bg-accent-subtle px-3 text-text-primary",
  neutral: "bg-bg-subtle px-3 text-text-primary",
  outline: "border border-border-default bg-bg-surface px-3 text-text-primary",
  plain: "rounded-none py-1 text-text-primary",
  danger: "border border-status-danger-border bg-status-danger-subtle px-3 text-status-danger-text",
};

export interface BubbleProps extends React.ComponentProps<"div"> {
  /**
   * `tinted`: from the person who is typing, or `primary` for more contrast.
   * `neutral` and `outline`: other people. `plain`: long answers. `danger`: not sent.
   */
  variant?: keyof typeof styles;
  /** `end` is the person who is typing, `start` is the other side. */
  side?: "start" | "end";
  /** Goes below the bubble, usually BubbleReactions. */
  reactions?: React.ReactNode;
}

/** The shape around one chat message. For the name, the time and the actions, use Message. */
export function Bubble({ variant = "neutral", side = "start", reactions, className, children, ...props }: BubbleProps) {
  return (
    <div className={cn("flex w-full flex-col gap-1", side === "end" ? "items-end" : "items-start", className)} {...props}>
      <div
        className={cn(
          "max-w-3/4 rounded-lg py-2 type-body-default wrap-anywhere whitespace-pre-wrap",
          side === "end" ? "rounded-ee-xs" : "rounded-es-xs",
          styles[variant],
        )}
      >
        {children}
      </div>
      {reactions}
    </div>
  );
}

export type Reaction = "up" | "down" | null;

export interface BubbleReactionsProps extends Omit<React.ComponentProps<"div">, "children" | "defaultValue"> {
  /** The answer picked: `up`, `down` or `null` for none. Set it to control it yourself. */
  value?: Reaction;
  /** The answer picked at the start. */
  defaultValue?: Reaction;
  /** Gets `null` when people take their answer back. */
  onValueChange?: (value: Reaction) => void;
}

/** Good and bad answer buttons under a message from the assistant. */
export function BubbleReactions({ value, defaultValue = null, onValueChange, className, ...props }: BubbleReactionsProps) {
  const messages = useMessages();
  const [inner, setInner] = React.useState<Reaction>(defaultValue);
  const picked = value === undefined ? inner : value;
  return (
    <div
      className={cn(
        "flex w-fit gap-0.5 rounded-full border border-border-default bg-bg-surface p-0.5 shadow-raised",
        className,
      )}
      {...props}
    >
      {([
        ["up", messages.goodAnswer, ThumbsUp],
        ["down", messages.badAnswer, ThumbsDown],
      ] as const).map(([name, label, Icon]) => (
        <button
          key={name}
          type="button"
          aria-label={label}
          aria-pressed={picked === name}
          onClick={() => {
            const next = picked === name ? null : name;
            setInner(next);
            onValueChange?.(next);
          }}
          className={cn(
            "flex size-6 cursor-pointer items-center justify-center rounded-full transition-colors duration-fast",
            picked === name ? "bg-accent-subtle text-accent-text" : "text-icon-secondary hover:bg-bg-hover",
            focusInset,
          )}
        >
          <Icon aria-hidden className="size-3" />
        </button>
      ))}
    </div>
  );
}
