import data from "./guidance.json";

/** The rules for one component, copied word for word from its page in the Figma library. */
export interface Guidance {
  name: string;
  category: string;
  /** The page in the Figma file. */
  figma: string;
  summary: string;
  use: string[];
  avoid: string[];
  notes: string[];
  related: string[];
}

export const guidance: readonly Guidance[] = data;

export const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** The address of a page on this site, from its place in the sidebar. */
export const pageLink = (title: string) => `?path=/docs/${slug(title)}--docs`;

const files = Object.keys(import.meta.glob("./examples/*.tsx"));

/** A component has a page as soon as it has an example. */
export const hasPage = (name: string) => files.includes(`./examples/${slug(name)}.tsx`);

export const componentLink = (component: Guidance) => pageLink(`${component.category}/${component.name}`);

export const figmaLink = (page: string) =>
  `https://www.figma.com/design/1mk6ubFCkYeOqdbr4Wzq8x/C-LINK-WebUI?node-id=${page.replace(":", "-")}`;
