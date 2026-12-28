import * as React from "react";
import { DocsContainer, type DocsContainerProps } from "@storybook/addon-docs/blocks";
import { WebUIProvider } from "../src/index.js";
import { useColors, useToolbar } from "./globals.js";
import { themes } from "./theme.js";

/** Every documentation page: in the colors that the toolbar sets. */
export function PageContainer({ children, ...props }: React.PropsWithChildren<DocsContainerProps>) {
  const toolbar = useToolbar();
  useColors(toolbar);
  return (
    <WebUIProvider locale={toolbar.locale}>
      <DocsContainer {...props} theme={themes[toolbar.theme]}>
        {children}
      </DocsContainer>
    </WebUIProvider>
  );
}
