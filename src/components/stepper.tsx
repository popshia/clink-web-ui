import * as React from "react";
import { Check, CircleAlert, CircleCheck } from "lucide-react";
import { cn } from "../lib/cn.js";
import { useMessages } from "../lib/messages.js";
import { Spinner } from "./spinner.js";

/** One step in `steps` of the Stepper. */
export interface StepperStep {
  /** The name of the step. */
  label: string;
  /** Vertical only: a short text at the end, such as 完成 or 45%. */
  meta?: React.ReactNode;
  /** Vertical only: this step went wrong. Say why near the Stepper and offer to try again. */
  failed?: boolean;
}

export interface StepperProps {
  /** The steps, in order. */
  steps: readonly StepperStep[];
  /** The step that is happening now, counted from 0. Use `steps.length` when all are done. */
  current: number;
  /** `vertical` is for a process that runs by itself, such as an update. */
  direction?: "horizontal" | "vertical";
  /** Horizontal only: lets people go back to a finished step. */
  onStepClick?: (index: number) => void;
  /** Says what the steps are for, such as "新增人員". */
  "aria-label": string;
  className?: string;
}

/** The three to six steps of a task: which are done, which is now, and what comes next. */
export function Stepper({ steps, current, direction = "horizontal", onStepClick, className, ...props }: StepperProps) {
  const messages = useMessages();
  const states = { done: messages.stepDone, current: messages.stepCurrent, failed: messages.stepFailed, waiting: "" };
  const stateOf = (step: StepperStep, index: number) =>
    direction === "vertical" && step.failed
      ? "failed"
      : index < current
        ? "done"
        : index === current
          ? "current"
          : "waiting";

  if (direction === "vertical") {
    return (
      <ol aria-label={props["aria-label"]} className={cn("flex w-full flex-col gap-2", className)}>
        {steps.map((step, index) => {
          const state = stateOf(step, index);
          return (
            <li
              key={index}
              aria-current={state === "current" ? "step" : undefined}
              className="flex items-center gap-2 type-body-default"
            >
              {state === "done" && <CircleCheck aria-hidden className="size-4.5 shrink-0 text-status-success-text" />}
              {state === "current" && <Spinner className="size-4.5 shrink-0" />}
              {state === "failed" && <CircleAlert aria-hidden className="size-4.5 shrink-0 text-status-danger-text" />}
              {state === "waiting" && (
                <span aria-hidden className="size-4.5 shrink-0 rounded-full border-[1.5px] border-border-strong" />
              )}
              <span
                className={cn(
                  "min-w-0 flex-1",
                  state === "done" && "text-text-primary",
                  state === "current" && "type-body-default-strong text-text-primary",
                  state === "waiting" && "text-text-tertiary",
                  state === "failed" && "text-status-danger-text",
                )}
              >
                {step.label}
              </span>
              {step.meta ? (
                <span
                  className={cn("type-caption", state === "failed" ? "text-status-danger-text" : "text-text-secondary")}
                >
                  {step.meta}
                </span>
              ) : (
                <span className="sr-only">{states[state]}</span>
              )}
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <ol aria-label={props["aria-label"]} className={cn("flex w-full items-center gap-3", className)}>
      {steps.map((step, index) => {
        const state = stateOf(step, index);
        const last = index === steps.length - 1;
        const content = (
          <>
            <span
              aria-hidden
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-full type-caption-strong",
                state === "done" && "bg-accent-default text-text-on-accent",
                state === "current" && "border border-accent-default bg-accent-subtle text-accent-text",
                state === "waiting" && "bg-bg-subtle text-text-secondary",
              )}
            >
              {state === "done" ? <Check className="size-icon-sm" /> : index + 1}
            </span>
            <span
              className={cn(
                "whitespace-nowrap",
                state === "current" ? "type-body-small-strong" : "type-body-small",
                state === "waiting" ? "text-text-secondary" : "text-text-primary",
              )}
            >
              {step.label}
            </span>
            {state === "done" && <span className="sr-only">{messages.stepDone}</span>}
          </>
        );
        return (
          <li
            key={index}
            aria-current={state === "current" ? "step" : undefined}
            className={cn("flex min-w-0 items-center gap-2", !last && "flex-1")}
          >
            {state === "done" && onStepClick ? (
              <button
                type="button"
                onClick={() => onStepClick(index)}
                className="flex cursor-pointer items-center gap-2 rounded-xs outline-hidden hover:underline focus-visible:shadow-focus-ring"
              >
                {content}
              </button>
            ) : (
              content
            )}
            {!last && (
              <span
                aria-hidden
                className={cn("h-px min-w-3 flex-1", state === "done" ? "bg-accent-default" : "bg-border-default")}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
