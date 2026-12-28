import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { cn } from "../lib/cn.js";
import { popupSurface, wideSeparators } from "../lib/popup.js";

/**
 * Actions for the thing under the pointer, opened with a right click or a long
 * press. Also show them somewhere people can see, such as an action menu.
 */
export const ContextMenu = BaseContextMenu.Root;

/** The area that reacts to the right click. Pass your own element in `render`. */
export const ContextMenuTrigger = BaseContextMenu.Trigger;

export interface ContextMenuContentProps extends Omit<BaseContextMenu.Popup.Props, "className"> {
  className?: string;
}

/** Holds the same items as a Dropdown Menu, such as `DropdownMenuItem`. */
export function ContextMenuContent({ className, ...props }: ContextMenuContentProps) {
  return (
    <BaseContextMenu.Portal>
      <BaseContextMenu.Positioner className="z-50 outline-hidden">
        <BaseContextMenu.Popup
          className={cn(popupSurface, "flex max-h-(--available-height) w-55 flex-col overflow-y-auto", wideSeparators, className)}
          {...props}
        />
      </BaseContextMenu.Positioner>
    </BaseContextMenu.Portal>
  );
}
