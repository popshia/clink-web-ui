# Documentation site

The pages of <https://popshia.github.io/clink-web-ui/>. They are part of Storybook, so `npm run dev` shows them while you edit, and every push to `main` publishes them.

## Add a component

The example is `Data Table`. Its short name in files and links is `data-table`.

1. **Guidance.** Find the component in `guidance.json`. All 77 components of the Figma library are there already. The texts are those of the component's page in Figma, so change both together.
2. **Example.** Write `examples/data-table.tsx` with one short example as the default export. Import from `@c-link/webui`, as an app does. The page shows this file as the code to copy, and `npm test` runs it in Chrome.
3. **Page.** Write `pages/components/data-table.mdx`:

   ```mdx
   import { Meta } from "@storybook/addon-docs/blocks";
   import { ComponentPage } from "../../component-page";
   import * as stories from "../../../stories/data.stories";

   <Meta title="Data Display/Data Table" />

   <ComponentPage
     name="Data Table"
     api={["DataTable", "DataTableToolbar"]}
     examples={{
       "Rows that select": stories.Selection,
     }}
   />
   ```

   - The title is the category and the name from `guidance.json`.
   - `api` lists the exports that get a table of props.
   - `examples` lists the stories to show under "Variants and states". Each one gets a "Show code" button. The code is the story's `render` with everything it uses, so write `render: () => …` without `args`.

The rest follows by itself: the sidebar, the list of components, links from other pages, and the tables of props. Types, defaults and descriptions in those tables come from the source, so describe a prop with a `/** comment */` there.

`llms.txt` and the Markdown version of each page, for AI tools, are also made from these files (`text-version.ts`). A new page under Getting started needs a line in `guides` there.

## Release a version

Add the changes to `CHANGELOG.md`. The page "What changed" shows that file. Also change the example tag on the page Install.

## Good to know

- Markdown tables don't work in `.mdx` files. Use `<TextTable>` from `blocks.tsx`.
- Colors on the foundation pages are read from `src/styles/theme.css`. Names and uses are in `foundations.tsx`.
- The site is public. Use made-up names, and `example.com` for addresses.
- `cover.png` is the picture in the main README.
