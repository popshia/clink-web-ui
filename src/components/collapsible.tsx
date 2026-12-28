import * as React from "react";
import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { ChevronsUpDown } from "lucide-react";
import { cn } from "../lib/cn.js";
import { IconButton } from "./button.js";

export interface CollapsibleProps extends Omit<BaseCollapsible.Root.Props, "className" | "title" | "onOpenChange"> {
  /** Says what opens, such as 進階設定. */
  title: string;
  /** What stays visible while it is closed, such as the newest version. */
  preview?: React.ReactNode;
  /** Called when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/** One block that opens and closes. For several, use Accordion. */
export function Collapsible({ title, preview, onOpenChange, className, children, ...props }: CollapsibleProps) {
  return (
    <BaseCollapsible.Root
      onOpenChange={(open) => onOpenChange?.(open)}
      className={cn("flex w-full flex-col", className)}
      {...props}
    >
      <div className="flex items-center justify-between gap-2">
        <span aria-hidden className="type-body-default-strong text-text-primary">
          {title}
        </span>
        <BaseCollapsible.Trigger
          render={
            <IconButton size="sm" label={title} tooltip={false}>
              <ChevronsUpDown />
            </IconButton>
          }
        />
      </div>
      {preview && <div className="pt-2">{preview}</div>}
      <BaseCollapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-150 ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none">
        <div className="flex flex-col gap-2 pt-2">{children}</div>
      </BaseCollapsible.Panel>
    </BaseCollapsible.Root>
  );
}
