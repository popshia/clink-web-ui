/*
 * Writes the documentation a second time as plain Markdown, for AI tools and
 * for people who search in files: llms.txt with a list of all pages, and one
 * file per page in llms/. See https://llmstxt.org.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import type { Guidance } from "./guidance.js";
import { readProps, type AllProps } from "./props.js";
import { readStoryCode } from "./story-code.js";
import { usedTypes } from "./used-types.js";

const site = "https://popshia.github.io/clink-web-ui";
const source = "https://raw.githubusercontent.com/popshia/clink-web-ui/main";
const read = (file: string) => readFileSync(path.join(import.meta.dirname, file), "utf8");

const code = (text: string, language = "tsx") => `\`\`\`${language}\n${text.trim()}\n\`\`\``;
const list = (items: string[]) => items.map((item) => `- ${item}`).join("\n");
const cell = (text: string) => text.replaceAll("|", "\\|").replaceAll("\n", " ");
const table = (rows: string[][]) =>
  [rows[0]!, rows[0]!.map(() => "---"), ...rows.slice(1)].map((row) => `| ${row.map(cell).join(" | ")} |`).join("\n");

/** The strings of an array that is written in a page. */
const strings = (text: string) =>
  [...text.matchAll(/"([^"]*)"|'([^']*)'/g)].map(([, double, single]) => double ?? single!);

function propsOf(name: string, all: AllProps) {
  const { description, props } = all[name]!;
  const rows = props.map((prop) => [
    `\`${prop.name}\`${prop.required ? " (required)" : ""}`,
    `\`${prop.type}\``,
    prop.defaultValue ? `\`${prop.defaultValue}\`` : "",
    prop.description,
  ]);
  return [
    `### ${name}`,
    description,
    rows.length > 0 && table([["Prop", "Type", "Default", "What it does"], ...rows]),
  ];
}

function componentPage(component: Guidance, page: string, example: string, all: AllProps, stories: Record<string, string>) {
  const api = strings(/api=\{\[([\s\S]*?)\]\}/.exec(page)?.[1] ?? "");
  const file = /stories\/([\w-]+)\.stories"/.exec(page)?.[1];
  const variants = [...page.matchAll(/^\s+"?([^":\n]+)"?: stories\.(\w+),/gm)].flatMap(([, title, story]) => {
    const text = stories[`${file}/${story}`];
    return text ? [`### ${title}`, code(text)] : [];
  });
  return [
    `# ${component.name}`,
    component.summary,
    "## Example",
    code(example),
    "## Use it for",
    list(component.use),
    "## Use something else for",
    list(component.avoid),
    ...(variants.length > 0 ? ["## Variants and states", ...variants] : []),
    "## Props",
    "`className` and the usual attributes of the element also work where they make sense.",
    ...[...api, ...usedTypes(all, api)].flatMap((name) => propsOf(name, all)),
    "## Accessibility and behavior",
    list(component.notes),
  ];
}

/** A page written in MDX, without the parts that only the site can show. The code on it stays as it is. */
const guide = (page: string) =>
  page
    // Links to pages of the site become links to these files.
    .replace(/\?path=\/docs\/getting-started-([\w-]+)--docs/g, `${site}/llms/$1.md`)
    .split(/(^```[\s\S]*?^```$)/m)
    .map((part) =>
      part.startsWith("```")
        ? part
        : part
            .replace(/<TextTable\s+head=\{(\[.*?\])\}\s+rows=\{\[([\s\S]*?)\n {2}\]\}\s*\/>/g, (_, head: string, rows: string) =>
              table([strings(head), ...rows.trim().split("\n").map(strings)]),
            )
            .replace("<BuiltInTexts />", `They are in [messages.tsx](${source}/src/lib/messages.tsx).`)
            .replace(/^import .*\n/gm, "")
            .replace(/^<\/?Translated.*\n/gm, "")
            .replace(/^<[A-Z][\s\S]*?\/>\n/gm, "")
            .replace(/\n{3,}/g, "\n\n"),
    )
    .join("");

const guides = [
  ["install", "Install", "The package, the styles, the provider, and what your app needs."],
  ["using-the-examples", "Using the examples", "How to copy an example into an app and put in real data."],
  ["your-own-styles", "Your own styles", "Change the look of one component, and build your own parts."],
  ["colors-and-brands", "Colors and brands", "Light, dark and brand colors."],
  ["languages", "Languages", "Built-in texts and right to left."],
  ["patterns", "Patterns", "Forms, router links, deleting and toasts."],
] as const;

/** All files, by their place on the site. */
export function textVersion() {
  const all = readProps();
  const stories = readStoryCode();
  const components = JSON.parse(read("guidance.json")) as Guidance[];
  const files: Record<string, string> = {};
  const write = (file: string, parts: (string | false)[]) => {
    files[file] = `${parts.filter(Boolean).join("\n\n").trim()}\n`;
  };

  for (const [name] of guides) write(`llms/${name}.md`, [guide(read(`pages/getting-started/${name}.mdx`))]);

  const pages = readdirSync(path.join(import.meta.dirname, "pages/components")).map((file) => file.replace(".mdx", ""));
  const links: Record<string, string[]> = {};
  for (const page of pages) {
    const text = read(`pages/components/${page}.mdx`);
    const component = components.find(({ name }) => text.includes(`name="${name}"`));
    if (!component) throw new Error(`${page}.mdx names no component from guidance.json`);
    write(`llms/${page}.md`, componentPage(component, text, read(`examples/${page}.tsx`), all, stories));
    (links[component.category] ??= []).push(`[${component.name}](${site}/llms/${page}.md): ${component.summary}`);
  }

  const { version } = JSON.parse(read("../package.json")) as { version: string };
  write("llms.txt", [
    "# C-LINK WebUI for React",
    `> React components of the C-LINK WebUI Figma library, version ${version}. Built on Base UI and Tailwind CSS v4, with light and dark mode, two brands, and built-in texts in Traditional Chinese and English.`,
    "Import components from `@c-link/webui` and icons from `@c-link/webui/icons`. Colors, text styles and shadows have classes of their own, such as `bg-bg-surface`, `text-text-secondary` and `type-body-default`. Tailwind's own colors and text sizes don't exist.",
    `All classes are in [theme.css](${source}/src/styles/theme.css).`,
    "## Getting started",
    list(guides.map(([name, title, about]) => `[${title}](${site}/llms/${name}.md): ${about}`)),
    ...[...new Set(components.map(({ category }) => category))].flatMap((category) =>
      links[category] ? [`## ${category}`, list(links[category])] : [],
    ),
    "## More",
    list([
      `[What changed](${source}/CHANGELOG.md): the new and changed parts of each release.`,
    ]),
  ]);
  return files;
}

export function textVersionPlugin(): Plugin {
  return {
    name: "webui-text-version",
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (!/^\/llms(\.txt|\/)/.test(request.url ?? "")) return next();
        const text = textVersion()[request.url!.slice(1)];
        if (!text) return next();
        response.setHeader("Content-Type", "text/plain; charset=utf-8");
        response.end(text);
      });
    },
    generateBundle() {
      for (const [fileName, source] of Object.entries(textVersion())) this.emitFile({ type: "asset", fileName, source });
    },
  };
}
