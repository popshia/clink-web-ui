/* The theme and the language that people chose last time on this site. */
import type { Locale } from "../src/index.js";

const options = { theme: ["light", "dark"], locale: ["zh-TW", "en"] } as const;

export interface Choices {
  theme: "light" | "dark";
  locale: Locale;
}

const key = (name: keyof Choices) => `webui-docs-${name}`;

export function savedChoice<Name extends keyof Choices>(name: Name): Choices[Name] | undefined {
  const saved = localStorage.getItem(key(name));
  return options[name].find((option) => option === saved) as Choices[Name] | undefined;
}

export function saveChoice<Name extends keyof Choices>(name: Name, choice: Choices[Name]) {
  localStorage.setItem(key(name), choice);
}
