import * as React from "react";
import { Collapsible } from "@base-ui/react/collapsible";
import { Brain, ChevronDown, ChevronRight, Circle, CircleAlert, FileText } from "lucide-react";
import { cn } from "../lib/cn.js";
import { useMessages } from "../lib/messages.js";
import { Spinner } from "./spinner.js";

const panel =
  "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-150 ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none";
const trigger =
  "cursor-pointer rounded-xs text-start outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus";

/** Points to the side while closed and down while open. */
const Chevron = ({ open }: { open: boolean }) =>
  open ? (
    <ChevronDown aria-hidden className="size-icon-sm shrink-0 text-icon-secondary" />
  ) : (
    <ChevronRight aria-hidden className="size-icon-sm shrink-0 text-icon-secondary rtl:-scale-x-100" />
  );

export interface TraceProps extends React.ComponentProps<"div"> {
  /** The assistant is still at it: the steps are open. They close when it is done. */
  working?: boolean;
  /** Shows the steps of a finished trace from the start. */
  defaultOpen?: boolean;
  /** How long it took, for the line of a finished trace. */
  seconds?: number;
  /** Replaces the built-in line, such as 處理了 12 秒，共 3 個步驟. */
  summary?: string;
  /** TraceLines, in the order they happened. */
  children: React.ReactNode;
}

/** What the assistant did to get to an answer, step by step. For one short step, use Marker. */
export function Trace({ working = false, defaultOpen, seconds, summary, className, children, ...props }: TraceProps) {
  const messages = useMessages();
  // What people chose. A finished trace starts closed, so the answer comes first.
  const [chosen, setChosen] = React.useState<boolean | null>(defaultOpen ?? null);
  const [before, setBefore] = React.useState(working);
  if (before !== working) {
    setBefore(working);
    setChosen(null);
  }
  const open = chosen ?? working;
  const text =
    summary ?? (working ? messages.traceWorking : messages.traceDone(React.Children.toArray(children).length, seconds));

  return (
    <Collapsible.Root
      open={open}
      onOpenChange={setChosen}
      render={<div className={cn("flex w-full flex-col gap-1", className)} {...props} />}
    >
      <Collapsible.Trigger className={cn(trigger, "flex h-8 w-fit max-w-full items-center gap-2")}>
        {working ? (
          <Spinner className="shrink-0" />
        ) : (
          <Brain aria-hidden className="size-icon-sm shrink-0 text-icon-secondary" />
        )}
        <span className="truncate type-body-small-strong text-text-secondary">{text}</span>
        <Chevron open={open} />
      </Collapsible.Trigger>
      <Collapsible.Panel className={panel}>
        <ol className="flex flex-col border-s border-border-default ps-3">{children}</ol>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}

export interface TraceLineProps {
  /** What was done, in plain words, such as 搜尋文件. */
  title: string;
  /** What came out of it, such as 3 個結果. For a failed step, say what happened. */
  detail?: string;
  /** How this step went. */
  state?: "done" | "running" | "waiting" | "failed";
  /** Stands for the kind of step, such as `<Search />`. */
  icon?: React.ReactNode;
  /** With content, people can open the step to read more. */
  children?: React.ReactNode;
}

/** One step in a Trace, such as a search or a tool. */
export function TraceLine({ title, detail, state = "done", icon = <FileText />, children }: TraceLineProps) {
  const messages = useMessages();
  const [open, setOpen] = React.useState(false);
  const word = { done: undefined, running: messages.stepCurrent, waiting: messages.stepWaiting, failed: messages.stepFailed }[
    state
  ];
  const line = (
    <>
      {state === "running" ? (
        <Spinner className="shrink-0" />
      ) : (
        <span
          aria-hidden
          className={cn(
            "shrink-0 [&>svg]:size-icon-sm",
            state === "failed" ? "text-status-danger-text" : "text-icon-secondary",
          )}
        >
          {state === "failed" ? <CircleAlert /> : state === "waiting" ? <Circle /> : icon}
        </span>
      )}
      <span
        className={cn(
          "shrink-0",
          state === "running" ? "type-body-small-strong" : "type-body-small",
          state === "failed" ? "text-status-danger-text" : state === "waiting" ? "text-text-tertiary" : "text-text-primary",
        )}
      >
        {title}
        {word && <span className="sr-only">（{word}）</span>}
      </span>
      <span className="min-w-0 flex-1 truncate type-caption text-text-secondary">{detail}</span>
    </>
  );
  const row = "flex h-8 w-full items-center gap-2";
  if (!children) return <li className={row}>{line}</li>;
  return (
    <Collapsible.Root open={open} onOpenChange={setOpen} render={<li className="flex flex-col" />}>
      <Collapsible.Trigger className={cn(trigger, row, "focus-visible:-outline-offset-2")}>
        {line}
        <Chevron open={open} />
      </Collapsible.Trigger>
      <Collapsible.Panel className={panel}>
        <div className="ps-6 pb-2 type-body-small text-text-secondary">{children}</div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
