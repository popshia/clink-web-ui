import * as React from "react";
import { Menu } from "@base-ui/react/menu";
import { Check } from "lucide-react";
import { cn } from "../lib/cn.js";
import { popupItem, popupSurface } from "../lib/popup.js";
import { tagDot, type TagColor } from "./badge.js";
import { checkboxBox } from "./checkbox.js";

/** A list that opens from a button. Pick one option, pick several, or run an action. */
export const DropdownMenu = Menu.Root;

/** Pass your button in `render`, such as `render={<Button variant="secondary">匯出</Button>}`. */
export const DropdownMenuTrigger = Menu.Trigger;

export interface DropdownMenuContentProps extends Omit<Menu.Popup.Props, "className"> {
  /** The side of the button where the menu opens. It moves when there is no room. */
  side?: Menu.Positioner.Props["side"];
  /** Which edge of the button the menu lines up with. */
  align?: Menu.Positioner.Props["align"];
  /** The space between the button and the menu, in px. */
  sideOffset?: number;
  /** Moves the menu along the edge of the button, in px. */
  alignOffset?: number;
  className?: string;
}

/** The menu that opens. Holds the items. */
export function DropdownMenuContent({
  side = "bottom",
  align = "start",
  sideOffset = 4,
  alignOffset = 0,
  className,
  ...props
}: DropdownMenuContentProps) {
  return (
    <Menu.Portal>
      <Menu.Positioner side={side} align={align} sideOffset={sideOffset}
        alignOffset={alignOffset}
        className="z-50 outline-hidden"
      >
        <Menu.Popup
          className={cn(
            popupSurface,
            "flex max-h-(--available-height) w-50 flex-col gap-0.5 overflow-y-auto [scrollbar-color:var(--border-strong)_transparent] [scrollbar-width:thin]",
            className,
          )}
          {...props}
        />
      </Menu.Positioner>
    </Menu.Portal>
  );
}

interface ItemContentProps {
  /** An icon before the label. */
  icon?: React.ReactNode;
  /** A color dot before the label, for lists and tags. */
  dot?: TagColor;
  /** A short gray note at the end, such as a count or `Ctrl+S`. */
  meta?: React.ReactNode;
  className?: string;
}

function ItemContent({ icon, dot, meta, children }: ItemContentProps & { children?: React.ReactNode }) {
  return (
    <>
      {icon && (
        <span aria-hidden className="shrink-0 [&>svg]:size-icon-sm">
          {icon}
        </span>
      )}
      {dot && <span aria-hidden className={cn("size-2 shrink-0 rounded-full", tagDot[dot])} />}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {meta !== undefined && (
        <span className="shrink-0 type-caption text-text-secondary in-data-disabled:text-text-disabled">{meta}</span>
      )}
    </>
  );
}

export interface DropdownMenuItemProps extends Omit<Menu.Item.Props, "className">, ItemContentProps {
  /** Red, for destructive actions. Put it last and confirm it in an Alert Dialog. */
  danger?: boolean;
}

/** Runs an action. */
export function DropdownMenuItem({ icon, dot, meta, danger, className, children, ...props }: DropdownMenuItemProps) {
  return (
    <Menu.Item
      className={cn(
        popupItem,
        !danger && "[&>span[aria-hidden]>svg]:text-icon-secondary data-disabled:[&>span[aria-hidden]>svg]:text-text-disabled",
        danger && "text-status-danger-text data-highlighted:bg-status-danger-subtle",
        className,
      )}
      {...props}
    >
      <ItemContent icon={icon} dot={dot} meta={meta}>
        {children}
      </ItemContent>
    </Menu.Item>
  );
}

export interface DropdownMenuLinkItemProps extends Omit<Menu.LinkItem.Props, "className">, ItemContentProps {}

/** Opens a page. For your router's link, pass it in `render`. */
export function DropdownMenuLinkItem({ icon, dot, meta, className, children, ...props }: DropdownMenuLinkItemProps) {
  return (
    <Menu.LinkItem
      closeOnClick
      className={cn(popupItem, "[&>span[aria-hidden]>svg]:text-icon-secondary", className)}
      {...props}
    >
      <ItemContent icon={icon} dot={dot} meta={meta}>
        {children}
      </ItemContent>
    </Menu.LinkItem>
  );
}

export interface DropdownMenuCheckboxItemProps
  extends Omit<Menu.CheckboxItem.Props, "className">, ItemContentProps {}

/** One of several options that can be on together. The menu stays open. */
export function DropdownMenuCheckboxItem({
  icon,
  dot,
  meta,
  className,
  children,
  ...props
}: DropdownMenuCheckboxItemProps) {
  return (
    <Menu.CheckboxItem className={cn("group/item", popupItem, className)} {...props}>
      <span aria-hidden className="flex size-6 items-center justify-center">
        <span
          className={cn(
            checkboxBox,
            "group-data-checked/item:border-transparent group-data-checked/item:bg-accent-default",
            "group-data-disabled/item:border-border-default group-data-disabled/item:bg-bg-disabled group-data-disabled/item:text-text-disabled",
          )}
        >
          <Menu.CheckboxItemIndicator>
            <Check className="size-3" strokeWidth={2.5} />
          </Menu.CheckboxItemIndicator>
        </span>
      </span>
      <ItemContent icon={icon} dot={dot} meta={meta}>
        {children}
      </ItemContent>
    </Menu.CheckboxItem>
  );
}

/** Holds options where only one is on. */
export const DropdownMenuRadioGroup = Menu.RadioGroup;

export interface DropdownMenuRadioItemProps extends Omit<Menu.RadioItem.Props, "className">, ItemContentProps {}

/** One option in a radio group. The one that is on shows a check. */
export function DropdownMenuRadioItem({
  icon,
  dot,
  meta,
  className,
  children,
  ...props
}: DropdownMenuRadioItemProps) {
  return (
    <Menu.RadioItem
      closeOnClick
      className={cn(
        popupItem,
        "not-data-disabled:data-checked:bg-accent-subtle not-data-disabled:data-checked:text-accent-text not-data-disabled:data-checked:data-highlighted:bg-accent-subtle-hover not-data-disabled:data-checked:focus-visible:data-highlighted:bg-accent-subtle",
        className,
      )}
      {...props}
    >
      <ItemContent icon={icon} dot={dot} meta={meta}>
        {children}
      </ItemContent>
      <Menu.RadioItemIndicator className="shrink-0">
        <Check className="size-icon-sm" />
      </Menu.RadioItemIndicator>
    </Menu.RadioItem>
  );
}

export function DropdownMenuSeparator({ className, ...props }: { className?: string }) {
  return <Menu.Separator className={cn("my-1 h-px shrink-0 bg-border-subtle", className)} {...props} />;
}
