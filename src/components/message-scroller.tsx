import * as React from "react";
import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import { ArrowDown, Sparkles } from "lucide-react";
import { cn } from "../lib/cn.js";
import { useMessages } from "../lib/messages.js";
import { Button } from "./button.js";
import { Spinner } from "./spinner.js";

/** What `ref` of the MessageScroller gives you. */
export interface MessageScrollerHandle {
  /** Call it after the person sends a message. */
  scrollToNewest: () => void;
}

export interface MessageScrollerProps {
  /** Messages and Markers, oldest first. Give each one a `key` that stays the same. */
  children?: React.ReactNode;
  /** Shown while there are no messages, usually MessageScrollerEmpty. */
  empty?: React.ReactNode;
  /** Called near the top, to load older messages. The view does not jump when they arrive. */
  onReachTop?: () => void;
  /** Shows a spinner at the top. `onReachTop` is not called meanwhile. */
  loadingOlder?: boolean;
  /** The box around it. Leave it out when the chat fills the page. */
  frame?: boolean;
  /** Read by screen readers. */
  "aria-label"?: string;
  /** Set the height here, such as `h-140`. */
  className?: string;
  ref?: React.Ref<MessageScrollerHandle>;
}

/** Counts as being at the end, because browsers round the position. */
const near = 24;

/**
 * The scrolling list of messages in a chat. It follows new messages at the
 * end, and stays where people read after they scroll up.
 */
export function MessageScroller({
  children,
  empty,
  onReachTop,
  loadingOlder,
  frame = true,
  className,
  "aria-label": label,
  ref,
}: MessageScrollerProps) {
  const messages = useMessages();
  const viewport = React.useRef<HTMLDivElement>(null);
  const content = React.useRef<HTMLDivElement>(null);
  const following = React.useRef(true);
  /** The message at the top of the view, and how far it is from the edge. */
  const anchor = React.useRef<{ element: Element; top: number } | null>(null);
  const [away, setAway] = React.useState(false);
  const isEmpty = React.Children.toArray(children).length === 0;

  const remember = () => {
    const box = viewport.current;
    if (!box || !content.current) return;
    const edge = box.getBoundingClientRect().top;
    const element = Array.from(content.current.querySelectorAll(":scope > [data-item]")).find(
      (item) => item.getBoundingClientRect().bottom > edge,
    );
    anchor.current = element ? { element, top: element.getBoundingClientRect().top - edge } : null;
  };

  const toNewest = (smooth?: boolean) => {
    const box = viewport.current;
    if (!box) return;
    following.current = true;
    setAway(false);
    const calm = !smooth || matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ top: box.scrollHeight, behavior: calm ? "instant" : "smooth" });
  };
  React.useImperativeHandle(ref, () => ({ scrollToNewest: () => toNewest() }));

  React.useLayoutEffect(() => {
    const box = viewport.current;
    if (!box || !content.current || isEmpty) return;
    // Runs before the browser paints, so nobody sees the list move.
    const observer = new ResizeObserver(() => {
      if (following.current) {
        box.scrollTo({ top: box.scrollHeight, behavior: "instant" });
      } else if (anchor.current?.element.isConnected) {
        const now = anchor.current.element.getBoundingClientRect().top - box.getBoundingClientRect().top;
        if (Math.abs(now - anchor.current.top) > 0.5) box.scrollTop += now - anchor.current.top;
      }
      remember();
    });
    observer.observe(content.current);
    observer.observe(box);
    return () => observer.disconnect();
  }, [isEmpty]);

  const last = React.useRef(0);
  const onScroll = () => {
    const box = viewport.current!;
    const atEnd = box.scrollHeight - box.clientHeight - box.scrollTop <= near;
    // Only scrolling up stops it. On the way down to the newest message it keeps following.
    if (atEnd) following.current = true;
    else if (box.scrollTop < last.current - 1) following.current = false;
    setAway(!following.current);
    if (box.scrollTop < 120 && box.scrollTop < last.current && !loadingOlder) onReachTop?.();
    last.current = box.scrollTop;
    remember();
  };

  const shape = cn("relative min-h-0 w-full overflow-hidden", frame && "rounded-lg border border-border-default bg-bg-surface");
  if (isEmpty) return <div className={cn(shape, "flex flex-col", className)}>{empty}</div>;
  return (
    <BaseScrollArea.Root className={cn(shape, className)}>
      <BaseScrollArea.Viewport
        ref={viewport}
        role="log"
        aria-label={label ?? messages.conversation}
        onScroll={onScroll}
        className="size-full rounded-[inherit] outline-hidden [overflow-anchor:none] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-border-focus"
      >
        <BaseScrollArea.Content ref={content} className="flex flex-col gap-6 px-4 py-6 sm:px-10">
          {loadingOlder && <Spinner label={messages.loading} className="mx-auto shrink-0" />}
          {React.Children.map(children, (child) => (
            <div data-item="" className="min-w-0">
              {child}
            </div>
          ))}
        </BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      <BaseScrollArea.Scrollbar orientation="vertical" className="my-1.75 me-0.75 flex w-1.5">
        <BaseScrollArea.Thumb className="w-full rounded-full bg-border-strong" />
      </BaseScrollArea.Scrollbar>
      {away && (
        <button
          type="button"
          onClick={() => {
            toNewest(true);
            viewport.current?.focus({ preventScroll: true });
          }}
          className="absolute bottom-3.75 left-1/2 flex h-9 -translate-x-1/2 cursor-pointer items-center gap-2 rounded-full border border-border-default bg-bg-surface-raised px-4 type-body-small-strong whitespace-nowrap text-text-primary shadow-popover hover:bg-bg-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-border-focus"
        >
          <ArrowDown aria-hidden className="size-icon-sm text-icon-primary" />
          {messages.toNewest}
        </button>
      )}
    </BaseScrollArea.Root>
  );
}

export interface MessageScrollerEmptyProps {
  /** A greeting, such as 想知道什麼？ */
  title: React.ReactNode;
  /** Replaces the icon above the greeting. */
  icon?: React.ReactNode;
  /** A few questions to start with. */
  suggestions?: readonly string[];
  /** Called with the question people click. Send it, or put it in the PromptInput. */
  onSuggestionClick?: (suggestion: string) => void;
}

/** The start of a chat. Put it in `empty` of the MessageScroller. */
export function MessageScrollerEmpty({
  title,
  icon = <Sparkles />,
  suggestions = [],
  onSuggestionClick,
}: MessageScrollerEmptyProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-10 text-center">
      <span
        aria-hidden
        className="flex size-12 items-center justify-center rounded-full bg-accent-subtle text-accent-text [&>svg]:size-icon-lg"
      >
        {icon}
      </span>
      <p className="type-heading-h2 text-text-primary">{title}</p>
      {suggestions.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2">
          {suggestions.map((suggestion) => (
            <Button key={suggestion} size="sm" variant="secondary" onClick={() => onSuggestionClick?.(suggestion)}>
              {suggestion}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
