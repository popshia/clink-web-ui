/* The page of one component. Its rules come from Figma, its options from the code. */
import * as React from "react";
import { Story, type Of } from "@storybook/addon-docs/blocks";
import allProps from "virtual:props";
import storyCode from "virtual:story-code";
import { useToolbar } from "../.storybook/globals.js";
import { Button } from "../src/index.js";
import { Check, ChevronDown, ExternalLink, X } from "../src/icons.js";
import { Code, DocsTable, Heading, Link, Paragraph, Rich, Subheading, Td, Th, Title } from "./blocks.js";
import { componentLink, figmaLink, guidance, hasPage, pageLink, slug } from "./guidance.js";
import { useText } from "./language.js";
import { usedTypes } from "./used-types.js";

const examples = import.meta.glob<{ default: React.ComponentType }>("./examples/*.tsx", { eager: true });
const code = import.meta.glob<string>("./examples/*.tsx", { eager: true, query: "?raw", import: "default" });

const stories = import.meta.glob<Record<string, unknown>>("../stories/*.stories.tsx", { eager: true });

/** The code of a story, found by the story itself. */
function codeOf(story: Of) {
  for (const [file, exports] of Object.entries(stories)) {
    const name = Object.keys(exports).find((key) => exports[key] === story);
    if (name) return storyCode[`${file.slice("../stories/".length, -".stories.tsx".length)}/${name}`];
  }
  return undefined;
}

const linked = guidance.filter((component) => hasPage(component.name));
// Names without a page count too, so that "Prompt Input" doesn't become a link to Input.
// Usage Card is a kind of Stat Card, not a Card.
const names = new RegExp(
  `\\b(${[...guidance.map((component) => component.name), "Usage Card"]
    .sort((a, b) => b.length - a.length)
    .join("|")})\\b`,
);

/** A rule from Figma, with a link on each component it names. */
function Rule({ children, self }: { children: string; self: string }) {
  const t = useText();
  return t(children).split(names).map((part, index) => {
    const component = index % 2 ? linked.find(({ name }) => name === part && name !== self) : undefined;
    return component ? (
      <Link key={index} href={componentLink(component)}>
        {part}
      </Link>
    ) : (
      part
    );
  });
}

function Rules({ title, icon, rules, self }: { title: string; icon: React.ReactNode; rules: string[]; self: string }) {
  return (
    <div className="rounded-lg border border-border-default bg-bg-surface p-5">
      <h3 className="sb-unstyled mb-3 type-heading-h3 text-text-primary">{title}</h3>
      <ul className="sb-unstyled grid gap-2.5">
        {rules.map((rule) => (
          <li key={rule} className="sb-unstyled flex gap-2.5 type-body-default text-text-secondary">
            <span aria-hidden className="mt-0.75 shrink-0 [&>svg]:size-icon-sm">
              {icon}
            </span>
            <span>
              <Rule self={self}>{rule}</Rule>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** An example on the background of a page, as people will see it. */
function Preview({ children }: { children: React.ReactNode }) {
  return <div className="sb-unstyled overflow-x-auto bg-bg-canvas p-6">{children}</div>;
}

/** The code of a variant, closed at first so that the variants stay easy to compare. */
function MoreCode({ title, code }: { title: string; code: string }) {
  const [open, setOpen] = React.useState(false);
  const label = useText()(open ? "Hide code" : "Show code");
  const id = React.useId();
  return (
    <div className="border-t border-border-default bg-bg-surface">
      <Button
        size="sm"
        variant="ghost"
        className="m-1.5"
        icon={<ChevronDown className={open ? "rotate-180" : undefined} />}
        aria-expanded={open}
        aria-controls={id}
        aria-label={`${label}: ${title}`}
        onClick={() => setOpen(!open)}
      >
        {label}
      </Button>
      <div id={id}>{open && <Code code={code} className="my-0 rounded-none border-0 border-t" />}</div>
    </div>
  );
}

function PropsTable({ name }: { name: string }) {
  const t = useText();
  const { description, props } = allProps[name]!;
  return (
    <>
      <Subheading id={slug(`props-${name}`)}>{name}</Subheading>
      {description && (
        <Paragraph className="type-body-default">
          <Rich>{t(description)}</Rich>
        </Paragraph>
      )}
      {props.length > 0 && (
        <DocsTable>
          <thead>
            <tr>
              <Th>{t("Prop")}</Th>
              <Th>{t("Type")}</Th>
              <Th>{t("Default")}</Th>
              <Th>{t("What it does")}</Th>
            </tr>
          </thead>
          <tbody>
            {props.map((prop) => (
              <tr key={prop.name}>
                <Td className="whitespace-nowrap">
                  <code className="sb-unstyled font-mono text-text-primary">{prop.name}</code>
                  {prop.required && <span className="block type-caption text-text-tertiary">{t("required")}</span>}
                </Td>
                <Td className="min-w-50 font-mono wrap-break-word text-text-secondary">{prop.type}</Td>
                <Td className="font-mono whitespace-nowrap text-text-secondary">{prop.defaultValue ?? "–"}</Td>
                <Td className="min-w-60 text-text-secondary">
                  <Rich>{t(prop.description)}</Rich>
                </Td>
              </tr>
            ))}
          </tbody>
        </DocsTable>
      )}
    </>
  );
}

export interface ComponentPageProps {
  /** The name of the page in Figma. */
  name: string;
  /** What the package exports for it, in the order of the option tables. */
  api: string[];
  /** Stories that show more of it, each with a title. */
  examples?: Record<string, Of>;
}

export function ComponentPage({ name, api, examples: more = {} }: ComponentPageProps) {
  const t = useText();
  const component = guidance.find((entry) => entry.name === name);
  const file = `./examples/${slug(name)}.tsx`;
  const Example = examples[file]?.default;
  const missing = api.filter((entry) => !allProps[entry]);
  if (!component || !Example || missing.length) {
    throw new Error(`${name}: no guidance, no example or no export called ${missing.join(", ")}`);
  }
  const related = component.related.filter(hasPage);

  return (
    <>
      <p className="sb-unstyled mb-2 type-body-small-strong text-text-tertiary">{t(component.category)}</p>
      <Title>{name}</Title>
      <Paragraph className="mt-0">{t(component.summary)}</Paragraph>
      <div className="sb-unstyled mt-5 flex flex-wrap gap-2">
        {[
          ["Design in Figma", figmaLink(component.figma)],
          ["Source code", `https://github.com/popshia/clink-web-ui/blob/main/${allProps[api[0]!]!.file}`],
          ["Markdown", `./llms/${slug(name)}.md`],
          ["Report a problem", `https://github.com/popshia/clink-web-ui/issues/new?title=${encodeURIComponent(`${name}: `)}`],
        ].map(([label, href]) => (
          <Button
            key={label}
            size="sm"
            variant="secondary"
            icon={<ExternalLink />}
            nativeButton={false}
            render={<a href={href} target="_blank" rel="noreferrer" className="sb-unstyled" />}
          >
            {t(label!)}
          </Button>
        ))}
      </div>

      <Heading id="example">{t("Example")}</Heading>
      <div className="overflow-hidden rounded-lg border border-border-default">
        <Preview>
          <Example />
        </Preview>
        <Code code={code[file]!} className="my-0 rounded-none border-0 border-t" />
      </div>

      <p className="sb-unstyled mt-3 type-body-small">
        <Link href={pageLink("Getting started/Using the examples")}>{t("How to use this code")}</Link>
      </p>

      <Heading id="when-to-use">{t("When to use")}</Heading>
      <div className="grid gap-4 md:grid-cols-2">
        <Rules
          title={t("Use it for")}
          icon={<Check className="text-status-success-default" />}
          rules={component.use}
          self={name}
        />
        <Rules
          title={t("Use something else for")}
          icon={<X className="text-status-danger-default" />}
          rules={component.avoid}
          self={name}
        />
      </div>

      {Object.keys(more).length > 0 && <Heading id="variants-and-states">{t("Variants and states")}</Heading>}
      {Object.entries(more).map(([english, story]) => {
        const title = t(english);
        const text = codeOf(story);
        return (
          <figure key={english} className="sb-unstyled my-4 overflow-hidden rounded-lg border border-border-default">
            <figcaption className="border-b border-border-default bg-bg-surface px-4 py-2.5 type-body-small-strong text-text-secondary">
              {title}
            </figcaption>
            <Preview>
              <Story of={story} />
            </Preview>
            {text && <MoreCode title={title} code={text} />}
          </figure>
        );
      })}

      <Heading id="props">{t("Props")}</Heading>
      <Paragraph className="type-body-default">
        <Rich>
          {t(
            "`className` and the usual attributes of the element, such as `id` and `onClick`, also work where they make sense. They are not in the tables.",
          )}
        </Rich>
      </Paragraph>
      {[...api, ...usedTypes(allProps, api)].map((entry) => (
        <PropsTable key={entry} name={entry} />
      ))}

      <Heading id="accessibility-and-behavior">{t("Accessibility and behavior")}</Heading>
      <Paragraph className="type-body-default">
        {t(
          "The design rules from Figma. The component takes care of the keyboard and the screen reader roles. Texts, order and timing are up to you.",
        )}
      </Paragraph>
      <ul className="sb-unstyled grid max-w-180 list-disc gap-2 pl-5 type-body-default text-text-secondary">
        {component.notes.map((note) => (
          <li key={note} className="sb-unstyled">
            <Rule self={name}>{note}</Rule>
          </li>
        ))}
      </ul>

      {related.length > 0 && (
        <>
          <Heading id="related">{t("Related")}</Heading>
          <p className="sb-unstyled flex flex-wrap gap-x-4 gap-y-2 type-body-default">
            {related.map((entry) => (
              <Link key={entry} href={componentLink(guidance.find((other) => other.name === entry)!)}>
                {entry}
              </Link>
            ))}
          </p>
        </>
      )}
    </>
  );
}

/** All components of the Figma library, and which of them React has already. */
export function ComponentList() {
  const t = useText();
  const inChinese = useToolbar().locale === "zh-TW";
  const [all, ready] = [guidance.length, linked.length];
  const categories = [...new Set(guidance.map((component) => component.category))];
  return (
    <>
      <Paragraph>
        {all === ready
          ? inChinese
            ? `Figma 元件庫的 ${all} 個元件都已經可以在 React 中使用。`
            : `All ${all} components of the Figma library are ready in React.`
          : inChinese
            ? `Figma 元件庫有 ${all} 個元件，其中 ${ready} 個在這裡有頁面，其他的已完成設計，但還沒有 React 版本。`
            : `The Figma library has ${all} components. ${ready} of them have a page here. The others are designed but not ready in React yet.`}
      </Paragraph>
      {categories.map((category) => (
        <React.Fragment key={category}>
          <Heading id={slug(category)}>{t(category)}</Heading>
          <DocsTable className="table-fixed">
            <tbody>
              {guidance
                .filter((component) => component.category === category)
                .map((component) => (
                  <tr key={component.name} className="[&:first-child>td]:border-t-0">
                    <Td className="w-44 type-body-default-strong">
                      {hasPage(component.name) ? (
                        <Link href={componentLink(component)}>{component.name}</Link>
                      ) : (
                        <>
                          {component.name}
                          <span className="block type-caption text-text-tertiary">{t("Only in Figma")}</span>
                        </>
                      )}
                    </Td>
                    <Td className="text-text-secondary">{t(component.summary)}</Td>
                  </tr>
                ))}
            </tbody>
          </DocsTable>
        </React.Fragment>
      ))}
    </>
  );
}

export function StartLinks() {
  const t = useText();
  const links = [
    ["Install", "Add the package, the styles and the provider.", "Getting started/Install"],
    ["Components", "Everything in the library, by category.", "Getting started/Components"],
    ["Foundations", "Colors, text styles, spacing and icons.", "Foundations/Color"],
    ["What changed", "The new and changed parts of each release.", "Getting started/What changed"],
  ] as const;
  return (
    <div className="sb-unstyled my-6 grid gap-4 sm:grid-cols-2">
      {links.map(([title, about, page]) => (
        <Link
          key={title}
          href={pageLink(page)}
          className="rounded-lg border border-border-default bg-bg-surface p-5 no-underline hover:border-border-strong hover:shadow-card"
        >
          <span className="block type-heading-h3 text-text-primary">{t(title)}</span>
          <span className="type-body-default text-text-secondary">{t(about)}</span>
        </Link>
      ))}
    </div>
  );
}
