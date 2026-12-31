import * as React from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { cn } from "../lib/cn.js";
import { useMessages } from "../lib/messages.js";
import { IconButton } from "./button.js";

export const dialogBackdrop =
  "fixed inset-0 z-50 bg-bg-scrim/40 transition-opacity duration-slow data-ending-style:opacity-0 data-starting-style:opacity-0";

export const dialogPopup =
  "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-3rem)] max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-xl bg-bg-surface-raised shadow-modal outline-hidden transition-[opacity,scale] duration-slow data-ending-style:scale-98 data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0";

export const firstField =
  "input:not([type=hidden], [aria-hidden=true], :disabled), select:not(:disabled), textarea:not(:disabled), button:not(:disabled), a[href], [tabindex='0']";

/** A window over the page for one short task. Holds the trigger and the content. */
export const Dialog = BaseDialog.Root;

/** Pass your button in `render`, such as `render={<Button>新增</Button>}`. */
export const DialogTrigger = BaseDialog.Trigger;

/** Closes the dialog, such as `<DialogClose render={<Button variant="secondary">取消</Button>} />`. */
export const DialogClose = BaseDialog.Close;

export interface DialogContentProps {
  /** Says the task, such as 新增人員. */
  title: React.ReactNode;
  /** 480px or 560px wide. */
  size?: "sm" | "lg";
  /** Cancel and one primary action. They sit on the right and stay in place while the body scrolls. */
  footer?: React.ReactNode;
  /**
   * Makes the body and footer a form. Give the primary Button `type="submit"`.
   * Check the values here and show problems with `error` on the Field: the
   * browser's own error bubbles are off.
   */
  onSubmit?: React.FormEventHandler<HTMLFormElement>;
  className?: string;
  /** The body. It scrolls when it is too high for the window. */
  children?: React.ReactNode;
}

/** The window, with a title, a body and a footer. */
export function DialogContent({ title, size = "sm", footer, onSubmit, className, children }: DialogContentProps) {
  const messages = useMessages();
  const bodyRef = React.useRef<HTMLDivElement>(null);

  const content = (
    <>
      <div ref={bodyRef} className="flex min-h-0 flex-col gap-4 overflow-y-auto px-6 pb-2">
        {children}
      </div>
      {footer && <div className="flex shrink-0 justify-end gap-3 px-6 py-5">{footer}</div>}
    </>
  );

  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className={dialogBackdrop} />
      <BaseDialog.Popup
        // Focus the first field. Without this it would land on the close button.
        initialFocus={() => bodyRef.current?.querySelector<HTMLElement>(firstField) ?? true}
        className={cn(dialogPopup, size === "sm" ? "w-120" : "w-140", className)}
      >
        <div className="flex shrink-0 items-center gap-3 px-6 py-5">
          <BaseDialog.Title className="min-w-0 flex-1 type-heading-h2 text-text-primary">{title}</BaseDialog.Title>
          <BaseDialog.Close
            render={
              <IconButton label={messages.close} tooltip={false}>
                <X />
              </IconButton>
            }
          />
        </div>
        {onSubmit ? (
          <form noValidate onSubmit={onSubmit} className="flex min-h-0 flex-col">
            {content}
          </form>
        ) : (
          content
        )}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  );
}
