import * as React from "react";
import { Check, CircleAlert, Copy, RefreshCw, Sparkles, ThumbsDown, ThumbsUp } from "lucide-react";
import { cn } from "../lib/cn.js";
import { copyText as copy } from "../lib/clipboard.js";
import { useMessages } from "../lib/messages.js";
import { Avatar } from "./avatar.js";
import { Bubble, type Reaction } from "./bubble.js";
import { IconButton, TextLink } from "./button.js";

/** Styles for the plain HTML in an answer, such as what a Markdown library makes. */
const answer = cn(
  "flex min-w-0 flex-col gap-2 type-body-default text-text-primary wrap-anywhere",
  "[&_:is(ol,ul)]:flex [&_:is(ol,ul)]:flex-col [&_:is(ol,ul)]:gap-2 [&_li]:ps-5 [&_ol]:[counter-reset:point] [&_ol>li]:[counter-increment:point]",
  "[&_li]:before:-ms-5 [&_li]:before:me-2 [&_li]:before:inline-block [&_li]:before:min-w-3 [&_li]:before:text-text-secondary",
  "[&_ol>li]:before:content-[counter(point)_'.'] [&_ul>li]:before:content-['•']",
  "[&_:is(strong,b)]:type-body-default-strong",
);

export interface MessageProps extends Omit<React.ComponentProps<"div">, "onCopy"> {
  /** `person` is the one who is typing. `other` is somebody else in the chat. */
  from: "assistant" | "person" | "other";
  /** Needed for `other`. The assistant is called 助理. */
  name?: string;
  /** When it was sent, such as 14:02. */
  time?: string;
  /** `writing`: the assistant is still answering. `failed`: not sent, or the answer stopped. */
  state?: "done" | "writing" | "failed";
  /** Replaces the text of a failed message. */
  error?: string;
  /** The picture of the assistant. */
  icon?: React.ReactNode;
  /** Files, above the text. */
  attachments?: React.ReactNode;
  /** The text for the copy button. Without it, there is no copy button. */
  copyText?: string;
  /** `up`, `down` or `null`. Needs `onReactionChange`. */
  reaction?: Reaction;
  /** Shows the good and bad answer buttons. */
  onReactionChange?: (reaction: Reaction) => void;
  /** Answers again, or sends a failed message again. */
  onRetry?: () => void;
  /** More icon buttons after the ones above. */
  actions?: React.ReactNode;
}

/** One full message: who, what they said, the time and the actions. */
export function Message({
  from,
  name,
  time,
  state = "done",
  error,
  icon = <Sparkles />,
  attachments,
  copyText,
  reaction = null,
  onReactionChange,
  onRetry,
  actions,
  className,
  children,
  ...props
}: MessageProps) {
  const messages = useMessages();
  const files = attachments && (
    <div className={cn("flex flex-wrap gap-2", from === "person" && "justify-end")}>{attachments}</div>
  );
  const empty = children === undefined || children === null || children === "";

  if (from === "person") {
    return (
      <div
        role="article"
        aria-label={name ?? messages.you}
        className={cn("flex w-full flex-col items-end gap-1", className)}
        {...props}
      >
        {files}
        {!empty && (
          <Bubble side="end" variant={state === "failed" ? "danger" : "tinted"}>
            {children}
          </Bubble>
        )}
        {state === "failed" ? (
          <span role="status" className="flex items-center gap-1 type-caption text-status-danger-text">
            <CircleAlert aria-hidden className="size-3 shrink-0" />
            {error ?? messages.notSent}
            {onRetry && (
              <TextLink render={<button type="button" />} className="type-caption-strong" onClick={onRetry}>
                {messages.tryAgain}
              </TextLink>
            )}
          </span>
        ) : (
          time && <span className="type-caption text-text-tertiary">{time}</span>
        )}
      </div>
    );
  }

  const label = name ?? (from === "assistant" ? messages.assistant : "");
  if (from === "other") {
    return (
      <div role="article" aria-label={label} className={cn("flex w-full items-start gap-3", className)} {...props}>
        <Avatar size="md" name={label} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="type-body-small-strong text-text-primary">{label}</span>
            {time && <span className="type-caption text-text-tertiary">{time}</span>}
          </div>
          {files}
          {!empty && <Bubble variant="neutral">{children}</Bubble>}
        </div>
      </div>
    );
  }

  const buttons = state === "done" && (copyText !== undefined || onReactionChange || onRetry || actions);
  return (
    <div
      role="article"
      aria-label={label}
      // Screen readers wait for the finished answer.
      aria-busy={state === "writing" || undefined}
      className={cn("flex w-full items-start gap-3", className)}
      {...props}
    >
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-subtle text-accent-text [&>svg]:size-icon-sm"
      >
        {icon}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex h-8 items-center gap-2">
          <span className="type-body-small-strong text-text-primary">{label}</span>
          {time && <span className="type-caption text-text-tertiary">{time}</span>}
        </div>
        {files}
        {!empty && <div className={answer}>{children}</div>}
        {state === "writing" && (
          <span
            role="img"
            aria-label={messages.writing}
            className="h-4 w-2 animate-pulse rounded-xs bg-accent-default motion-reduce:animate-none"
          />
        )}
        {state === "failed" && (
          <div
            role="status"
            className="flex w-fit items-center gap-2 rounded-md border border-status-danger-border bg-status-danger-subtle px-3 py-2 type-body-small text-status-danger-text"
          >
            <CircleAlert aria-hidden className="size-icon-sm shrink-0" />
            {error ?? messages.answerStopped}
            {onRetry && (
              <TextLink render={<button type="button" />} className="shrink-0 type-body-small-strong" onClick={onRetry}>
                {messages.tryAgain}
              </TextLink>
            )}
          </div>
        )}
        {buttons && (
          <div className="flex gap-0.5">
            {copyText !== undefined && <CopyButton text={copyText} />}
            {onReactionChange &&
              ([
                ["up", messages.goodAnswer, ThumbsUp],
                ["down", messages.badAnswer, ThumbsDown],
              ] as const).map(([value, text, Icon]) => (
                <IconButton
                  key={value}
                  size="sm"
                  label={text}
                  selected={reaction === value}
                  onClick={() => onReactionChange(reaction === value ? null : value)}
                >
                  <Icon />
                </IconButton>
              ))}
            {onRetry && (
              <IconButton size="sm" label={messages.answerAgain} onClick={onRetry}>
                <RefreshCw />
              </IconButton>
            )}
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const messages = useMessages();
  const [copied, setCopied] = React.useState(false);
  React.useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <IconButton
      size="sm"
      label={copied ? messages.copied : messages.copy}
      onClick={async () => setCopied(await copy(text))}
      className={cn(copied && "not-data-disabled:text-status-success-text")}
    >
      {copied ? <Check /> : <Copy />}
    </IconButton>
  );
}
