import * as React from "react";
import { GLOBALS_UPDATED, SET_GLOBALS } from "storybook/internal/core-events";
import { addons } from "storybook/preview-api";
import type { Locale } from "../src/index.js";
import { savedChoice, saveChoice } from "./choices.js";

/** What the toolbar sets. */
export interface Globals {
  theme: "light" | "dark";
  brand: "c-link" | "grobest";
  locale: Locale;
}

const inTests = import.meta.env.MODE === "test";

/** The language of the browser, for people who haven't chosen one. The tests always use Chinese. */
function firstLocale(): Locale {
  return inTests || navigator.language.toLowerCase().startsWith("zh") ? "zh-TW" : "en";
}

// The environment variables let the tests run in the other colors.
let current: Globals = {
  theme: import.meta.env.STORYBOOK_THEME ?? (inTests ? "light" : (savedChoice("theme") ?? "dark")),
  brand: import.meta.env.STORYBOOK_BRAND ?? "c-link",
  locale: (!inTests && savedChoice("locale")) || firstLocale(),
};
export const initialGlobals = current;

// Pages that show no story need the toolbar's values too, so listen here.
const listeners = new Set<() => void>();
void addons.ready().then((channel) => {
  const update = ({ globals }: { globals: Partial<Globals> }) => {
    current = { ...current, ...globals };
    listeners.forEach((listener) => listener());
  };
  channel.on(SET_GLOBALS, update);
  channel.on(GLOBALS_UPDATED, (event: { globals: Partial<Globals> }) => {
    const before = current;
    update(event);
    if (current.theme !== before.theme) saveChoice("theme", current.theme);
    if (current.locale !== before.locale) saveChoice("locale", current.locale);
  });
});

export function useToolbar() {
  return React.useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
  );
}

/** The colors go on the html element, because menus and dialogs open at the end of the page. */
export function useColors({ theme, brand, locale }: Globals) {
  React.useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.dataset.brand = brand;
    root.lang = locale;
  }, [theme, brand, locale]);
}
