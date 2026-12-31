import * as React from "react";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { cn } from "../lib/cn.js";
import { focusInset } from "../lib/focus.js";

type Variant = "line" | "pill";
const VariantContext = React.createContext<Variant>("line");

export interface TabsProps extends Omit<BaseTabs.Root.Props, "className" | "onValueChange" | "orientation"> {
  /** `pill` is for tabs inside a card or panel. */
  variant?: Variant;
  /** Called with the value of the tab people open. */
  onValueChange?: (value: string) => void;
  className?: string;
}

/** Switches between two to six views of the same thing without leaving the page. */
export function Tabs({ variant = "line", onValueChange, className, ...props }: TabsProps) {
  return (
    <VariantContext.Provider value={variant}>
      <BaseTabs.Root
        onValueChange={(value) => onValueChange?.(value as string)}
        className={cn("flex w-full flex-col", variant === "pill" && "gap-3", className)}
        {...props}
      />
    </VariantContext.Provider>
  );
}

export interface TabsListProps extends Omit<BaseTabs.List.Props, "className"> {
  /** Says what the tabs switch, such as "人員資料". */
  "aria-label": string;
  className?: string;
}

/** The row of tabs. Holds the Tabs. */
export function TabsList({ className, ...props }: TabsListProps) {
  const variant = React.useContext(VariantContext);
  return (
    <BaseTabs.List
      activateOnFocus
      className={cn(
        "flex",
        variant === "line" ? "gap-6 border-b border-border-default" : "h-9 gap-0.5 rounded-md bg-bg-subtle p-0.5",
        className,
      )}
      {...props}
    />
  );
}

export interface TabProps extends Omit<BaseTabs.Tab.Props, "className" | "value"> {
  /** The same value as on the TabPanel that it opens. */
  value: string;
  className?: string;
}

/** One tab. Use a short noun. */
export function Tab({ className, ...props }: TabProps) {
  const variant = React.useContext(VariantContext);
  return (
    <BaseTabs.Tab
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap transition-colors duration-fast select-none data-disabled:cursor-not-allowed data-disabled:text-text-disabled",
        focusInset,
        variant === "line"
          ? [
              "relative h-10 rounded-t-sm px-1 pb-0.5 type-body-default text-text-secondary focus-visible:rounded-xs",
              "after:absolute after:inset-x-1 after:bottom-0 after:h-0.5",
              "not-data-disabled:hover:bg-bg-hover not-data-disabled:hover:text-text-primary not-data-disabled:hover:after:bg-border-strong",
              "data-active:type-body-default-strong not-data-disabled:data-active:text-text-primary not-data-disabled:data-active:after:bg-accent-default data-active:data-disabled:after:bg-border-strong",
            ]
          : [
              "h-full flex-1 rounded-sm px-3 type-body-small text-text-secondary",
              "not-data-disabled:not-data-active:hover:bg-bg-pressed",
              "data-active:bg-bg-surface data-active:type-body-small-strong data-active:shadow-raised not-data-disabled:data-active:text-text-primary",
            ],
        className,
      )}
      {...props}
    />
  );
}

export interface TabPanelProps extends Omit<BaseTabs.Panel.Props, "className" | "value"> {
  /** The `value` of the Tab it belongs to. */
  value: string;
  className?: string;
}

/** The view that belongs to a tab. It keeps what people did in it when they switch away. */
export function TabPanel({ className, ...props }: TabPanelProps) {
  const variant = React.useContext(VariantContext);
  return (
    <BaseTabs.Panel
      keepMounted
      className={cn("rounded-xs", focusInset, variant === "line" && "py-4", className)}
      {...props}
    />
  );
}
