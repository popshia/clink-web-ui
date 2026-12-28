import * as React from "react";
import { DocsContainer, type DocsContainerProps } from "@storybook/addon-docs/blocks";
import { chinese } from "../docs/chinese.js";
import { WebUIProvider, type Locale } from "../src/index.js";
import { useColors, useToolbar } from "./globals.js";
import { themes } from "./theme.js";

/** The same page for Storybook, with "On this page" and the language of the page in the right language. */
function inLanguage(context: DocsContainerProps["context"], locale: Locale): DocsContainerProps["context"] {
  const { parameters } = context.projectAnnotations;
  const { toc } = parameters?.docs ?? {};
  const docs = {
    ...parameters?.docs,
    lang: locale,
    toc: { ...toc, title: locale === "zh-TW" ? chinese(toc.title) : toc.title, unsafeTocbotOptions: {} },
  };
  return Object.create(context, {
    projectAnnotations: { value: { ...context.projectAnnotations, parameters: { ...parameters, docs } } },
  });
}

/** Every documentation page: in the colors that the toolbar sets. */
export function PageContainer({ children, ...props }: React.PropsWithChildren<DocsContainerProps>) {
  const toolbar = useToolbar();
  useColors(toolbar);
  // A new object makes Storybook read the headings again after a change of language.
  const { locale } = toolbar;
  const context = React.useMemo(() => inLanguage(props.context, locale), [props.context, locale]);
  return (
    <WebUIProvider locale={toolbar.locale}>
      <DocsContainer {...props} context={context} theme={themes[toolbar.theme]}>
        {children}
      </DocsContainer>
    </WebUIProvider>
  );
}
