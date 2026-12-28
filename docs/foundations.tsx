/* The foundation pages. Names and uses come from Figma, values from theme.css. */
import * as React from "react";
import theme from "../src/styles/theme.css?raw";
import { Button, Input, toast } from "../src/index.js";
import * as icons from "../src/icons.js";
import { copyText } from "../src/lib/clipboard.js";
import { cn } from "../src/lib/cn.js";
import { useToolbar } from "../.storybook/globals.js";
import { DocsTable, Paragraph, Subheading, Td, Th } from "./blocks.js";
import { useText } from "./language.js";

/** Follows a token in theme.css down to its color, for one theme and brand. */
function value(token: string, colors: "light" | "dark", brand: string): string {
  const block = (selector: string) => theme.slice(theme.indexOf(`${selector} {`)).split("\n}")[0]!;
  const find = (source: string, name: string) => new RegExp(`\\s${name}: ([^;]+);`).exec(source)?.[1];
  let found = find(block(`[data-theme="${colors}"]`), `--${token}`);
  while (found?.startsWith("var(")) {
    const name = found.slice(4, -1);
    found = name.startsWith("--brand-") ? find(block(`[data-brand="${brand}"]`), name) : find(theme, name);
  }
  if (!found) throw new Error(`theme.css has no value for ${token}`);
  return found;
}

const statusUses = {
  default: "Icons, dots and solid buttons",
  hover: "Solid buttons under the pointer",
  subtle: "Background of a message",
  border: "Outline of a message",
  text: "Text on the subtle background",
};

const groups: { title: string; about: string; tokens: Record<string, string> }[] = [
  {
    title: "Background",
    about: "Surfaces from back to front, and states of rows and controls.",
    tokens: {
      "bg-canvas": "The page behind everything",
      "bg-surface": "Cards, tables, panels and fields",
      "bg-surface-raised": "Menus, popovers, dialogs and sheets",
      "bg-subtle": "Table headers, code and quiet areas",
      "bg-hover": "Rows, menu items and ghost buttons under the pointer",
      "bg-pressed": "The same items while pressed or open",
      "bg-inverse": "Tooltip",
      "bg-disabled": "Disabled controls",
      "bg-scrim": "Behind dialogs and sheets, at 40% opacity",
    },
  },
  {
    title: "Text",
    about: "All text pairs reach at least 4.5:1 on canvas and surface, except disabled.",
    tokens: {
      "text-primary": "Titles, body text and values",
      "text-secondary": "Descriptions and labels",
      "text-tertiary": "Times, hints and examples in fields",
      "text-disabled": "Disabled text only",
      "text-inverse": "Text on bg-inverse",
      "text-link": "Links and text buttons",
      "text-on-accent": "Text and icons on accent fills",
      "text-on-danger": "Text and icons on status-danger fills",
    },
  },
  {
    title: "Icon",
    about: "For icons without a state of their own.",
    tokens: { "icon-primary": "Icons that carry meaning", "icon-secondary": "Icons next to text" },
  },
  {
    title: "Border",
    about: "Lines, outlines and focus.",
    tokens: {
      "border-default": "Cards, dividers and table lines",
      "border-strong": "Lines that must stand out, such as a hovered card",
      "border-subtle": "Lines between rows",
      "border-focus": "Keyboard focus",
      "border-input": "Fields, checkboxes and radios. At least 3:1 against the surface",
    },
  },
  {
    title: "Accent",
    about: "The brand color for actions and selection. It changes with the brand.",
    tokens: {
      "accent-default": "Primary buttons and selected controls",
      "accent-hover": "Primary buttons under the pointer",
      "accent-pressed": "Primary buttons while pressed",
      "accent-subtle": "Selected rows and items",
      "accent-subtle-hover": "Selected rows under the pointer",
      "accent-text": "Text on accent-subtle",
      "accent-border": "Outline of selected items",
    },
  },
  {
    title: "Navigation",
    about: "Only for the Sidebar. It changes with the brand.",
    tokens: {
      "nav-bg": "Sidebar",
      "nav-item-hover": "Sidebar item under the pointer",
      "nav-item-active": "Current page in the Sidebar",
      "nav-text": "Sidebar text and icons",
      "nav-text-active": "Text and icon of the current page",
      "nav-section-label": "Group names in the Sidebar",
      "nav-border": "Lines in the Sidebar",
    },
  },
  ...(
    [
      ["danger", "Errors and destructive actions."],
      ["warning", "Needs attention soon."],
      ["success", "Finished and working."],
      ["info", "Neutral information."],
    ] as const
  ).map(([status, about]) => ({
    title: `Status: ${status}`,
    about,
    tokens: {
      ...Object.fromEntries(Object.entries(statusUses).map(([part, use]) => [`status-${status}-${part}`, use])),
      ...(status === "danger" && {
        "status-danger-pressed": "Solid buttons while pressed",
        "status-danger-soft": "Soft buttons that open a delete confirmation",
        "status-danger-soft-hover": "Soft buttons under the pointer",
        "status-danger-soft-pressed": "Soft buttons while pressed",
      }),
    },
  })),
  {
    title: "Tag",
    about: "Seven colors for categories the person can choose.",
    tokens: Object.fromEntries(
      ["red", "green", "amber", "violet", "blue", "teal", "gray"].flatMap((color) => [
        [`tag-${color}-bg`, `Badge background, ${color}`],
        [`tag-${color}-fg`, `Badge text, ${color}`],
        [`tag-${color}-solid`, `Badge dot, ${color}`],
      ]),
    ),
  },
  {
    title: "Chart",
    about: "Five series in a fixed order. They can be told apart with common color blindness.",
    tokens: {
      "chart-1": "First series",
      "chart-2": "Second series",
      "chart-3": "Third series",
      "chart-4": "Fourth series",
      "chart-5": "Fifth series",
      "chart-grid": "Grid lines and axes",
    },
  },
];

/** The class people need most for a token. Its name repeats the group, as in Figma. */
function classFor(token: string) {
  if (/^(text|icon)-|-(text|fg|text-active|section-label)$/.test(token)) return `text-${token}`;
  if (/^border-|-border$/.test(token)) return `border-${token}`;
  return token === "bg-scrim" ? "bg-bg-scrim/40" : `bg-${token}`;
}

function Swatch({ color }: { color: string }) {
  return (
    <span className="flex items-center gap-2 whitespace-nowrap">
      <span className="size-6 shrink-0 rounded-sm border border-border-default" style={{ backgroundColor: color }} />
      <span className="font-mono text-text-secondary">{color}</span>
    </span>
  );
}

export function Colors() {
  const t = useText();
  const { brand } = useToolbar();
  return groups.map(({ title, about, tokens }) => (
    <React.Fragment key={title}>
      <Subheading>{t(title)}</Subheading>
      <Paragraph className="type-body-default">{t(about)}</Paragraph>
      <DocsTable>
        <thead>
          <tr>
            <Th>{t("Class")}</Th>
            <Th>{t("Use it for")}</Th>
            <Th>{t("Light")}</Th>
            <Th>{t("Dark")}</Th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(tokens).map(([token, use]) => (
            <tr key={token}>
              <Td className="font-mono whitespace-nowrap">{classFor(token)}</Td>
              <Td className="min-w-50 text-text-secondary">{t(use)}</Td>
              <Td>
                <Swatch color={value(token, "light", brand)} />
              </Td>
              <Td>
                <Swatch color={value(token, "dark", brand)} />
              </Td>
            </tr>
          ))}
        </tbody>
      </DocsTable>
    </React.Fragment>
  ));
}

const accents = Object.entries(groups.find(({ title }) => title === "Accent")!.tokens);
const navigation = Object.entries(groups.find(({ title }) => title === "Navigation")!.tokens);

export function Brands() {
  const t = useText();
  return (
    <DocsTable>
      <thead>
        <tr>
          <Th>{t("Token")}</Th>
          <Th>{t("C-LINK, light")}</Th>
          <Th>{t("C-LINK, dark")}</Th>
          <Th>{t("Grobest, light")}</Th>
          <Th>{t("Grobest, dark")}</Th>
        </tr>
      </thead>
      <tbody>
        {[...accents, ["text-link"], ["text-on-accent"], ["border-focus"], ...navigation].map(([token]) => (
          <tr key={token}>
            <Td className="font-mono whitespace-nowrap">{token}</Td>
            {["c-link", "grobest"].flatMap((brand) =>
              (["light", "dark"] as const).map((colors) => (
                <Td key={brand + colors}>
                  <Swatch color={value(token!, colors, brand)} />
                </Td>
              )),
            )}
          </tr>
        ))}
      </tbody>
    </DocsTable>
  );
}

// The text styles are the type-* classes of theme.css, each with a comment that says its use.
const styles = [...theme.matchAll(/\/\* (.+?): (.+?) \*\/\n@utility (type-[\w-]+) \{([^}]+)\}/g)].map(
  ([, figma, use, name, css]) => {
    const get = (property: string) => new RegExp(`${property}: ([^;]+);`).exec(css!)?.[1] ?? "";
    const px = (property: string) => Number.parseFloat(get(property)) * 16;
    return { figma, use, name: name!, size: `${px("font-size")}/${px("line-height")}`, weight: get("font-weight") };
  },
);

const samples: Record<string, string> = {
  "type-numeric-kpi": "1,284",
  "type-numeric-data": "2026-12-23 14:02",
  "type-mono-code": "ORD-20261211-0045",
};

export function TextStyles() {
  const t = useText();
  return (
    <DocsTable>
      <thead>
        <tr>
          <Th>{t("Sample")}</Th>
          <Th>{t("Class")}</Th>
          <Th>{t("Size, weight")}</Th>
          <Th>{t("Use it for")}</Th>
        </tr>
      </thead>
      <tbody>
        {styles.map((style) => (
          <tr key={style.name}>
            <Td className="align-middle">
              <span className={cn("whitespace-nowrap", style.name)}>{samples[style.name] ?? "新訂單 New orders"}</span>
            </Td>
            <Td className="align-middle font-mono whitespace-nowrap">{style.name}</Td>
            <Td className="align-middle whitespace-nowrap text-text-secondary">
              {style.size}, {style.weight}
            </Td>
            <Td className="min-w-40 align-middle text-text-secondary">{t(style.use!)}</Td>
          </tr>
        ))}
      </tbody>
    </DocsTable>
  );
}

interface Size {
  name: string;
  px: string;
  use: string;
}

export function Sizes({ rows, preview }: { rows: Size[]; preview: "bar" | "corner" | "line" | "height" }) {
  const t = useText();
  return (
    <DocsTable>
      <thead>
        <tr>
          <Th>{t("Class")}</Th>
          <Th>{t("Size")}</Th>
          <Th>{t("Use it for")}</Th>
          <Th>{t("Preview")}</Th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ name, px, use }) => (
          <tr key={name}>
            <Td className="align-middle font-mono whitespace-nowrap">{name}</Td>
            <Td className="align-middle whitespace-nowrap text-text-secondary">{px} px</Td>
            <Td className="min-w-40 align-middle text-text-secondary">{use}</Td>
            <Td className="align-middle">
              {preview === "bar" && <span className="block h-3 rounded-none bg-accent-default" style={{ width: `${px}px` }} />}
              {preview === "height" && (
                <span className="block w-10 rounded-xs bg-accent-default" style={{ height: `${px}px` }} />
              )}
              {preview === "corner" && (
                <span
                  className="block h-10 w-16 border border-accent-default bg-accent-subtle"
                  style={{ borderRadius: `${px}px` }}
                />
              )}
              {preview === "line" && (
                <span className="block w-24 border-accent-default" style={{ borderTopWidth: `${px}px` }} />
              )}
            </Td>
          </tr>
        ))}
      </tbody>
    </DocsTable>
  );
}

export function Shadows() {
  const t = useText();
  const rows = [
    ["shadow-raised", "Buttons, cards"],
    ["shadow-card", "Hovered cards"],
    ["shadow-popover", "Menus, popovers"],
    ["shadow-modal", "Dialogs, sheets"],
  ] as const;
  return (
    <div className="sb-unstyled my-4 grid grid-cols-2 gap-6 rounded-lg border border-border-default bg-bg-canvas p-8 md:grid-cols-4">
      {rows.map(([name, use]) => (
        <div
          key={name}
          className={cn(
            "rounded-lg bg-bg-surface-raised p-4",
            name === "shadow-raised" && "shadow-raised",
            name === "shadow-card" && "shadow-card",
            name === "shadow-popover" && "shadow-popover",
            name === "shadow-modal" && "shadow-modal",
          )}
        >
          <span className="block font-mono type-mono-code text-text-primary">{name}</span>
          <span className="type-caption text-text-secondary">{t(use)}</span>
        </div>
      ))}
    </div>
  );
}

const figmaName = (name: string) =>
  name
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .replace(/([a-z])(\d)/g, "$1-$2")
    .toLowerCase();

export function Icons() {
  const t = useText();
  const inChinese = useToolbar().locale === "zh-TW";
  const [query, setQuery] = React.useState("");
  const all = Object.entries(icons) as [string, React.ComponentType<{ className?: string }>][];
  const words = query.trim().toLowerCase();
  const found = all.filter(([name]) => name.toLowerCase().includes(words) || figmaName(name).includes(words));
  return (
    <div className="sb-unstyled my-4">
      <Input
        className="max-w-80"
        icon={<icons.Search />}
        aria-label={t("Search icons")}
        placeholder={inChinese ? `搜尋 ${all.length} 個圖示` : `Search ${all.length} icons`}
        value={query}
        onChange={(event) => setQuery(event.currentTarget.value)}
      />
      <p role="status" className="sb-unstyled mt-3 type-body-small text-text-secondary">
        {found.length
          ? t("Click an icon to copy its import.")
          : inChinese
            ? `沒有符合「${query}」的圖示，請試試較短的英文字詞。`
            : `No icon matches “${query}”. Try a shorter word.`}
      </p>
      <div className="sb-unstyled mt-3 grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-2">
        {found.map(([name, Icon]) => (
          <button
            key={name}
            type="button"
            onClick={async () => {
              const line = `import { ${name} } from "@c-link/webui/icons";`;
              if (await copyText(line)) toast.success(inChinese ? `已複製 ${name}` : `Copied ${name}`);
            }}
            className="flex cursor-pointer flex-col items-center gap-2 rounded-md border border-border-default bg-bg-surface px-2 py-4 text-icon-primary hover:border-border-strong hover:bg-bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
          >
            <Icon className="size-icon-md" />
            <span className="type-caption wrap-anywhere text-text-secondary">{name}</span>
          </button>
        ))}
      </div>
      {!found.length && (
        <Button variant="secondary" onClick={() => setQuery("")}>
          {t("Show all icons")}
        </Button>
      )}
    </div>
  );
}
