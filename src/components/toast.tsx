import { useDirection } from "@base-ui/react/direction-provider";
import { Toast as BaseToast } from "@base-ui/react/toast";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";
import { cn } from "../lib/cn.js";
import { useMessages } from "../lib/messages.js";
import { IconButton } from "./button.js";

type ToastType = "success" | "info" | "warning" | "error";

interface ToastData {
  type: ToastType;
  action?: { label: string; onClick: () => void };
}

const manager = BaseToast.createToastManager<ToastData>();
let current: string | undefined;

/** What a toast says and does. */
export interface ToastOptions {
  /** One action, usually Undo. The toast closes after it runs. */
  action?: { label: string; onClick: () => void };
  /** Milliseconds, 5000 at least. Errors stay until they are closed. */
  duration?: number;
}

function show(type: ToastType, message: string, { action, duration = 5000 }: ToastOptions = {}) {
  // One at a time: a new toast replaces the old one.
  if (current) manager.close(current);
  current = manager.add({
    title: message,
    data: { type, action },
    timeout: type === "error" ? 0 : Math.max(duration, 5000),
    priority: type === "error" ? "high" : "low",
  });
  return current;
}

/**
 * A short message about the result of something the person just did, such as
 * `toast.success("攝影機已停用", { action: { label: "復原", onClick: undo } })`.
 * Needs a WebUIProvider around the app.
 */
export const toast = {
  success: (message: string, options?: ToastOptions) => show("success", message, options),
  info: (message: string, options?: ToastOptions) => show("info", message, options),
  warning: (message: string, options?: ToastOptions) => show("warning", message, options),
  error: (message: string, options?: Pick<ToastOptions, "action">) => show("error", message, options),
  close: () => {
    if (current) manager.close(current);
  },
};

const icons = { success: CircleCheck, info: Info, warning: TriangleAlert, error: CircleAlert };
const iconColor = {
  success: "text-status-success-text",
  info: "text-status-info-text",
  warning: "text-status-warning-text",
  error: "text-status-danger-text",
};

/** The place where toasts appear: top right, below the Topbar. WebUIProvider already has one. */
export function Toaster() {
  const messages = useMessages();
  return (
    <BaseToast.Provider toastManager={manager}>
      <BaseToast.Portal>
        <BaseToast.Viewport
          aria-label={messages.notifications}
          className="fixed top-[calc(var(--size-topbar)+1rem)] inset-e-6 z-60 flex max-w-[calc(100vw-3rem)] flex-col items-end outline-hidden"
        >
          <ToastList />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}

function ToastList() {
  const direction = useDirection();
  const messages = useMessages();
  const { toasts } = BaseToast.useToastManager<ToastData>();
  return toasts.map((item) => {
    const type = item.data?.type ?? "info";
    const action = item.data?.action;
    const Icon = icons[type];
    return (
      <BaseToast.Root
        key={item.id}
        toast={item}
        swipeDirection={direction === "rtl" ? "left" : "right"}
        className={cn(
          "absolute top-0 inset-e-0 flex w-max max-w-[min(30rem,calc(100vw-3rem))] items-center gap-2 rounded-lg border border-border-default bg-bg-surface px-3 py-2 shadow-popover",
          "translate-x-(--toast-swipe-movement-x) transition-[opacity,translate] duration-base data-ending-style:opacity-0 data-starting-style:-translate-y-2 data-starting-style:opacity-0",
          "focus-visible:outline-2 focus-visible:outline-border-focus",
        )}
      >
        <Icon aria-hidden className={cn("size-icon-sm shrink-0", iconColor[type])} />
        <BaseToast.Title className="min-w-0 type-body-small text-text-primary" />
        {action && (
          <button
            type="button"
            onClick={() => {
              action.onClick();
              manager.close(item.id);
            }}
            className="shrink-0 cursor-pointer rounded-xs type-body-small-strong text-text-link hover:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
          >
            {action.label}
          </button>
        )}
        <BaseToast.Close
          render={
            <IconButton size="sm" label={messages.close} tooltip={false}>
              <X />
            </IconButton>
          }
        />
      </BaseToast.Root>
    );
  });
}
