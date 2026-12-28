/*
 * One page that shows the Storybook examples without Storybook, for sharing.
 * It loads the fonts from Google Fonts. The library itself never does.
 */
import * as React from "react";
import { createRoot } from "react-dom/client";
import { composeStories } from "@storybook/react-vite";
import { Select, TextLink, ToggleGroup, ToggleGroupItem, WebUIProvider } from "../src/index.js";
import * as actions from "../stories/actions.stories.js";
import * as button from "../stories/button.stories.js";
import * as chat from "../stories/chat.stories.js";
import * as choices from "../stories/choices.stories.js";
import * as content from "../stories/content.stories.js";
import * as data from "../stories/data.stories.js";
import * as display from "../stories/display.stories.js";
import * as example from "../stories/example.stories.js";
import * as form from "../stories/form.stories.js";
import * as menus from "../stories/menus.stories.js";
import * as navigation from "../stories/navigation.stories.js";
import * as overlay from "../stories/overlay.stories.js";
import * as pickers from "../stories/pickers.stories.js";
import * as tables from "../stories/tables-and-charts.stories.js";
import "./preview.css";

// Examples that open something by themselves, or repeat another one.
const hidden = [
  "Dialog, long content",
  "Dropdown Menu, filters",
  "Select, open",
  "Combobox, open",
  "Command, open",
  "Sidebar, account menu",
  "Primary",
];

// composeStories reports the export key as the name, so read the written name from the module.
function examples(module: Parameters<typeof composeStories>[0]) {
  const written = module as unknown as Record<string, { name?: string }>;
  return Object.entries(composeStories(module) as Record<string, React.ComponentType>)
    .map(([key, Story]) => ({
      name: written[key]?.name ?? key.replace(/(?<=[a-z])[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`),
      Story,
    }))
    .filter(({ name }) => !hidden.includes(name));
}

const groups = [
  { id: "buttons", title: "Button", stories: examples(button) },
  { id: "forms", title: "Forms", stories: examples(form) },
  { id: "choices", title: "More form controls", stories: examples(choices) },
  { id: "actions", title: "Button groups and more fields", stories: examples(actions) },
  { id: "pickers", title: "Search and dates", stories: examples(pickers) },
  { id: "data", title: "Badge, Table and Pagination", stories: examples(data) },
  { id: "tables", title: "Data Table and charts", stories: examples(tables) },
  { id: "content", title: "Cards, lists and layout", stories: examples(content) },
  { id: "display", title: "Numbers, progress and views", stories: examples(display) },
  { id: "navigation", title: "Navigation", stories: examples(navigation) },
  { id: "menus", title: "More menus and panels", stories: examples(menus) },
  { id: "chat", title: "Chat and AI", stories: examples(chat) },
  { id: "overlays", title: "Dialogs, messages and menus", stories: examples(overlay) },
];
const { CameraManagement } = composeStories(example);

const usePage = () =>
  React.useSyncExternalStore(
    (update) => {
      window.addEventListener("hashchange", update);
      return () => window.removeEventListener("hashchange", update);
    },
    () => (location.hash === "#sample-page" ? "sample" : "components"),
  );

function App() {
  const page = usePage();
  const [theme, setTheme] = React.useState(
    () =>
      document.documentElement.dataset.theme ??
      (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
  );
  const [brand, setBrand] = React.useState("c-link");

  React.useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.brand = brand;
  }, [theme, brand]);

  React.useEffect(() => {
    window.scrollTo(0, 0); // returns a promise in newer browsers, so it must not be the effect's result
  }, [page]);

  return (
    <WebUIProvider>
      <header className="sticky top-0 z-10 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border-default bg-bg-surface px-6 py-2.5">
        <h1 className="mr-auto type-heading-h3">C-LINK WebUI for React</h1>
        <ToggleGroup
          aria-label="Page"
          value={page}
          onValueChange={(next) => {
            location.hash = next === "sample" ? "sample-page" : "components";
          }}
        >
          <ToggleGroupItem value="components">Components</ToggleGroupItem>
          <ToggleGroupItem value="sample">Sample page</ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup aria-label="Mode" value={theme} onValueChange={setTheme}>
          <ToggleGroupItem value="light">Light</ToggleGroupItem>
          <ToggleGroupItem value="dark">Dark</ToggleGroupItem>
        </ToggleGroup>
        <Select
          aria-label="Brand colors"
          className="w-32"
          options={[
            { value: "c-link", label: "C-LINK" },
            { value: "grobest", label: "Grobest" },
          ]}
          value={brand}
          onValueChange={setBrand}
        />
      </header>
      {page === "sample" ? (
        <div className="overflow-x-auto">
          <div className="min-w-240">
            <CameraManagement />
          </div>
        </div>
      ) : (
        <main className="mx-auto max-w-7xl px-6 pb-16">
          {groups.map((group) => (
            <section key={group.id} className="pt-10">
              <h2 className="mb-4 type-heading-h2">{group.title}</h2>
              <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
                {group.stories.map(({ name, Story }) => (
                  <figure
                    key={name}
                    className="overflow-hidden rounded-lg border border-border-default bg-bg-surface"
                  >
                    <figcaption className="border-b border-border-subtle px-5 py-3 type-body-small-strong text-text-secondary">
                      {name}
                    </figcaption>
                    <div className="relative overflow-x-auto p-5">
                      <Story />
                    </div>
                  </figure>
                ))}
              </div>
            </section>
          ))}
          <p className="pt-10 type-body-small text-text-secondary">
            Names and data are samples. See them together on the{" "}
            <TextLink href="#sample-page" className="type-body-small-strong">
              sample page
            </TextLink>
            .
          </p>
        </main>
      )}
    </WebUIProvider>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
