import type { Preview } from "@storybook/react-vite";
import { mdxComponents } from "../docs/blocks.js";
import { WebUIProvider } from "../src/index.js";
import { PageContainer } from "./docs-container.js";
import { initialGlobals, useColors, type Globals } from "./globals.js";
import "./preview.css";

export default {
  parameters: {
    layout: "padded",
    controls: { expanded: true },
    a11y: { test: "error" },
    docs: {
      container: PageContainer,
      components: mdxComponents,
      toc: { headingSelector: "h2", title: "On this page" },
    },
  },
  globalTypes: {
    theme: {
      description: "Light or dark",
      toolbar: { title: "Theme", icon: "mirror", items: ["light", "dark"], dynamicTitle: true },
    },
    brand: {
      description: "Brand colors",
      toolbar: { title: "Brand", icon: "paintbrush", items: ["c-link", "grobest"], dynamicTitle: true },
    },
    locale: {
      description: "Language of this site and of the built-in texts",
      toolbar: {
        title: "Language",
        icon: "globe",
        items: [
          { value: "zh-TW", title: "繁體中文" },
          { value: "en", title: "English" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals,
  decorators: [
    (Story, { globals, viewMode }) => {
      useColors(globals as Globals);
      // A documentation page has one provider for all its examples, so a toast shows once.
      if (viewMode === "docs") return <Story />;
      return (
        <WebUIProvider locale={(globals as Globals).locale}>
          <Story />
        </WebUIProvider>
      );
    },
  ],
} satisfies Preview;
