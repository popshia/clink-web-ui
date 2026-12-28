import * as React from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { cn } from "../lib/cn.js";
import { useMessages } from "../lib/messages.js";
import { IconButton } from "./button.js";
import { dialogBackdrop, firstField } from "./dialog.js";

/**
 * A tall panel at the side of the page. When a form in it has changes, control
 * `open` and ask in an Alert Dialog before you set it to false.
 */
export const Sheet = BaseDialog.Root;

/** Pass your button in `render`, such as `render={<Button>新增</Button>}`. */
export const SheetTrigger = BaseDialog.Trigger;

/** Closes the sheet, such as `<SheetClose render={<Button variant="secondary">取消</Button>} />`. */
export const SheetClose = BaseDialog.Close;

export interface SheetContentProps {
  /** Says the task or the name of the thing. */
  title: React.ReactNode;
  /** One line below the title. */
  subtitle?: React.ReactNode;
  /** Cancel and one primary action. They stay in place while the body scrolls. */
  footer?: React.ReactNode;
  /** A short text at the start of the footer, such as 還有必填欄位未填寫. */
  note?: React.ReactNode;
  /** Makes the body and footer a form. Give the primary Button `type="submit"`. */
  onSubmit?: React.FormEventHandler<HTMLFormElement>;
  /** Changes the width of 560px, such as `w-105`. On a phone it always fills the screen. */
  className?: string;
  /** The body. It scrolls when it is too high for the window. */
  children?: React.ReactNode;
}

/** Details of a row, or a form with more than about six fields. */
export function SheetContent({ title, subtitle, footer, note, onSubmit, className, children }: SheetContentProps) {
  const messages = useMessages();
  const bodyRef = React.useRef<HTMLDivElement>(null);

  const content = (
    <>
      <div ref={bodyRef} className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-6 py-5">
        {children}
      </div>
      {(footer || note) && (
        <div className="flex shrink-0 items-center gap-3 border-t border-border-default px-6 py-4">
          <span className="min-w-0 flex-1 type-caption text-text-secondary">{note}</span>
          {footer}
        </div>
      )}
    </>
  );

  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className={dialogBackdrop} />
      <BaseDialog.Popup
        initialFocus={() => bodyRef.current?.querySelector<HTMLElement>(firstField) ?? true}
        className={cn(
          "fixed inset-y-0 inset-e-0 z-50 flex w-140 max-w-full flex-col bg-bg-surface-raised shadow-modal outline-hidden transition-transform duration-200 ease-out",
          "data-ending-style:translate-x-full data-starting-style:translate-x-full motion-reduce:transition-none",
          "rtl:data-ending-style:-translate-x-full rtl:data-starting-style:-translate-x-full",
          "max-sm:w-full",
          className,
        )}
      >
        <div className="flex shrink-0 items-center gap-3 border-b border-border-default px-6 py-5">
          <div className="min-w-0 flex-1">
            <BaseDialog.Title className="type-heading-h2 text-text-primary">{title}</BaseDialog.Title>
            {subtitle && (
              <BaseDialog.Description className="type-body-small text-text-secondary">{subtitle}</BaseDialog.Description>
            )}
          </div>
          <BaseDialog.Close
            render={
              <IconButton label={messages.close} tooltip={false}>
                <X />
              </IconButton>
            }
          />
        </div>
        {onSubmit ? (
          <form noValidate onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
            {content}
          </form>
        ) : (
          content
        )}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  );
}
