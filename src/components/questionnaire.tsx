import * as React from "react";
import { Check, CircleAlert } from "lucide-react";
import { cn } from "../lib/cn.js";
import { useMessages } from "../lib/messages.js";
import { Button } from "./button.js";
import { Textarea } from "./textarea.js";

/** One question in `questions` of the Questionnaire. */
export interface Question {
  /** A unique name. The answers use it as their key. */
  id: string;
  /** The question itself. */
  title: string;
  /** One line of help, such as 選一個最接近的答案。 */
  hint?: string;
  /** `single` is the default. */
  type?: "single" | "multiple" | "text";
  /** For `single` and `multiple`, up to 26. */
  options?: readonly { value: string; label: string; disabled?: boolean }[];
  /** People can skip every question, except the ones with `required`. */
  required?: boolean;
  /** For `text`. */
  placeholder?: string;
  /** For `text`: shows a character count. */
  limit?: number;
}

/** The answers by question id: a text, or a list for `multiple`. Skipped questions are left out. */
export type Answers = Record<string, string | string[]>;

export interface QuestionnaireProps {
  /** The questions, in order. */
  questions: readonly Question[];
  /** Answers that are already there, by question id. */
  defaultAnswers?: Answers;
  /** Called after the last question. */
  onComplete: (answers: Answers) => void;
  /** Called after every change, for example to save what is there so far. */
  onAnswersChange?: (answers: Answers) => void;
  /** Shows a spinner in the last button. */
  saving?: boolean;
  className?: string;
}

const letter = (index: number) => String.fromCharCode(65 + index);

/** One question at a time, with large answers and letter shortcuts. */
export function Questionnaire({
  questions,
  defaultAnswers = {},
  onComplete,
  onAnswersChange,
  saving,
  className,
}: QuestionnaireProps) {
  const messages = useMessages();
  const id = React.useId();
  const [answers, setAnswers] = React.useState(defaultAnswers);
  const [index, setIndex] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);
  const form = React.useRef<HTMLFormElement>(null);
  const title = React.useRef<HTMLParagraphElement>(null);
  const moved = React.useRef(false);

  // Screen readers read the new question, and the letters keep working.
  React.useEffect(() => {
    if (moved.current) title.current?.focus();
  }, [index]);

  const question = questions[index];
  if (!question) return null;
  const { type = "single", options = [], required = false } = question;
  const answer = answers[question.id];
  const chosen = new Set(Array.isArray(answer) ? answer : answer === undefined ? [] : [answer]);
  const isEmpty = type === "text" ? !String(answer ?? "").trim() : chosen.size === 0;
  const tooLong = type === "text" && question.limit !== undefined && String(answer ?? "").length > question.limit;

  const save = (next: string | string[] | undefined) => {
    const { [question.id]: _, ...rest } = answers;
    const all = next === undefined || next.length === 0 ? rest : { ...rest, [question.id]: next };
    setAnswers(all);
    setError(null);
    onAnswersChange?.(all);
    return all;
  };
  const pick = (value: string) => {
    if (type === "single") save(value);
    // In the order of the options, whatever was picked first.
    else save(options.map((option) => option.value).filter((other) => chosen.has(other) !== (other === value)));
  };
  const move = (to: number, all = answers) => {
    setError(null);
    if (to >= questions.length) return onComplete(all);
    moved.current = true;
    setIndex(to);
  };
  const next = () => {
    if (saving || tooLong) return;
    if (isEmpty && (type !== "text" || required)) {
      setError(type === "text" ? messages.writeAnswer : messages.pickAnswer);
      form.current?.querySelector<HTMLElement>("input:enabled, textarea")?.focus();
      return;
    }
    move(index + 1);
  };

  const describedBy = [question.hint && `${id}hint`, error && `${id}error`].filter(Boolean).join(" ") || undefined;
  return (
    <form
      ref={form}
      noValidate
      aria-labelledby={`${id}title`}
      onSubmit={(event) => {
        event.preventDefault();
        next();
      }}
      onKeyDown={(event) => {
        if (event.ctrlKey || event.metaKey || event.altKey || event.nativeEvent.isComposing) return;
        if (event.target instanceof HTMLTextAreaElement) return;
        // Enter on the question or an answer goes on. On a button it presses the button.
        if (event.key === "Enter" && !(event.target instanceof HTMLButtonElement)) {
          event.preventDefault();
          return next();
        }
        const option = event.key.length === 1 ? options[event.key.toUpperCase().charCodeAt(0) - 65] : undefined;
        if (!option || option.disabled) return;
        event.preventDefault();
        pick(option.value);
        form.current?.querySelectorAll("input")[options.indexOf(option)]?.focus();
      }}
      className={cn(
        "flex w-full flex-col gap-4 rounded-lg border border-border-default bg-bg-surface p-6 shadow-card",
        className,
      )}
    >
      <div className="flex flex-col gap-2">
        <span className="type-caption text-text-secondary">{messages.questionCount(index + 1, questions.length)}</span>
        <span aria-hidden className="flex gap-1">
          {questions.map(({ id: key }, at) => (
            <span key={key} className={cn("h-1 flex-1 rounded-full", at <= index ? "bg-accent-default" : "bg-bg-pressed")} />
          ))}
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <p ref={title} id={`${id}title`} tabIndex={-1} className="type-heading-h3 text-text-primary outline-hidden">
          {question.title}
        </p>
        {question.hint && (
          <p id={`${id}hint`} className="type-body-small text-text-secondary">
            {question.hint}
          </p>
        )}
      </div>
      {type === "text" ? (
        <Textarea
          key={question.id}
          value={String(answer ?? "")}
          onValueChange={(text) => save(text)}
          placeholder={question.placeholder}
          limit={question.limit}
          hint={question.limit === undefined ? undefined : messages.characterLimit(question.limit)}
          invalid={error !== null}
          aria-labelledby={`${id}title`}
          aria-describedby={describedBy}
        />
      ) : (
        <div
          role={type === "single" ? "radiogroup" : "group"}
          aria-labelledby={`${id}title`}
          aria-describedby={describedBy}
          className="flex flex-col gap-2"
        >
          {options.map((option, at) => (
            <label
              key={option.value}
              className={cn(
                "flex min-h-10.5 items-center gap-3 rounded-md border px-3 py-2 type-body-default transition-colors duration-fast",
                "has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-border-focus",
                chosen.has(option.value) ? "border-accent-default" : "border-border-default",
                option.disabled
                  ? "cursor-not-allowed bg-bg-disabled text-text-disabled"
                  : chosen.has(option.value)
                    ? "cursor-pointer bg-accent-subtle text-text-primary"
                    : "cursor-pointer bg-bg-surface text-text-primary hover:bg-bg-hover",
              )}
            >
              <input
                type={type === "single" ? "radio" : "checkbox"}
                name={`${id}${question.id}`}
                aria-keyshortcuts={letter(at)}
                checked={chosen.has(option.value)}
                disabled={option.disabled}
                onChange={() => pick(option.value)}
                className="sr-only"
              />
              <span
                aria-hidden
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-sm type-caption-strong",
                  option.disabled
                    ? "bg-bg-subtle"
                    : chosen.has(option.value)
                      ? "bg-accent-default text-text-on-accent"
                      : "bg-bg-subtle text-text-secondary",
                )}
              >
                {letter(at)}
              </span>
              <span className="min-w-0 flex-1">{option.label}</span>
              {chosen.has(option.value) && (
                <Check
                  aria-hidden
                  className={cn("size-icon-sm shrink-0", option.disabled ? "text-text-disabled" : "text-accent-text")}
                />
              )}
            </label>
          ))}
        </div>
      )}
      {error && (
        <p id={`${id}error`} role="alert" className="flex items-center gap-1 type-body-small text-status-danger-text">
          <CircleAlert aria-hidden className="size-icon-sm shrink-0" />
          {error}
        </p>
      )}
      <div className="flex gap-2">
        {index > 0 && (
          <Button variant="ghost" disabled={saving} onClick={() => move(index - 1)}>
            {messages.previousQuestion}
          </Button>
        )}
        <span className="flex-1" />
        {!required && isEmpty && (
          <Button variant="secondary" disabled={saving} onClick={() => move(index + 1, save(undefined))}>
            {messages.skipQuestion}
          </Button>
        )}
        <Button type="submit" loading={saving && index === questions.length - 1}>
          {index === questions.length - 1 ? messages.send : messages.nextQuestion}
        </Button>
      </div>
    </form>
  );
}
