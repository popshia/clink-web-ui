import * as React from "react";
import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { ChevronDown } from "lucide-react";
import { cn } from "../lib/cn.js";
import { focusInset } from "../lib/focus.js";

const BorderedContext = React.createContext(false);

export interface AccordionProps
  extends Omit<BaseAccordion.Root.Props<string>, "className" | "onValueChange" | "orientation"> {
  /** `bordered` puts all the titles in one box. */
  variant?: "plain" | "bordered";
  /** Several can be open together. Set to false only when space is very tight. */
  multiple?: boolean;
  /** The items that are open. */
  onValueChange?: (value: string[]) => void;
  className?: string;
}

/** A stack of titles that open to show their content, such as questions and answers. */
export function Accordion({ variant = "plain", multiple = true, onValueChange, className, ...props }: AccordionProps) {
  return (
    <BorderedContext.Provider value={variant === "bordered"}>
      <BaseAccordion.Root
        multiple={multiple}
        onValueChange={(value) => onValueChange?.(value as string[])}
        className={cn(
          "flex w-full flex-col",
          variant === "bordered" && "rounded-lg border border-border-default bg-bg-surface px-3 py-1",
          className,
        )}
        {...props}
      />
    </BorderedContext.Provider>
  );
}

export interface AccordionItemProps extends Omit<BaseAccordion.Item.Props, "className" | "title"> {
  /** Used in `value` and `defaultValue` of the Accordion. */
  value: string;
  /** The question or the name of the block. It stays visible. */
  title: React.ReactNode;
  className?: string;
}

/** One block with a title that opens and closes. */
export function AccordionItem({ title, className, children, ...props }: AccordionItemProps) {
  const bordered = React.useContext(BorderedContext);
  return (
    <BaseAccordion.Item
      className={cn("border-b border-border-default", bordered && "last:border-b-0", className)}
      {...props}
    >
      <BaseAccordion.Header>
        <BaseAccordion.Trigger
          className={cn(
            "group flex w-full cursor-pointer items-center gap-3 rounded-md px-2 py-3 text-start type-body-default-strong text-text-primary transition-colors duration-100",
            "not-data-disabled:hover:bg-bg-hover data-disabled:cursor-not-allowed data-disabled:text-text-disabled",
            focusInset,
          )}
        >
          <span className="min-w-0 flex-1">{title}</span>
          <ChevronDown
            aria-hidden
            className="size-icon-sm shrink-0 text-icon-secondary transition-transform duration-150 group-data-disabled:text-text-disabled group-data-panel-open:rotate-180 motion-reduce:transition-none"
          />
        </BaseAccordion.Trigger>
      </BaseAccordion.Header>
      <BaseAccordion.Panel className="h-(--accordion-panel-height) overflow-hidden transition-[height] duration-150 ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none">
        <div className="px-2 pt-1 pb-4 type-body-default text-text-secondary">{children}</div>
      </BaseAccordion.Panel>
    </BaseAccordion.Item>
  );
}
