import { GLOBALS_UPDATED, SET_GLOBALS } from "storybook/internal/core-events";
import { addons } from "storybook/manager-api";
import type { API_HashEntry } from "storybook/internal/types";
import { chinese } from "../docs/chinese.js";
import { savedChoice } from "./choices.js";
import { themes } from "./theme.js";

const firstTheme = savedChoice("theme") ?? "dark";
addons.setConfig({ theme: themes[firstTheme] });

// The published site shows each example on the page of its component.
// "npm run dev" also lists them on their own, with controls.
if (globalThis.CONFIG_TYPE === "PRODUCTION") {
  addons.register("webui/examples", (api) => {
    void api.setFilter("examples", (item) => item.type !== "story" || !item.title.startsWith("Components/"));
  });
}

/** Component names are the same in both languages, as in the code. The other names have a translation. */
function chineseLabel(item: API_HashEntry) {
  const translate = item.type === "root" || /^(getting-started|foundations)-/.test(item.id);
  return translate ? chinese(item.name) : item.name;
}

// The sidebar follows the theme and the language that people choose for the page.
void addons.ready().then((channel) => {
  const update = ({ globals }: { globals: { theme?: "light" | "dark"; locale?: string } }) =>
    addons.setConfig({
      theme: themes[globals.theme ?? firstTheme],
      sidebar: { renderLabel: globals.locale === "zh-TW" ? chineseLabel : (item) => item.name },
    });
  channel.on(SET_GLOBALS, update);
  channel.on(GLOBALS_UPDATED, update);
});
