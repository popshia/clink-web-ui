import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { MessagesProvider, type MessagesProviderProps } from "../lib/messages.js";
import { Toaster } from "./toast.js";

export type WebUIProviderProps = MessagesProviderProps;

/**
 * Wrap the app in this once. It sets the language of the built-in texts,
 * the shared tooltip delay, and the place where toasts appear.
 */
export function WebUIProvider({ children, ...props }: WebUIProviderProps) {
  return (
    <MessagesProvider {...props}>
      <BaseTooltip.Provider>
        {children}
        <Toaster />
      </BaseTooltip.Provider>
    </MessagesProvider>
  );
}
