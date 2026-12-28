import { DirectionProvider } from "@base-ui/react/direction-provider";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { MessagesProvider, type MessagesProviderProps } from "../lib/messages.js";
import { Toaster } from "./toast.js";

export interface WebUIProviderProps extends MessagesProviderProps {
  /** For languages that read from right to left. Also set `dir="rtl"` on `<html>`. */
  direction?: "ltr" | "rtl";
}

/**
 * Wrap the app in this once. It sets the language of the built-in texts,
 * the shared tooltip delay, and the place where toasts appear.
 */
export function WebUIProvider({ children, direction = "ltr", ...props }: WebUIProviderProps) {
  return (
    <MessagesProvider {...props}>
      <DirectionProvider direction={direction}>
        <BaseTooltip.Provider>
          {children}
          <Toaster />
        </BaseTooltip.Provider>
      </DirectionProvider>
    </MessagesProvider>
  );
}
