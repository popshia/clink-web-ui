import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { Bell, CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import { cn } from "../lib/cn.js";
import { focusInset } from "../lib/focus.js";
import { useMessages } from "../lib/messages.js";
import { Badge } from "./badge.js";
import { IconButton } from "./button.js";
import { PopoverContent } from "./popover.js";

const tones = {
  danger: ["bg-status-danger-subtle text-status-danger-text", <CircleAlert key="icon" />],
  warning: ["bg-status-warning-subtle text-status-warning-text", <TriangleAlert key="icon" />],
  success: ["bg-status-success-subtle text-status-success-text", <CircleCheck key="icon" />],
  info: ["bg-status-info-subtle text-status-info-text", <Info key="icon" />],
} as const;

/** One entry in `notifications` of the NotificationPanel. */
export interface Notification {
  /** A value that stays the same for this notification. */
  id: string;
  /** What happened, in one short line. */
  title: string;
  /** More detail below the title. */
  message?: React.ReactNode;
  /** 5 分鐘前, and a date after a day. */
  time: string;
  /** Where a click goes, such as 查看詳情. */
  action?: string;
  /** The color and the icon. */
  tone?: keyof typeof tones;
  /** Replaces the icon of the tone. */
  icon?: React.ReactNode;
  /** Set it once people have seen it. Unread ones get a dot. */
  read?: boolean;
}

export interface NotificationPanelProps {
  /** The newest first. */
  notifications: readonly Notification[];
  /** Mark it as read and open the place where people can act. The panel closes by itself. */
  onSelect: (notification: Notification) => void;
  /** Shows the button that marks all as read, and runs when people press it. */
  onMarkAllAsRead?: () => void;
  /** A line at the bottom, such as 已處理的通知會自動移除。 */
  footer?: React.ReactNode;
}

/** The bell for the Topbar, with the list of recent messages that it opens. */
export function NotificationPanel({ notifications, onSelect, onMarkAllAsRead, footer }: NotificationPanelProps) {
  const messages = useMessages();
  const [open, setOpen] = React.useState(false);
  const unread = notifications.filter((notification) => !notification.read).length;

  return (
    <BasePopover.Root open={open} onOpenChange={setOpen}>
      <BasePopover.Trigger
        render={
          <IconButton
            label={unread > 0 ? messages.unreadNotifications(unread) : messages.notifications}
            tooltipSide="bottom"
            className="relative"
          >
            <Bell />
            {unread > 0 && (
              <span
                aria-hidden
                className="absolute top-1.5 inset-e-1.5 size-2 rounded-full bg-status-danger-default ring-2 ring-bg-surface"
              />
            )}
          </IconButton>
        }
      />
      <PopoverContent align="end" className="max-h-(--available-height) w-100 gap-0 overflow-hidden bg-bg-surface p-0">
        <div className="flex shrink-0 items-center gap-2 border-b border-border-subtle p-4">
          <BasePopover.Title className="type-heading-h3 text-text-primary">{messages.notifications}</BasePopover.Title>
          {unread > 0 && (
            <Badge color="red" dot={false} aria-hidden>
              {unread}
            </Badge>
          )}
          {unread > 0 && onMarkAllAsRead && (
            <button
              type="button"
              onClick={onMarkAllAsRead}
              className="ms-auto cursor-pointer rounded-xs type-body-small text-text-link outline-hidden hover:underline focus-visible:shadow-focus-ring"
            >
              {messages.markAllAsRead}
            </button>
          )}
        </div>
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <Bell aria-hidden className="size-icon-lg text-icon-secondary" />
            <span className="type-body-default-strong text-text-primary">{messages.noNotifications}</span>
            <span className="type-body-small text-text-secondary">{messages.noNotificationsHint}</span>
          </div>
        ) : (
          <ul className="min-h-0 flex-1 divide-y divide-border-subtle overflow-y-auto [scrollbar-color:var(--border-strong)_transparent] [scrollbar-width:thin]">
            {notifications.map((notification) => {
              const [style, icon] = tones[notification.tone ?? "info"];
              return (
                <li key={notification.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onSelect(notification);
                    }}
                    className={cn(
                      "flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-start transition-colors duration-100 hover:bg-bg-hover",
                      focusInset,
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "flex size-7 shrink-0 items-center justify-center rounded-full [&>svg]:size-icon-sm",
                        style,
                      )}
                    >
                      {notification.icon ?? icon}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="flex items-center gap-2">
                        <span
                          className={cn(
                            "min-w-0 flex-1 truncate",
                            notification.read
                              ? "type-body-default text-text-secondary"
                              : "type-body-default-strong text-text-primary",
                          )}
                        >
                          {!notification.read && <span className="sr-only">{messages.unread} </span>}
                          {notification.title}
                        </span>
                        <span className="shrink-0 type-caption text-text-tertiary">{notification.time}</span>
                        {!notification.read && (
                          <span aria-hidden className="size-2 shrink-0 rounded-full bg-accent-default" />
                        )}
                      </span>
                      {notification.message && (
                        <span className="type-body-small text-text-secondary">{notification.message}</span>
                      )}
                      {notification.action && (
                        <span className="type-body-small-strong text-text-link">{notification.action}</span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {footer && (
          <div className="shrink-0 bg-bg-subtle px-4 py-3 text-center type-caption text-text-secondary">{footer}</div>
        )}
      </PopoverContent>
    </BasePopover.Root>
  );
}
