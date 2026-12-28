import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

// The example of every page together, so the tests also check them.
const examples = import.meta.glob<{ default: React.ComponentType }>("./examples/*.tsx", { eager: true });

export default { title: "Components/Documentation examples" } satisfies Meta;

export const All: StoryObj = {
  // Two examples with page numbers, for example, have the same landmark. They are never on one page elsewhere.
  parameters: { a11y: { config: { rules: [{ id: "landmark-unique", enabled: false }] } } },
  render: () => (
    <div className="grid gap-10">
      {Object.entries(examples).map(([file, { default: Example }]) => (
        <section key={file} data-example={file}>
          <Example />
        </section>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const sections = [...canvasElement.querySelectorAll<HTMLElement>("[data-example]")];
    await expect(sections).toHaveLength(Object.keys(examples).length);
    for (const section of sections) await expect(section, section.dataset.example).not.toBeEmptyDOMElement();
  },
};
