import * as React from "react";
import { CircleAlert, FileText, RefreshCw, X } from "lucide-react";
import { cn } from "../lib/cn.js";
import { fileSize } from "../lib/file.js";
import { useMessages } from "../lib/messages.js";
import { IconButton } from "./button.js";
import { Spinner } from "./spinner.js";

/** Cuts a long name in the middle, so the file type stays visible. */
function FileName({ name }: { name: string }) {
  const letters = Array.from(name);
  if (letters.length <= 12) return <span className="truncate">{name}</span>;
  const dot = letters.lastIndexOf(".");
  const type = dot > 0 && letters.length - dot <= 6 ? letters.length - dot : 0;
  const end = letters.length - type - 3;
  return (
    <span title={name} className="flex min-w-0 whitespace-pre">
      <span className="truncate">{letters.slice(0, end).join("")}</span>
      <span className="shrink-0">{letters.slice(end).join("")}</span>
    </span>
  );
}

export interface AttachmentProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The full file name, with its type at the end. */
  name: string;
  /** In bytes. */
  size?: number;
  /** `row` in a message, `tile` for pictures. */
  layout?: "row" | "tile";
  /** `processing`: the file is there, but the assistant is still reading it. */
  state?: "ready" | "uploading" | "processing" | "failed";
  /** From 0 to 100, while it uploads. */
  progress?: number;
  /** Says what went wrong, such as 超過 20 MB. */
  error?: string;
  /** Stands for the file type. */
  icon?: React.ReactNode;
  /** The address of a small picture, shown in place of the icon. */
  image?: string;
  /** Shows a remove button. */
  onRemove?: () => void;
  /** A failed file stays in place and offers to try again. */
  onRetry?: () => void;
}

/** A file in a message or a PromptInput, with its upload state. */
export function Attachment({
  name,
  size,
  layout = "row",
  state = "ready",
  progress,
  error,
  icon = <FileText />,
  image,
  onRemove,
  onRetry,
  className,
  ...props
}: AttachmentProps) {
  const messages = useMessages();
  const failed = state === "failed";
  const waiting = state === "uploading" || state === "processing";
  const type = /\.([^.]{1,5})$/.exec(name)?.[1]?.toUpperCase();
  const meta = {
    ready: [type, size !== undefined && fileSize(size)].filter(Boolean).join(messages.separator),
    uploading: messages.uploadProgress(progress === undefined ? undefined : Math.round(progress)),
    processing: messages.reading,
    failed: error ?? messages.uploadFailed,
  }[state];

  const media = (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-md [&>svg]:size-icon-md",
        layout === "row" ? "size-10" : "h-18 w-full",
        failed ? "bg-status-danger-subtle text-status-danger-text" : "bg-bg-subtle text-icon-primary",
      )}
    >
      {waiting ? (
        <Spinner className="size-icon-sm!" />
      ) : failed ? (
        <CircleAlert />
      ) : image ? (
        <img src={image} alt="" className="size-full object-cover" />
      ) : (
        icon
      )}
    </span>
  );
  const text = (
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="flex type-body-small-strong text-text-primary">
        <FileName name={name} />
      </span>
      {/* Only a failure is announced. The percentage would be read at every step. */}
      <span
        role={failed ? "status" : undefined}
        className={cn("min-h-4.5 truncate type-caption", failed ? "text-status-danger-text" : "text-text-secondary")}
      >
        {meta}
      </span>
    </span>
  );
  const retry = failed && onRetry;
  const button = (retry || onRemove) && (
    <IconButton
      size="sm"
      label={retry ? messages.retryFile(name) : messages.removeOption(name)}
      onClick={retry || onRemove}
    >
      {retry ? <RefreshCw /> : <X />}
    </IconButton>
  );

  return (
    <div
      className={cn(
        "flex max-w-full rounded-lg border bg-bg-surface p-2",
        failed ? "border-status-danger-border" : "border-border-default",
        layout === "row" ? "w-70 items-center gap-3" : "w-40 flex-col gap-2",
        className,
      )}
      {...props}
    >
      {media}
      {layout === "row" ? (
        <>
          {text}
          {button}
        </>
      ) : (
        <span className="flex items-center gap-1">
          {text}
          {button}
        </span>
      )}
    </div>
  );
}
