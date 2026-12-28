import * as React from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { CloudUpload, File as FileIcon } from "lucide-react";
import { cn } from "../lib/cn.js";
import { accepts, fileSize } from "../lib/file.js";
import { useMessages } from "../lib/messages.js";
import { Button } from "./button.js";
import { Spinner } from "./spinner.js";

export interface FilePickerProps {
  /** The chosen file, or its name and size. `null` shows the empty area. */
  file: { name: string; size?: number } | null;
  /** How the chosen file is doing. */
  status?: "uploading" | "ready" | "error";
  /** Replaces the text under the file name. For an error, say what was wrong and what to try. */
  statusText?: React.ReactNode;
  /** People chose or dropped a file. Check it, upload it and set `status`. */
  onFileSelect: (file: File) => void;
  /** A dropped file does not match `accept`. Show an error on the Field. */
  onFileReject?: (file: File) => void;
  /** Stops an upload. Without it there is no cancel button. */
  onCancel?: () => void;
  /** Formats the file browser offers, such as ".pdf,.csv". */
  accept?: string;
  /** The formats and the size limit in words, such as "PDF 或 CSV，每個檔案 20 MB 以內". */
  hint?: React.ReactNode;
  /** An icon for the chosen file, such as `<FileSpreadsheet />`. */
  icon?: React.ReactNode;
  /** Turns the area off. */
  disabled?: boolean;
  /** Needed when the File Picker is not inside a Field. */
  "aria-label"?: string;
  className?: string;
}

/** Takes one file by dragging it in or browsing, and shows how it went in place. */
export function FilePicker({
  file,
  status = "ready",
  statusText,
  onFileSelect,
  onFileReject,
  onCancel,
  accept,
  hint,
  icon = <FileIcon />,
  disabled,
  "aria-label": ariaLabel,
  className,
}: FilePickerProps) {
  const messages = useMessages();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [over, setOver] = React.useState(false);

  const input = (
    <BaseField.Control
      ref={inputRef}
      type="file"
      accept={accept}
      disabled={disabled}
      aria-label={ariaLabel}
      // With a file chosen, the button next to its name does the same.
      tabIndex={file ? -1 : undefined}
      onChange={(event) => {
        const next = event.currentTarget.files?.[0];
        if (next) onFileSelect(next);
        // Lets people choose the same file again after they fixed it.
        event.currentTarget.value = "";
      }}
      className="sr-only"
    />
  );

  if (!file) {
    return (
      <label
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          const next = event.dataTransfer.files[0];
          if (!next || disabled) return;
          if (accepts(next, accept)) onFileSelect(next);
          else onFileReject?.(next);
        }}
        className={cn(
          "relative flex min-h-32 w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-4 py-5 text-center transition-colors duration-100",
          "has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-border-focus",
          disabled
            ? "cursor-not-allowed border-border-default bg-bg-disabled text-text-disabled"
            : over
              ? "border-accent-default bg-accent-subtle text-accent-text"
              : "cursor-pointer border-border-strong bg-bg-subtle text-text-primary hover:bg-bg-hover",
          className,
        )}
      >
        {input}
        <CloudUpload
          aria-hidden
          className={cn("size-icon-lg", !disabled && (over ? "text-accent-text" : "text-icon-secondary"))}
        />
        <span className="type-body-small-strong">{over ? messages.releaseFile : messages.dropFile}</span>
        {hint && <span className={cn("type-caption", !disabled && "text-text-secondary")}>{hint}</span>}
      </label>
    );
  }

  const size = file.size === undefined ? undefined : fileSize(file.size);
  const text =
    statusText ??
    (status === "uploading"
      ? messages.uploading
      : status === "ready"
        ? [size, messages.uploaded].filter(Boolean).join("・")
        : undefined);

  return (
    <div
      className={cn(
        "relative flex min-h-16 w-full items-center gap-3 rounded-lg border bg-bg-surface p-3",
        status === "error" ? "border-status-danger-border" : "border-border-default",
        className,
      )}
    >
      {input}
      {status === "uploading" ? (
        <Spinner size="md" className="shrink-0" />
      ) : (
        <span aria-hidden className="shrink-0 text-icon-secondary [&>svg]:size-icon-md">
          {icon}
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate type-mono-code text-text-primary">{file.name}</span>
        <span
          role="status"
          className={cn(
            "type-caption",
            status === "uploading" && "text-text-secondary",
            status === "ready" && "text-status-success-text",
            status === "error" && "text-status-danger-text",
          )}
        >
          {text}
        </span>
      </div>
      {status === "uploading" ? (
        onCancel && (
          <Button variant="secondary" size="sm" onClick={onCancel}>
            {messages.cancel}
          </Button>
        )
      ) : (
        <Button variant="secondary" size="sm" disabled={disabled} onClick={() => inputRef.current?.click()}>
          {messages.chooseAnotherFile}
        </Button>
      )}
    </div>
  );
}
