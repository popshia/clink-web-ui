import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import type { StorybookConfig } from "@storybook/react-vite";
import { mergeConfig } from "vite";
import { propsPlugin } from "../docs/props.js";
import { storyCodePlugin } from "../docs/story-code.js";
import { textVersionPlugin } from "../docs/text-version.js";

const root = path.resolve(import.meta.dirname, "..");

export default {
  stories: ["../docs/pages/**/*.mdx", "../docs/*.stories.tsx", "../stories/**/*.stories.tsx"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y", "@storybook/addon-vitest"],
  framework: "@storybook/react-vite",
  core: { disableTelemetry: true, disableWhatsNewNotifications: true },
  // Tools for testing single components, which this site doesn't need.
  features: {
    backgrounds: false,
    measure: false,
    outline: false,
    sidebarOnboardingChecklist: false,
    menuOnboardingChecklist: false,
  },
  storySorts: [
    {
      method: "alphabetical",
      order: [
        "Getting started",
        ["Overview", "Install", "Using the examples", "Your own styles", "Colors and brands", "Languages", "Patterns", "Components", "What changed"],
        "Foundations",
        ["Color", "Brand palettes", "Typography", "Spacing and effects", "Icons"],
        // The order of the Figma library.
        "Actions",
        "Forms",
        "Menus & Pickers",
        "Navigation",
        "Data Display",
        "Feedback",
        "Overlays",
        "Layout",
        "Chat & AI",
        "Examples",
        "Components",
      ],
    },
  ],
  viteFinal: (config) =>
    mergeConfig(config, {
      plugins: [tailwindcss(), propsPlugin(), storyCodePlugin(), textVersionPlugin()],
      // The code on the pages imports the package by name, as an app does.
      resolve: {
        alias: [
          { find: /^@c-link\/webui$/, replacement: path.join(root, "src/index.ts") },
          { find: /^@c-link\/webui\/icons$/, replacement: path.join(root, "src/icons.ts") },
        ],
      },
    }),
} satisfies StorybookConfig;
