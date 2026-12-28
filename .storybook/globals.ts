import * as React from "react";
import { GLOBALS_UPDATED, SET_GLOBALS } from "storybook/internal/core-events";
import { addons } from "storybook/preview-api";
import type { Locale } from "../src/index.js";

/** What the toolbar sets. */
export interface Globals {
  theme: "light" | "dark";
  brand: "c-link" | "grobest";
  locale: Locale;
}

// The environment variables let the tests run in the other colors.
let current: Globals = {
  theme: import.meta.env.STORYBOOK_THEME ?? "light",
  brand: import.meta.env.STORYBOOK_BRAND ?? "c-link",
  locale: "zh-TW",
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
  channel.on(GLOBALS_UPDATED, update);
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
