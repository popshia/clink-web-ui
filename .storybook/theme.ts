import { create } from "storybook/theming/create";
import { version } from "../package.json";

const fonts = {
  fontBase: '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", system-ui, sans-serif',
  fontCode: '"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace',
};

/** Colors of the library for the parts that Storybook draws. The values are those of theme.css. */
export const themes = {
  light: create({
    base: "light",
    ...fonts,
    brandTitle: `C-LINK WebUI ${version}`,
    brandUrl: "./",
    brandTarget: "_self",
    colorPrimary: "#4e727e",
    colorSecondary: "#4e727e",
    appBg: "#f6f7f7",
    appContentBg: "#ffffff",
    appPreviewBg: "#f6f7f7",
    appBorderColor: "#d7dbdd",
    appBorderRadius: 8,
    textColor: "#16191a",
    textMutedColor: "#515658",
    barTextColor: "#515658",
    barSelectedColor: "#4e727e",
    barHoverColor: "#395b66",
    barBg: "#ffffff",
  }),
  dark: create({
    base: "dark",
    ...fonts,
    brandTitle: `C-LINK WebUI ${version}`,
    brandUrl: "./",
    brandTarget: "_self",
    colorPrimary: "#87abb7",
    colorSecondary: "#688d99",
    appBg: "#101214",
    appContentBg: "#1c1f22",
    appPreviewBg: "#1c1f22",
    appBorderColor: "#3b4247",
    appBorderRadius: 8,
    textColor: "#dadee1",
    textMutedColor: "#a9b0b5",
    barTextColor: "#a9b0b5",
    barSelectedColor: "#abcad4",
    barHoverColor: "#c8dfe7",
    barBg: "#1c1f22",
  }),
};
