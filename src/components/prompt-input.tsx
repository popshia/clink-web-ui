import * as React from "react";
import { ArrowUp, Paperclip, Square } from "lucide-react";
import { cn } from "../lib/cn.js";
import { accepts } from "../lib/file.js";
import { useMessages } from "../lib/messages.js";
import { IconButton } from "./button.js";
import { Tooltip } from "./tooltip.js";

export interface PromptInputProps {
  /** The text. Set it to control the field yourself. */
  value?: string;
  /** The text at the start. */
  defaultValue?: string;
  /** Called after every change. */
  onValueChange?: (value: string) => void;
  /**
   * Sends the text. Return a promise that ends once the message is accepted:
   * the text goes away then, and stays when the promise fails or gives `false`.
   */
  onSend: (text: string) => void | boolean | Promise<void | boolean>;
  /** The assistant is answering: Send becomes Stop. People can keep typing. */
  answering?: boolean;
  /** Stops the answer. People press it while `answering` is on. */
  onStop?: () => void;
  /** Attachments, above the text. With files, people can send without text. */
  files?: React.ReactNode;
  /** Shows the add file button. Also gets files that people paste. */
  onFilesAdd?: (files: File[]) => void;
  /** File types, such as `.pdf,image/*`. */
  accept?: string;
  /** More icon buttons beside the add file button. */
  tools?: React.ReactNode;
  /** Replaces the reminder to check important facts. `null` hides it. */
  note?: React.ReactNode;
  /** Shown while the field is empty. */
  placeholder?: string;
  /** Turns the field and its buttons off. */
  disabled?: boolean;
  /** Moves the focus here when the page opens. Only on a page made for the chat. */
  autoFocus?: boolean;
  className?: string;
}

const round =
  "flex size-9 shrink-0 items-center justify-center rounded-full transition-colors duration-fast focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus";

/** Where people write to the assistant, add files and send. */
export function PromptInput({
  value,
  defaultValue = "",
  onValueChange,
  onSend,
  answering,
  onStop,
  files,
  onFilesAdd,
  accept,
  tools,
  note,
  placeholder,
  disabled,
  autoFocus,
  className,
}: PromptInputProps) {
  const messages = useMessages();
  const [inner, setInner] = React.useState(defaultValue);
  const [sending, setSending] = React.useState(false);
  const area = React.useRef<HTMLTextAreaElement>(null);
  const picker = React.useRef<HTMLInputElement>(null);
  const text = value ?? inner;
  const hasFiles = React.Children.toArray(files).length > 0;
  const ready = !disabled && !sending && !answering && (text.trim() !== "" || hasFiles);

  const change = (next: string) => {
    setInner(next);
    onValueChange?.(next);
  };

  // Grows with the text, up to eight lines.
  React.useLayoutEffect(() => {
    const element = area.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  }, [text]);

  const send = async () => {
    if (!ready) return;
    const sent = text;
    setSending(true);
    try {
      const result = await onSend(sent.trim());
      // Keeps what people typed in the meantime.
      if (result !== false && area.current?.value === sent) change("");
    } finally {
      setSending(false);
    }
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void send();
      }}
      className={cn("flex w-full flex-col gap-2", className)}
    >
      <div
        onClick={(event) => {
          // A click beside the buttons goes to the text.
          if (event.target === event.currentTarget) area.current?.focus();
        }}
        className={cn(
          "flex cursor-text flex-col gap-3 rounded-xl border p-3 transition-colors duration-fast",
          disabled
            ? "cursor-not-allowed border-border-default bg-bg-disabled"
            : "border-border-input bg-bg-surface hover:border-text-secondary has-[textarea:focus]:outline-2 has-[textarea:focus]:-outline-offset-2 has-[textarea:focus]:outline-border-focus",
        )}
      >
        {hasFiles && <div className="flex flex-wrap gap-2">{files}</div>}
        <textarea
          ref={area}
          rows={1}
          autoFocus={autoFocus}
          disabled={disabled}
          value={text}
          onChange={(event) => change(event.target.value)}
          aria-label={placeholder ?? messages.promptPlaceholder}
          placeholder={placeholder ?? messages.promptPlaceholder}
          onKeyDown={(event) => {
            // With Chinese input, Enter first confirms the characters.
            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing || event.keyCode === 229) return;
            event.preventDefault();
            void send();
          }}
          onPaste={(event) => {
            const pasted = Array.from(event.clipboardData.files).filter((file) => accepts(file, accept));
            if (!onFilesAdd || pasted.length === 0) return;
            event.preventDefault();
            onFilesAdd(pasted);
          }}
          className="block max-h-46 min-h-11 w-full resize-none bg-transparent p-1 type-body-default text-text-primary outline-hidden [scrollbar-color:var(--border-strong)_transparent] [scrollbar-width:thin] placeholder:text-text-tertiary placeholder:opacity-100 disabled:cursor-not-allowed disabled:text-text-disabled disabled:placeholder:text-text-disabled"
        />
        <div className="flex items-center gap-1">
          {onFilesAdd && (
            <>
              <IconButton label={messages.addFile} disabled={disabled} onClick={() => picker.current?.click()}>
                <Paperclip />
              </IconButton>
              <input
                ref={picker}
                type="file"
                multiple
                hidden
                accept={accept}
                onChange={(event) => {
                  const picked = Array.from(event.target.files ?? []);
                  // Lets people pick the same file again.
                  event.target.value = "";
                  if (picked.length > 0) onFilesAdd(picked);
                }}
              />
            </>
          )}
          {tools}
          <span className="flex-1" />
          {answering ? (
            <Tooltip content={messages.stopAnswer}>
              <button
                type="button"
                aria-label={messages.stopAnswer}
                onClick={onStop}
                className={cn(round, "cursor-pointer bg-accent-default text-text-on-accent hover:bg-accent-hover active:bg-accent-pressed")}
              >
                <Square aria-hidden className="size-icon-sm" />
              </button>
            </Tooltip>
          ) : (
            <button
              type="submit"
              aria-label={messages.send}
              disabled={!ready}
              className={cn(
                round,
                ready
                  ? "cursor-pointer bg-accent-default text-text-on-accent hover:bg-accent-hover active:bg-accent-pressed"
                  : "cursor-not-allowed bg-bg-disabled text-text-disabled",
              )}
            >
              <ArrowUp aria-hidden className="size-icon-md" />
            </button>
          )}
        </div>
      </div>
      {note !== null && <p className="text-center type-caption text-text-secondary">{note ?? messages.promptNote}</p>}
    </form>
  );
}
