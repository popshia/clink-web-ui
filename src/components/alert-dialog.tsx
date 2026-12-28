import * as React from "react";
import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import { CircleHelp, Trash2, X } from "lucide-react";
import { cn } from "../lib/cn.js";
import { useMessages } from "../lib/messages.js";
import { Button, IconButton } from "./button.js";
import { dialogBackdrop, dialogPopup } from "./dialog.js";

export interface AlertDialogProps {
  /** The button that opens it, usually a `danger-soft` Button. Leave it out when you control `open`. */
  trigger?: React.ReactElement;
  /** Set it to control the dialog yourself, together with `onOpenChange`. */
  open?: boolean;
  /** Called when the dialog opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** `danger` for deleting or anything that affects other people. */
  tone?: "danger" | "default";
  /** The question, with the name of the thing: 刪除攝影機「大門」？ */
  title: React.ReactNode;
  /** What will happen and what cannot be undone. */
  description: React.ReactNode;
  /** The icon in the header. */
  icon?: React.ReactNode;
  /** Repeats the verb, such as 永久刪除. */
  confirmLabel?: string;
  /** The button that changes nothing. Left out, it says 取消 or Cancel. */
  cancelLabel?: string;
  /**
   * Runs the action. If it returns a promise, the button shows a spinner until
   * it ends. The dialog closes on success and stays open when the promise rejects.
   */
  onConfirm: () => void | Promise<unknown>;
}

/** Stops the person to confirm something that is hard to undo. A click outside does nothing. */
export function AlertDialog({
  trigger,
  open: openProp,
  onOpenChange,
  tone = "danger",
  title,
  description,
  icon,
  confirmLabel,
  cancelLabel,
  onConfirm,
}: AlertDialogProps) {
  const messages = useMessages();
  const cancelRef = React.useRef<HTMLButtonElement>(null);
  const confirmRef = React.useRef<HTMLButtonElement>(null);
  const [inner, setInner] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const open = openProp ?? inner;
  const danger = tone === "danger";

  const setOpen = (next: boolean) => {
    if (busy) return;
    setInner(next);
    onOpenChange?.(next);
  };

  const confirm = async () => {
    const result = onConfirm();
    if (result instanceof Promise) {
      setBusy(true);
      try {
        await result;
      } finally {
        setBusy(false);
      }
    }
    setInner(false);
    onOpenChange?.(false);
  };

  return (
    <BaseAlertDialog.Root open={open} onOpenChange={setOpen}>
      {trigger && <BaseAlertDialog.Trigger render={trigger} />}
      <BaseAlertDialog.Portal>
        <BaseAlertDialog.Backdrop className={dialogBackdrop} />
        <BaseAlertDialog.Popup initialFocus={danger ? cancelRef : confirmRef} className={cn(dialogPopup, "w-120")}>
          <div className="flex shrink-0 items-center gap-3 px-6 py-5">
            <span
              aria-hidden
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-full [&>svg]:size-icon-md",
                danger ? "bg-status-danger-subtle text-status-danger-default" : "bg-accent-subtle text-accent-text",
              )}
            >
              {icon ?? (danger ? <Trash2 /> : <CircleHelp />)}
            </span>
            <BaseAlertDialog.Title className="min-w-0 flex-1 type-heading-h2 text-text-primary">
              {title}
            </BaseAlertDialog.Title>
            <BaseAlertDialog.Close
              disabled={busy}
              render={
                <IconButton label={messages.close} tooltip={false} className="-me-2">
                  <X />
                </IconButton>
              }
            />
          </div>
          <BaseAlertDialog.Description className="min-h-0 overflow-y-auto px-6 type-body-default text-text-secondary">
            {description}
          </BaseAlertDialog.Description>
          <div className="flex shrink-0 justify-end gap-3 px-6 py-5">
            <BaseAlertDialog.Close
              disabled={busy}
              render={
                <Button ref={cancelRef} variant="secondary">
                  {cancelLabel ?? messages.cancel}
                </Button>
              }
            />
            <Button
              ref={confirmRef}
              variant={danger ? "danger" : "primary"}
              icon={danger ? (icon ?? <Trash2 />) : undefined}
              loading={busy}
              onClick={confirm}
            >
              {confirmLabel ?? messages.confirm}
            </Button>
          </div>
        </BaseAlertDialog.Popup>
      </BaseAlertDialog.Portal>
    </BaseAlertDialog.Root>
  );
}
