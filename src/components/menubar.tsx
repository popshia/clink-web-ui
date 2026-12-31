import * as React from "react";
import { Menubar as BaseMenubar } from "@base-ui/react/menubar";
import { Menu } from "@base-ui/react/menu";
import { cn } from "../lib/cn.js";
import { focusInset } from "../lib/focus.js";
import { wideSeparators } from "../lib/popup.js";
import { DropdownMenuContent } from "./dropdown-menu.js";

export interface MenubarProps extends Omit<BaseMenubar.Props, "className"> {
  /** Says what the commands are for, such as 編輯器選單. */
  "aria-label": string;
  className?: string;
}

/** A row of menus that is always visible, for editors with many commands. */
export function Menubar({ className, ...props }: MenubarProps) {
  return (
    <BaseMenubar
      className={cn(
        "flex w-fit items-center gap-0.5 rounded-md border border-border-default bg-bg-surface p-1",
        className,
      )}
      {...props}
    />
  );
}

export interface MenubarMenuProps {
  /** The name of the menu, such as 檔案. */
  label: string;
  /** Turns the whole menu off. */
  disabled?: boolean;
  /** The same items as in a Dropdown Menu. Show the shortcut of a command in `meta`. */
  children: React.ReactNode;
}

/** One menu in the bar. */
export function MenubarMenu({ label, disabled, children }: MenubarMenuProps) {
  return (
    <Menu.Root disabled={disabled}>
      <Menu.Trigger
        className={cn(
          "flex h-control-sm cursor-pointer items-center rounded-sm px-3 type-body-small-strong text-text-primary transition-colors duration-fast select-none",
          "not-data-disabled:not-data-popup-open:hover:bg-bg-hover data-popup-open:bg-bg-pressed data-disabled:cursor-not-allowed data-disabled:text-text-disabled",
          focusInset,
        )}
      >
        {label}
      </Menu.Trigger>
      <DropdownMenuContent sideOffset={8} alignOffset={-4} className={cn("w-55 gap-0", wideSeparators)}>
        {children}
      </DropdownMenuContent>
    </Menu.Root>
  );
}
