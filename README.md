# C-LINK WebUI for React

The components of the "C-LINK WebUI" Figma library as React components, with light and dark mode and the C-LINK and Grobest colors.

![Cover of the C-LINK WebUI Figma library](docs/cover.png)

Built on [Base UI](https://base-ui.com) (the base shadcn/ui uses by default) and Tailwind CSS v4. Fonts and icons are part of your app's build, so it works without internet.

Needs React 19.

**[Documentation](https://popshia.github.io/clink-web-ui/)**: every component with examples to copy, its options and when to use it.

## Install

The package is not on the npm registry. Install it from this repository:

```sh
npm install github:popshia/clink-web-ui
```

npm 12 and later block packages from git until the app allows them. If you see `EALLOWGIT`, add this line to the `.npmrc` file next to your app's `package.json`, and install again:

```ini
allow-git=root
```

npm builds the package while it installs, so the first time takes a little longer. Your `package-lock.json` keeps the exact version. Run the same command again to update.

To choose a version from the [releases](https://github.com/popshia/clink-web-ui/releases), add its tag: `npm install github:popshia/clink-web-ui#v0.4.0`. Until version 1.0.0, a new release can change how a component is used. The release notes say so when it does.

## Set up

**1. CSS.** With Tailwind v4, in your main CSS file:

```css
@import "tailwindcss";
@import "@c-link/webui/theme.css";
@import "@c-link/webui/fonts.css";
```

`theme.css` removes Tailwind's own colors, text sizes, corners and shadows, so only the values from Figma are available. Its header lists which class belongs to which Figma name.

Without Tailwind, use the ready-made CSS. It includes Tailwind's reset for headings, buttons and other elements:

```ts
import "@c-link/webui/styles.css";
import "@c-link/webui/fonts.css";
```

**2. Provider.** Once, around the app. It sets the language of built-in texts such as 關閉 and 下一頁, and shows toasts.

```tsx
import { WebUIProvider } from "@c-link/webui";

<WebUIProvider locale="zh-TW">
  <App />
</WebUIProvider>;
```

**3. Colors.** On the `<html>` element. Menus and dialogs open at the end of the page, so setting it lower down misses them.

```html
<html lang="zh-Hant-TW" data-theme="dark" data-brand="grobest">
```

Light and C-LINK are the defaults.

## Use

```tsx
import { Button, Field, Input, toast } from "@c-link/webui";
import { Plus } from "@c-link/webui/icons";

<Field label="攝影機名稱" description="顯示在事件與通知中" error={error}>
  <Input name="name" />
</Field>
<Button icon={<Plus />} onClick={() => toast.success("已新增")}>新增</Button>
```

For languages that run from right to left, set `direction="rtl"` on `WebUIProvider` and `dir="rtl"` on `<html>`.

For links, pass your router's link in `render`:

```tsx
<SidebarItem render={<Link to="/cameras" />} icon={<Cctv />} label="攝影機管理" active />
```

Run `npm run dev` for the preview site, with every component, its options and a sample page.

## Components

| Figma page | React |
| --- | --- |
| Button | `Button`, `IconButton`, `TextLink` |
| Button Group | `ButtonGroup`, `ButtonGroupItem` |
| Input, Password Field, Password Rule | `Input`, `PasswordInput`, `PasswordRule` |
| Input Group | `InputGroup` |
| Input OTP | `InputOTP` |
| Textarea | `Textarea` |
| Number Field | `NumberField` |
| Field, Label | `Field`, `Label` |
| Select | `Select` |
| Native Select | `NativeSelect` |
| Combobox | `Combobox` |
| Calendar | `Calendar` |
| Date Picker | `DatePicker`, `DateRangePicker` |
| Checkbox | `Checkbox`, `CheckboxGroup` |
| Radio Group | `RadioGroup` |
| Choice Card | `ChoiceCardGroup` |
| Color Choice | `ColorChoiceGroup` |
| Questionnaire | `Questionnaire` |
| Switch | `Switch` |
| Slider | `Slider` |
| File Picker | `FilePicker` |
| Toggle Group | `ToggleGroup`, `ToggleGroupItem` |
| Toggle | `Toggle` |
| Badge | `Badge`, `Status`, `CountBadge` |
| Table | `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell` |
| Data Table, Bulk Action Bar | `DataTable`, `BulkActionBar` |
| Pagination | `Pagination` |
| Stat Card | `StatCard`, `UsageCard`, `Stat` |
| Chart | `BarChart`, `LineChart`, `DonutChart`, `HorizontalBarChart` |
| Card | `Card` |
| Item, List Row | `Item`, `ItemGroup`, `ListRow`, `ListCard` |
| Description List | `DescriptionList` |
| Accordion, Collapsible | `Accordion`, `AccordionItem`, `Collapsible` |
| Carousel | `Carousel` |
| Empty | `Empty` |
| Skeleton | `Skeleton`, `SkeletonGroup` |
| Kbd | `Kbd` |
| Progress | `Progress` |
| Stepper | `Stepper` |
| Code Block | `CodeBlock` |
| Tabs | `Tabs`, `TabsList`, `Tab`, `TabPanel` |
| Breadcrumb | `Breadcrumb` |
| Navigation Menu | `NavigationMenu`, `NavigationMenuItem`, `NavigationMenuLink` |
| Menubar | `Menubar`, `MenubarMenu` |
| Command | `Command` |
| Sidebar | `Sidebar`, `SidebarSection`, `SidebarItem`, `SidebarAccount`, `SkipLink` |
| Page Header, Topbar | `PageHeader`, `Topbar`, `SystemHealth`, `LanguageSwitch` |
| Dialog | `Dialog`, `DialogTrigger`, `DialogContent`, `DialogClose` |
| Alert Dialog | `AlertDialog` |
| Sheet | `Sheet`, `SheetTrigger`, `SheetContent`, `SheetClose` |
| Drawer | `Drawer`, `DrawerTrigger`, `DrawerContent`, `DrawerClose` |
| Popover | `Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverClose` |
| Hover Card | `HoverCard` |
| Alert | `Alert`, `InlineNote` |
| Toast | `toast` |
| Notification Panel | `NotificationPanel` |
| Message | `Message` |
| Message Scroller | `MessageScroller`, `MessageScrollerEmpty` |
| Prompt Input | `PromptInput` |
| Attachment | `Attachment` |
| Bubble | `Bubble`, `BubbleReactions` |
| Marker | `Marker` |
| Trace | `Trace`, `TraceLine` |
| Dropdown Menu | `DropdownMenu` and its parts, `FilterMenu` (several options with 全部), `SearchMenu` (one option with a search field) |
| Context Menu | `ContextMenu` and its parts |
| Separator, Scroll Area, Resizable, Aspect Ratio | `Separator`, `ScrollArea`, `Resizable`, `AspectRatio` |
| Used by the ones above | `Tooltip`, `Avatar`, `Spinner` |

Different from Figma on purpose:

- Input and Select have no label or help text of their own. Put them in a `Field`, which connects the texts for screen readers.
- Figma names such as Style=Danger Soft and Size=M are `variant="danger-soft"` and `size="md"`.
- `Select` has no search. For more than eight options, use `Combobox`.
- Focus and selected lines never change the size of a component. In Figma some of them make it 2px larger.
- People can also type a date in `DatePicker` and `DateRangePicker`, such as 2026-12-11. The panel opens with the calendar button or the down arrow key.

## Work on the library

```sh
npm install
npm run dev        # preview site at http://localhost:6006
npm test           # every example runs as a test in Chrome
npm run build      # writes dist/
npm run build-preview  # one page with the examples, for sharing
npm pack           # builds and makes a .tgz file, to install where GitHub is not reachable
```

`npm test` needs a browser: run `npx playwright install chromium` once, or set `CHROME_PATH` to an installed Chrome. To test in other colors, set `STORYBOOK_THEME=dark` or `STORYBOOK_BRAND=grobest`.

`src/styles/theme.css` holds the colors, sizes, text styles and shadows of the Figma library. When one of them changes in Figma, change it there too.
