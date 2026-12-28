import * as React from "react";
import type { Preview } from "@storybook/react-vite";
import { WebUIProvider, type Locale } from "../src/index.js";
import "./preview.css";

export default {
  parameters: {
    layout: "padded",
    controls: { expanded: true },
    a11y: { test: "error" },
    options: { storySort: { order: ["Getting started", "Components", "Examples"] } },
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
      description: "Built-in texts",
      toolbar: { title: "Language", icon: "globe", items: ["zh-TW", "en"], dynamicTitle: true },
    },
  },
  // The environment variables let the tests run in the other colors.
  initialGlobals: {
    theme: import.meta.env.STORYBOOK_THEME ?? "light",
    brand: import.meta.env.STORYBOOK_BRAND ?? "c-link",
    locale: "zh-TW",
  },
  decorators: [
    (Story, { globals }) => {
      React.useLayoutEffect(() => {
        const root = document.documentElement;
        root.dataset.theme = globals.theme;
        root.dataset.brand = globals.brand;
        root.lang = globals.locale;
      }, [globals.theme, globals.brand, globals.locale]);
      return (
        <WebUIProvider locale={globals.locale as Locale}>
          <Story />
        </WebUIProvider>
      );
    },
  ],
} satisfies Preview;
