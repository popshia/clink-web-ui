import { GLOBALS_UPDATED, SET_GLOBALS } from "storybook/internal/core-events";
import { addons } from "storybook/manager-api";
import { themes } from "./theme.js";

addons.setConfig({ theme: themes.light });

// The published site shows each example on the page of its component.
// "npm run dev" also lists them on their own, with controls.
if (globalThis.CONFIG_TYPE === "PRODUCTION") {
  addons.register("webui/examples", (api) => {
    void api.setFilter("examples", (item) => item.type !== "story" || !item.title.startsWith("Components/"));
  });
}

// The sidebar follows the theme that people choose for the page.
void addons.ready().then((channel) => {
  const update = ({ globals }: { globals: { theme?: "light" | "dark" } }) =>
    addons.setConfig({ theme: themes[globals.theme ?? "light"] });
  channel.on(SET_GLOBALS, update);
  channel.on(GLOBALS_UPDATED, update);
});
