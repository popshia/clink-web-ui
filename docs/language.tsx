/*
 * The site in Traditional Chinese. English is the source: short texts are
 * looked up by their English text in zh-TW/*.json, and whole pages have a
 * translation in zh-TW/*.mdx. What has no translation shows in English.
 */
import * as React from "react";
import { useToolbar } from "../.storybook/globals.js";
import { chinese } from "./chinese.js";

/** Gives a function that translates a text into the language of the toolbar. */
export function useText() {
  const { locale } = useToolbar();
  return locale === "zh-TW" ? chinese : (text: string) => text;
}

/** Shows the English text between its tags, or the translated page instead. */
export function Translated({ page: Page, children }: { page: React.ComponentType; children: React.ReactNode }) {
  return useToolbar().locale === "zh-TW" ? <Page /> : children;
}
